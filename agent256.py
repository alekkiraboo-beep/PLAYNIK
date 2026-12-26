"""Model-independent search and an opt-in, rootless Podman execution broker."""
import asyncio, base64, io, json, os, re, secrets, zipfile, shutil
from urllib.parse import urlsplit
from pathlib import PurePosixPath
import httpx
from defusedxml.ElementTree import fromstring

SEARCH_KEYS = {'yandex':'YANDEX_SEARCH_API_KEY','yandex-folder':'YANDEX_SEARCH_FOLDER_ID','brave':'BRAVE_SEARCH_API_KEY','serper':'SERPER_API_KEY','jina':'JINA_READER_API_KEY'}
KEYS = {}
SANDBOX_IMAGE = os.getenv('PLAYNIK_SANDBOX_IMAGE','localhost/playnik-sandbox:2.5.6')
SANDBOX_ON = os.getenv('PLAYNIK_SANDBOX_ENABLED','0') == '1'
SANDBOX_SEM = asyncio.Semaphore(1)
OUTPUT_LIMIT=20*1024*1024

def search_ready(tavily):
    return bool(tavily or (KEYS.get('yandex') and KEYS.get('yandex-folder')) or KEYS.get('brave') or KEYS.get('serper') or os.getenv('PLAYNIK_SEARXNG_URL'))

def providers(tavily):
    return [k for k,on in [('Tavily',tavily),('Яндекс',KEYS.get('yandex') and KEYS.get('yandex-folder')),('Brave',KEYS.get('brave')),('Google (Serper)',KEYS.get('serper')),('SearXNG',os.getenv('PLAYNIK_SEARXNG_URL'))] if on]

def safe_url(url):
    try:
        p=urlsplit(str(url))
        return p.scheme in ('http','https') and bool(p.hostname) and not p.username and not p.password
    except ValueError:return False

def clean_search(value,limit=1800,multiline=False):
    """Treat all retrieved text as inert data; decode escaped tags before stripping."""
    from html import unescape
    from html.parser import HTMLParser
    class TextOnly(HTMLParser):
        def __init__(self):
            super().__init__(convert_charrefs=True); self.parts=[]; self.hidden=[]
        def handle_starttag(self,tag,attrs):
            if tag in ('script','style','template','noscript','svg','iframe','head'):
                self.hidden.append(tag)
            if not self.hidden and tag in ('br','p','div','li','section','article','tr','h1','h2','h3','h4'):self.parts.append('\n')
        def handle_endtag(self,tag):
            if self.hidden:
                if tag==self.hidden[-1]:self.hidden.pop()
                return
            if tag in ('p','div','li','section','article','tr','h1','h2','h3','h4'):self.parts.append('\n')
        def handle_data(self,data):
            if not self.hidden:self.parts.append(data)
    raw=str(value or '')[:40000]
    for _ in range(3):
        decoded=unescape(raw)
        if decoded==raw:break
        raw=decoded
    parser=TextOnly()
    try:
        parser.feed(raw);parser.close();raw=''.join(parser.parts)
    except (ValueError,TypeError):
        raw=re.sub(r'<[^>]*>',' ',raw)
    raw=re.sub(r'<(?:/?[A-Za-z][^<>]{0,800}|![^<>]{0,800})>',' ',raw)
    raw=re.sub(r'!\[[^\]]*\]\([^)]*\)',' ',raw)
    raw=re.sub(r'\[([^\]]{1,300})\]\(https?://[^)]*\)',r'\1',raw)
    raw=re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]',' ',raw)
    raw=re.sub(r'\[(?:\.{2,}|…+)\]',' ',raw)
    lines=[];seen=set()
    for line in raw.splitlines():
        line=re.sub(r'[ \t\u00a0]+',' ',line).strip()
        if not line:continue
        if re.fullmatch(r'(?i)(?:войти|регистрация|другой аккаунт|сертификаты|cookie|политика конфиденциальности|согласен|меню|поиск|поделиться|читать далее|показать ещё|наверх)(?:[.! ])*',line):continue
        # Reject long navigation calendar rows, not individual event dates.
        if len(re.findall(r'(?i)\b(?:пн|вт|ср|чт|пт|сб|вс)\b',line))>=7:continue
        if line.casefold() in seen:continue
        seen.add(line.casefold());lines.append(line)
    out=('\n\n' if multiline else ' ').join(lines)
    if len(out)>limit:
        cut=out[:limit];space=cut.rfind(' ')
        out=(cut[:space] if space>limit*.75 else cut).rstrip()+'…'
    return out.strip()

