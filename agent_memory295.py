"""Owner-scoped, bounded lexical retrieval from PLAYNIK chat history."""
import json,re
from datetime import datetime,timezone

STOP=set('что как где кто когда почему зачем про для мне меня мой моя мои мою моих у нас наш наше там тут это этой этот эти того такое так же был была было были мы вы они он она его ее её их из на по ко до от не да нет и или но а с со в во к за о об ли ли бы уже ещё еще пожалуйста сделай создай найди покажи открой напомни вспомни возьми посмотри расскажи прошлый прошлом прошлой предыдущий предыдущем предыдущей другом другой других старый старом чат чаты чате чатах переписка переписке история истории вчера недавно раньше ранее сейчас последний последнем последнюю продолжи продолжить выше все весь всё'.split())
SECRET=re.compile(r'(?i)\b(?:bearer\s+|(?:api[_ -]?key|password|пароль|токен|секрет|ключ\s+api)\s*[:=]\s*)[^\s,;]{6,}')
KEY=re.compile(r'\b(?:sk-[A-Za-z0-9_-]{12,}|eyJ[A-Za-z0-9_.-]{25,})\b')
MARK=re.compile(r'\[(?:image|result19|mcp261):[a-f0-9]{32}(?::[^\]]+)?\]')
ASSET=re.compile(r'\[(?:image|result19):([a-f0-9]{32})(?::[^\]]+)?\]')
def clean(s,limit):
 s=MARK.sub(' [файл] ',str(s or ''))
 return KEY.sub('[секрет скрыт]',SECRET.sub('[секрет скрыт]',s))[:limit]
def terms(query):
 out=[]
 for t in re.findall(r'[\w-]{3,48}',str(query).casefold().replace('ё','е')):
  if t in STOP or t.isdigit() or re.fullmatch(r'[a-f0-9]{20,}',t):continue
  # Approximate Russian inflections without a separate NLP dependency.
  if re.fullmatch(r'[а-я]{6,}',t):
   t=re.sub(r'(?:иями|ями|ами|ого|ему|ому|ыми|ими|ение|ения|ами|ах|ях|ов|ев|ой|ая|ое|ую|ые|ый|ий|ей|ом|ем|ы|и|а|я|у|ю|е|о)$','',t)
  if len(t)>=3 and t not in out:out.append(t)
  if len(out)==7:break
 return out
def explicit_history(q):
 return bool(re.search(r'(?i)\b(?:в\s+(?:другом|прошлом|предыдущем|старом|том)\s+чате|по\s+(?:всем|другим|прошлым)\s+чатам|из\s+(?:другого|прошлого|предыдущего)\s+чата|истори[ияю]\s+(?:чатов|переписки)|прошл(?:ая|ой|ую)\s+переписк|как\s+мы\s+(?:делали|обсуждали)|что\s+мы\s+(?:обсуждали|делали)|(?:вспомни|помнишь|найди).{0,55}(?:раньше|ранее|вчера|в чате|переписк))',str(q)))
def history_rows(connection,owner,chat,query,scope='all',recent=False,exclude_mid=-1):
 ts=terms(query)
 scope_sql={'all':'','other':' AND c.id<>?','current':' AND c.id=?'}[scope]
 tail=[owner]+([chat] if scope!='all' else [])+[exclude_mid]
 if ts:
  # Score only owned messages; bounded excerpts are returned, never full conversations.
  hay="replace(casefold20(c.title || ' ' || substr(m.content,1,24000)),'ё','е')"
  score='+'.join('CASE WHEN instr('+hay+',?)>0 THEN 1 ELSE 0 END' for _ in ts)
  sql=f"""SELECT * FROM (
   SELECT m.id,m.chat_id,m.role,m.content,m.created,c.title,inp.ids AS input_ids,({score}) AS score
   FROM chats c JOIN messages m ON m.chat_id=c.id LEFT JOIN inputs24 inp ON inp.mid=m.id
   WHERE c.user_id=? {scope_sql} AND m.id<>? AND m.role IN ('user','assistant')
  ) WHERE score>0 ORDER BY score DESC,created DESC,id DESC LIMIT 8"""
  return [dict(r) for r in connection.execute(sql,ts+tail)]
 if not recent:return []
 sql=f"""SELECT m.id,m.chat_id,m.role,m.content,m.created,c.title,inp.ids AS input_ids,0 AS score
 FROM chats c JOIN messages m ON m.chat_id=c.id LEFT JOIN inputs24 inp ON inp.mid=m.id
 WHERE c.user_id=? {scope_sql} AND m.id<>? AND m.role IN ('user','assistant')
 ORDER BY m.created DESC,m.id DESC LIMIT 8"""
 return [dict(r) for r in connection.execute(sql,tail)]
def memories(connection,owner,chat,query,scope='all',recent=False,exclude_mid=-1):
 out=[];used=set()
 for r in history_rows(connection,owner,chat,query,scope,recent,exclude_mid):
  ids=[]
  # Include matching message attachments and actual artifacts only; ownership checked again below.
  if r['input_ids']:
   try:ids.extend(json.loads(r['input_ids']))
   except (TypeError,ValueError):pass
  if r['role']=='assistant':ids.extend(ASSET.findall(r['content'] or ''))
  # Adjacent input and output may be on neighbouring messages of the same chat.
  for q in (
   "SELECT m.role,m.content,inp.ids FROM messages m JOIN chats c ON c.id=m.chat_id LEFT JOIN inputs24 inp ON inp.mid=m.id WHERE c.user_id=? AND m.chat_id=? AND m.id<? ORDER BY m.id DESC LIMIT 1",
   "SELECT m.role,m.content,inp.ids FROM messages m JOIN chats c ON c.id=m.chat_id LEFT JOIN inputs24 inp ON inp.mid=m.id WHERE c.user_id=? AND m.chat_id=? AND m.id>? ORDER BY m.id ASC LIMIT 1"):
   row=connection.execute(q,(owner,r['chat_id'],r['id'])).fetchone()
   if not row or row['role']==r['role']:continue
   if row['role']=='assistant':ids.extend(ASSET.findall(row['content'] or ''))
   elif row['ids']:
    try:ids.extend(json.loads(row['ids']))
    except (TypeError,ValueError):pass
  fs=[]
  for fid in dict.fromkeys(x for x in ids if isinstance(x,str) and re.fullmatch('[a-f0-9]{32}',x)):
   if len(fs)>=6:break
   f=connection.execute('SELECT * FROM files WHERE id=? AND user_id=?',(fid,owner)).fetchone()
   if f:fs.append(dict(f))
  date=datetime.fromtimestamp(r['created'] or 0,timezone.utc).strftime('%Y-%m-%d')
  out.append({'chat':clean(r['title'],120),'same_chat':r['chat_id']==chat,'date_utc':date,'role':r['role'],'excerpt':clean(r['content'],1400),'files':fs})
 return out
