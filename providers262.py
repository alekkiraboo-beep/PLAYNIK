"""PLAYNIK text routing. No credentials in catalog or responses."""
import asyncio, json, time, logging
import httpx
log=logging.getLogger('playnik.providers')
DEEP='kie:deepseek-v4-1-flash'
GPT={'gpt-6-1-sol':'GPT-6.1 Sol','gpt-6-luna':'GPT-6 Luna','gpt-6-1-terra':'GPT-6.1 Terra','gpt-6-2-sol':'GPT-6.2 Sol'}
KIE_GPT=set(GPT)-{'gpt-6-luna'}
cooldowns={}
class ProviderError(Exception):
 def __init__(self,message,code=0,retry=True):
  super().__init__(message);self.code=code;self.retry=retry
def reset():cooldowns.clear()
def paths(model,kie,arena):
 if model==DEEP:return ['kie'] if kie else []
 if model not in GPT:return []
 return (['kie'] if kie and model in KIE_GPT else [])+(['coarena'] if arena else [])
def catalog(kie,arena):
 rows=[]
 if kie:rows.append({'id':DEEP,'name':'DeepSeek V4.1 Flash','family':'Kie AI','providers':['kie'],'default':True})
 for model,name in GPT.items():
  p=paths(model,kie,arena)
  if p:rows.append({'id':model,'name':name,'family':'Kie AI / Coarena' if len(p)>1 else 'Kie AI' if p[0]=='kie' else 'Coarena','providers':p,'default':not kie and model=='gpt-6-2-sol'})
 return rows
def available(model,kie,arena):return bool(paths(model,kie,arena))
def provider_label(model,kie,arena):return ' → '.join('Kie AI' if p=='kie' else 'Coarena' for p in paths(model,kie,arena))+' / '+(GPT.get(model) or 'DeepSeek V4.1 Flash')
def as_input(messages):
 result=[]
 for m in messages:
  content=m.get('content')
  if isinstance(content,list):
   content=[{'type':'input_text','text':x['text']} if x.get('type')=='text' else {'type':'input_image','image_url':x['image_url']['url']} for x in content if x.get('type') in ('text','image_url')]
  result.append({'role':m['role'],'content':content})
 return result
def error(code):
 try:code=int(code)
 except (TypeError,ValueError):code=0
 return ProviderError('Kie AI: '+{400:'некорректные параметры',401:'ключ отклонён',402:'недостаточно кредитов',403:'нет доступа',404:'модель недоступна',410:'модель снята с API',413:'слишком большой запрос',422:'некорректные параметры',429:'лимит запросов'}.get(code,'сервис не завершил запрос')+(' (HTTP/API '+str(code)+')' if code else ''),code,code not in (400,413,415,422))
def unwrap(v):
 if not isinstance(v,dict):raise error(0)
 if v.get('code',200) not in (200,'200'):raise error(v['code'])
 if v.get('error'):
  e=v['error'];raise error(e.get('code',0) if isinstance(e,dict) else 0)
 if isinstance(v.get('data'),dict):return unwrap(v['data'])
 return v
def output(v):
 v=unwrap(v)
 if v.get('status') in ('failed','incomplete','cancelled') or v.get('incomplete_details'):raise error(0)
 out=v.get('output_text') or ''.join(t.get('text','') for x in v.get('output',[]) if isinstance(x,dict) and x.get('type') in ('message',None) for t in (x.get('content') or []) if isinstance(t,dict) and t.get('type')=='output_text' and isinstance(t.get('text'),str))
 if not isinstance(out,str) or not out.strip() or len(out)>400000:raise ProviderError('Kie AI: пустой, незавершённый или слишком большой ответ')
 return out.strip()