def search_summary(data):
    # A provider summary is not the selected model's answer. Only use if sources exist.
    rows=data.get('results') or []
    if not any(x.get('engine')=='Tavily' for x in rows if isinstance(x,dict)):return ''
    answer=clean_search(data.get('answer'),3500,multiline=True)
    if len(answer)<35:return ''
    if re.search(r'(?i)(?:style=|src=|position:absolute|cookie consent|access denied|javascript required|<[/a-z])',answer):return ''
    return answer

async def search(client,query,tavily='',domains=(),answer=False,count=6):
    query=str(query)[:350].strip()
    if not query:return {'results':[],'answer':'','engines':[]}
    scoped=query+(' ('+' OR '.join('site:'+d for d in domains)+')' if domains else '')
    timeout=httpx.Timeout(12,connect=4)
    jobs=[]
    async def call(name):
        if name=='Tavily':
            r=await client.post('https://api.tavily.com/search',headers={'Authorization':'Bearer '+tavily},json={'query':query,'search_depth':'basic','include_answer':'basic' if answer else False,'include_raw_content':False,'max_results':count,**({'include_domains':list(domains)} if domains else {})},timeout=timeout)
            r.raise_for_status(); d=r.json();return d.get('results',[]),d.get('answer','')
        if name=='Яндекс':
            r=await client.post('https://searchapi.api.cloud.yandex.net/v2/web/search',headers={'Authorization':'Api-Key '+KEYS['yandex']},json={'query':{'searchType':'SEARCH_TYPE_RU' if re.search('[а-яА-Я]',query) else 'SEARCH_TYPE_COM','queryText':scoped},'folderId':KEYS['yandex-folder'],'responseFormat':'FORMAT_XML'},timeout=timeout)
            r.raise_for_status()
            raw=base64.b64decode(r.json()['rawData'],validate=True)
            if len(raw)>5*1024*1024:raise ValueError('oversize')
            root=fromstring(raw)
            def value(doc,tag):return ' '.join(doc.find(tag).itertext()) if doc.find(tag) is not None else ''
            return [{'title':value(d,'title'),'url':value(d,'url'),'content':' '.join(' '.join(x.itertext()) for x in d.findall('.//passage')) or value(d,'headline')} for d in root.findall('.//doc')[:count]],''
        if name=='Brave':
            r=await client.get('https://api.search.brave.com/res/v1/web/search',headers={'X-Subscription-Token':KEYS['brave'],'Accept':'application/json'},params={'q':scoped[:600],'count':min(count,20),'country':'ALL','search_lang':'ru' if re.search('[а-яА-Я]',query) else 'en'},timeout=timeout);r.raise_for_status()
            return [{'title':x.get('title'),'url':x.get('url'),'content':x.get('description')} for x in r.json().get('web',{}).get('results',[])],''
        if name=='Google (Serper)':
            r=await client.post('https://google.serper.dev/search',headers={'X-API-KEY':KEYS['serper']},json={'q':scoped,'hl':'ru' if re.search('[а-яА-Я]',query) else 'en','num':count},timeout=timeout);r.raise_for_status()
            return [{'title':x.get('title'),'url':x.get('link'),'content':x.get('snippet')} for x in r.json().get('organic',[])],''
        # Only an administrator-defined trusted SearXNG deployment, never a user URL.
        r=await client.get(os.environ['PLAYNIK_SEARXNG_URL'].rstrip('/')+'/search',params={'q':scoped,'format':'json','language':'ru' if re.search('[а-яА-Я]',query) else 'en'},timeout=timeout);r.raise_for_status()
        return r.json().get('results',[]),''
    names=providers(tavily)
    async def bounded(name):
        try:return name,await asyncio.wait_for(call(name),timeout=14)
        except (Exception,):return name,([], '')
    results=await asyncio.gather(*(bounded(name) for name in names))
    seen=set();merged=[];engines=[];summary=''
    for name,(rows,ans) in results:
        if rows:engines.append(name)
        if name=='Tavily' and isinstance(ans,str):summary=clean_search(ans,3500,multiline=True)
    # Round-robin to preserve independent engines rather than fill with one provider.
    for index in range(count):
        for name,(rows,_) in results:
            if not isinstance(rows,list) or index>=len(rows) or not isinstance(rows[index],dict):continue
            row=rows[index];url=row.get('url')
            if not safe_url(url):continue
            if domains and not any(urlsplit(url).hostname==d or (urlsplit(url).hostname or '').endswith('.'+d) for d in domains):continue
            key=url.split('#',1)[0].rstrip('/')
            if key in seen:continue
            seen.add(key); merged.append({'title':clean_search(row.get('title'),180) or url,'url':url,'content':clean_search(row.get('content') or row.get('raw_content'),1900),'engine':name})
            if len(merged)>=min(12,count*2):return {'results':merged,'answer':summary,'engines':engines}
    return {'results':merged,'answer':summary,'engines':engines}

