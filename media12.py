"""Kie adapter: one paid task, typed stage errors, bounded polling and downloads."""
import os, asyncio, json, io, secrets, time, httpx, logging, re, base64
from urllib.parse import urlsplit, urljoin
from PIL import Image, ImageOps

KEY=os.getenv('KIE_API_KEY','')
GIS=os.getenv('DGIS_API_KEY','')
MODES={'draw':'gpt-image-2-text-to-image','edit':'gpt-image-2-image-to-image','vision':'gemini-3-7-flash-openai'}
API='https://api.kie.ai/'
JOBS=API+'api/v1/jobs/'
UPLOAD='https://kieai.redpandaai.co/api/file-stream-upload'
log=logging.getLogger('playnik.kie')
class KieError(Exception):
 def __init__(self,message,stage='',code=None,retryable=False):
  super().__init__(message)
  self.stage=stage;self.code=code;self.retryable=retryable

def error(code):
 return 'Kie AI: '+{'400':'Некорректные параметры','401':'Ключ отклонён','402':'Недостаточно кредитов','403':'Нет доступа к модели','404':'Модель или задание недоступны','413':'Слишком большой файл','422':'Проверьте параметры изображения или ID задания','429':'Превышен лимит запросов','500':'Внутренняя ошибка сервиса','503':'Сервис временно недоступен','504':'Время ожидания провайдера истекло'}.get(str(code),'Ошибка запроса')+' ('+str(code)[:8]+')'

def open_image(data):
 with Image.open(io.BytesIO(data)) as im:
  if im.format not in ('JPEG','PNG','WEBP','GIF','BMP','TIFF','AVIF','HEIF') or im.width*im.height>25000000:
   raise KieError('Неподдерживаемое изображение или размер больше 25 Мп')
  im=ImageOps.exif_transpose(im);im.thumbnail((3072,3072))
  return im.convert('RGBA' if 'A' in im.getbands() or 'transparency' in im.info else 'RGB')

def convert(data):
 im=open_image(data)
 out=io.BytesIO();im.save(out,'WEBP',quality=94)
 return out.getvalue()

def upload_image(data):
 # Keep photographic input JPEG and alpha input PNG; no unnecessary WebP conversion.
 try:im=open_image(data)
 except KieError:raise
 except (OSError,ValueError,TypeError) as ex:raise KieError('Исходное изображение не удалось прочитать. Проверьте JPG/PNG.') from ex
 alpha=im.mode=='RGBA';fmt='PNG' if alpha else 'JPEG';ext='png' if alpha else 'jpg';mime='image/png' if alpha else 'image/jpeg'
 for bound in (3072,2048,1536,1280):
  if max(im.size)>bound:im.thumbnail((bound,bound),Image.Resampling.LANCZOS)
  out=io.BytesIO()
  if alpha:im.save(out,fmt,optimize=False)
  else:im.save(out,fmt,quality=94,optimize=True)
  raw=out.getvalue()
  if len(raw)<=8*1024*1024:return raw,ext,mime
 raise KieError('Изображение слишком большое для Kie')

def text_content(value):
 if isinstance(value,str):return value
 if isinstance(value,list):
  return ''.join(x.get('text','') for x in value if isinstance(x,dict) and x.get('type') in ('text','output_text') and isinstance(x.get('text'),str))
 return ''

def numeric_code(value):
 return str(value)[:8] if str(value).isdigit() else 'unknown'

def transient(code):
 return str(code) in ('408','425','429','500','502','503','504')

def unwrap(value):
 if not isinstance(value,dict):raise KieError('Kie вернул неожиданный формат ответа')
 code=value.get('code',200)
 if code not in (200,'200'):raise KieError(error(numeric_code(code)),code=numeric_code(code),retryable=transient(code))
 if value.get('error') or value.get('success') is False:raise KieError('Kie отклонил запрос')
 return value.get('data') if isinstance(value.get('data'),dict) else value

