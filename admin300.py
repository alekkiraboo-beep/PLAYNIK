"""PLAYNIK Admin 3.0 • same origin, existing session and key vault."""
import asyncio
import math
import os
import shutil
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
import httpx
from fastapi import Request

TZ = timezone(timedelta(hours=7))
URL = 'https://api.kie.ai/api/v1/chat/credit'

def quota(c, uid):
    row = c.execute("SELECT value FROM settings WHERE key IN (?, 'daily_limit') ORDER BY key='daily_limit' LIMIT 1", ('quota300:'+uid,)).fetchone()
    return int(row[0]) if row else 40

def machine(a):
    disk = shutil.disk_usage(a.DATA)
    data = dict(total=disk.total, free=disk.free, db=a.DB.stat().st_size,
                sessions=a.one('SELECT count(*) n FROM sessions WHERE expires>?',(a.now(),))['n'],
                files=a.one('SELECT coalesce(sum(size),0) n FROM files')['n'],
                cores=os.cpu_count(), load=list(os.getloadavg()))
    try:
        mem = {p[0].rstrip(':'):int(p[1])*1024 for p in (l.split() for l in Path('/proc/meminfo').read_text().splitlines()) if len(p)>1}
        data.update(ram=mem['MemTotal'], available=mem['MemAvailable'], uptime=int(float(Path('/proc/uptime').read_text().split()[0])))
    except (OSError,ValueError,IndexError,KeyError):
        pass
    return data

async def fetch_credits(key):
    try:
        async with httpx.AsyncClient(timeout=6, follow_redirects=False) as client:
            response = await asyncio.wait_for(client.get(URL,headers={'Authorization':'Bearer '+key}),8)
        code = response.status_code
        if code == 200:
            payload = response.json()
            if not isinstance(payload,dict):
                raise ValueError()
            code = int(payload.get('code',0))
            if code == 200:
                value = payload.get('data')
                if type(value) not in (int,float) or not math.isfinite(value):
                    raise ValueError()
                return value, ''
        return None, {401:'Ключ отклонён',403:'Доступ запрещён',402:'Недостаточно кредитов',429:'Лимит запросов Kie.ai'}.get(code,'Ошибка Kie.ai (%d)'%code)
    except (asyncio.TimeoutError,httpx.TimeoutException):
        return None,'Истекло время ожидания Kie.ai'
    except httpx.HTTPError:
        return None,'Нет соединения с Kie.ai'
    except (ValueError,TypeError,OverflowError):
        return None,'Неизвестный формат ответа Kie.ai'