def sandbox_ready():
    return SANDBOX_ON and os.geteuid()!=0 and bool(shutil.which('podman'))

async def sandbox(code,kind,inputs):
    if not sandbox_ready():raise ValueError('Песочница отключена. Администратор должен установить rootless Podman и образ PLAYNIK.')
    if not isinstance(code,str) or not code.strip() or len(code)>120000:raise ValueError('Не получен полный сценарий Python')
    if sum(len(x[1]) for x in inputs)>OUTPUT_LIMIT:raise ValueError('В песочницу можно передать суммарно до 20 МБ')
    data=json.dumps({'code':code,'kind':kind,'inputs':[{'name':name,'data':base64.b64encode(b).decode()} for name,b in inputs]}).encode()
    name='playnik-job-'+secrets.token_hex(12)
    # No host mounts, no credentials, no network, no Docker socket. No rootful fallback.
    args=['podman','run','--rm','--name',name,'--pull=never','--network=none','--read-only','--cap-drop=ALL','--security-opt=no-new-privileges','--pids-limit=128','--memory=2g','--memory-swap=2g','--cpus=2','--user=10000:10000','--tmpfs=/work:rw,nosuid,nodev,size=160m,mode=1777','--tmpfs=/tmp:rw,nosuid,nodev,size=128m,mode=1777','-i',SANDBOX_IMAGE]
    async with SANDBOX_SEM:
        proc=await asyncio.create_subprocess_exec(*args,env=podman_environment(),stdin=asyncio.subprocess.PIPE,stdout=asyncio.subprocess.PIPE,stderr=asyncio.subprocess.DEVNULL)
        async def feed():
            try:proc.stdin.write(data);await proc.stdin.drain()
            except (BrokenPipeError,ConnectionResetError):pass
            finally:proc.stdin.close()
        async def collect():
            chunks=[];size=0
            while True:
                b=await proc.stdout.read(65536)
                if not b:break
                size+=len(b)
                if size>OUTPUT_LIMIT:raise ValueError('Результат песочницы превышает 20 МБ')
                chunks.append(b)
            return b''.join(chunks)
        writer=asyncio.create_task(feed())
        try:
            raw=await asyncio.wait_for(collect(),timeout=150)
            await asyncio.wait_for(proc.wait(),timeout=10)
            if proc.returncode:raise ValueError('Сценарий не завершился в изолированной среде. Возможно, нет необходимых библиотек или ресурсов.')
        finally:
            writer.cancel()
            if proc.returncode is None:
                try:proc.kill()
                except ProcessLookupError:pass
                await proc.wait()
            # Container may survive a client interruption; explicitly clean it.
            cleanup=await asyncio.create_subprocess_exec('podman','rm','-f',name,env=podman_environment(),stdout=asyncio.subprocess.DEVNULL,stderr=asyncio.subprocess.DEVNULL)
            try:await asyncio.wait_for(cleanup.wait(),timeout=10)
            except TimeoutError:
                cleanup.kill();await cleanup.wait()
    files=[]
    allowed={'.zip','.txt','.md','.csv','.json','.pdf','.docx','.xlsx','.pptx','.png','.jpg','.jpeg','.webp','.svg','.html','.css','.js','.py','.obj','.mtl','.stl','.glb','.gltf','.blend','.ply','.dae','.usdz','.mp4'}
    try:
        with zipfile.ZipFile(io.BytesIO(raw)) as z:
            infos=z.infolist()
            if not 1<=len(infos)<=25 or sum(x.file_size for x in infos)>OUTPUT_LIMIT:raise ValueError('Слишком много результатов')
            for x in infos:
                p=PurePosixPath(x.filename)
                if p.is_absolute() or '..' in p.parts or len(p.parts)!=1 or not re.fullmatch(r'[A-Za-z0-9._-]{1,120}',p.name) or p.suffix.lower() not in allowed or x.is_dir() or (x.external_attr>>16)&0o170000==0o120000:raise ValueError('Недопустимый формат результата')
                files.append((p.name,z.read(x)))
    except zipfile.BadZipFile:raise ValueError('Песочница не вернула архив файлов') from None
    return files

def reader_ready(tavily):
    return bool(tavily or KEYS.get('jina'))