async def read_json(response,stage):
 # Decode JSON as soon as the complete object is present rather than waiting
 # indefinitely for a proxy to close an already successful response.
 dec=json.JSONDecoder();buf=''
 async for chunk in response.aiter_text():
  buf+=chunk
  if len(buf)>4000000:raise KieError('Kie AI · '+stage+': слишком большой ответ.',stage)
  buf=buf.lstrip('\ufeff \r\n\t')
  if not buf:continue
  if not buf.startswith('{'):raise KieError('Kie AI · '+stage+': получен не JSON (HTTP '+str(response.status_code)+').',stage,retryable=True)
  try:obj,end=dec.raw_decode(buf)
  except json.JSONDecodeError:continue
  if not isinstance(obj,dict):break
  return obj
 raise KieError('Kie AI · '+stage+': незавершённый JSON-ответ.',stage,retryable=True)

async def request(c,url,payload=None,params=None,timeout=35,*,files=None,form=None,stage='API',scalar=False):
 if not KEY:raise KieError('Kie AI: ключ не настроен',stage)
 opts={'params':params,'headers':{'Authorization':'Bearer '+KEY,'Accept':'application/json','Accept-Encoding':'identity'},'timeout':httpx.Timeout(timeout,connect=min(10,timeout)),'follow_redirects':False}
 if files is not None:opts.update(files=files,data=form or {})
 elif payload is not None:opts['json']=payload
 started=time.monotonic()
 try:
  async with c.stream('POST' if payload is not None or files is not None else 'GET',url,**opts) as r:
   log.info('Kie stage=%s HTTP=%s elapsed=%.2fs content_type=%s',stage,r.status_code,time.monotonic()-started,r.headers.get('content-type','')[:80])
   if not 200<=r.status_code<300:
    raise KieError(error(r.status_code)+' · '+stage,stage,r.status_code,transient(r.status_code))
   data=await read_json(r,stage)
   code=data.get('code',200)
   if code not in (200,'200'):raise KieError(error(numeric_code(code))+' · '+stage,stage,numeric_code(code),transient(code))
   if data.get('success') is False or data.get('error'):raise KieError('Kie AI · '+stage+': сервер отклонил запрос.',stage)
   if scalar:return data.get('data')
   return unwrap(data)
 except httpx.TimeoutException as ex:
  log.warning('Kie stage=%s transport=%s elapsed=%.2fs',stage,type(ex).__name__,time.monotonic()-started)
  raise KieError('Kie AI · '+stage+': время ожидания истекло ('+type(ex).__name__+').',stage,retryable=True) from None
 except httpx.HTTPError as ex:
  log.warning('Kie stage=%s transport=%s elapsed=%.2fs',stage,type(ex).__name__,time.monotonic()-started)
  raise KieError('Kie AI · '+stage+': ошибка соединения ('+type(ex).__name__+').',stage,retryable=True) from None

async def upload(c,data,url_provider=None):
 raw,ext,mime=await asyncio.to_thread(upload_image,data)
 def validate(result):
  url=result.get('downloadUrl') or result.get('fileUrl')
  if not isinstance(url,str) or not valid_url(url):raise KieError('Kie AI · загрузка исходника: сервер не вернул разрешённую HTTPS-ссылку.')
  return url
 name=secrets.token_hex(16)+'.'+ext
 try:
  result=await request(c,UPLOAD,files={'file':(name,raw,mime)},form={'uploadPath':'playnik','fileName':name},timeout=25,stage='загрузка исходника multipart')
  return validate(result)
 except KieError as first:
  if not first.retryable:raise
  log.warning('Kie multipart transfer failed; trying alternate upload')
  last=first
 # For a file already in private S3, let Kie fetch that one authorised object.
 # This avoids re-sending a large request body through the VDS.
 if url_provider is not None:
  try:
   signed=await url_provider(mime)
   if signed:
    private_url,original_ext=signed
    result=await request(c,'https://kieai.redpandaai.co/api/file-url-upload',{'fileUrl':private_url,'uploadPath':'playnik','fileName':secrets.token_hex(16)+'.'+original_ext},timeout=25,stage='импорт исходника из S3')
    return validate(result)
  except KieError as ex:
   last=ex
   if str(ex.code) in ('401','402','403','429'):raise
  except (OSError,ValueError,TypeError):
   log.warning('Kie S3 alternate transfer unavailable')
 # Base64 is a separate, documented free file upload path. It uses the same
 # pixels, with reduced size only when the transient failure needs a smaller transfer.
 try:
  result=await request(c,'https://kieai.redpandaai.co/api/file-base64-upload',{'base64Data':'data:'+mime+';base64,'+base64.b64encode(raw).decode('ascii'),'uploadPath':'playnik','fileName':secrets.token_hex(16)+'.'+ext},timeout=25,stage='резервная загрузка исходника Base64')
  return validate(result)
 except KieError as ex:
  raise KieError(str(ex)+' Основной способ загрузки тоже не сработал. Задание генерации не создано.',ex.stage,ex.code,ex.retryable) from None