async def read_response(r):
 # Return as soon as JSON/terminal SSE arrives; proxies may keep connections open.
 buf='';deltas=[];decoder=json.JSONDecoder();sse=False;size=0;event=[]
 def consume(lines):
  raw='\n'.join(lines)
  if not raw or raw=='[DONE]':return None
  v=unwrap(json.loads(raw));typ=v.get('type','')
  if typ=='response.output_text.delta':
   delta=v.get('delta','')
   if isinstance(delta,str):deltas.append(delta)
  elif typ=='response.completed':
   res=v.get('response',{})
   try:return output(res)
   except ProviderError:
    if res.get('status')=='completed' and deltas:return output({'output_text':''.join(deltas)})
    raise
  elif typ in ('error','response.failed','response.incomplete','response.cancelled'):raise error(0)
  elif 'output' in v or 'output_text' in v:return output(v)
  return None
 async for chunk in r.aiter_text():
  size+=len(chunk)
  if size>8000000:raise ProviderError('Kie AI: слишком большой ответ')
  buf+=chunk
  if not sse:
   buf=buf.lstrip('\ufeff \t\r\n')
   if not buf:continue
   if buf.startswith('{'):
    try:v,_=decoder.raw_decode(buf)
    except ValueError:continue
    return output(v)
   if buf.startswith(('data:','event:',':','id:')):sse=True
   elif len(buf)<7:continue
   else:raise ProviderError('Kie AI: неизвестный формат ответа')
  while '\n' in buf:
   line,buf=buf.split('\n',1);line=line.rstrip('\r')
   if line.startswith('data:'):event.append(line[5:].lstrip())
   elif not line and event:
    result=consume(event);event=[]
    if result:return result
 if sse:
  if buf.startswith('data:'):event.append(buf[5:].lstrip())
  if event:
   result=consume(event)
   if result:return result
 raise ProviderError('Kie AI: поток оборвался до завершения')
async def kie_complete(c,model,messages,key,effort='auto',stream=False):
 endpoint='https://api.kie.ai/'+('openai' if model==DEEP else 'codex')+'/v1/responses'
 b={'model':model[4:] if model==DEEP else model,'input':as_input(messages),'stream':stream}
 level=('none' if model==DEEP else 'low') if effort=='none' else ('low' if effort=='auto' else effort)
 if level in ('none','low','medium','high'):b['reasoning']={'effort':level}
 async with c.stream('POST',endpoint,headers={'Authorization':'Bearer '+key,'Accept':'application/json, text/event-stream','Accept-Encoding':'identity'},json=b,timeout=httpx.Timeout(70,connect=6,pool=10),follow_redirects=False) as r:
  if r.status_code>=400:raise error(r.status_code)
  return await read_response(r)
async def complete(c,model,messages,kie,arena,arena_fn,effort='auto',stream=False,on_delta=None):
 choices=paths(model,kie,arena)
 if not choices:raise ProviderError('Для выбранной модели не подключён доступный API',retry=False)
 ready=[p for p in choices if cooldowns.get((p,model),0)<=time.monotonic()]
 if not ready:raise ProviderError('Провайдер временно недоступен. Повторите немного позже.')
 last=None
 for p in ready:
  try:
   async with asyncio.timeout(75):
    if p=='kie':out=await kie_complete(c,model,messages,kie,effort,stream)
    else:out=await arena_fn(c,model,messages,effort,stream,None)
   cooldowns.pop((p,model),None)
   log.info('Text model=%s provider=%s completed',model,p)
   if on_delta:on_delta(out)
   return out
  except (ProviderError,httpx.HTTPError,TimeoutError,ValueError) as ex:
   last=ex
   retry=getattr(ex,'retry',True)
   if isinstance(ex,httpx.HTTPStatusError) and ex.response.status_code in (400,413,415,422):retry=False
   if not retry:break
   cooldowns[(p,model)]=time.monotonic()+25
   log.warning('Text model=%s provider=%s failed: %s',model,p,type(ex).__name__)
 if isinstance(last,ProviderError):raise last
 raise ProviderError('Модель не завершила ответ: '+type(last).__name__) from None