async def read_public(client,url,tavily):
    # Fetch through fixed provider endpoints only, never connect the PLAYNIK server to user-supplied hosts.
    import ipaddress
    if not safe_url(url) or urlsplit(url).scheme!='https':raise ValueError('Нужна публичная HTTPS-ссылка')
    host=urlsplit(url).hostname or ''
    try:
        if not ipaddress.ip_address(host).is_global:raise ValueError('Закрытый адрес')
    except ValueError as ex:
        if str(ex)=='Закрытый адрес':raise
    if '.' not in host or host.endswith(('.local','.internal','.localhost')):raise ValueError('Закрытый адрес')
    if tavily:
        try:
            r=await client.post('https://api.tavily.com/extract',headers={'Authorization':'Bearer '+tavily},json={'urls':[url]},timeout=httpx.Timeout(15,connect=5));r.raise_for_status()
            entries=r.json().get('results',[])
            if entries and entries[0].get('raw_content'):return entries[0]['raw_content'][:42000],'Tavily'
        except (httpx.HTTPError,ValueError,TypeError,KeyError):pass
    if KEYS.get('jina'):
        try:
            r=await client.get('https://r.jina.ai/'+url,headers={'Authorization':'Bearer '+KEYS['jina'],'Accept':'application/json','X-Timeout':'15'},timeout=httpx.Timeout(22,connect=5));r.raise_for_status()
            d=r.json().get('data',{});content=d.get('content')
            if isinstance(content,str) and content.strip():return content[:42000],'Jina Reader'
        except (httpx.HTTPError,ValueError,TypeError,KeyError):pass
    raise ValueError('Публичный текст не получен. Проверьте ссылку и подключение Tavily или Jina Reader.')

def podman_environment():
    env={k:v for k,v in os.environ.items() if k in ('PATH','HOME','USER','LOGNAME','LANG','XDG_RUNTIME_DIR','XDG_CONFIG_HOME','XDG_DATA_HOME','DBUS_SESSION_BUS_ADDRESS','TMPDIR')}
    home=os.getenv('PLAYNIK_PODMAN_HOME')
    if home:
        env.update(HOME=home,XDG_DATA_HOME=home+'/.local/share',XDG_CONFIG_HOME=home+'/.config',XDG_RUNTIME_DIR='/run/user/'+str(os.getuid()))
    return env

# These services expose public web pages, not an authenticated order/booking API.
PARTNERS260={
 'partner_samokat':('Самокат',('samokat.ru',)),
 'lenta':('Лента',('lenta.com',)),
 'partner_megamarket':('Мегамаркет',('megamarket.ru',)),
 'partner_lemanapro':('Лемана ПРО',('lemanapro.ru',)),
 'partner_ozontravel':('Ozon Travel',('travel.ozon.ru','ozon.ru')),
 'partner_trip':('Trip.com',('trip.com',)),
 'events':('Афиша',('afisha.ru','tickets.vk.ru','ticketland.ru','afisha.yandex.ru')),
}
MAIL260={'rambler_mail':('Рамблер/почта','imap.rambler.ru'),
         'mailru_mail':('Mail.ru / VK Workspace','imap.mail.ru')}
NATIVE_UNSUPPORTED260={}

async def native260(client,base,key,model,messages,tools,effort):
    """Read the complete JSON object, not the end of the HTTP connection."""
    payload={'model':model,'messages':messages,'tools':tools,'tool_choice':'auto','stream':False}
    if model.startswith('gpt-6') and effort in ('none','low','medium','high'):payload['reasoning_effort']=effort
    async with client.stream('POST',base+'/chat/completions',headers={'Authorization':'Bearer '+key,'Accept':'application/json','Accept-Encoding':'identity'},json=payload) as r:
        if r.status_code in (400,422):
            raw=(await r.aread())[:8000].decode('utf-8','replace')
            if re.search(r'tool|function.call',raw,re.I):
                return None
        r.raise_for_status()
        buf=''
        async for part in r.aiter_text():
            buf+=part
            if len(buf)>2_000_000:raise ValueError('Ответ модели слишком большой')
            try:obj,_=json.JSONDecoder().raw_decode(buf.lstrip())
            except ValueError:continue
            if isinstance(obj,dict) and isinstance(obj.get('data'),dict):obj=obj['data']
            if not isinstance(obj,dict) or obj.get('error'):raise ValueError('Провайдер отклонил запрос')
            choice=(obj.get('choices') or [{}])[0]
            m=choice.get('message')
            if not isinstance(m,dict) or choice.get('finish_reason') not in (None,'stop','end_turn','completed','tool_calls','function_call'):
                raise ValueError('Модель не завершила ответ')
            return m
        raise ValueError('Провайдер не вернул завершённый JSON')