def valid_url(url):
 try:
  u=urlsplit(url); host=(u.hostname or '').lower()
  return u.scheme=='https' and not u.username and not u.password and u.port in (None,443) and any(host==x or host.endswith('.'+x) for x in ('aiquickdraw.com','kie.ai','redpandaai.co','tempfile.ai','kieai.com','kieai.net','kieusercontent.com'))
 except (ValueError,TypeError):return False

async def download_once(c,url,tid):
 for _ in range(5):
  if not valid_url(url):raise KieError('Kie AI: адрес скачивания не разрешён. ID '+tid)
  async with c.stream('GET',url,timeout=httpx.Timeout(45,connect=10),follow_redirects=False,headers={'Accept':'image/*, application/octet-stream','Accept-Encoding':'identity'}) as r:
   if r.status_code in (301,302,303,307,308):
    url=urljoin(url,r.headers.get('location',''));continue
   if not 200<=r.status_code<300:raise KieError('Kie AI: скачивание (HTTP '+str(r.status_code)+'). ID '+tid)
   data=bytearray();length=r.headers.get('content-length','')
   if length.isdigit() and int(length)>20971520:raise KieError('Результат больше 20 МБ. ID '+tid)
   async for b in r.aiter_bytes():
    data.extend(b)
    if len(data)>20971520:raise KieError('Результат больше 20 МБ. ID '+tid)
   try:return await asyncio.to_thread(convert,bytes(data))
   except (OSError,ValueError,KieError):raise KieError('Kie вернул нечитаемый файл. ID '+tid) from None
 raise KieError('Слишком много перенаправлений результата. ID '+tid)

async def download(c,url,tid):
 try:return await download_once(c,url,tid)
 except (httpx.HTTPError,KieError) as ex:
  log.warning('Kie download task=%s first_failure=%s',tid,type(ex).__name__)
 # Ask the provider for a fresh temporary link; does not create another image.
 try:
  fresh=await request(c,API+'api/v1/common/download-url',{'url':url},timeout=20,stage='получение ссылки результата',scalar=True)
  if not isinstance(fresh,str) or not valid_url(fresh):raise KieError('Kie AI: новая ссылка результата не разрешена.')
  return await download_once(c,fresh,tid)
 except (httpx.HTTPError,KieError) as ex:
  detail=str(ex) if isinstance(ex,KieError) else type(ex).__name__
  raise KieError('Изображение создано, но скачать результат не удалось. '+detail+' ID '+tid+'. Проверьте историю заданий Kie перед повторной генерацией.') from None

def clean_code(x):
 return re.sub(r'[^A-Za-z0-9._:-]','',str(x or ''))[:120]