def mount(a):
    lock = asyncio.Lock()
    cache = {}
    prefix = '/api/admin/v300'
    @a.app.get(prefix+'/credits')
    async def credits(req:Request, force:bool=False):
        a.user(req, True)
        async with lock:
            key = (a.media12.KEY or '').strip()
            fingerprint = a.digest(key)
            if fingerprint != cache.get('fingerprint'):
                cache.clear()
                cache.update(fingerprint=fingerprint,checked=0,stamp=0,value=None,error='',history=[])
            if not key:
                return dict(configured=False,error='Нужен ключ Kie.ai',value=None,checked=0,stamp=0,history=[])
            if a.now()-cache['checked'] >= (5 if force else 45):
                value,error = await fetch_credits(key)
                if key != (a.media12.KEY or '').strip():
                    cache.clear()
                    a.err('Ключ сменился. Обновите баланс.',409)
                cache.update(checked=a.now(),error=error)
                if value is not None:
                    cache.update(value=value,stamp=cache['checked'])
                    cache['history'] = ([[cache['stamp'],value]]+cache['history'])[:24]
            return dict(configured=True, **{k:v for k,v in cache.items() if k!='fingerprint'})

    @a.app.post(prefix+'/quota')
    async def change_quota(req:Request):
        actor=a.user(req, True)
        d=await a.body(req)
        uid=a.text(d.get('id'),100)
        raw=str(d.get('limit','')).strip()
        if raw and (not raw.isascii() or not raw.isdigit() or len(raw)>4 or not 1<=int(raw)<=1000):
            a.err('Укажите от 1 до 1000 или оставьте поле пустым')
        with a.db() as c:
            c.execute('BEGIN IMMEDIATE')
            if not c.execute("SELECT id FROM users WHERE id=? AND role='user'",(uid,)).fetchone():
                a.err('Пользователь не найден',404)
            k='quota300:'+uid
            if raw:
                c.execute('INSERT OR REPLACE INTO settings(key,value) VALUES(?,?)',(k,str(int(raw))))
            else:
                c.execute('DELETE FROM settings WHERE key=?',(k,))
            c.execute('INSERT INTO audit(user_id,action,detail,created) VALUES(?,?,?,?)',(actor['id'],'user.quota',uid+' → '+(raw or 'общий'),a.now()))
        return {'ok':True}

    @a.app.get(prefix+'/summary')
    def summary(req:Request,days:int=7):
        a.user(req,True)
        if days not in (7,14,30,90):
            a.err('Неверный период')
        now=a.now()
        start=datetime.fromtimestamp(now,TZ).replace(hour=0,minute=0,second=0,microsecond=0)-timedelta(days=days-1)
        since=int(start.timestamp())
        series=a.allrows("""SELECT strftime('%Y-%m-%d',created,'unixepoch','+7 hours') day,count(*) n,
            count(distinct user_id) people FROM usage WHERE created>=? AND created<=? GROUP BY day""",(since,now))
        byday={x['day']:x for x in series}
        dates=[(start+timedelta(days=i)).date().isoformat() for i in range(days)]
        models=a.allrows("SELECT model,count(*) n FROM usage WHERE created BETWEEN ? AND ? GROUP BY model ORDER BY n DESC,model",(since,now))
        counts=a.one("""SELECT count(distinct user_id) people,count(*) n FROM usage WHERE created BETWEEN ? AND ?""",(since,now))
        counts['last24']=a.one('SELECT count(*) n FROM usage WHERE created>?',(now-86400,))['n']
        counts['new']=a.one('SELECT count(*) n FROM users WHERE created>=?',(since,))['n']
        states=a.allrows("SELECT state,count(*) n FROM runs256 WHERE created>=? GROUP BY state",(since,))
        jobs=a.allrows('SELECT state,count(*) n FROM jobs20 GROUP BY state')
        return dict(now=now,days=days,counts=counts,series=[byday.get(day,dict(day=day,n=0,people=0)) for day in dates],
                    models=models,states=states,jobs=jobs,system=machine(a),
                    projects=a.one('SELECT count(*) n FROM projects20')['n'], timers=a.one('SELECT count(*) n FROM timers20')['n'],
                    threshold=int(a.setting('kie_threshold300','100')))

    @a.app.get(prefix+'/list')
    def listing(req:Request, section:str, q:str='', status:str='', page:int=1, days:int=7, sort:str='new', export:bool=False):
        a.user(req,True)
        if days not in (0,1,7,14,30,90) or page<1 or page>10000000 or len(q)>200:
            a.err('Проверьте фильтры')
        now=a.now()
        since=int((datetime.fromtimestamp(now,TZ).replace(hour=0,minute=0,second=0,microsecond=0)-timedelta(days=max(0,days-1))).timestamp()) if days else 0
        args={'q':q.strip().casefold(),'st':status,'now':now,'since':since,'cut':now-86400}
        if section in ('users','activity'):
            source="""users u LEFT JOIN settings s ON s.key='quota300:'||u.id
                LEFT JOIN (SELECT user_id,count(*) total,sum(created>:cut) today,sum(created>=:since) period,max(created) last FROM usage GROUP BY user_id) x ON x.user_id=u.id
                LEFT JOIN (SELECT user_id,count(*) sessions FROM sessions WHERE expires>:now GROUP BY user_id) ss ON ss.user_id=u.id
                LEFT JOIN (SELECT user_id,count(*) files,sum(size) bytes FROM files GROUP BY user_id) f ON f.user_id=u.id
                LEFT JOIN (SELECT user_id,count(*) chats FROM chats GROUP BY user_id) h ON h.user_id=u.id"""
            fields="""u.id,u.name,u.email,u.role,u.blocked,u.created,s.value custom,coalesce(today,0) today,
                coalesce(period,0) period,coalesce(total,0) total,last,coalesce(sessions,0) sessions,
                coalesce(chats,0) chats,coalesce(files,0) files,coalesce(bytes,0) bytes"""
            where="""instr(casefold20(u.name||' '||u.email||' '||u.id),:q)>0 AND (:st='' OR
                (:st='blocked' AND u.blocked=1) OR (:st='active' AND u.blocked=0) OR (:st='admin' AND u.role='admin')
                OR (:st='online' AND sessions>0) OR (:st='used' AND period>0) OR (:st='custom' AND s.value IS NOT NULL))"""
            order={'last':'last DESC','period':'period DESC','bytes':'bytes DESC','name':'casefold20(u.name)','today':'today DESC'}.get(sort,'u.created DESC')+',u.id'
        elif section=='audit':
            source='audit a LEFT JOIN users u ON a.user_id=u.id'
            fields='a.id,a.created,a.action,a.detail,u.email'
            where="""a.created>=:since AND (:st='' OR a.action=:st) AND instr(casefold20(coalesce(u.email,'')||' '||a.action||' '||coalesce(a.detail,'')),:q)>0"""
            order='a.id DESC'
        elif section=='jobs':
            source="""(SELECT 'Чат' kind,owner uid,state,created,updated FROM runs256 UNION ALL
                        SELECT 'Студия',user_id,state,created,NULL FROM jobs20) a LEFT JOIN users u ON u.id=a.uid"""
            fields='a.kind,a.state,a.created,a.updated,u.email'
            where="a.created>=:since AND (:st='' OR a.state=:st) AND instr(casefold20(coalesce(u.email,'')||' '||a.kind),:q)>0"
            order='a.created DESC,a.kind,a.uid'
        else:
            a.err('Нет раздела',404)
        size=10000 if export else 20
        with a.db() as c:
            c.execute('BEGIN')
            total=c.execute(f'SELECT count(*) FROM {source} WHERE {where}',args).fetchone()[0]
            options=[]
            if section=='audit':
                options=[r[0] for r in c.execute('SELECT DISTINCT action FROM audit ORDER BY action')]
            if section=='jobs':
                options=[r[0] for r in c.execute('SELECT state FROM runs256 UNION SELECT state FROM jobs20')]
            if export and total>size:
                a.err('В выгрузке больше 10 000 строк. Сузьте выборку.')
            page=min(page,max(1,(total+size-1)//size))
            rows=[dict(r) for r in c.execute(f'SELECT {fields} FROM {source} WHERE {where} ORDER BY {order} LIMIT :size OFFSET :skip',dict(args,size=size,skip=(page-1)*size))]
        return dict(total=total,page=page,rows=rows,options=options)