def mail260(kind,login,password,unread=False,body=False):
    import imaplib,ssl,email
    from email.policy import default
    host=MAIL260[kind][1]
    result=[]
    # No user-controlled host, no SMTP, no mutations.
    with imaplib.IMAP4_SSL(host,993,ssl_context=ssl.create_default_context(),timeout=12) as m:
        m.login(login,password)
        typ,_=m.select('INBOX',readonly=True)
        if typ!='OK':raise ValueError('Не удалось открыть входящие')
        typ,items=m.uid('SEARCH',None,'UNSEEN' if unread else 'ALL')
        if typ!='OK':raise ValueError('Не удалось получить список писем')
        for mid in reversed((items[0] or b'').split()[-5:]):
            query='(BODY.PEEK[]<0.65536>)' if body else '(BODY.PEEK[HEADER.FIELDS (FROM SUBJECT DATE)])'
            typ,rows=m.uid('FETCH',mid,query)
            if typ!='OK':continue
            raw=next((x[1] for x in rows if isinstance(x,tuple) and isinstance(x[1],bytes)),b'')
            if not raw:continue
            msg=email.message_from_bytes(raw,policy=default)
            entry={k.lower():clean_search(str(msg.get(k,'')),500) for k in ('From','Subject','Date')}
            if body:
                part=msg.get_body(preferencelist=('plain','html'))
                if part:
                    try:entry['preview']=clean_search(part.get_content(),2400,True)
                    except (ValueError,TypeError,LookupError):pass
            result.append(entry)
    return result

# Universal remote MCP transport. All endpoint configuration is server-owned.
# User credentials are sent only to the registered resource or its OAuth issuer.
import hashlib, time, socket, ipaddress
from urllib.parse import urlunsplit, urlencode, parse_qsl
from contextlib import asynccontextmanager

MCP261_BUILTIN={
 'partner_samokat':{'name':'Самокат','url':'https://ai.samokat.ru/mcp','mode':'oauth','hosts':['samokat.ru','sber.ru','sberbank.ru','sberid.ru']},
 'lenta':{'name':'Лента','url':'https://mcp.lenta.com/mcp','mode':'public','hosts':['lenta.com']},
 'gis':{'name':'2ГИС','url':'https://mcp-2gis.api.2gis.com/mcp','mode':'key','hosts':['2gis.com','2gis.ru']},
 'mailru_mail':{'name':'Mail.ru / VK Workspace','url':'https://ai.workspace.vk.ru/mcp','mode':'oauth','hosts':['vk.ru','vk.com','mail.ru']},
 'mcp_vkusvill':{'name':'ВкусВилл','url':'https://mcp.vkusvill.ru/mcp','mode':'public','hosts':['vkusvill.ru']},
 'mcp_tutu':{'name':'Туту','url':'https://mcp.tutu.ru/mcp','mode':'public','hosts':['tutu.ru']},
}
def registry261():
    # Administrator can allow additional trusted public HTTPS servers. No user-provided arbitrary destinations.
    registry={k:dict(v) for k,v in MCP261_BUILTIN.items()}
    path=os.getenv('PLAYNIK_MCP_CONFIG','/etc/playnik-mcp.json')
    try:
        from pathlib import Path
        raw=json.loads(Path(path).read_text())
        if not isinstance(raw,dict):return registry
        for key,v in list(raw.items())[:40]:
            if not isinstance(v,dict) or not re.fullmatch(r'(?:mcp_[a-z0-9_]{1,48}|[a-z][a-z0-9_]{1,48})',key):continue
            u=urlsplit(str(v.get('url','')))
            if u.scheme!='https' or not u.hostname or u.username or u.password or u.fragment or u.query or u.port not in (None,443):continue
            hosts=v.get('hosts',[])
            if not isinstance(hosts,list) or any(not isinstance(h,str) or not re.fullmatch(r'[a-z0-9.-]+\.[a-z]{2,}',h) for h in hosts):continue
            mode=v.get('mode','oauth')
            if mode not in ('oauth','public','key','bearer'):continue
            registry[key]={'name':str(v.get('name',key))[:90],'url':u.geturl(),'mode':mode,'hosts':list(set(hosts+[u.hostname])),
                           **{k:str(v[k])[:2048] for k in ('client_id','client_secret','scope','issuer','authorization_endpoint','token_endpoint','registration_endpoint','token_auth_method','resource') if v.get(k)}}
    except (OSError,ValueError,TypeError):pass
    return registry

class MCPError261(ValueError):pass
class MCPAuth261(MCPError261):
    def __init__(self,challenge=''):
        super().__init__('MCP: нужна авторизация или повторное подключение в Плагинах.')
        self.challenge=challenge