async def process(c,mode,prompt,src,ratio,model):
 if mode not in MODES or model!=MODES[mode]:raise KieError('Неизвестный режим Kie AI')
 if not KEY:raise KieError('Kie AI: ключ не настроен')
 args={'prompt':prompt}
 if src:
  sources=src if isinstance(src,list) else [src]
  if not 1<=len(sources)<=16:raise KieError('Нужно от 1 до 16 исходных изображений.')
  links=[]
  for n,item in enumerate(sources,1):
   yield 'status','Подготавливаю фото '+str(n)+' из '+str(len(sources))
   provider=None
   if callable(item):raw,provider=await item()
   else:raw=item
   yield 'status','Загружаю фото '+str(n)+' из '+str(len(sources))+' · Kie AI'
   try:
    links.append(await upload(c,raw,provider))
   except KieError as ex:
    raise KieError('Фото '+str(n)+' из '+str(len(sources))+': '+str(ex),ex.stage,ex.code,ex.retryable) from None
  if mode=='vision':
   yield 'status','Анализирую изображения · Gemini'
   d=await request(c,API+MODES[mode]+'/v1/chat/completions',{'messages':[{'role':'user','content':[{'type':'text','text':prompt+' Ответь без эмодзи.'}]+[{'type':'image_url','image_url':{'url':link}} for link in links]}],'stream':False,'reasoning_effort':'low','include_thoughts':False},timeout=75,stage='анализ фотографий')
   choices=d.get('choices') or []
   answer=text_content(choices[0].get('message',{}).get('content')) if choices and isinstance(choices[0],dict) else ''
   if not answer.strip():raise KieError('Kie AI: зрительная модель не вернула текст')
   yield 'answer',answer;return
  args['input_urls']=links
 if mode=='vision' or (mode=='edit' and not src):raise KieError('Для этой операции нужен исходный файл')
 args['aspect_ratio']=ratio if ratio in ('auto','1:1','4:3','3:4','9:16','16:9','3:2','2:3') else 'auto'
 yield 'status','Отправляю задание в GPT Image 2'
 try:task=await request(c,JOBS+'createTask',{'model':model,'input':args},stage='создание задания')
 except KieError as ex:
  if ex.retryable:raise KieError(str(ex)+' Задание могло быть принято. Проверьте историю Kie до повторной отправки.') from None
  raise
 tid=clean_code(task.get('taskId'))
 if not tid:raise KieError('Kie не вернул идентификатор задания. Не отправляйте повторно без проверки истории Kie.')
 log.info('Kie accepted task=%s model=%s',tid,model)
 yield 'status','Задание принято · ID '+tid
 deadline=time.monotonic()+360
 failures=0;delay=3
 while time.monotonic()<deadline:
  await asyncio.sleep(min(delay,max(0,deadline-time.monotonic())))
  try:
   d=await request(c,JOBS+'recordInfo',params={'taskId':tid},timeout=20,stage='статус задания')
   failures=0
  except KieError as ex:
   failures+=1
   if not ex.retryable or failures>=3:raise KieError(str(ex)+' ID '+tid+'. Проверьте историю заданий перед повтором.') from None
   yield 'status','Восстанавливаю получение статуса · ID '+tid
   delay=min(delay+2,9);continue
  state=str(d.get('state','')).lower()
  if state in ('fail','failed','error','cancelled','canceled'):raise KieError('Kie не выполнил задание. Код '+(clean_code(d.get('failCode')) or 'не указан')+'. ID '+tid)
  if state not in ('success','succeeded','completed'):
   label={'waiting':'В очереди','queuing':'В очереди','generating':'Генерирую изображение'}.get(state,'Ожидаю результат')
   progress=d.get('progress')
   if isinstance(progress,(int,float)) and not isinstance(progress,bool) and 0<=progress<=100:label+=' · '+str(int(progress))+'%'
   yield 'status',label+' · Kie AI · ID '+tid
   delay=min(delay+1,8);continue
  result=d.get('resultJson') or d.get('result') or {}
  try:
   result=json.loads(result) if isinstance(result,str) else result
   urls=result.get('resultUrls') or result.get('urls') or []
   url=urls[0]
   if not isinstance(url,str) or not url.startswith('https://'):raise ValueError()
  except (ValueError,TypeError,KeyError,IndexError,AttributeError):raise KieError('Kie завершил задание без ссылки на результат. ID '+tid) from None
  yield 'status','Скачиваю изображение · ID '+tid
  yield 'picture',await download(c,url,tid);return
 raise KieError('Истекло ожидание Kie. Проверьте задание перед повтором: '+tid)