async def safe_mcp_url261(url,cfg):
    try:
        u=urlsplit(url); host=(u.hostname or '').lower()
        if u.scheme!='https' or not host or u.username or u.password or u.fragment or u.port not in (None,443):raise ValueError()
        if not any(host==h or host.endswith('.'+h) for h in cfg['hosts']):raise ValueError()
        # Validate trusted domain resolution; no untrusted URL from a model is ever accepted.
        addrs=await asyncio.wait_for(asyncio.get_running_loop().getaddrinfo(host,443,type=socket.SOCK_STREAM),5)
        if not addrs or any(not ipaddress.ip_address(a[4][0]).is_global for a in addrs):raise ValueError()
        return url
    except (OSError,ValueError,TimeoutError):raise MCPError261('MCP: адрес не разрешён политикой безопасности.')

def mcp_client261():
    return httpx.AsyncClient(timeout=httpx.Timeout(30,connect=7),follow_redirects=False,trust_env=False)

async def bounded_json261(client,method,url,cfg,**kwargs):
    await safe_mcp_url261(url,cfg)
    async with client.stream(method,url,**kwargs) as r:
        if r.status_code>=400 or r.is_redirect:raise MCPError261('MCP/OAuth: HTTP '+str(r.status_code))
        data=bytearray()
        async for part in r.aiter_bytes():
            data+=part
            if len(data)>512000:raise MCPError261('MCP: ответ слишком большой.')
        try:v=json.loads(data)
        except (ValueError,TypeError):raise MCPError261('MCP: ожидался JSON.')
        if not isinstance(v,dict):raise MCPError261('MCP: некорректный JSON.')
        return v

class RemoteMCP261:
    def __init__(self,c,cfg,connection):
        self.c=c;self.cfg=cfg;self.connection=connection;self.url=cfg['url'];self.session='';self.version='2025-11-25'
        self.headers={'Accept':'application/json, text/event-stream','Content-Type':'application/json','User-Agent':'PLAYNIK/2.6.1'}
        token=connection.get('access_token')
        if token:self.headers['Authorization']='Bearer '+token
        if connection.get('key'):
            self.url+=(' &'.strip() if '?' in self.url else '?')+urlencode({'key':connection['key']})
    async def rpc(self,method,params=None,notification=False):
        await safe_mcp_url261(self.url,self.cfg)
        req={'jsonrpc':'2.0','method':method}
        if params is not None:req['params']=params
        rid=secrets.token_hex(12)
        if not notification:req['id']=rid
        headers=dict(self.headers)
        if method!='initialize':headers['MCP-Protocol-Version']=self.version
        if self.session:headers['Mcp-Session-Id']=self.session
        async with self.c.stream('POST',self.url,headers=headers,json=req) as r:
            if r.status_code==401:raise MCPAuth261(r.headers.get('www-authenticate','')[:3000])
            if r.status_code>=400 or r.is_redirect:raise MCPError261('MCP: HTTP '+str(r.status_code))
            if method=='initialize':
                session=r.headers.get('mcp-session-id','')
                if session and not re.fullmatch(r'[!-~]{1,512}',session):raise MCPError261('MCP: некорректная сессия')
                self.session=session
            if notification:return {}
            def unpack(obj):
                if not isinstance(obj,dict) or obj.get('id')!=rid:return None
                if obj.get('error'):raise MCPError261('MCP: сервер отклонил действие (код '+str(obj['error'].get('code','?') if isinstance(obj['error'],dict) else '?')[:20]+').')
                result=obj.get('result')
                if not isinstance(result,dict):raise MCPError261('MCP: некорректный результат.')
                return result
            if 'text/event-stream' in r.headers.get('content-type',''):
                data=[];total=0
                async for line in r.aiter_lines():
                    total+=len(line)
                    if total>1_500_000:raise MCPError261('MCP: слишком большой ответ.')
                    if line.startswith('data:'):data.append(line[5:].lstrip())
                    elif not line and data:
                        try:obj=json.loads('\n'.join(data))
                        except ValueError:obj=None
                        data=[]
                        result=unpack(obj)
                        if result is not None:return result
                if data:
                    try:result=unpack(json.loads('\n'.join(data)))
                    except json.JSONDecodeError:result=None
                    if result is not None:return result
            else:
                data=bytearray()
                async for b in r.aiter_bytes():
                    data+=b
                    if len(data)>1_500_000:raise MCPError261('MCP: слишком большой ответ.')
                try:result=unpack(json.loads(data))
                except json.JSONDecodeError:result=None
                if result is not None:return result
            raise MCPError261('MCP: сервер не завершил ответ.')
    async def initialize(self):
        v=await self.rpc('initialize',{'protocolVersion':self.version,'capabilities':{},'clientInfo':{'name':'PLAYNIK','version':'2.6.1'}})
        self.version=v.get('protocolVersion','')
        if self.version not in ('2024-11-05','2025-03-26','2025-06-18','2025-11-25'):raise MCPError261('MCP: несовместимая версия протокола.')
        await self.rpc('notifications/initialized',notification=True)
    async def tools(self):
        out=[];cursor=None;seen=set()
        for _ in range(4):
            r=await self.rpc('tools/list',{'cursor':cursor} if cursor else {})
            for t in r.get('tools',[]):
                if not isinstance(t,dict) or not re.fullmatch(r'[A-Za-z0-9_.:-]{1,128}',str(t.get('name',''))):continue
                schema=t.get('inputSchema',{})
                if not isinstance(schema,dict) or schema.get('type')!='object' or len(json.dumps(schema))>22000:continue
                if t['name'] not in seen:
                    seen.add(t['name']);out.append({'name':t['name'],'description':str(t.get('description',''))[:1000],'inputSchema':schema,'annotations':t.get('annotations',{}) if isinstance(t.get('annotations'),dict) else {}})
                if len(out)>=100:return out
            cursor=r.get('nextCursor')
            if not isinstance(cursor,str) or not cursor:break
        return out
    async def call(self,name,args):
        return await self.rpc('tools/call',{'name':name,'arguments':args})
    async def close(self):
        if self.session:
            try:await asyncio.wait_for(self.c.delete(self.url,headers={**self.headers,'Mcp-Session-Id':self.session,'MCP-Protocol-Version':self.version}),2)
            except Exception:pass

# No automatic execution of changing actions. Only known public read-only operations
# and explicitly approved read-only hints from trusted built-ins are eligible.
def readonly261(kind,tool):
    name=tool['name'].lower()
    if name in {'storefront_product_details','storefront_categories','storefront_stores_list','storefront_product_search','storefront_products_search','vkusvill_product_details','vkusvill_product_search'} and kind in ('lenta','mcp_vkusvill'):return True
    if kind not in ('gis','lenta','mcp_tutu','mcp_vkusvill'):return False
    if tool.get('annotations',{}).get('readOnlyHint') is not True:return False
    if re.search(r'order|book|pay|cart|checkout|send|delete|update|create|add|edit|cancel|reserve|purchase|write|upload|execute|transfer|auth',name):return False
    return bool(re.search(r'(^|[_.-])(search|find|list|get|details|route|schedule|lookup|geo|catalog|availability|prices)([_.-]|$)',name))

def clean_mcp261(value,limit=22000):
    # Drop binary blocks and strip secrets from structured fields. Everything is untrusted data.
    def scrub(x,depth=0):
        if depth>10:return '[Вложенность ограничена]'
        if isinstance(x,dict):
            if x.get('type') in ('image','audio','resource'):return {'type':x.get('type'),'notice':'Вложение не передано'}
            return {str(k)[:150]:scrub(v,depth+1) for k,v in list(x.items())[:100] if not re.search(r'(?i)^(authorization|access[_-]?token|refresh[_-]?token|client[_-]?secret|password|api[_-]?key|session[_-]?id)$',str(k))}
        if isinstance(x,list):return [scrub(v,depth+1) for v in x[:60]]
        if isinstance(x,str):return x[:6000]
        return x
    v=scrub(value)
    encoded=json.dumps(v,ensure_ascii=False)
    return v if len(encoded)<=limit else {'partial':encoded[:limit],'notice':'Ответ ограничен по объёму'}

def origin261(url):
    u=urlsplit(url);return urlunsplit((u.scheme,u.netloc,'','',''))
def wellknown261(issuer,name,append=False):
    u=urlsplit(issuer)
    return origin261(issuer)+(u.path.rstrip('/')+'/.well-known/'+name if append else '/.well-known/'+name+u.path.rstrip('/'))

async def discover_oauth261(c,cfg,redirect,client_id='',client_secret='',scope=''):
    # Query the resource first for RFC 9728 metadata; do not assume GET /mcp is a web page.
    m=RemoteMCP261(c,cfg,{})
    challenge=''
    try:await asyncio.wait_for(m.initialize(),20)
    except MCPAuth261 as ex:challenge=ex.challenge
    except (MCPError261,httpx.HTTPError,TimeoutError):pass
    finally:await m.close()
    match=re.search(r'resource_metadata="([^"]+)"',challenge)
    resource=cfg.get('resource',cfg['url'])
    issuer=cfg.get('issuer','')
    if not issuer:
        candidates=([match.group(1)] if match else [])+[wellknown261(cfg['url'],'oauth-protected-resource'),origin261(cfg['url'])+'/.well-known/oauth-protected-resource']
        for url in dict.fromkeys(candidates):
            try:
                meta=await bounded_json261(c,'GET',url,cfg)
                if meta.get('resource','').rstrip('/')!=resource.rstrip('/'):continue
                servers=meta.get('authorization_servers',[])
                if isinstance(servers,list) and servers:
                    issuer=servers[0];break
            except (MCPError261,httpx.HTTPError,TimeoutError):continue
    issuer=issuer or origin261(cfg['url'])
    await safe_mcp_url261(issuer,cfg)
    meta={}
    for url in dict.fromkeys([wellknown261(issuer,'oauth-authorization-server'),wellknown261(issuer,'openid-configuration'),wellknown261(issuer,'openid-configuration',True)]):
        try:
            candidate=await bounded_json261(c,'GET',url,cfg)
            if str(candidate.get('issuer','')).rstrip('/')==issuer.rstrip('/'):meta=candidate;break
        except (MCPError261,httpx.HTTPError,TimeoutError):continue
    auth=cfg.get('authorization_endpoint') or meta.get('authorization_endpoint')
    token=cfg.get('token_endpoint') or meta.get('token_endpoint')
    registration=cfg.get('registration_endpoint') or meta.get('registration_endpoint')
    if not auth or not token:raise MCPError261('OAuth: не удалось обнаружить адреса авторизации. Нужна документация сервиса и настройка администратором.')
    await safe_mcp_url261(auth,cfg);await safe_mcp_url261(token,cfg)
    methods=meta.get('code_challenge_methods_supported')
    if isinstance(methods,list) and 'S256' not in methods:raise MCPError261('OAuth: сервер не поддерживает PKCE S256.')
    cid=client_id or cfg.get('client_id','');secret=client_secret or cfg.get('client_secret','')
    method=cfg.get('token_auth_method','client_secret_post' if secret else 'none')
    if not cid:
        if not registration:raise MCPError261('OAuth: требуется зарегистрированный client_id. Получите его у сервиса.')
        info=await bounded_json261(c,'POST',registration,cfg,json={'client_name':'PLAYNIK','redirect_uris':[redirect],'grant_types':['authorization_code','refresh_token'],'response_types':['code'],'token_endpoint_auth_method':'none'})
        cid=info.get('client_id');secret=info.get('client_secret','');method=info.get('token_endpoint_auth_method','client_secret_post' if secret else 'none')
    if not isinstance(cid,str) or not cid or method not in ('none','client_secret_post','client_secret_basic'):raise MCPError261('OAuth: неподдерживаемый тип клиента.')
    verifier=secrets.token_urlsafe(64);state=secrets.token_urlsafe(32)
    challenge64=base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).decode().rstrip('=')
    authparams={'response_type':'code','client_id':cid,'redirect_uri':redirect,'state':state,'code_challenge':challenge64,'code_challenge_method':'S256','resource':resource}
    scope=scope or cfg.get('scope','')
    if scope:authparams['scope']=scope
    u=urlsplit(auth);url=urlunsplit((u.scheme,u.netloc,u.path,urlencode(parse_qsl(u.query)+list(authparams.items())),u.fragment))
    return state,url,{'client_id':cid,'client_secret':secret,'auth_method':method,'token_endpoint':token,'issuer':issuer,'resource':resource,'verifier':verifier,'redirect_uri':redirect}

async def token261(c,cfg,info,data):
    endpoint=info['token_endpoint'];params={**data,'resource':info['resource']}
    method=info['auth_method'];auth=None
    if method=='client_secret_basic':auth=(info['client_id'],info['client_secret'])
    else:
        params['client_id']=info['client_id']
        if method=='client_secret_post':params['client_secret']=info['client_secret']
    result=await bounded_json261(c,'POST',endpoint,cfg,data=params,auth=auth)
    access=result.get('access_token')
    if not isinstance(access,str) or not re.fullmatch(r'[!-~]{1,16384}',access):raise MCPError261('OAuth: сервер не вернул действительный access token.')
    if str(result.get('token_type','Bearer')).lower()!='bearer':raise MCPError261('OAuth: неподдерживаемый токен.')
    out={k:v for k,v in info.items() if k not in ('verifier','redirect_uri')}
    out['mode']='oauth';out['access_token']=access
    if result.get('refresh_token'):out['refresh_token']=str(result['refresh_token'])[:16384]
    out['expires']=int(time.time())+max(0,min(int(result.get('expires_in',3600)),86400*365))
    return out
