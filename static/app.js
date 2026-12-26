const $=s=>document.querySelector(s), app=$('#app'), overlay=$('#overlay');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let favOnly23=false;
const paths={branch23:'<path d="M6 4v16M6 15c7 0 12-1 12-8m-4 3 4-4 4 4"/><circle cx="6" cy="4" r="2"/>',fav23:'<path d="M6 4h12v17l-6-4-6 4z"/>',saved23:'<path fill="currentColor" d="M6 4h12v17l-6-4-6 4z"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/>',panel:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',folder:'<path d="M3 7h7l2 2h9l-2 10H3zM3 7V5h7l2 2h7v2"/>',bot:'<rect x="4" y="7" width="16" height="13" rx="3"/><path d="M12 3v4M9 12v2m6-2v2M9 17h6M2 12v4m20-4v4"/>',book:'<path d="M12 6v14M3 5q5-2 9 2 4-4 9-2v13q-5-2-9 2-4-4-9-2z"/>',plug:'<path d="M9 3v6m6-6v6M7 9h10v3a5 5 0 0 1-10 0zM12 17v4"/>',plus:'<path d="M12 5v14M5 12h14"/>',more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="m12 2 2 3 4 0 1 4 3 3-3 3-1 4-4 0-2 3-2-3-4 0-1-4-3-3 3-3 1-4h4z"/>',tasks:'<path d="m3 6 2 2 4-4m3 3h9M3 13l2 2 4-4m3 3h9M3 20h6m3 0h9"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',bell:'<path d="M5 17h14l-2-3V9a5 5 0 0 0-10 0v5zM10 20h4"/>',edit:'<path d="m4 20 4-1L20 7l-4-4L4 15zM13 6l4 4"/>',trash:'<path d="M4 6h16M9 6V3h6v3m3 0-1 15H7L6 6m4 4v7m4-7v7"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/>',shield:'<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6zM9 12l2 2 4-4"/>',mic:'<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11v1a7 7 0 0 0 14 0v-1m-7 8v3"/>',logout:'<path d="M10 4H4v16h6m4-12 4 4-4 4m-6-4h12"/>',chart:'<path d="M4 4v16h16M8 16v-4m5 4V8m5 8v-6"/>',file:'<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/>',check:'<path d="m5 12 4 4L19 6"/>'};
Object.assign(paths,{spark:'<path d="M12 2v5m0 10v5M2 12h5m10 0h5M5 5l3 3m8 8 3 3M5 19l3-3m8-8 3-3"/><circle cx="12" cy="12" r="3"/>',chevron:'<path d="m6 9 6 6 6-6"/>',paperclip:'<path d="m9 13 6-6a3 3 0 0 1 4 4l-8 8a5 5 0 0 1-7-7l9-9m-6 13 8-8"/>',send:'<path d="M12 20V4m-6 6 6-6 6 6"/>',stop:'<rect x="7" y="7" width="10" height="10" rx="1"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m3 7 9 6 9-6"/>',pin:'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/>',ticket:'<path d="M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4zM15 6v3m0 3v1m0 3v2"/>',cart:'<path d="M3 4h3l3 12h9l3-8H7"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',plane:'<path d="m3 11 18-7-7 18-4-8zM10 14 21 4"/>',music:'<path d="M9 18V5l12-2v13M9 8l12-2"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="18" cy="16" rx="3" ry="2"/>',archive:'<rect x="4" y="4" width="16" height="4" rx="1"/><path d="M5 8v12h14V8m-9 4h4"/>',workspace:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M10 4v16m4-11h4m-4 4h4"/>',image:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8" cy="9" r="2"/><path d="m3 18 6-6 4 4 3-3 5 5"/>',refresh:'<path d="M20 10a8 8 0 1 0-2 8M20 4v6h-6"/>',key:'<circle cx="8" cy="15" r="5"/><path d="m12 11 8-8 2 2-3 3-2-2-2 2 2 2-2 2"/>',model:'<rect x="6" y="6" width="12" height="12" rx="3"/><path d="M9 2v4m6-4v4m-6 12v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4"/>'});
const icon=n=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${paths[n]||paths.file}</svg>`; const ib=(n,a,v='',label='')=>`<button class="iconbtn" data-act="${a}" data-v="${esc(v)}" title="${esc(label||n)}" aria-label="${esc(label||n)}">${icon(n)}</button>`; const btn=(s,a,v='',cls='soft')=>`<button class="${cls}" data-act="${a}" data-v="${esc(v)}">${s}</button>`;
let S=null, page='chat', chatId='', agentId='', messages=[], models=[], model='', mode='chat', files=[], drawer='', tab='app', q='', chatQ='', folder='', only=false, collapsed=false,mobile=false, busy=false, abort=null, adminData=null, adminTab='dashboard', installEvent=null, currentDraft='', poll=null;
let runs=new Map(),sendErrors=new Map(),route=0,creating=false,ratio='auto';
const effortKey=()=> 'playnik-effort-'+S.user.id+'-'+agentId;
const mediaMode=()=>['draw','edit','vision'].includes(mode);
function statusText(){let r=runs.get(chatId);if(!r&&sendErrors.has(chatId))return '<div class="phase" role="alert" style="color:var(--danger,#b42318);white-space:normal;overflow-wrap:anywhere">'+esc(sendErrors.get(chatId))+'</div>';if(!r&&mode!=='chat')return '<div class="phase">'+esc(tools15[mode])+' · на одно сообщение '+btn('Вернуть Авто','use14','chat','soft small')+'</div>';return r?'<div class="phase" role="status">'+icon('refresh')+' '+esc(r.phase)+'</div>':''}
function options12(){if(['draw','edit'].includes(mode))return '<span class="muted" style="font-size:12px">GPT Image 2</span><select id="ratio" aria-label="Пропорции">'+['auto','1:1','4:3','3:4','16:9','9:16'].map(x=>'<option value="'+x+'" '+(x===ratio?'selected':'')+'>'+x+'</option>').join('')+'</select>';return !mediaMode()&&mode!=='image'&&model.startsWith('gpt-6')?'<select id="effort" aria-label="Усилие на задачу" title="Усилие на задачу">'+Object.entries({auto:'Авто',none:'Без усилий',low:'Низкое',medium:'Среднее',high:'Высокое'}).map(([v,n])=>'<option value="'+v+'" '+((localStorage.getItem(effortKey())||'auto')===v?'selected':'')+'>'+n+'</option>').join('')+'</select>':''}
document.addEventListener('change',e=>{if(e.target.id==='effort')localStorage.setItem(effortKey(),e.target.value);if(e.target.id==='ratio')ratio=e.target.value})
let modelError='', modelsLoading=false;
const titles={chat:'Кросс',files:'Файлы',agents:'Агенты',skills:'Навыки',plugins:'Плагины',settings:'Настройки',limits:'Лимиты',admin:'Панель администратора'};
async function api(url,method='GET',data){let opts={method,credentials:'same-origin'};if(data instanceof FormData)opts.body=data;else if(data!==undefined){opts.headers={'Content-Type':'application/json'};opts.body=JSON.stringify(data)}let r=await fetch('/api'+url,opts);if(!r.ok){let d=await r.json().catch(()=>({}));throw Error(typeof d.detail==='string'?d.detail:'Ошибка '+r.status)}return r.json()}
function toast(s){let e=document.createElement('div');e.className='toast';e.textContent=s;$('#toasts').append(e);setTimeout(()=>e.remove(),4300)}
function theme(){let t=S?.user.theme||'system';document.documentElement.dataset.theme=t==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):t}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',theme);
async function refresh(renderNow=true){S=await api('/state');theme();if(renderNow)render()}
async function getModels(){modelsLoading=true;modelError='';try{let fresh=await api('/models');models=Array.isArray(fresh)?fresh:[];if(!models.some(x=>x.id===model))model=models.find(x=>x.default)?.id||models[0]?.id||'';loadPref17();if(!models.length)modelError='Нет моделей. Проверьте конфигурацию API'}catch(e){modelError=e.message}finally{modelsLoading=false;if(page==='chat'&&!busy)render()}}
function plugIcon(p){let k=p.kind;if(k==='kie')return 'image';return k==='search'?'search':k==='image'?'image':k==='reminders'?'clock':k==='archive'?'archive':k==='documents'?'file':k==='workspace'||k==='sandbox'?'workspace':k==='todoist'?'tasks':k==='readwise'?'book':p.category.includes('Почта')?'mail':p.category.includes('Город')?'pin':p.category.includes('Покупки')?'cart':p.category.includes('Путешествия')?'plane':p.category.includes('Музыка')?'music':'plug'}
function plugStatus(p){let m=S.mcp261?.[p.kind];if(m){if(m.status==='reauth')return 'MCP · войдите заново';if(!m.enabled)return 'Отключён';if(m.status==='connected')return 'MCP подключён';if(m.status==='configured')return 'MCP настроен';return selected('plugin',p.id)?'MCP доступен · резервный режим':'Подключить MCP'}if(p.kind.startsWith('partner_')||p.kind==='lenta')return selected('plugin',p.id)?'Веб-поиск доступен':S.available[p.kind]?'Отключён':'Нужен поисковой API';if(['rambler_mail','mailru_mail'].includes(p.kind))return selected('plugin',p.id)?'Настроено · IMAP':S.available[p.kind]?'Отключён':'Нужен пароль приложения';return selected('plugin',p.id)?'Подключён':S.available[p.kind]?'Отключён': ['todoist','readwise'].includes(p.kind)?'Нужен токен':p.kind?'Нужен API-ключ':(['Город и события','Покупки и доставка','Путешествия'].includes(p.category)&&S.plugins.some(x=>x.kind==='search'&&selected('plugin',x.id))?'Веб-поиск':'Нет адаптера')}
function modelPicker(){modal('Выбор модели',`<div class="toolbar modeltoolbar"><div class="search">${icon('search')}<input id="modelsearch" placeholder="Поиск модели или провайдера" autocomplete="off"></div>${ib('refresh','modelsrefresh','','Обновить список')}</div><div class="muted" id="modelcount"></div><div id="modellist" class="modellist"></div>`);let filter=$('#modelsearch');function draw(){let value=filter.value.toLowerCase(),list=models.filter(m=>(m.name+' '+m.id+' '+(m.family||'')).toLowerCase().includes(value));$('#modelcount').textContent=modelsLoading?'Загрузка каталога…':modelError||list.length+' из '+models.length+' моделей';$('#modellist').innerHTML=[...new Set(list.map(m=>m.family||'Другие'))].map(f=>`<h3 class="modelgroup">${esc(f)}</h3>`+list.filter(m=>(m.family||'Другие')===f).map(m=>`<button class="modelitem ${model===m.id?'active':''}" data-act="choosemodel" data-v="${esc(m.id)}"><span class="modelmark">${icon('model')}</span><span class="spacer"><strong>${esc(m.name)}</strong>${m.name!==m.id?`<span class="muted">${esc(m.id)}</span>`:''}</span>${model===m.id?icon('check'):''}</button>`).join('')).join('')||'<div class="empty">Модели не найдены</div>'}filter.oninput=draw;draw()}
function modeOptions(){let modes=[['chat',access17()==='text'?'Только чат':access17()==='ask'?'Спрашивать меня':'Авто · по контексту'],['wiki','Википедия'],['draw','Создать · GPT Image 2'],['edit','Изменить · GPT Image 2'],['vision','Анализ изображения'],['events','Афиша · события'],['gis','Поиск 2ГИС'],['lenta','Лента · веб-поиск'],['search','Поиск в интернете'],['workspace','Рабочее пространство'],['todoist','Задачи Todoist'],['readwise','Библиотека Readwise']].filter(([id])=>id==='chat'||id==='wiki'||id==='vision'||S.plugins.some(p=>p.kind===(['draw','edit','vision'].includes(id)?'kie':id)&&selected('plugin',p.id)));if(!modes.some(([id])=>id===mode))mode='chat';return modes.map(([id,n])=>`<option value="${id}" ${mode===id?'selected':''}>${n}</option>`).join('')}
function authView(reg=false,admin=location.pathname==='/admin'){document.documentElement.dataset.theme='light';app.innerHTML=`<div class="auth"><div class="authintro"><span class="brand">PLAY<br>NIK.</span><h1>Ваш личный<br>ИИ-помощник.</h1><p class="muted">Общайтесь с моделями, создавайте агентов, работайте с документами и планируйте задачи в одном пространстве.</p><p class="muted">PLAYNIK · playnik.ru</p></div><div class="authmain"><form class="authbox" id="authform"><h1>${admin?'Вход для администратора':reg?'Создать аккаунт':'Добро пожаловать'}</h1><p class="muted">${reg?'Начните работать с PLAYNIK':'Войдите в своё рабочее пространство'}</p>${reg?'<input name="name" placeholder="Ваше имя" required autocomplete="name">':''}<input name="email" type="email" placeholder="Электронная почта" required autocomplete="email"><input name="password" type="password" placeholder="Пароль" required ${reg?'minlength="12" autocomplete="new-password"':'autocomplete="current-password"'}><p class="muted">Сообщения и вложения, отправленные моделям, передаются внешним поставщикам ИИ и могут ими храниться. Не отправляйте конфиденциальные данные.</p><label class="muted"><input type="checkbox" required> Я понимаю условия передачи данных</label><div class="error" id="autherror"></div><button class="primary" type="submit">${reg?'Зарегистрироваться':'Войти'}</button>${admin?'<a class="muted" href="/">Вход пользователя</a>':`<button type="button" class="ghost" data-act="auth-toggle" data-v="${reg?'0':'1'}">${reg?'Уже есть аккаунт? Войти':'Нет аккаунта? Зарегистрироваться'}</button><a class="muted" href="/admin">Вход администратора</a>`}</form></div></div>`;$('#authform').onsubmit=async e=>{e.preventDefault();let f=e.currentTarget,b=f.querySelector('button[type=submit]');b.disabled=true;try{await api('/auth/'+(reg?'register':'login'),'POST',{...Object.fromEntries(new FormData(f)),admin});await boot()}catch(e){$('#autherror').textContent=e.message;b.disabled=false}}}
async function boot(){try{await refresh(false);page=location.pathname==='/admin'&&S.user.role==='admin'?'admin':'chat';if(page==='admin')try{adminData=await api('/admin')}catch(e){page='chat';toast(e.message)}render();getModels();watchJobs20().catch(()=>{});if(poll)clearInterval(poll);poll=setInterval(async()=>{if(!S||busy)return;try{let old=S.notifications[0]?.id;let d=await api('/state');S.notifications=d.notifications;S.tasks=d.tasks;if(d.notifications[0]?.id!==old&&d.notifications[0]){toast(d.notifications[0].text);if(drawer)render()}if($('#badge'))$('#badge').textContent=S.notifications.filter(x=>!x.seen).length||''}catch{}},12000)}catch{S=null;authView()}}
function nav(n,label,i){return `<button class="nav ${page===n?'active':''}" data-act="nav" data-v="${n}">${icon(i)}<span class="label">${label}</span></button>`}
function sidebar(){let chats=S.chats.filter(c=>c.title.toLowerCase().includes(chatQ.toLowerCase()));return `<aside class="sidebar"><div class="sidehead"><span class="brand">PLAY<br>NIK.</span>${ib('panel','collapse','','Свернуть меню')}</div><div class="search">${icon('search')}<input id="chatsearch" placeholder="Поиск чатов" value="${esc(chatQ)}" aria-label="Поиск чатов"></div><button class="nav cross ${page==='chat'&&!agentId?'active':''}" data-act="newchat"><span class="crossmark">${icon('spark')}</span><span class="label">Кросс</span></button><div class="line"></div><div class="sidechats" id="chatlist">${chatList(chats)}</div><div class="sidebottom"><button class="nav" data-act="home20">${icon("workspace")}<span class="label">Студия</span></button>${nav('files','Файлы','folder')}${nav('agents','Агенты','bot')}${nav('skills','Навыки','book')}${nav('plugins','Плагины','plug')}${S.user.role==='admin'?nav('admin','Администрирование','chart'):''}</div><div class="line"></div><button class="profile" data-act="profile"><span class="avatar">${S.avatar?'<img alt="" style="border-radius:50%;width:100%;height:100%" src="/api/image/'+S.avatar+'">':esc(S.user.name[0]?.toUpperCase())}</span><span>${esc(S.user.name.toUpperCase())}</span></button></aside>`}
function chatList(chats){chats=chats.filter(c=>c.mark!=="archive").sort((a,b)=>Number(b.mark==="pin")-Number(a.mark==="pin"));return `<div class="agentline"><span class="agentlabel">${icon('chevron')} Основной агент</span>${ib('plus','newchat','','Новый чат')}</div>${chats.length?chats.map(c=>`<div class="chatline ${chatId===c.id?'active':''}"><button class="openchat" data-act="openchat" data-v="${c.id}">${(runs.has(c.id)||S.active256?.includes(c.id))?icon('refresh'):c.mark==='pin'?icon('pin'):''} ${esc(c.title)}</button>${ib('more','chatmenu',c.id,'Действия с чатом')}</div>`).join(''):'<div class="emptychat">Чатов нет. Начните новый.</div>'}${S.agents.map(a=>`<div class="agentline"><button class="ghost" data-act="agentchat" data-v="${a.id}">${esc(a.name)}</button>${ib('plus','agentchat',a.id,'Новый чат агента')}</div>`).join('')}`}
function top(){let a=S.agents.find(x=>x.id===agentId);return `<header class="topbar"><div class="topactions"><button class="iconbtn mobiletoggle" data-act="mobile" aria-label="Меню">${icon('panel')}</button><div><strong>${esc(page==='chat'?(S.chats.find(c=>c.id===chatId)?.title||a?.name||'Кросс'):titles[page])}</strong>${page==='chat'?`<div class="muted">${esc(chatId?(a?.name||'Основной агент'):(a?.description||'Личный помощник'))}</div>`:''}</div></div><div class="topactions">${page==='chat'?`${btn(icon('tasks')+'<span class="label">Задачи</span>','drawer','tasks','ghost')}${btn(icon('clock')+'<span class="label">Расписания</span>','drawer','schedule','ghost')}`:''}${btn(icon('bell')+'<span id="badge">'+(S.notifications.filter(n=>!n.seen).length||'')+'</span>','drawer','notifications','ghost')}</div></header>`}

function resizeComposer294(p){
 if(!p||!p.isConnected)return;
 const box=$('#messages'), nearEnd=box&&box.scrollHeight-box.scrollTop-box.clientHeight<140;
 const vh=Math.min(window.innerHeight||900,window.visualViewport?.height||900);
 const main=p.closest('.chatmain'),area=p.closest('.composerarea');
 const overhead=area?Math.max(0,area.offsetHeight-p.offsetHeight):100;
 const available=main?main.clientHeight-overhead-84:vh-overhead-84;
 const cap=Math.max(48,Math.min(420,Math.floor(vh*.43),available));
 const prevScroll=p.scrollTop;
 p.style.height='auto';
 const need=p.scrollHeight;
 p.style.height=Math.max(48,Math.min(need,cap))+'px';
 p.style.overflowY=need>cap?'auto':'hidden';
 if(need>cap)p.scrollTop=prevScroll;
 if(nearEnd)box.scrollTop=box.scrollHeight;
}
window.addEventListener('resize',()=>resizeComposer294(document.querySelector('#prompt')),{passive:true});
window.visualViewport?.addEventListener('resize',()=>resizeComposer294(document.querySelector('#prompt')),{passive:true});

function render(){if(!S)return;busy=runs.has(chatId);abort=runs.get(chatId)?.control;let old=$('#prompt')?.value;if(old!==undefined)currentDraft=old;app.innerHTML=`<div class="layout ${collapsed?'collapsed':''} ${mobile?'mobileopen':''}">${sidebar()}<main class="main">${top()}${S.announcement?`<div class="banner">${esc(S.announcement)}</div>`:''}${page==='chat'?chatView():`<div class="chatwrap"><div class="page">${view()}</div>${drawer?drawerView():''}</div>`}</main></div>`;let p=$('#prompt');if(live16)voiceBar('Слушаю');if(voiceBusy)voiceBar('Распознаю запись');if(p){let box=$('#messages');box.onscroll=()=>{let b=$('.bottom17');if(b)b.hidden=box.scrollHeight-box.scrollTop-box.clientHeight<125};p.value=currentDraft;note171();resizeComposer294(p);p.oninput=()=>{currentDraft=p.value;note171();resizeComposer294(p)};p.onkeydown=e=>{if(e.key==='Enter'&&(prefs.enter?!e.shiftKey:e.ctrlKey||e.metaKey)&&!e.isComposing){e.preventDefault();send()}};scrollMessages()}let cs=$('#chatsearch');if(cs)cs.oninput=()=>{chatQ=cs.value;$('#chatlist').innerHTML=chatList(S.chats.filter(c=>c.title.toLowerCase().includes(chatQ.toLowerCase())))};let sr=$('#sectionsearch');if(sr)sr.oninput=()=>{q=sr.value;let pos=sr.selectionStart;render();$('#sectionsearch')?.focus();$('#sectionsearch')?.setSelectionRange(pos,pos)};$('#model')?.addEventListener('change',e=>model=e.target.value);$('#mode')?.addEventListener('change',e=>{format19='';mode=e.target.value;render()});$('#fileinput')?.addEventListener('change',e=>upload(e.target.files));$('#folderselect')?.addEventListener('change',e=>{folder=e.target.value;render()});}
const noEmoji=t=>String(t??'').replace(/[\p{Extended_Pictographic}\p{Emoji_Presentation}\uFE0E\uFE0F\u200D\u20E3]/gu,'');
function markdown(t){if(/^\[image:[a-f0-9]{32}\]$/.test(t)){let id=t.slice(7,-1);return `<img src="/api/image/${id}" alt="Сгенерированное изображение. Если не открылось, скачайте файл." loading="lazy" data-act="imageview" data-v="${id}">`}return esc(t).replace(/```[^\n]*\n([\s\S]*?)```/g,'<pre>$1</pre>').replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>').replace(/^#{1,4} (.+)$/gm,'<strong>$1</strong>').replace(/\[([^\]<>]+)\]\((https?:\/\/[^\s<>()]+)\)/gi,'<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')}
function msg(m,i){let rendered=(m.role==='assistant'?reply17(m):table15(m.content)).replace(/(?:📎 |Вложения: )/g,icon('paperclip')+' Вложения: ');return `<div class="msg ${m.role}">${m.role==='assistant'?'<div class="work256">'+workContent256(m,!m.id)+'</div>':''}<div class="msgbody">${rendered}</div><div class="sources14">${sources14(m)}</div>${m.role==='assistant'?`${extras17(m,i)}<div class="msgtools">${ib('copy','copymsg',i,'Копировать')+ib('file','draft20',i,'Открыть текст в редакторе')+(m.id?ib('branch23','branch23',m.id,'Продолжить в новом чате'):'')}</div>`:''}</div>`}
function note171(){
 const el=$('#note171');if(!el)return;
 const t=$('#prompt')?.value.trim()||'';
 const k=mode==='chat'&&access17()==='auto'?chooseRoute(t):mode;
 const media=['draw','edit','vision','image'].includes(k);
 el.textContent=media?(k==='vision'?'Kie AI':'GPT Image 2 через Kie AI')+' получит запрос'+(files.length?' и '+files.length+' влож.':'')+'. Возможны списания кредитов.':'PLAYNIK может ошибаться. Проверяйте важное.'
}
const imageFile255=f=>/\.(?:jpe?g|png|webp|gif|bmp|tiff?)$/i.test(f?.name||'');
const imageRoles255={auto:'Авто',reference:'Референс стиля',person:'Человек / группа',source:'Исходник'};
function canAttach255(f){return files.length<((imageFile255(f)&&files.every(imageFile255))?16:5)}
function attachmentChip255(f,n){
 const img=imageFile255(f), id=esc(f.id), name=esc(f.name||'Вложение');
 const role='';
 // Preview only formats supported by the existing authenticated /api/image endpoint.
 const preview=img&&/\.(?:png|jpe?g|webp)$/i.test(f.name||'')&&/^[a-f0-9]{32}$/.test(f.id||'');
 if(preview)return '<div class="chip photocard294"><div class="photoframe294"><button type="button" class="photopreview294" data-act="imageview" data-v="'+id+'" title="'+name+'" aria-label="Открыть изображение: '+name+'"><img src="/api/image/'+id+'" alt="'+name+'" decoding="async" loading="lazy" draggable="false"></button>'+ib('close','detach',f.id,'Убрать вложение')+'</div><div class="photoname294" title="'+name+'">'+name+'</div>'+role+'</div>';
 return '<span class="chip docchip294">'+icon('paperclip')+'<span title="'+name+'">'+name+'</span>'+role+ib('close','detach',f.id,'Убрать вложение')+'</span>';
}
document.addEventListener('change',e=>{
 const id=e.target.dataset?.imgrole;
 if(id&&Object.hasOwn(imageRoles255,e.target.value))files=files.map(f=>f.id===id?{...f,imageRole:e.target.value}:f);
});
function wantsEdit255(t){
 return /измени|замени|убери|добавь|перерисуй|отредакт|улучши|сделай|сгенерир|нарисуй|создай|как будто|будто (?:я|мы|он|она|они)|перенеси|переодень|по референсу|^(?:я|мы|он|она|они)\s+(?:в|на|у|около)\s+\S/i.test(t);
}
function chatView(){return `<div class="chatwrap"><div class="chatmain"><div class="messages" id="messages"><div class="messageinner" id="messageinner">${messages.length?messages.map(msg).join(''):`<div class="welcome"><span class="crossmark">${icon('spark')}</span><h1>С чего начнём?</h1><p class="muted"></p><div class="suggestions">${[['file','Разобрать документ'],['tasks','Подготовить встречу'],['edit','Собрать план']].map(([i,x])=>btn(icon(i)+esc(x),'start22',x,'')).join('')}</div>${!S.configured?'<p class="muted">Для чата подключите Coarena или Kie AI.</p>':''}</div>`}</div></div><div class="composerarea"><div id="bar20">${bar20()}</div><button hidden class="bottom17" data-act="bottom17" aria-label="К последнему сообщению">${icon('send')}</button>${sheet17()}<div id="voice16" hidden aria-live="polite"></div>${statusText()}<div class="composer"><div class="chips">${format19?btn(esc(types19[format19])+icon("close"),"reset19","","soft"):""}${files.map(attachmentChip255).join('')}</div><textarea id="prompt" placeholder="${files.length?'Можно отправить без текста':'Опишите задачу…'}" aria-label="Ваш запрос"></textarea><div class="composerfoot">${ib('plus','plus22','','Файлы и инструменты')}${btn(icon('spark')+'Инструменты','toolbox','','access22')}<input type="file" id="fileinput" multiple hidden>${btn(icon('shield')+esc(access17()==='auto'?'Авто':accessNames17[access17()])+icon('chevron'),'access17','','access22')}<select id="mode" hidden title="Выбор на одно сообщение, затем Авто" aria-label="Инструмент на одно сообщение">${modeOptions()}</select>${options12()}<span class="spacer"></span><button style="${mediaMode()||mode==='image'?'display:none':''}" class="modelbutton" data-act="modelpicker" title="Выбрать модель">${icon('model')} <span>${esc(models.find(m=>m.id===model)?.name|| (modelsLoading?'Загрузка…':'Выберите модель'))}</span>${icon('chevron')}</button>${ib('mic','voice','','Голосовой ввод')}<button class="send" data-act="${busy?'stop':'send'}" aria-label="${busy?'Остановить':'Отправить'}">${icon(busy?'stop':'send')}</button></div></div><p id="note171" class="disclaimer">PLAYNIK может ошибаться. Проверяйте важное.</p></div></div>${drawer?drawerView():''}</div>`}
function scrollMessages(){let el=$('#messages');if(el)el.scrollTop=el.scrollHeight}
function view(){return ({files:filesView,agents:agentsView,skills:skillsView,plugins:pluginsView,settings:settingsView,limits:limitsView,admin:adminView}[page]||agentsView)()}
function search(placeholder='Поиск'){return `<div class="search">${icon('search')}<input id="sectionsearch" value="${esc(q)}" placeholder="${placeholder}"></div>`}
function selected(kind,id){return S.selections.some(s=>s.kind===kind&&s.item===id)}
function pluginsView(){let items=S.plugins.filter(x=>(x.name+' '+x.description).toLowerCase().includes(q.toLowerCase())&&(!only||selected('plugin',x.id)));let rec=['gis','kie','events','lenta','search','archive','documents','workspace'].map(k=>items.find(x=>x.kind===k)).filter(Boolean).slice(0,4);let cats=[...new Set(items.map(x=>x.category))].sort((a,b)=>a==='Инструменты PLAYNIK'?-1:b==='Инструменты PLAYNIK'?1:a.localeCompare(b,'ru'));return `<section class="content catalog"><h1>Плагины</h1><p class="subtitle">Инструменты рабочего пространства и подключаемые сервисы</p><div class="toolbar">${search('Поиск плагина')}${btn('Все','filter','all',only?'ghost':'soft')}${btn('Подключённые','filter','connected',only?'soft':'ghost')}</div>${!q&&!only&&rec.length?`<h2>Рекомендуемое</h2><div class="grid4">${rec.map(p=>`<article class="plugcard"><span class="plugicon">${icon(plugIcon(p))}</span><strong>${esc(p.name)}</strong><div class="muted">${esc(p.description)}</div>${btn(plugStatus(p),'plugin',p.id,'soft small')}</article>`).join('')}</div>`:''}${cats.map(cat=>`<h2>${esc(cat)}</h2><div class="grid2">${items.filter(x=>x.category===cat).map(p=>`<div class="item catalogitem"><span class="plugicon">${icon(plugIcon(p))}</span><div><strong>${esc(p.name)}</strong><p class="muted">${esc(p.description)}</p><span class="tag ${selected('plugin',p.id)?'connected':''}">${selected('plugin',p.id)?icon('check'):''}${plugStatus(p)}</span></div>${ib(selected('plugin',p.id)?'settings':'plus','plugin',p.id,'Настроить подключение')}</div>`).join('')}</div>`).join('')||'<div class="empty">Ничего не найдено</div>'}</section>`}
function skillsView(){let arr=S.skills.filter(s=>s.name.toLowerCase().includes(q.toLowerCase())&&(!only||selected('skill',s.id)));return `<section class="content mid catalog"><h1>Навыки</h1><p class="subtitle">Готовые инструкции для моделей. Включены по умолчанию; применяются по контексту задачи.</p><div class="toolbar">${search('Поиск навыков')}${btn('Все','filter','all',only?'ghost':'soft')}${btn('Активные','filter','connected',only?'soft':'ghost')}</div><div class="grid2">${arr.map(s=>`<div class="item catalogitem"><span class="plugicon">${icon('book')}</span><div><strong>${esc(s.name)}</strong><p class="muted">${esc(s.prompt)}</p></div>${ib(selected('skill',s.id)?'check':'plus','skill',s.id,'Включить или отключить')}</div>`).join('')}</div></section>`}
function agentsView(){return `<section class="content mid"><div class="row"><h2>Ваши агенты</h2>${btn(icon('plus')+' Новый агент','editagent','','primary')}</div><div class="row"><div><strong>${icon('spark')} Кросс</strong> <span class="tag">По умолчанию</span><p class="muted">Личный помощник в рабочих и личных делах</p></div>${btn('Открыть','newchat')}</div>${S.agents.map(a=>`<div class="row"><div><strong>${esc(a.name)}</strong><p class="muted">${esc(a.description)}</p></div><div>${ib('plus','agentchat',a.id,'Чат')}${ib('edit','editagent',a.id,'Редактировать')}${ib('trash','delagent',a.id,'Удалить')}</div></div>`).join('')}</section>`}
function filesView(){let arr=S.files.filter(f=>(favOnly23?S.favorites23.includes(f.id):f.folder===folder)&&f.name.toLowerCase().includes(q.toLowerCase()));return `<section class="content mid"><div class="toolbar">${search(favOnly23?'Поиск в избранном':'Поиск в текущей папке')+btn(icon(favOnly23?'saved23':'fav23')+(favOnly23?' Все файлы':' Избранное'),'filter23')}${btn(icon('upload')+' Загрузить файл','attach','','primary')}${btn(icon('plus')+' Создать папку','newfolder','','ghost')}<select id="folderselect"><option value="">Основная папка</option>${S.folders.map(f=>`<option value="${f.id}" ${folder===f.id?'selected':''}>${esc(f.name)}</option>`).join('')}</select><input id="fileinput" type="file" multiple hidden>${folder?ib('trash','delfolder',folder,'Удалить папку'):''}</div>${!folder&&!favOnly23?S.folders.map(f=>`<div class="row"><button class="ghost" data-act="openfolder" data-v="${f.id}">${icon('folder')} ${esc(f.name)}</button>${ib('trash','delfolder',f.id,'Удалить папку')}</div>`).join(''):''}${arr.length?arr.map(f=>`<div class="row"><div class="topactions">${icon('file')}<div><a href="/api/files/${f.id}" download>${esc(f.name)}</a><p class="muted">${Math.ceil(f.size/1024)} КБ</p></div></div><div>${ib(S.favorites23.includes(f.id)?'saved23':'fav23','fav23',f.id,S.favorites23.includes(f.id)?'Убрать из избранного':'В избранное')+ib('search','preview21',f.id,'Открыть')+ib('paperclip','reuse',f.id,'Добавить в чат')}${ib('trash','delfile',f.id,'Удалить')}</div></div>`).join(''):'<div class="empty">В папке пока пусто</div>'}</section>`}
const ACCENTS=[['','Индиго'],['#0f8a6c','Изумруд'],['#c2410c','Медный'],['#b4236b','Малиновый'],['#7048d6','Фиолетовый']];
let prefs={accent:'',size:'15',enter:true};try{Object.assign(prefs,JSON.parse(localStorage.getItem('playnik-prefs')||'{}'))}catch{}
function applyPrefs(){let r=document.documentElement.style;for(let k of ['--accent','--accent-ink'])r.removeProperty(k);if(prefs.accent){r.setProperty('--accent',prefs.accent);r.setProperty('--accent-ink','#fff')}r.fontSize=prefs.size+'px'}
function setPref(k,v){prefs[k]=v;try{localStorage.setItem('playnik-prefs',JSON.stringify(prefs))}catch{}applyPrefs();render()}
applyPrefs();
const line=(t,s,c)=>`<div class="row"><div><strong>${t}</strong><p class="muted">${s}</p></div>${c}</div>`;
function lookTab(){return line('Цвет акцента','Кнопки, ссылки и выделение',`<div class="swatches">${ACCENTS.map(([c,n])=>`<button data-act="accent" data-v="${c}" style="background:${c||'#3d5afe'}" title="${n}" aria-label="${n}" aria-pressed="${prefs.accent===c}"></button>`).join('')}</div>`)+line('Размер текста','Действует на этом устройстве',`<div class="toolbar">${[['14','Мелкий'],['15','Обычный'],['17','Крупный']].map(([v,n])=>btn(n,'textsize',v,prefs.size===v?'primary':'soft')).join('')}</div>`)+line('Отправка по Enter',prefs.enter?'Enter отправляет, Shift+Enter переносит строку':'Ctrl+Enter отправляет, Enter переносит строку',btn('','entersend','',`switch ${prefs.enter?'on':''}`))}
function securityTab(){return line('Пароль','Не короче 12 символов',btn('Сменить пароль','password','','soft'))+line('Другие устройства','Завершить все сеансы, кроме этого',btn('Выйти везде','endsessions','','soft'))+line('Мои данные','Профиль, память, чаты, агенты и задачи в формате JSON','<a class="adminlink" href="/api/account/export" download>Скачать</a>')}
function settingsView(){let u=S.user;return `<section class="content narrow"><div class="tabs">${[['app','Приложение'],['look','Оформление'],['general','Общее'],['memory','Память'],['security','Безопасность']].map(([id,t])=>btn(t,'settingtab',id,tab===id?'active':'')).join('')}</div>${tab==='app'?`<div class="row"><label>Фото профиля<input type="file" id="avatar18" accept="image/jpeg,image/png,image/webp"></label></div><div class="row"><div><strong>Установка приложения</strong><p class="muted">Пользуйтесь PLAYNIK как обычным приложением</p></div>${btn('Установить приложение','install')}</div><div class="row"><div><strong>Тема приложения</strong><p class="muted">Системная, светлая или тёмная</p></div><div class="themebox">${['system','light','dark'].map(t=>`<button class="theme ${t} ${u.theme===t?'active':''}" data-act="theme" data-v="${t}" aria-label="${t}"><i></i><b></b></button>`).join('')}</div></div><div class="row"><div><strong>Уведомления</strong><p class="muted">Напоминания о задачах и расписаниях</p></div>${btn('','push','',`switch ${u.notify?'on':''}`)}</div><div class="row"><div><strong>Поддержка</strong><p class="muted">Задать вопрос или сообщить о проблеме</p></div>${S.support?`<span class="muted">${esc(S.support)}</span>`:(u.role==='admin'?btn('Настроить','nav','admin','soft'):'<span class="muted">Не настроена</span>')}</div>${u.role==='admin'?'':`<h3 style="margin-top:24px">Аккаунт</h3><div class="row"><div><strong>Удаление аккаунта</strong><p class="muted">Аккаунт и его данные будут удалены без восстановления</p></div>${btn('Удалить аккаунт','deleteaccount','','danger')}</div>`}`:tab==='look'?lookTab():tab==='security'?securityTab():tab==='general'?`<div class="row"><div><strong>Имя</strong><p class="muted">${esc(u.name)}</p></div>${btn('Изменить','name')}</div><div class="row"><div><strong>Электронная почта</strong><p class="muted">${esc(u.email)}</p></div></div><div class="row"><div><strong>Дневной лимит</strong><p class="muted">Использование моделей</p></div>${btn('Посмотреть','nav','limits')}</div>`:`<h2>Память агента</h2><p class="subtitle">Укажите, что агенту важно помнить о вас. Эти сведения добавляются к запросам моделей.</p><form class="form" id="memoryform"><textarea name="memory" rows="8" placeholder="Ваши предпочтения, задачи и контекст">${esc(u.memory)}</textarea><div class="formactions"><button class="primary" type="submit">Сохранить память</button></div></form>`}</section>`}
function limitsView(){return `<section class="content narrow"><h1>Лимиты</h1><p class="subtitle">Одна квота на последние 24 часа для всех моделей. Диктовка, запуск браузера, чтение страницы и запуск агента также расходуют запросы.</p><div class="row"><strong>Использовано запросов</strong><span>${S.usage} / ${S.limit}</span></div><div class="progress"><i style="width:${Math.min(100,S.usage/S.limit*100)}%"></i></div><p class="muted">Ограничения внешнего провайдера могут быть ниже лимита PLAYNIK.</p></section>`}
function drawerView(){let labels={tasks:'Задачи',schedule:'Расписания',notifications:'Уведомления'};let t=S.tasks.filter(t=>drawer!=='schedule'||t.due);return `<aside class="drawer"><div class="drawerhead"><h2>${labels[drawer]}</h2>${ib('close','closedrawer','','Закрыть')}</div>${drawer==='notifications'?`${btn('Прочитать все','readnot')}${S.notifications.map(n=>`<div class="row"><div><strong>${esc(n.text)}</strong><p class="muted">${new Date(n.created*1000).toLocaleString('ru')}</p></div>${!n.seen?'<span class="tag">Новое</span>':''}</div>`).join('')||'<div class="empty">Нет уведомлений</div>'}`:`${btn(icon('plus')+' Новая задача','edittask','','primary')}${t.map(x=>`<div class="task ${x.done?'done':''}"><input type="checkbox" data-act="taskcheck" data-v="${x.id}" ${x.done?'checked':''} aria-label="Выполнено"><div class="spacer"><strong>${esc(x.title)}</strong><p class="muted">${x.due?new Date(x.due*1000).toLocaleString('ru'):'Без срока'}</p></div>${ib('edit','edittask',x.id,'Редактировать')}${ib('trash','deltask',x.id,'Удалить')}</div>`).join('')||'<div class="empty">Здесь появятся ваши задачи</div>'}`}</aside>`}
let insight=null;
const mb=n=>(n/1048576).toFixed(n<10485760?1:0)+' МБ',when=t=>t?new Date(t*1000).toLocaleString('ru'):'—';
const table=(head,rows)=>rows.length?`<div class="tablewrap"><table><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'<p class="muted">Здесь пока пусто.</p>';
const stat=(n,v)=>`<div class="stat"><span class="muted">${n}</span><b>${v}</b></div>`;
function adminView(){return Console300.view()}
const Console300=(()=>{
 const tabs={dashboard:'Обзор',users:'Пользователи',activity:'Активность',jobs:'Задания',skills:'Навыки',plugins:'Плагины',storage18:'Интеграции',settings:'Настройки',system:'Сервер',audit:'Журнал'}
 const symbols={
   refresh:'M20 5v6h-6 M4 19v-6h6 M4.7 8.5a8 8 0 0 1 15-1L20 11 M4 13l.3 3.5a8 8 0 0 0 15-1',
   wallet:'M20 8V5H5a2 2 0 0 0 0 4h16v11H5a2 2 0 0 1-2-2V7 M21 13h-6v3h6',
   users:'M3 20v-2a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v2 M13 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0 M17 4a3.5 3.5 0 0 1 0 6.5 M18 14q4 1 3 6',
   pulse:'M2 12h5l3-9 4 18 3-9h5',server:'M3 4h18v6H3z M3 14h18v6H3z M6 7h1 M6 17h1',
   arrow:'M5 12h14m-6-6 6 6-6 6',download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
   plus:'M4 12h16M12 4v16',search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6',
   jobs:'M5 4h14v16H5z M9 9h6M9 14h6',chat:'M4 4h16v13H9l-5 4z M8 9h8 M8 13h5'
 }
 const ico=k=>'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+symbols[k]+'"/></svg>'
 const B=(label,action,value='',cls='')=>'<button type="button" class="cb '+cls+'" data-c300="'+action+'" data-val="'+esc(value)+'">'+label+'</button>'
 const num=v=>v==null?'—':Number(v).toLocaleString('ru-RU',{maximumFractionDigits:8})
 const size=v=>{if(v==null)return '—';let n=Math.min(4,Math.max(0,Math.floor(Math.log(v||1)/Math.log(1024))));return num(+(v/1024**n).toFixed(1))+' '+['Б','КБ','МБ','ГБ','ТБ'][n]}
 const stamp=t=>t?new Date(t*1000).toLocaleString('ru-RU',{timeZone:'Asia/Krasnoyarsk',dateStyle:'short',timeStyle:'medium'}):'—'
 const tag=(s,style='')=>'<span class="ctag '+style+'">'+esc(s)+'</span>'
 const caption=s=>'<div class="csub">'+s+'</div>'
 const heading=(s,t='')=>'<div class="cline"><h2>'+s+'</h2>'+t+'</div>'
 const box=(content,cls='')=>'<div class="cbox '+cls+'">'+content+'</div>'
 const hint=s=>'<div class="chint">'+esc(s)+'</div>'
 const meter=(v,limit)=>'<div class="cmeter"><i style="width:'+Math.min(100,100*v/Math.max(1,limit))+'%"></i></div>'
 const stat=(title,value,sub,k)=>box('<div class="cline">'+title+ico(k)+'</div><strong class="cbig">'+num(value)+'</strong>'+caption(sub),'ckpi')
 const palette=['#8578fc','#40b6b1','#eeab58','#5d97ed','#db7f9d','#9298aa']
 const stateNames={running:'В работе',queued:'В очереди',done:'Готово',error:'Ошибка',cancelled:'Отменено',interrupted:'Прервано'}
 const showState=k=>tag(stateNames[k]||k,k==='done'?'good':['error','interrupted'].includes(k)?'warn':'')
 const api3=(path,...args)=>api('/admin/v300/'+path,...args)
 let period=7, filter={},list=null,summary=null,credits=null,owner='',request=0,creditRequest=0,timer,metric='n',draft=null
 const reset=()=>{filter={q:'',status:'',sort:adminTab==='activity'?'period':'new',days:0,page:1,category:''};list=null}
 const options=(set,v)=>Object.entries(set).map(([id,name])=>'<option value="'+esc(id)+'" '+(String(v)===id?'selected':'')+'>'+esc(name)+'</option>').join('')
 const select=(key,set,title)=>'<select aria-label="'+title+'" data-filter="'+key+'">'+options(set,filter[key])+'</select>'
 const pick=()=>'<div class="cseg">'+[7,14,30,90].map(n=>B(n+' дн.','period',n,n===period?'chosen':'')).join('')+'</div>'
 const loading='<div class="skeleton" aria-label="Загрузка"></div>'
 function wallet(){
  const c=credits
  const low=c?.value!=null&&c.value<=Number(adminData.settings.kie_threshold300)
  let info=c?.error?tag(c.error,'warn'):c?tag(low?'Низкий баланс':'Подключено',low?'warn':'good'):tag('Обновление…')
  let sub=c?.stamp?(c.error?'Последний успешный ответ · ':'Проверено · ')+stamp(c.stamp):c?.configured===false?'Добавьте ключ в интеграциях':'Остаток по данным провайдера'
  return '<div class="cline"><span class="cflex">'+ico('wallet')+' Kie.ai</span>'+info+'</div><div class="cline cbalance"><strong class="cbig">'+num(c?.value)+' <small>кредитов</small></strong>'+B(ico('refresh')+' Баланс','balance')+'</div>'+caption(sub)+'<div class="cflex">'+btn(c?.configured===false?'Добавить ключ':'Изменить ключ','keyedit','kie','cb')+(c?.history?.length?B('История','history'):'')+'</div>'
 }
 const walletBox=()=>box(wallet(),'cwallet')
 async function balance(force=false){
  if(!$('.cwallet')||document.hidden||S?.user.role!=='admin')return
  const rev=++creditRequest,uid=owner
  let result
  const b=$('.cwallet [data-c300="balance"]')
  if(b){b.disabled=true;b.textContent='Проверяю…'}
  try{result=await api3('credits?force='+force)}
  catch(e){result={...credits,error:e.message}}
  if(rev!==creditRequest||uid!==owner||!$('.cwallet'))return
  credits=result;$('.cwallet').innerHTML=wallet()
 }
 setInterval(()=>balance(),60000)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)balance()})
 function chart(d){
   let a=d.series,peak=Math.max(1,...a.map(x=>x[metric])),step=peak<=4?1:Math.ceil(peak/4),max=step*4
   const date=x=>x.day.slice(8)+'.'+x.day.slice(5,7)
   let grid=Array.from({length:5},(_,i)=>'<div style="bottom:'+25*i+'%"><span>'+num(step*i)+'</span></div>').join('')
   let bars=a.map((x,i)=>'<div class="cbar" tabindex="0" aria-label="'+date(x)+' · '+num(x[metric])+'" style="--level:'+100*x[metric]/max+'%;--tip:'+(i<a.length*.2?'0%':i>a.length*.8?'-100%':'-50%')+'"><i></i><b>'+date(x)+' · '+num(x[metric])+'</b>'+(a.length<=7||i%Math.ceil(a.length/6)===0?'<span>'+date(x)+'</span>':'')+'</div>').join('')
   return box(heading('Динамика','<div class="cseg">'+B('Запросы','metric','n',metric==='n'?'chosen':'')+B('Люди','metric','people',metric==='people'?'chosen':'')+'</div>')+'<div class="cplot"><div class="cgridlines">'+grid+'</div>'+bars+'</div>'+caption('По дням · Красноярск (UTC+7)'),'cchart')
 }
 function distribution(d){
   let a=d.models.slice(0,5),n=d.counts.n
   if(d.models.length>5)a.push({model:'Остальные',n:n-a.reduce((s,x)=>s+x.n,0)})
   let pct=0,parts=a.map((r,i)=>{let from=pct;pct+=100*r.n/n;return palette[i]+' '+from+'% '+pct+'%'})
   return box(heading('Модели и инструменты',n?B('Все '+ico('arrow'),'models'):'')+(n?'<div class="cstrip" style="background:linear-gradient(90deg,'+parts.join(',')+')"></div>'+a.map((r,i)=>'<div class="cmodel"><i style="background:'+palette[i]+'"></i><span>'+esc(r.model||'Без названия')+'</span><b>'+num(r.n)+'</b><small>'+num(+(100*r.n/n).toFixed(1))+'%</small></div>').join(''):hint('За этот период запросов нет.')),'cdist')
 }
 function overview(d){
  let s=adminData.stats,c=d.counts,sys=d.system
  let totals=[['Пользователи',s.users],['Заблокированы',s.blocked],['Чаты',s.chats],['Сообщения',s.messages],['Агенты',s.agents],['Файлы',s.files],['Напоминания',s.tasks],['Запросы',s.usage]]
  return '<div class="cline">'+heading('За '+period+' дней')+pick()+'</div><div class="ckpis">'+walletBox()+stat('Запросы',c.n,num(c.last24)+' за 24 часа','pulse')+stat('Активные',c.people,num(c.new)+' новых аккаунтов','users')+stat('Сеансы',sys.sessions,num(s.users)+' аккаунтов всего','server')+'</div><div class="cduo">'+chart(d)+distribution(d)+'</div>'+box(heading('Всего в PLAYNIK',B('Задания '+ico('arrow'),'tab','jobs'))+'<div class="ctotals">'+totals.map(([k,v])=>'<div>'+caption(k)+'<b>'+num(v)+'</b></div>').join('')+'</div>')+'<div class="cpair">'+box(heading('Диск сервера',B('Сервер '+ico('arrow'),'tab','system'))+meter(sys.total-sys.free,sys.total)+caption('Свободно '+size(sys.free)+' из '+size(sys.total)))+box(heading('Хранилище S3',B('Интеграции '+ico('arrow'),'tab','storage18'))+meter(adminData.storage18.copied,adminData.storage18.total)+caption('Скопировано '+num(adminData.storage18.copied)+' из '+num(adminData.storage18.total)+' файлов'))+'</div>'
 }
 const search=label=>'<label class="csearch">'+ico('search')+'<input autocomplete="off" type="search" maxlength="200" id="query300" placeholder="'+esc(label)+'" aria-label="'+esc(label)+'" value="'+esc(filter.q)+'"></label>'
 const range=()=>select('days',{0:'За всё время',1:'Сегодня',7:'7 дней',30:'30 дней',90:'90 дней'},'Период')
 function toolbar(){
   let t=adminTab,catalog=t==='skills'||t==='plugins'
   let html=search(({audit:'Действие, email или детали',jobs:'Email или тип задания',skills:'Название или инструкция',plugins:'Название или обработчик'})[t]||'Имя, email или ID')
   if(catalog){
    html+=select('status',{'':'Все статусы',on:'Включены',off:'Выключены',...(t==='plugins'?{missing:'Нет адаптера'}:{})},'Статус')
    if(t==='plugins')html+=select('category',{'':'Все категории',...Object.fromEntries(adminData.plugins.filter(x=>x.category).map(x=>[x.category,x.category]))},'Категория')
    html+=btn(ico('plus')+' Добавить','admincatalog','','cb accent')
   }else{
    if(t==='users'||t==='activity'){
     html+=select('status',{'':'Все аккаунты',active:'Без блокировки',blocked:'Заблокированы',online:'Есть сеанс',admin:'Администраторы',custom:'Личный лимит',used:'Были запросы'},'Статус')+select('sort',{new:'Сначала новые',last:'Последний запрос',period:'Запросы за период',today:'Запросы за сутки',bytes:'Объём файлов',name:'По имени'},'Сортировка')
    }else html+=range()+'<span id="option300"></span>'
    html+=B(ico('download')+' CSV','csv')
    if(t==='users')html+=btn(ico('plus')+' Добавить','adminuser','','cb accent')
   }
   return '<div class="ctools">'+html+'</div><div id="rows300">'+loading+'</div>'
 }
 function catalog(){
  let t=adminTab,plugins=t==='plugins',all=adminData[t]
  let rows=all.filter(r=>[r.name,r.prompt,r.description,r.kind,r.category].join(' ').toLowerCase().includes(filter.q.toLowerCase().trim())&&(!filter.category||r.category===filter.category)&&(!filter.status||(filter.status==='missing'?!r.kind:!!r.enabled===(filter.status==='on'))))
  return caption('Показано '+rows.length+' из '+all.length+' · включено '+all.filter(x=>x.enabled).length)+'<div class="cpair">'+rows.map(r=>box(heading(esc(r.name),tag(r.enabled?'Включён':'Выключен',r.enabled?'good':''))+(plugins?caption(esc(r.category)+' · '+esc(!r.kind?'Нет адаптера':r.kind==='image'?'Скрыт в клиенте':r.kind+(S.available[r.kind]?' · доступен вам':' · недоступен вам'))):'')+'<p class="cdesc">'+esc(r.prompt||r.description||'Без описания')+'</p><div class="cflex">'+btn(r.enabled?'Выключить':'Включить','togglecatalog',r.id,'cb')+btn('Изменить','admincatalog',r.id,'cb')+(plugins&&!r.kind?btn('Ключ','keyedit','partner-'+r.id,'cb'):'')+ib('trash','delcatalog',r.id,'Удалить')+'</div>','citem')).join('')+'</div>'+(!rows.length?hint('Нет совпадений.'):'')
 }
 function rowTable(l){
  let t=adminTab,rows=l.rows
  let head,body
  if(t==='audit'){head=['Дата · UTC+7','Кто','Действие','Детали'];body=rows.map(r=>[stamp(r.created),esc(r.email||'—'),tag(r.action),esc(r.detail)])}
  else if(t==='jobs'){head=['Запуск · UTC+7','Источник','Аккаунт','Статус','Обновлено'];body=rows.map(r=>[stamp(r.created),esc(r.kind),esc(r.email),showState(r.state),stamp(r.updated)])}
  else{
   adminData.users=rows
   let users=t==='users'
   head=users?['Аккаунт','Статус','Запросы за 24 ч','Сеансы','Последний запрос','']:['Аккаунт',period+' дн.','24 ч','Чаты','Файлы','Последний запрос','']
   body=rows.map(r=>{
    let limit=r.custom||adminData.settings.daily_limit
    let name='<strong>'+esc(r.name)+'</strong>'+caption(esc(r.email)),more=B('Подробнее','person',r.id)
    return users?[name,tag(r.blocked?'Блокировка':r.role==='admin'?'Админ':'Активен',r.blocked?'warn':'good'),num(r.today)+' / '+limit+(r.custom?' · свой':'')+meter(r.today,limit),num(r.sessions),stamp(r.last),more]:[name,num(r.period),num(r.today),num(r.chats),num(r.files)+' · '+size(r.bytes),stamp(r.last),more]
   })
  }
  let pages=Math.ceil(l.total/20)
  return caption('Найдено '+num(l.total)+' · время UTC+7')+(rows.length?'<div class="tablewrap"><table><thead><tr>'+head.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+body.map(row=>'<tr>'+row.map((v,i)=>'<td data-label="'+esc(head[i])+'"><div>'+v+'</div></td>').join('')+'</tr>').join('')+'</tbody></table></div>':hint('Записей нет. Измените период или фильтры.'))+(pages>1?'<div class="cflex">'+(l.page>1?B('Назад','p',l.page-1):'')+l.page+' / '+pages+(l.page<pages?B('Далее','p',l.page+1):'')+'</div>':'')
 }
 function person(id){
  const u=list.rows.find(x=>x.id===id)
  const fields=[['Email',u.email],['Роль',u.role==='admin'?'Администратор':'Пользователь'],['Регистрация',stamp(u.created)],['Последний запрос',stamp(u.last)],['Запросы за 24 часа',u.today+' из '+(u.custom||adminData.settings.daily_limit)],['Запросы всего',u.total],['Файлы',u.files+' · '+size(u.bytes)],['Чаты',u.chats],['Сеансы',u.sessions]]
  modal(u.name,'<div class="console300 cprofile">'+pairs(fields)+(u.role==='admin'?'':'<div class="cflex">'+btn('Редактировать','adminuser',id,'cb')+B('Лимит','quota',id)+B('Завершить сеансы','logout',id)+B(u.blocked?'Разблокировать':'Блокировать','block',id)+btn('Удалить','deluser',id,'cb red')+'</div>')+'</div>')
 }
 const pairs=rows=>rows.map(([k,v])=>'<div class="cpairline"><span>'+esc(k)+'</span><b>'+esc(v)+'</b></div>').join('')

 function integrations(){
  let s=adminData.storage18
  return '<div class="cpair">'+walletBox()+box(heading('Selectel S3',tag(s.configured?'Ключи заданы':'Нет ключей',s.configured?'good':''))+'<strong class="cbig">'+num(s.copied)+' <small>из '+num(s.total)+' файлов</small></strong>'+meter(s.copied,s.total)+caption(size(s.bytes)+' · '+esc(s.state))+B('Управление S3','s3'))+'</div>'+box(heading('Ключи и подключения',btn('Браузер и звонки','config22','','cb'))+caption('Статус ключа показывает наличие в конфигурации. Баланс проверяется отдельно для Kie.ai.')+'<div class="cpair">'+Object.entries(vendors14).map(([k,v])=>'<div class="cprovider"><b>'+esc(v)+'</b>'+tag(adminData.keys[k]?'Задан':'Нет ключа',adminData.keys[k]?'good':'')+btn('Изменить','keyedit',k,'cb')+'</div>').join('')+'</div>'+btn('Все ключи и партнёры','keys14','','cb'))
 }
 function server(d){
  let s=d.system,up=s.uptime
  return '<div class="cpair">'+box(heading('Диск VDS')+meter(s.total-s.free,s.total)+pairs([['Занято',size(s.total-s.free)],['Свободно',size(s.free)],['База SQLite',size(s.db)],['Все файлы по каталогу',size(s.files)]]))+box(heading('Оперативная память')+(s.ram?meter(s.ram-s.available,s.ram):'')+pairs([['Доступно',size(s.available)],['Всего',size(s.ram)],['Логические ядра',s.cores||'—'],['Нагрузка за 1 / 5 / 15 мин',s.load.map(v=>num(+v.toFixed(2))).join(' / ')],['С запуска ОС',up==null?'—':Math.floor(up/86400)+' дн. '+Math.floor(up/3600)%24+' ч.']]))+box(heading('Сервисы',B('Задания '+ico('arrow'),'tab','jobs'))+pairs([['Действующие сеансы',s.sessions],['Проекты',d.projects],['Расписания',d.timers],['Фоновые задания',d.jobs.reduce((n,r)=>n+r.n,0)]]))+box(heading('Копия базы данных')+caption('В копии есть личные данные, хеши паролей и зашифрованные настройки. Сеансы исключены. Файлы и серверный ключ шифрования храните отдельно.')+B(ico('download')+' Скачать SQLite','backup'))+'</div>'
 }
 function settings(){
  let x=draft||adminData.settings
  return '<form id="adminsettings" class="form"><div class="cpair">'+box(heading('Доступ и лимиты')+'<label>Регистрация<select name="registration">'+options({1:'Открыта',0:'Закрыта'},x.registration)+'</select></label><label>Запросов за последние 24 часа<input required type="number" min="1" max="1000" name="daily_limit" value="'+esc(x.daily_limit)+'"></label>'+caption('Общий лимит для аккаунтов без индивидуальной настройки.')+'<label>Предупреждать при остатке Kie.ai до<input required type="number" min="0" max="1000000000" name="kie_threshold300" value="'+esc(x.kie_threshold300)+'"></label>'+caption('Порог в кредитах. Предупреждение видно в карточке баланса.'))+box(heading('Связь с пользователями')+'<label>Объявление<textarea rows="5" name="announcement" maxlength="500">'+esc(x.announcement)+'</textarea></label><label>Контакт поддержки<input name="support" maxlength="300" value="'+esc(x.support)+'"></label>'+caption('Предпросмотр объявления')+'<div class="cpreview" id="preview300">'+esc(x.announcement||'Объявление скрыто')+'</div>')+'</div><div class="cflex">'+B('Сбросить изменения','reset')+'<button type="submit" class="cb accent">Сохранить</button></div></form>'
 }
 function listPath(exp=false){
  return 'list?'+new URLSearchParams({...filter,section:adminTab,days:['users','activity'].includes(adminTab)?period:filter.days,export:exp})
 }
 async function loadRows(){
  const target=$('#rows300'),rev=++request
  if(!target)return
  if(['skills','plugins'].includes(adminTab)){target.innerHTML=catalog();return}
  target.setAttribute('aria-busy','true')
  try{
   let l=await api3(listPath())
   if(rev!==request||!target.isConnected)return
   list=l;filter.page=l.page
   if($('#option300'))$('#option300').innerHTML=select('status',{'':adminTab==='jobs'?'Все статусы':'Все действия',...Object.fromEntries(l.options.map(k=>[k,adminTab==='jobs'?stateNames[k]||k:k]))},'Фильтр')
   target.innerHTML=rowTable(l)
  }catch(e){if(rev===request)target.innerHTML=hint(e.message)+B('Повторить','retry')}
  finally{if(rev===request)target.removeAttribute('aria-busy')}
 }
 async function fill(){
  const panel=$('#body300'),t=adminTab
  if(!panel||!S||S.user.role!=='admin')return
  try{
   if(['dashboard','activity','system','jobs'].includes(t)){
    const d=await api3('summary?days='+period)
    if(!panel.isConnected||t!==adminTab)return
    summary=d
    if(t==='dashboard')panel.innerHTML=overview(d)
    if(t==='system')panel.innerHTML=server(d)
    if(t==='activity')panel.innerHTML='<div class="cline">'+caption('Активные аккаунты · '+num(d.counts.people))+pick()+'</div><div class="cduo">'+chart(d)+distribution(d)+'</div>'+box(toolbar())
    if(t==='jobs')panel.innerHTML='<div class="cpair">'+box(heading('Запуски чата',pick())+pairs(d.states.map(r=>[stateNames[r.state]||r.state,r.n]))+(!d.states.length?caption('Нет запусков за период'):''))+box(heading('Студия за всё время')+pairs(d.jobs.map(r=>[stateNames[r.state]||r.state,r.n]))+(!d.jobs.length?caption('Нет заданий'):''))+'</div>'+box(heading('История запусков')+toolbar())
   }else if(t==='settings')panel.innerHTML=settings()
   else if(t==='storage18')panel.innerHTML=integrations()
   else panel.innerHTML=box(toolbar())
   if($('.cwallet'))balance()
   if($('#rows300'))loadRows()
  }catch(e){panel.innerHTML=hint(e.message)+B('Повторить','reload')}
 }
 function view(){
  if(!S||S.user.role!=='admin'||!adminData)return ''
  if(owner!==S.user.id){owner=S.user.id;credits=null;draft=null;adminTab='dashboard';reset()}
  if(!tabs[adminTab])adminTab='dashboard'
  if(!adminData.keys.kie||credits?.stamp && Date.now()/1000-credits.stamp>90)credits=null
  clearTimeout(timer)
  queueMicrotask(fill)
  return '<section class="console300 content"><div class="cline ctitle"><h1>'+tabs[adminTab]+'</h1>'+B(ico('refresh')+' Обновить','reload')+'</div><nav class="cnav" aria-label="Разделы администрирования">'+Object.entries(tabs).map(([key,title])=>B(title,'tab',key,key===adminTab?'current':'')).join('')+'</nav><div id="body300" aria-live="polite">'+loading+'</div></section>'
 }
 async function download(){
  const t=adminTab,l=await api3(listPath(true))
  const keys=['users','activity'].includes(t)?{name:'Имя',email:'Email',role:'Роль',blocked:'Блокировка',custom:'Личный лимит',today:'24 часа',period:period+' дн.',total:'Всего',chats:'Чаты',files:'Файлы',bytes:'Байты',sessions:'Сеансы',last:'Последний запрос',created:'Регистрация'}:t==='audit'?{created:'Время',email:'Email',action:'Действие',detail:'Детали'}:{created:'Время',kind:'Тип',email:'Email',state:'Статус',updated:'Обновление'}
  const cell=v=>{let s=String(v??'');if(/^[\s\u0000-\u001f]*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
  const csv=[Object.values(keys),...l.rows.map(row=>Object.keys(keys).map(k=>['last','created','updated'].includes(k)?stamp(row[k]):row[k]))].map(row=>row.map(cell).join(';')).join('\r\n')
  const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));link.download='playnik-'+t+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
 }
 async function act(k,v){
  switch(k){
   case 'tab': adminTab=v;reset();render();break
   case 'period': period=Number(v);filter.page=1;render();break
   case 'metric': metric=v;$('.cchart').outerHTML=chart(summary);break
   case 'reload': await refresh(false);await adminRefresh();break
   case 'retry':return loadRows()
   case 'balance':return balance(true)
   case 'p':filter.page=Number(v);await loadRows();$('#rows300')?.scrollIntoView({block:'nearest'});break
   case 'person':person(v);break
   case 'history':modal('Баланс Kie.ai',caption('До 24 успешных проверок в памяти процесса · UTC+7')+table(['Время','Кредиты'],credits.history.map(([t,n])=>[stamp(t),num(n)])));break
   case 'models':modal('Запросы за '+summary.days+' дней',table(['Модель или инструмент','Запросы'],summary.models.map(x=>[esc(x.model||'Без названия'),num(x.n)])));break
   case 's3':modal('Хранилище',storagePanel18(adminData.storage18));break
   case 'backup':if(confirm('Скачать копию с персональными данными на это устройство?'))location.assign('/api/admin/backup');break
   case 'quota':{
    const u=list.rows.find(x=>x.id===v)
    form('Лимит запросов',caption(esc(u.email))+'<label>Запросов за 24 часа<input type="number" name="limit" min="1" max="1000" value="'+esc(u.custom||'')+'"></label>'+caption('Пустое поле возвращает общий лимит · '+esc(adminData.settings.daily_limit)),async d=>{await api3('quota','POST',{id:v,limit:d.limit});await loadRows();toast('Лимит сохранён')});break
   }
   case 'logout':case 'block':{
    let u=list.rows.find(x=>x.id===v)
    confirmAction(k==='logout'?'Завершить все сеансы?':u.blocked?'Снять блокировку?':'Заблокировать и завершить сеансы?',u.email,async()=>{await api('/admin/users','POST',{id:v,action:k});await adminRefresh()});break
   }
   case 'csv':return download()
   case 'reset':draft=null;render();break
  }
 }
 document.addEventListener('click',async e=>{
  const b=e.target.closest('.console300 [data-c300]')
  if(!b||page!=='admin'||S?.user.role!=='admin')return
  b.disabled=true
  try{await act(b.dataset.c300,b.dataset.val)}catch(ex){toast(ex.message)}finally{b.disabled=false}
 })
 document.addEventListener('input',e=>{
  if(e.target.id==='query300'){filter.q=e.target.value;filter.page=1;clearTimeout(timer);request++;timer=setTimeout(loadRows,220)}
  if(e.target.form?.id==='adminsettings'){draft=Object.fromEntries(new FormData(e.target.form));$('#preview300').textContent=draft.announcement||'Объявление скрыто'}
 })
 document.addEventListener('change',e=>{
  if(e.target.matches('.console300 [data-filter]')){clearTimeout(timer);filter[e.target.dataset.filter]=e.target.value;filter.page=1;loadRows()}
 })
 return {view,signout(){owner='';credits=null;draft=null;list=null;summary=null;request++;creditRequest++;reset()},saved(){draft=null},clearKey(){credits=null;creditRequest++}}
})()


function adminCsv(){let cell=v=>{let s=String(v??'');if(/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};let csv=[['Дата','Кто','Действие','Детали'],...adminData.audit.map(r=>[when(r.created),r.email,r.action,r.detail])].map(r=>r.map(cell).join(';')).join('\n');let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'}));a.download='playnik-audit.csv';a.click();URL.revokeObjectURL(a.href)}
function modal(title,content,wide=false){if(roomState22)leave22();overlay.innerHTML=`<div class="modalback" data-act="closemodal"><section class="modal ${wide?'wide':''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="modalhead"><h2>${esc(title)}</h2>${ib('close','closemodal','','Закрыть')}</div>${content}</section></div>`;overlay.querySelector('input:not([type=hidden]),textarea')?.focus()}
function close(){if(roomState22)leave22();overlay.innerHTML=''}
const TOOLS={
travel:['Путешествия','search',[['Откуда','from'],['Куда','to'],['Даты','dates'],['Бюджет и пожелания','wish']],d=>`Спланируй поездку. Откуда: ${d.from||'не указано'}. Куда: ${d.to}. Даты: ${d.dates||'гибкие'}. Пожелания и бюджет: ${d.wish||'нет'}. Дай варианты дороги и жилья, план по дням, примерные цены и ссылки на источники.`],
cafe:['Кафе и рестораны','gis',[['Город или район','to'],['Что ищете','what'],['Пожелания','wish']],d=>`Найди: ${d.what||'кафе'}, ${d.to}. ${d.wish||''} Покажи адреса, часы работы и ссылки, если они есть в источниках.`],
shop:['Покупки и доставка','search',[['Что купить','what'],['Бюджет','wish'],['Город','to']],d=>`Подбери товар: ${d.what}. Бюджет: ${d.wish||'любой'}. Город: ${d.to||'не указан'}. Сравни варианты, цены, плюсы и минусы, дай ссылки.`],
image:['Картинка','draw',[['Что нарисовать','what'],['Стиль','wish']],d=>`${d.what}. Стиль: ${d.wish||'фотореализм'}.`],
site:['Сайт','chat',[['Тема сайта','what'],['Разделы','to'],['Стиль и цвета','wish']],d=>`Создай сайт: ${d.what}. Разделы: ${d.to||'главный экран, преимущества, контакты'}. Дизайн: ${d.wish||'современный, адаптивный'}.`],
code:['Код и проекты','chat',[['Что должна делать программа','what'],['Язык или технология','to']],d=>`${!d.to||/python|питон/i.test(d.to)?'Создай проект на Python':'Создай zip-архив с проектом на '+d.to}: ${d.what}. Добавь README с запуском.`]};
const toolReady=m=>m==='chat'||(m==='draw'?!!(S.available.kie||S.available.image):m==='gis'?!!(S.available.gis||S.available.search):!!S.available.search);
function toolbox(){modal('Инструменты',`<div class="toolgrid">${Object.entries(TOOLS).map(([id,t])=>`<button data-act="tool" data-v="${id}"><strong>${t[0]}</strong><span class="muted">${toolReady(t[1])?'Готово к работе':'Нужен ключ API'}</span></button>`).join('')}</div>`)}
function toolForm(id,service=''){let [title,m,fields,make]=TOOLS[id];
if(!toolReady(m)){modal(title,`<p class="muted">Инструмент пока не подключён: администратору нужно добавить ключ API.</p>${S.user.role==='admin'?'<div class="formactions">'+btn('Добавить ключ','keys14','','primary')+'</div>':''}`);return}
form(service||title,fields.map(([l,n],i)=>field(l,n,'','text',(n==='what'||n==='to'&&(id==='travel'||id==='cafe'))?'required':'')).join(''),async d=>{mode=m==='gis'&&!S.available.gis?'search':m;page='chat';mobile=false;currentDraft=(service?`Ищи в первую очередь на сервисе «${service}». `:'')+make(d);setTimeout(()=>{render();let p=$('#prompt');if(p){p.value=currentDraft;resizeComposer294(p);p.focus()}})},'Подготовить запрос')}
function form(title,fields,submit,label='Сохранить'){modal(title,`<form class="form" id="modalform">${fields}<div class="error" id="modalerror"></div><div class="formactions"><button type="button" class="ghost" data-act="closemodal">Отмена</button><button type="submit" class="primary">${label}</button></div></form>`);$('#modalform').onsubmit=async e=>{e.preventDefault();let b=e.currentTarget.querySelector('[type=submit]');b.disabled=true;try{await submit(Object.fromEntries(new FormData(e.currentTarget)));close()}catch(x){let er=$('#modalerror');if(er)er.textContent=x.message;b.disabled=false}}}
const field=(label,name,val='',type='text',extra='')=>`<label>${label}<input type="${type}" name="${name}" value="${esc(val)}" ${extra}></label>`;const area=(label,name,val='')=>`<label>${label}<textarea name="${name}">${esc(val)}</textarea></label>`;
function menu(anchor,items){let r=anchor.getBoundingClientRect();overlay.innerHTML=`<div class="popover" style="left:${Math.max(8,Math.min(r.left,innerWidth-205))}px;${r.bottom+items.length*39>innerHeight?'bottom:'+Math.max(8,innerHeight-r.top)+'px':'top:'+r.bottom+'px'}">${items.map(([t,a,v])=>btn(t,a,v,'')).join('')}</div>`}
async function adminRefresh(){adminData=await api('/admin');insight=null;render()}
async function openChat(id){format19="";end16();let ticket=++route;let loaded=runs.get(id)?.list||await api('/chats/'+id);if(ticket!==route)return;mode='chat';chatId=id;let c=S.chats.find(x=>x.id===id);agentId=c?.agent_id||'';projectId20=c?.project||'';flow17=null;loadPref17();messages=loaded;page='chat';mobile=false;currentDraft='';files=[];if($('#prompt'))$('#prompt').value='';render();recover256(id).catch(()=>{})}
function newChat(agent=''){projectId20="";format19='';flow17=null;end16();mode='chat';waitingArt.delete('');route++;chatId='';agentId=agent;loadPref17();messages=[];page='chat';mobile=false;currentDraft='';files=[];if($('#prompt'))$('#prompt').value='';render();$('#prompt')?.focus()}
let upload173=0;
async function upload(list){
 if(!list?.length)return;
 const items=Array.from(list),ticket=route,owner=S.user.id,origin=page;
 upload173++;
 try{
 for(let f of items){
 if(f.size>20*1024*1024||!f.size){toast(f.name+' — нужен непустой файл до 20 МБ');continue}
 if(origin==='chat'&&!canAttach255(f)){toast('До 16 фотографий или 5 файлов в сообщении');break}
 let d=new FormData();d.append('file',f);
 try{let result=await api('/files'+(origin==='files'&&folder?'?folder='+encodeURIComponent(folder):''),'POST',d);
 if(owner!==S?.user.id)return;
 if(origin==='chat'&&page==='chat'&&ticket===route&&canAttach255(result)){
 if(!files.some(x=>x.id===result.id))files.push(result);
 toast('Прикреплено · '+result.name)
 }else toast('Сохранено в файлах')
 }catch(e){toast(e.message)}
 }
 if(S?.user.id===owner)await refresh()
 }finally{upload173--}
}
let waitingArt=new Set(),recorder=null;
function sourcePlain257(v,max=160){
 let t=String(v||'').replace(/&amp;/gi,'&').replace(/&lt;|&#60;|&#x3c;/gi,'<').replace(/&gt;|&#62;|&#x3e;/gi,'>').replace(/&quot;|&#34;/gi,'"').replace(/&nbsp;/gi,' ');
 t=t.replace(/<(script|style|template|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]*>/g,' ').replace(/\[[. …]+\]/g,' ').replace(/\s+/g,' ').trim();
 return t.length>max?t.slice(0,max-1).trimEnd()+'…':t
}
function oldSearch257(m){
 return /^Модель не завершила обобщение\. Вот доступные материалы\.|^Найденные источники \(без дополнительного анализа\):/.test(String(m.content||''))
}
function sources14(m){
 let rows=m.refs||[];if(typeof rows==='string')try{rows=JSON.parse(rows)}catch{rows=[]}
 if(!Array.isArray(rows))return '';
 let links=rows.map((r,i)=>{
 try{let u=new URL(r.url);if(!['http:','https:'].includes(u.protocol))return '';
 return '<a rel="noopener noreferrer" target="_blank" href="'+esc(u.href)+'" title="'+esc(sourcePlain257(r.title,160))+'"><small>'+esc(u.hostname)+' · '+(i+1)+'</small><strong>'+esc(sourcePlain257(r.title,125)||u.hostname)+'</strong>'+((u.hostname==='2gis.ru'||u.hostname.endsWith('.2gis.ru'))&&r.info?'<span>'+esc(sourcePlain257(r.info,120))+'</span>':'')+'</a>'}catch{return ''}
 }).filter(Boolean);
 let incomplete=oldSearch257(m)||/^Найдено источников:/.test(String(m.content||''));
 return links.length?'<details class="refs14" '+(incomplete?'open':'')+'><summary>Источники · '+links.length+'</summary><div>'+links.join('')+'</div></details>':''
}
const vendors14={kie:'Kie AI',search:'Tavily',yandex:'Яндекс Search API','yandex-folder':'Яндекс Cloud · Folder ID',brave:'Brave Search',serper:'Google · Serper',jina:'Jina Reader',gis:'2ГИС',coarena:'Coarena'};
function keys14(){
 let entries=[...Object.entries(vendors14),...adminData.plugins.filter(p=>!p.kind).map(p=>['partner-'+p.id,p.name])];
 modal('Ключи API','<p class="muted">Статус показывает наличие ключа. Баланс Kie.ai доступен в обзоре.</p>'+entries.map(([id,n])=>'<div class="row"><div><strong>'+esc(n)+'</strong><p class="muted">'+(adminData.keys[id]?'Ключ задан':'Нет ключа')+(id.startsWith('partner-')?' · требуется разработка адаптера':'')+'</p></div>'+btn('Изменить','keyedit',id)+'</div>').join(''))
}
function keyEdit14(id){
 const title=vendors14[id]||adminData.plugins.find(p=>'partner-'+p.id===id)?.name;
 form(title,field('Новый API-ключ','value','','password','autocomplete="new-password"')+'<label>Действие<select name="action"><option value="save">Сохранить новый ключ</option><option value="disable">Удалить из панели и отключить</option><option value="reset">Вернуть настройки сервера</option></select></label><p class="muted">Изменения затрагивают всех пользователей. Старое значение не отображается.</p>',async d=>{
 await api('/admin/keys/'+id,'POST',d);if(id==='kie')Console300.clearKey();await refresh(false);await adminRefresh();await getModels();toast('Настройки обновлены')})
}
function ask14(kind){
 let prev=[...messages].reverse().find(x=>x.role==='user'&&/кафе|ресторан|кофейн|афиш|кино|концерт/i.test(x.content))?.content||'';
 let city=/ачинск/i.test(prev)?'Ачинск':'';
 let options=kind==='gis'?['Кафе','Рестораны','Аптеки','Гостиницы']:['Афиша на выходные','Концерты','Кино','Для детей'];
 modal(kind==='gis'?'Что найти в 2ГИС?':'Какие события показать?', '<div class="form">'+field('Город или район','city',city,'text','id="town14"')+options.map(x=>btn(x,'pick14',kind+'|'+x,'soft')).join('')+btn('Свой вариант','pick14',kind+'|','ghost')+'</div>')
}

const tools15={chat:'Чат',gis:'2ГИС',lenta:'Лента',events:'Афиша',search:'Веб-поиск',draw:'Создание · Kie',edit:'Правка · Kie',vision:'Анализ фото',wiki:'Википедия',workspace:'Рабочая область',todoist:'Todoist',readwise:'Readwise'};
const public15=['gis','search','lenta','events'];
function intent15(t){
 t=t.trim().toLowerCase().replace(/ё/g,'е');
 const words=t.replace(/[^а-яa-z0-9]+/g,' ').trim().split(/\s+/);
 const visual=words.some(w=>/^(?:логотип|лого$|изображени|картинк|иллюстраци|постер|афиш|баннер|рисун|рисовк|портрет|обложк|фотографи|фото$|арт$|эскиз|аватарк|открытк|эмблем|иконк|рендер)/.test(w));
 const draw=words.some(w=>/^(?:нарисуй|нарисуйте|изобрази|изобразите|перерисуй|отрисуй)$/.test(w));
 const gen=words.some(w=>/^(?:сгенерируй|сгенерируйте|сгенерировать|создай|создайте|создать|сделай|сделайте|сделать|разработай|сгенерь|генерируй)$/.test(w));
 if((visual||draw)&&/(?:\bprompt\b|промпт|промт|не (?:надо |нужно )?(?:рису|генер|созда|дела|нарис|сгенер)|без генерации|как (?:мне )?(?:создать|сделать|сгенерировать|нарисовать)|объясни|переведи|напиши текст|инструкци[яю]|опиши|почему)/.test(t))return 'chat';
 if(draw||visual&&gen)return 'draw';
 if(/^(напиши|придумай|составь|переведи|объясни|перепиши|сократи|сравни из списка|сделай таблицу|оформи)/.test(t))return 'chat';
 if(/^(?:картинка|иллюстрация|изображение|генерация изображения)(?:\s|:|$)/.test(t))return 'draw';
 if(/^(логотип|лого|эмблема|баннер|постер|обложка)(?:\s|:|$)/.test(t)&&!/(найди|покажи|где скачать|скачать)/.test(t))return 'chat';
 if(/(?:^|[^а-яa-z])(?:лент[аеыу]|lenta(?:\.com)?)(?=$|[^а-яa-z])/.test(t)&&!/(новост|инстаграм|скотч|атласн|соцсет|телеграм|лента времени|лента событий)/.test(t))return /(?:2\s*гис|адрес|ближайш|как доехать)/.test(t)?'gis':'lenta';
 if(/афиш|куда сходить|расписание сеансов|билеты на|концерты|спектакли/.test(t))return 'events';
 if(/погод|температур[ауы] (в|на)|прогноз|поищи|найди в интернет|новости|курс валют|свежие данные|загугли/.test(t))return 'search';
 if(/2\s*(гис|gis)|найди рядом|ближайш|(?:^|\s)(кафе|кофейн[ияю]|аптек[аиу]|ресторан[ыау]?|гостиниц[аыу])(?:\s|$)/.test(t))return 'gis';
 return null
}
function chooseRoute(t){
 if(mode==='chat'&&files.length&&files.every(imageFile255)&&active17('kie')&&wantsEdit255(t)&&!/(?:сайт|лендинг|презентаци|docx|xlsx|pdf)/i.test(t))return 'edit';
 if(mode==='chat'&&files.length>1)return files.every(imageFile255)&&active17('kie')?'vision':'chat';
 if(mode==='chat'&&files.length===1&&!/\.(jpe?g|png|webp|gif|bmp|tiff?)$/i.test(files[0].name))return 'chat';
 if(mode==='chat'&&files.length&&!active17('kie')&&!/измени|замени|перерисуй|редакт|нарисуй|сделай/i.test(t))return 'chat';
 if(['gis','search','events','lenta','wiki','chat'].includes(mode)&&intent15(t)==='draw')return files.length?(files.every(imageFile255)?'edit':'chat'):'draw';
 if(mode==='draw'&&files.length)return 'edit';
 if(mode==='chat'&&!files.length&&/^(?:покажи|найди|открой|проверь|что нового|что интересного|сколько стоит|где купить)|актуальн(?:ые|ая) (?:цены|новости|информация)|билеты онлайн|куда поехать|куда съездить|путешеств|авиабилет|путешеств|туристические маршруты|самокат|мегамаркет|лемана про|поездки|отели|билеты на поезд|расписание поездов/i.test(t)&&!intent15(t))return 'search';
 if(mode!=='chat')return mode;
 if(files.some(x=>/\.(jpe?g|png|webp|gif|bmp|tiff?)$/i.test(x.name)))return /измени|замени|убери|добавь|перерисуй|отредакт|улучши|сделай/i.test(t)?'edit':'vision';
 if(files.length)return 'chat';
 if(/^(отмена|отмени|не надо)$/i.test(t))waitingArt.delete(chatId);
 let direct=intent15(t);if(direct)return direct;
 if(waitingArt.has(chatId))return 'draw';
 let last=[...messages].reverse().find(x=>x.role==='user');
 let prev=last?.tool||intent15(last?.content||'');
 if(public15.includes(prev)&&/^(?:а |и )?(?:завтра|сегодня|послезавтра|на выходн|на неделю|в центре|в [А-ЯЁ]|ещ[её] вариант|только открыты|подешевле|с доставкой|какие акции|какие цены|что по ценам|рядом с)/iu.test(t))return prev;
 return 'chat'
}
function query15(t,k){
 if(!public15.includes(k))return '';
 if(t.includes('\n\n')&&t.includes(': '))return k==='gis'?t.split('\n').filter(l=>l).map(l=>l.replace(/^[^:]+: /,'')).reverse().join(' '):t.replace(/\n+/g,' ');
 let last=[...messages].reverse().find(x=>x.role==='user');
 if(!last||intent15(t)||! /^(?:а |и )?(?:завтра|сегодня|послезавтра|на выходн|на неделю|в |ещ[её] вариант|только открыты|подешевле|с доставкой|какие акции|какие цены|что по ценам|рядом с)/i.test(t)||last.tool!==k||mode!=='chat')return t;
 let prev=(last.query15||last.content).split('\n')[0].slice(0,200);
 if(/^(а |и )?в [а-яё]+/i.test(t)&&! /в центре/i.test(t))prev=prev.replace(/\s+в\s+[а-яё-]+$/i,'').replace(/^(кафе|рестораны|погода|аптеки)\s+[а-яё-]+$/i,'$1');
 return prev.replace(/сегодня|завтра|послезавтра/ig,'')+' '+t.replace(/^(а |и )/i,'')
}
function table15(t){
 if(!t.includes('|')||t.includes('\x60\x60\x60'))return markdown(t);
 const lines=t.split('\n'),out=[],cells=x=>x.trim().replace(/^\||\|$/g,'').split('|').map(v=>v.trim());
 for(let i=0;i<lines.length;i++){
  if(!lines[i].includes('|')||!lines[i+1]?.includes('|')||!cells(lines[i+1]).every(x=>/^:?-{2,}:?$/.test(x))){out.push(markdown(lines[i]));continue}
  let h=cells(lines[i]);i++;let rows=[];
  while(lines[i+1]?.includes('|')&&cells(lines[i+1]).length===h.length)rows.push(cells(lines[++i]));
  out.push('<div class="table15"><table><thead><tr>'+h.map(x=>'<th>'+markdown(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+markdown(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>')
 }
 return out.join('\n')
}
let live16=null,voiceBusy=false;
function voiceBar(label){
 let bar=$('#voice16');if(!bar)return;
 bar.hidden=!label;bar.innerHTML=label?icon('mic')+'<span>'+esc(label)+'</span>'+(voiceBusy?'':btn(icon('stop')+' Готово','voice','','soft')):''
}
function kie16(){
 let p=S.plugins.find(x=>x.kind==='kie');
 if(p&&S.available.kie&&selected('plugin',p.id))return true;
 let admin=S.user.role==='admin';
 modal('Kie AI',!p?'Плагин отключён администратором.':S.available.kie?'<p>Ключ задан. Включите инструмент для вашей учётной записи.</p>'+btn('Включить Kie AI','toggleplugin',p.id,'primary'):'<p>Сервер не загрузил ключ Kie. Проверьте раздел ключей. Если ключ уже в конфигурации сервера, выберите «Вернуть настройки сервера».</p>'+(admin?btn('Настроить Kie','keyedit','kie','primary'):''));
 return false
}
function dictText16(value,id,owner){
 if(S?.user.id!==owner)return;
 let p=$('#prompt');
 if(p&&chatId===id){p.value=value;p.dispatchEvent(new Event('input'));p.scrollTop=p.scrollHeight}
 else if(value)modal('Расшифровка','<p>'+esc(value)+'</p>')
}
function optionsVoice16(reason){
 modal('Диктовка','<p class="muted">'+esc(reason)+'</p><div class="formactions">'+btn('Записать через Kie','cloudvoice','','primary')+btn('Выбрать аудио','audio16')+'</div><p class="muted">До 4 МБ. Kie получает аудио и может списать кредиты. Текст появится после обработки.</p>')
}
async function transcribe16(blob,id,owner){
 if(owner!==S?.user.id)return;
 if(blob.size>4000000||!blob.size)return toast('Нужна непустая запись до 4 МБ');
 voiceBusy=true;voiceBar('Распознаю запись');
 try{let f=new FormData();f.append('file',blob,'speech');let x=await api('/dictate','POST',f);
 if(!x.text)return toast('Речь не обнаружена');
 dictText16(((chatId===id?$('#prompt')?.value:'')||'')+' '+x.text,id,owner)
 }catch(e){toast(e.message)}finally{voiceBusy=false;voiceBar('')}
}
async function cloudVoice(){
 if(!kie16())return;
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return optionsVoice16('Запись недоступна. Выберите аудиофайл.');
 if(!confirm('Передать запись до 45 секунд в Kie AI для расшифровки? Возможно списание кредитов.'))return;
 let id=chatId,owner=S.user.id,stream=await navigator.mediaDevices.getUserMedia({audio:true});
 try{
 let mimeType=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus','audio/webm'].find(t=>MediaRecorder.isTypeSupported?.(t));
 let r=recorder=new MediaRecorder(stream,mimeType?{mimeType}:{}),parts=[],start=Date.now(),timer;
 r.ondataavailable=e=>parts.push(e.data);
 r.onstop=()=>{clearInterval(timer);stream.getTracks().forEach(x=>x.stop());recorder=null;voiceBar('');if(!r.discard16)transcribe16(new Blob(parts,{type:r.mimeType}),id,owner)};
 r.start();voiceBar('Идёт запись · 0 с');timer=setInterval(()=>{let n=Math.floor((Date.now()-start)/1000);voiceBar('Идёт запись · '+n+' с');if(n>=45&&r.state==='recording')r.stop()},1000)
 }catch(e){stream.getTracks().forEach(x=>x.stop());throw e}
}
function end16(){
 if(live16){let r=live16;live16=null;r.abort()}
 if(recorder?.state==='recording'){recorder.discard16=true;recorder.stop()}
 voiceBar('')
}
function speech(){
 if(voiceBusy)return;
 if(recorder?.state==='recording')return recorder.stop();
 if(live16)return live16.stop();
 let R=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!R)return optionsVoice16('Встроенное распознавание недоступно.');
 let id=chatId,owner=S.user.id,base=$('#prompt').value.trim(),r=live16=new R();
 r.lang='ru-RU';r.continuous=true;r.interimResults=true;
 r.onstart=()=>{if(live16===r)voiceBar('Слушаю · текст появится в поле ввода')};
 r.onresult=e=>{if(live16!==r||id!==chatId)return;let t=Array.from(e.results,x=>x[0].transcript).join(' ');dictText16([base,t].filter(Boolean).join(' '),id,owner)};
 r.onend=()=>{if(live16===r){live16=null;voiceBar('')}};
 r.onerror=e=>{if(live16!==r)return;live16=null;voiceBar('');optionsVoice16(e.error==='not-allowed'?'Разрешите доступ к микрофону для сайта.':'Служба речи браузера недоступна. Можно записать голос через Kie.')};
 try{r.start()}catch{live16=null;optionsVoice16('Не удалось начать диктовку.')}
}
let flow17=null;
const accessKey17=()=> 'playnik:access:'+S.user.id+':'+agentId;
const access17=()=>localStorage.getItem(accessKey17())||'auto';
const accessNames17={ask:'Спрашивать меня',auto:'Авто',text:'Только чат'};
const active17=k=>S.plugins.some(p=>p.kind===k&&selected('plugin',p.id));
const pref17=()=> 'playnik:model:default-deepseek:'+S.user.id+':'+agentId;
function loadPref17(){let v=localStorage.getItem(pref17());if(models.length)model=models.find(m=>m.id===v)?.id||models.find(m=>m.default)?.id||models[0].id}
function briefing17(t){
 if(['draw','chat'].includes(intent15(t)))return;
 let x=t.replace(/ё/g,'е').toLowerCase(),travel=/куда (можно )?(съездить|полететь|поехать)|путешеств|авиабилет|подбери тур|хочу в отпуск|билеты на самолет/.test(x);
 if(/^(как |что такое|напиши|придумай|объясни|переведи|сочини|расскажи|нарисуй|создай|сгенерируй)/.test(x)||x.length>230)return;
 let city=['Город','В каком городе искать?',['Москва','Санкт-Петербург','Красноярск']];
 let recent=messages.slice(-12).reverse().find(m=>m.role==='user'&&['gis','events'].includes(m.tool));
 let place=recent?.content.match(/(?:Город[: ]+|^(?:кафе|афиша|рестораны|аптеки|кино)\s+(?:в )?)([а-яё-]+)/i)?.[1];
 if(place&&!/^(в|на|рядом|сегодня|завтра)$/i.test(place))city[2]=[...new Set([place,...city[2]])].slice(0,4);
 let steps=[],tool='search';
 if(travel){
  if(!/из |вылет из|откуда/.test(x))steps.push(['Город вылета','Откуда планируете вылетать?',['Москва','Санкт-Петербург','Красноярск']]);
  if(!/выходн|завтра|недел|\d{1,2}[./]|\d+ [а-я]+а?я/.test(x))steps.push(['Даты','Когда и на сколько?',['Ближайшие выходные (2–3 дня)','На неделю в следующем месяце','Даты гибкие']]);
  if(!/бюджет|руб|тыс|₽/.test(x))steps.push(['Бюджет','Сколько на билеты туда и обратно на человека?',['До 20 000 ₽','До 40 000 ₽','До 80 000 ₽','Без ограничений']]);
  if(!/пляж|море|музе|горы|горнолыж/.test(x))steps.push(['Формат','Что хочется от поездки?',['Море и пляж','Экскурсии и музеи','Природа и горы','Сравнить направления']])
 }else if(/^(открой )?(2\s*(гис|gis)|кафе|рестораны|аптеки|где поесть|где выпить кофе)( открой)?[?!. ]*$/.test(x)){
  tool='gis';steps=[city];if(/2/.test(x))steps.push(['Места','Что найти?',['Кафе','Рестораны','Аптеки','Гостиницы']])
 }else if(/^(открой )?(афиш[ау]|куда (можно )?сходить|чем заняться|куда пойти|что посмотреть)( открой| на выходных| сегодня| завтра)?[?!. ]*$/.test(x)){
  tool='events';steps=[city,['Формат','Какие события интересны?',['Кино','Концерты и театр','С детьми','Все мероприятия']]]
 }else if(/^(лента|каталог ленты|акции в ленте|что купить в ленте)[?!. ]*$/.test(x)){
  tool='lenta';steps=[city,['Товары','Какой раздел открыть?',['Скидки недели','Овощи и фрукты','Молочные продукты','Весь каталог']]]
 }
 if(steps.length)return {steps,tool}
}
function start17(t,steps,tool='chat'){
 flow17={t,steps,tool,at:0,answers:[],custom:[],id:chatId};
 currentDraft='';$('#prompt').value='';render()
}
function sheet17(){
 let f=flow17;if(!f||f.id!==chatId)return '';
 let i=f.at,[label,title,options]=f.steps[i],a=f.answers[i];
 return '<section class="brief17" aria-label="Уточнение запроса"><div class="tabs17">'+f.steps.map(([name],j)=>btn(esc(name),'step17',j,i===j?'on':'')).join('')+'<span class="spacer"></span>'+ib('close','cancel17','','Вернуться к исходному запросу')+'</div><strong>'+esc(title)+'</strong>'+
 [...options,'Свой вариант'].map((v,j)=>'<button data-act="pick17" data-v="'+j+'" class="choice17" aria-pressed="'+(j===options.length?!!f.custom[i]:!f.custom[i]&&a===v)+'"><kbd>'+(j+1)+'</kbd><span>'+esc(v)+'</span>'+((j===options.length?f.custom[i]:!f.custom[i]&&a===v)?icon('check'):'')+'</button>').join('')+
 (f.custom[i]?'<input id="own17" maxlength="160" placeholder="Напишите свой вариант" value="'+esc(a)+'">':'')+
 '<footer><small class="muted">Шаг '+(i+1)+' из '+f.steps.length+' · клавиши 1–'+(options.length+1)+'</small><span class="spacer"></span>'+(i?btn('Назад','step17',i-1,'ghost'):'')+btn(i===f.steps.length-1?'Отправить':'Далее','next17','','primary')+'</footer></section>'
}
function next17(){
 let f=flow17;if(!f)return;
 if($('#prompt').value.trim()||files.length)return toast('Уберите черновик или отправьте его отдельно');
 if(!f.answers[f.at]?.trim())return toast('Выберите или введите ответ');
 let n=f.steps.findIndex((_,j)=>!f.answers[j]?.trim());
 if(n>=0||f.at<f.steps.length-1){f.at=f.at<f.steps.length-1?f.at+1:n;render();return}
 let t=f.t+'\n\n'+f.steps.map(([name],j)=>name+': '+f.answers[j].trim()).join('\n');
 let k=f.tool;
 if(k!=='chat'&&!active17(k)){
  if(active17('search'))k='search';
  else if(confirm('Поиск недоступен. Продолжить без актуальных источников?'))k='chat';else return
 }
 flow17=null;mode=k;$('#prompt').value=currentDraft=t;render();send(true)
}
document.addEventListener('input',e=>{if(e.target.id==='own17'&&flow17)flow17.answers[flow17.at]=e.target.value});
document.addEventListener('keydown',e=>{
 if(!flow17||!$('.brief17')||overlay.children.length||e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.target.id==='own17'&&e.key==='Enter'){e.preventDefault();next17();return}
 if(e.target.matches('input,textarea,select'))return;
 if(/^[1-5]$/.test(e.key))document.querySelectorAll('.choice17')[Number(e.key)-1]?.click();
 if(e.key==='Enter'&&!e.target.matches('button'))next17()
});
function parse17(t){
 let a=t.split('\n').filter(l=>l.trim().startsWith('ASK17|')).map(l=>l.trim().split('|').slice(1).map(s=>s.trim())).filter(r=>r.length>=4&&r.length<=6&&r.every(s=>s&&s.length<=150)).slice(0,4);
 return a.map(([name,title,...options])=>[name.slice(0,26),title,options])
}
function reply17(m){let mcpLines=String(m.content||'').split('\n');if(mcpLines.some(l=>/^\[mcp261:[a-f0-9]{32}\]$/.test(l))){let out=[],pending=[];let flush=()=>{if(pending.length){out.push(reply17({...m,content:pending.join('\n')}));pending=[]}};for(let l of mcpLines){let a=l.match(/^\[mcp261:([a-f0-9]{32})\]$/);if(a){flush();out.push('<div class="item"><div><strong>Действие MCP</strong><p class="muted">Перед выполнением проверьте параметры.</p></div>'+btn('Просмотреть и подтвердить','mcpaction261',a[1],'primary')+'</div>')}else pending.push(l)}flush();return out.join('')}let mixed=String(m.content||'').split(/\n/);if(mixed.some(l=>/^\[(?:image:[a-f0-9]{32}|result19:[a-f0-9]{32}:[a-zA-Z0-9._-]+)\]$/.test(l))){let out=[],pending=[];let flush=()=>{if(pending.length){out.push(reply17({...m,content:pending.join('\n')}));pending=[]}};for(let l of mixed){if(/^\[image:[a-f0-9]{32}\]$/.test(l)){flush();let fid=l.slice(7,-1);out.push('<figure class="imagecard292">'+markdown(l)+'<div class="imageactions292"><a href="/api/files/'+fid+'" download><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg> Скачать</a>'+btn(icon('edit')+' Изменить','edit17',fid,'soft')+ib('search','vision17',fid,'Разобрать изображение')+'</div></figure>')}else if(/^\[result19:[a-f0-9]{32}:[a-zA-Z0-9._-]+\]$/.test(l)){flush();out.push(result19({...m,content:l}))}else pending.push(l)}flush();return out.join('')}
 let t=oldSearch257(m)?'Источники были найдены, но модель не завершила обработку. Вместо необработанного текста страницы оставлены ссылки ниже. Повторите запрос для получения новой сводки.':noEmoji(m.content),a=parse17(t);
 if(a.length||t.includes('ASK17|'))t=t.split('\n').filter(l=>!l.trim().startsWith('ASK17|')).join('\n');
 let html=table15(t),refs=typeof m.refs==='string'?JSON.parse(m.refs):m.refs;
 if(refs?.length&&!t.includes('\x60'))html=html.split(/(<[^>]*>)/g).map(s=>s.startsWith('<')?s:s.replace(/\[(\d+)\]/g,(v,n)=>{
 try{let u=new URL(refs[n-1].url);if(/^https?:$/.test(u.protocol))return '<a class="cite17" href="'+esc(u.href)+'" target="_blank" rel="noopener noreferrer">'+esc(u.hostname)+'</a>'}catch{}return v
 })).join('');
 return html
}
function extras17(m,i){
 let id=m.content.match(/^\[image:([a-f0-9]{32})\]$/)?.[1];
 if(id)return '';
 if(parse17(m.content).length)return '<div class="muted">'+parse17(m.content).map(x=>esc(x[1])).join('<br>')+'</div>'+btn('Ответить по шагам','questions17',i,'soft');
 return ''
}

async function send(skip17=false){
 try{await sendRequest251(skip17)}
 catch(e){
  let reason=e?.message||'Не удалось отправить запрос';
  sendErrors.set(chatId,reason);toast(reason);
  if(page==='chat'&&S){try{render()}catch(err){console.error('PLAYNIK render:',err)}}
 }
}
async function sendRequest251(skip17=false){
 if(live16||recorder?.state==='recording'||voiceBusy)return toast('Завершите диктовку перед отправкой');
 if(runs.has(chatId)||creating)return toast('Предыдущий запрос ещё выполняется');
 if(page!=='chat')return;
 if(upload173)return toast('Дождитесь загрузки вложений');
 let prompt=$('#prompt')?.value.trim();
 if(!prompt&&files.length){
  if(['edit','draw','image'].includes(mode))return toast('Опишите, что нужно создать или изменить');
  prompt='Изучи вложения, кратко опиши содержание каждого и выдели главное. Укажи, что не удалось прочитать.'
 }
 if(!prompt)return toast('Введите сообщение или прикрепите файл');
 flow17=null;
 const universal=mode==='chat'&&access17()==='auto'&&!format19&&!skip17;
 if(!universal&&!files.length&&!format19&&mode==='chat'&&access17()!=='text'&&(/^(агент[, :]|проведи (?:глубокое )?исследование)/i.test(prompt)||[/презентаци|pptx/i,/документ word|docx/i,/таблиц|excel|xlsx/i,/pdf/i,/сайт|лендинг/i,/игру/i].filter(re=>re.test(prompt)).length>1)){
 if(access17()==='auto'&&!/исследован|найди|поиск|логотип|картин|изображен/i.test(prompt)){try{await submit20(prompt,false,false)}catch(e){toast(e.message)}return}agent20(prompt);return
 }
 let product=universal?'':detect19(prompt);if(!universal&&!product&&!skip17&&mode==='chat'&&!files.length&&access17()!=='text'){
  let b=briefing17(prompt);if(b)return start17(prompt,b.steps,b.tool)
 }
 if(product==='video')prompt='Монтаж с '+clipStart19+' с, длительность '+clipLength19+' с'+(mute19?' без звука':'');
 let routeMode=universal?'chat':product?(product==='reader'?'search':'chat'):skip17||access17()==='text'?mode:chooseRoute(prompt),isMedia=['draw','edit','vision'].includes(routeMode);
 if(routeMode==='draw'&&/^(создай|сгенерируй|сделай|нарисуй|картинка|изображение)\s*(изображение|картинку|фото|иллюстрацию)?[.! ]*$/i.test(prompt)){
 waitingArt.add(chatId);currentDraft='';$('#prompt').value='';$('#prompt').placeholder='Что нарисовать? Опишите сюжет…';toast('Что нарисовать? Напишите сюжет следующим сообщением.');return}
 if(['lenta','events','gis'].includes(routeMode)&&mode==='chat'&&!S.plugins.some(p=>p.kind===routeMode&&selected('plugin',p.id))&&S.plugins.some(p=>p.kind==='search'&&selected('plugin',p.id))&&confirm('Специализированный плагин недоступен. Искать в интернете через Tavily?'))routeMode='search';
 if(mode==='chat'&&public15.includes(routeMode)&&!active17(routeMode)){
  if(!confirm('Поиск не подключён. Ответить по знаниям модели без свежих источников?'))return;
  routeMode='chat'
 }
 if(access17()==='ask'&&[...public15,'wiki'].includes(routeMode)&&!confirm('Передать поисковый запрос сервису «'+tools15[routeMode]+'»?'))return;
 if(routeMode==='image'&&access17()!=='auto'&&!confirm('Запустить платную генерацию через отдельный API OpenAI?'))return;
 if(isMedia&&routeMode!=='vision'&&!kie16())return;
 if(routeMode!=='chat'&&routeMode!=='wiki'&&routeMode!=='vision'&&!S.plugins.some(p=>p.kind===(isMedia?'kie':routeMode)&&selected('plugin',p.id)))return toast('Включите инструмент в разделе Плагины и укажите ключ на сервере');
 if(product==='reader'&&!active17('search'))return toast('Подключите поисковой API');if(!universal&&product!=='video'&&(!isMedia||routeMode==='vision')&&mode!=='image'&&!model)return toast('Выберите модель');
 if(isMedia&&access17()!=='auto'&&!confirm((routeMode==='vision'?'Gemini':'GPT Image 2')+' · Запрос и выбранный файл будут переданы Kie AI. Возможна оплата кредитами. Отправить?'))return;
 if(['workspace','todoist','readwise'].includes(mode)&&!confirm('Передать данные выбранного сервиса модели?'))return;
 waitingArt.delete(chatId);let prior=files.slice(),body={prompt,auto24:universal,smart22:mode==='chat'&&access17()!=='text',product,fx:fx22,start:clipStart19,length:clipLength19,mute:mute19,query15:query15(prompt,routeMode),model,mode:routeMode,ratio,files:prior.map(x=>x.id),image_roles:{},effort:localStorage.getItem(effortKey())||'auto'},owner=S.user.id;
 if(!chatId){creating=true;let ticket=route;try{let c=await api('/chats','POST',{agent_id:agentId,project:projectId20,title:prompt.slice(0,70)});if(ticket!==route||page!=='chat')return;chatId=c.id;S.chats.unshift({id:chatId,title:prompt.slice(0,70),agent_id:agentId,project:projectId20})}catch(e){return toast(e.message)}finally{creating=false}}
 format19='';mode='chat';let id=chatId,control=new AbortController(),list=messages,reply={role:'assistant',content:''};
 body.request_token=crypto.randomUUID();let job={control,list,token:body.request_token,phase:universal?'Определяю задачу':prior.length?'Обрабатываю вложения':isMedia?'Отправляю в Kie AI':'Думаю'};
 sendErrors.delete(id);sendErrors.delete('');runs.set(id,job);list.push({role:'user',tool:routeMode,query15:body.query15,content:prompt+(prior.length?'\nВложения: '+prior.map(x=>x.name).join(', '):'')},reply);
 let timer=setTimeout(()=>control.abort(),660000),completed=false,accepted=false;
 try{
  files=[];currentDraft='';if($('#prompt'))$('#prompt').value='';render();
  let res=await fetch('/api/chat/'+id+'/stream',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:control.signal});
  if(!res.ok){
   let data=await res.json().catch(()=>({}));
   throw Error(typeof data.detail==='string'?data.detail:'Ошибка отправки (HTTP '+res.status+'). Проверьте подключение и журнал сервера.');
  }
  if(!res.body)throw Error('Сервер не открыл поток ответа.');
  job.phase=universal?'Выбираю инструмент':isMedia?'Обрабатываю изображение':'Думаю';if(chatId===id&&page==='chat')render();
  let reader=res.body.getReader(),dec=new TextDecoder(),buf='';
  function consume(line){
   if(!line.trim())return;
   let e;try{e=JSON.parse(line)}catch{throw Error('Сервер прислал некорректный поток ответа. Проверьте журнал PLAYNIK.')}
   if(e.type==='error')throw Error(typeof e.data==='string'?e.data:'Ошибка обработки запроса');
   if(e.type==='refs'){reply.refs=e.data;let refs=$('#messageinner .msg:last-child .sources14');if(refs&&chatId===id&&page==='chat')refs.innerHTML=sources14(reply)}
   if(e.type==='status')job.phase=e.data;
   if(e.type==='work'){reply.work256=e.data.steps;reply.work_start256=e.data.created;reply.work_end256=e.data.updated;}
   if(e.type==='run')job.token=e.data;
   if(e.type==='accepted')accepted=true;
   if(e.type==='done'){completed=true;accepted=true;}
   if(e.type==='replace')reply.content=String(e.data??'');
   if(e.type==='text'){reply.content+=String(e.data??'');job.phase='Пишу ответ'}
   if(chatId===id&&page==='chat'&&S?.user.id===owner){
    let box=$('#messages'),follow=box&&box.scrollHeight-box.scrollTop-box.clientHeight<100;
    let el=$('#messageinner .msg:last-child .msgbody');if(el)el.innerHTML=reply17(reply);let work=$('#messageinner .msg:last-child .work256');if(work&&e.type==='work')work.innerHTML=workContent256(reply,true);
    let phase=$('.phase');if(phase)phase.innerHTML=icon('refresh')+' '+esc(job.phase);if(follow)scrollMessages()
   }
  }
  try{
   for(;;){
    let x=await reader.read();
    if(x.done){buf+=dec.decode();if(buf.trim())consume(buf);break}
    buf+=dec.decode(x.value,{stream:true});
    let lines=buf.split('\n');buf=lines.pop();
    for(let line of lines){consume(line);if(completed)break}
    if(completed){reader.cancel().catch(()=>{});break}
   }
  }finally{reader.releaseLock()}
  if(!completed)throw Error('Соединение прервалось до завершения запроса. Повторите отправку.');
 }catch(e){
  if(S?.user.id===owner){
   let reason=control.signal.aborted?'Ожидание остановлено. Уже принятая задача провайдера может быть оплачена.':(e?.message||'Не удалось получить ответ');
   sendErrors.set(id,reason);toast(reason);
  }
  if(!completed){reply.content='';reply.refs=null;if(!accepted&&chatId===id&&S?.user.id===owner&&!currentDraft){files=prior;currentDraft=prompt;if($('#prompt'))$('#prompt').value=prompt}}
 }finally{
  clearTimeout(timer);runs.delete(id);
  if(S?.user.id===owner){
   if(chatId===id){busy=false;abort=null;if(!reply.content&&!reply.refs)list.splice(accepted?-1:-2);try{render()}catch(e){console.error('PLAYNIK render:',e)}}
   try{let [history,state]=await Promise.all([api('/chats/'+id),api('/state')]);if(S?.user.id!==owner)return;S=state;if(chatId===id&&!runs.has(id)){messages=history;if(page==='chat')render()}else{let side=$('#chatlist');if(side)side.innerHTML=chatList(S.chats)}}catch{}
   if(!completed)recover256(id).catch(()=>{});
  }
 }
}
async function enablePush(){if(S.user.notify){let reg=await navigator.serviceWorker?.getRegistration();let sub=await reg?.pushManager.getSubscription();await sub?.unsubscribe();await api('/push','DELETE');await api('/settings','PATCH',{notify:false});await refresh();return}if(!('Notification'in window)||!('serviceWorker'in navigator)||!('PushManager'in window))throw Error('Браузер не поддерживает push');if(await Notification.requestPermission()!=='granted')throw Error('Разрешение на уведомления не получено');let reg=await navigator.serviceWorker.register('/sw.js');await navigator.serviceWorker.ready;let {key}=await api('/push/key');if(!key)throw Error('VAPID не настроен');let bytes=Uint8Array.from(atob(key.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-key.length%4)%4)),c=>c.charCodeAt(0));let sub=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes});await api('/push','POST',sub.toJSON());await api('/settings','PATCH',{notify:true});await refresh();toast('Уведомления включены')}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e});navigator.serviceWorker?.register('/sw.js').catch(()=>{});
function dateValue(epoch){if(!epoch)return '';let d=new Date(epoch*1000);return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16)}
function confirmAction(title,message,fn){modal(title,`<p>${esc(message)}</p><div class="formactions">${btn('Отмена','closemodal','', 'ghost')}<button class="danger" id="confirm">Подтвердить</button></div>`);$('#confirm').onclick=async()=>{try{await fn();close()}catch(e){toast(e.message)}}}
async function action(a,v,el){if(!S&&a!=='auth-toggle')return;switch(a){case'access17':menu(el,Object.entries(accessNames17).map(([k,n])=>[(access17()===k?icon('check'):'')+n,'accessSet17',k]));break;
 case'accessSet17':localStorage.setItem(accessKey17(),v);close();mode='chat';flow17=null;render();toast(v==='text'?'Автовыбор инструментов выключен. Чат отправляет текст модели.':v==='ask'?'Спрашивать перед поиском и медиа':'Авто включено. Запросы изображений отправляются сразу.');break;
 case'pick17':{
 let f=flow17,i=f.at;f.custom[i]=Number(v)===f.steps[i][2].length;f.answers[i]=f.steps[i][2][Number(v)]||'';render();$('#own17')?.focus();break}
 case'step17':flow17.at=Number(v);render();break;
 case'next17':next17();break;
 case'cancel17':$('#prompt').value=flow17.t;flow17=null;render();$('#prompt').focus();break;
 case'questions17':{let t=messages[Number(v)-1]?.content||'';if($('#prompt').value||files.length||busy)return toast('Сначала завершите текущий черновик');start17(t.slice(0,2000),parse17(messages[Number(v)].content));break}
 case'edit17':case'vision17':{if(a==='edit17'&&!kie16())break;if(files.length)return toast('Сначала уберите вложения');let file=S.files.find(x=>x.id===v);if(!file)return toast('Файл недоступен');files=[file];mode=a==='edit17'?'edit':'vision';flow17=null;render();$('#prompt').focus();break}
 case'bottom17':scrollMessages();break;
 case'save18':case'sync18':case'clean18':{
 if(a==='clean18'&&!confirm('Удалить с VDS совпадающие копии после повторного чтения S3? Для них понадобится доступ к бакету.'))break;
 el.disabled=true;
 try{await api('/admin/storage18','POST',a==='save18'?{action:'save',access:$('#access18').value,secret:$('#secret18').value}:{action:a==='clean18'?'clean':'sync'});close();await adminRefresh();toast('Запрос принят. Обновите статистику через минуту.')}finally{el.disabled=false}break}
 case'panel19':panel19();break;
 case'reset19':format19='';render();break;
 case'kind19':{
 close();mode='chat';flow17=null;
 if(v==='video'){
 form('Монтаж видео',field('Начало в секундах','start',0,'number','min="0" required')+field('Длительность в секундах','length',30,'number','min="1" max="90" required')+'<label><input type="checkbox" name="mute"> Убрать звук</label>'+Object.entries({mono:'Чёрно-белый',bright:'Цветокоррекция',turn:'Повернуть 90°',flip:'Отразить',fade:'Плавное начало',fast:'Ускорить вдвое',normalize:'Выровнять громкость'}).map(([v,n])=>'<label><input type="checkbox" name="'+v+'"> '+n+'</label>').join('')+'<select name="crop"><option value="original">Исходные пропорции</option><option value="vertical">9:16</option><option value="square">1:1</option></select>',async d=>{fx22=Object.keys(d).filter(k=>d[k]==='on').join(',')+','+d.crop;clipStart19=Number(d.start);clipLength19=Number(d.length);mute19=!!d.mute;format19='video';render();if(!files.length)toast('Прикрепите одно видео до 20 МБ')},'Применить');break}
 format19=v;render();$('#prompt').focus();break}
 case'timers20':await timers20();break;
case'delTimer20':await api('/studio/timers/'+v,'DELETE');await timers20();break;
case'addtimer20':{
 let id=chatId;
 form('Запуск агента по расписанию','<label>Задание<textarea name="prompt" required maxlength="3000"></textarea></label>'+field('Первый запуск по местному времени','when','','datetime-local','required')+'<select name="period"><option value="0">Один раз</option><option value="86400">Каждые 24 часа</option><option value="604800">Каждые 7 дней</option></select><label><input type="checkbox" name="web" '+(active17('search')?'':'disabled')+'> Использовать Tavily</label><p class="muted">Каждый запуск расходует лимит и может оплачиваться. Ответы придут в текущий чат. Модель · '+esc(model)+'</p>',async d=>{await api('/studio/timers/'+id,'POST',{prompt:d.prompt,period:Number(d.period),due:Math.floor(new Date(d.when).getTime()/1000),web:!!d.web,model});toast('Расписание создано')},'Запланировать');break}
case'stats20':await stats20();break;
case'reader20':reader20();break;
case'selectPage20':current20=Number(v);reader20();break;
case'dropPage20':pages20.splice(current20,1);current20=0;reader20();break;
case'read20':{
 let node=$('#url20');el.disabled=true;
 try{let data=await api('/studio/read','POST',{url:node.value});if(node.isConnected&&S.user.id===pageOwner20){pages20.unshift(data);pages20.length=Math.min(6,pages20.length);current20=0;reader20()}}finally{el.disabled=false}break}
case'pageDraft20':if(!chatId){toast('Откройте чат для сохранения документа');break}await draft20();if($('#editor20'))$('#editor20').value=pages20[current20].text;break;
case'pageAsk20':{let p=pages20[current20];if(!$('#prompt')){toast('Сначала перейдите в чат');break}close();$('#prompt').value='Прочитай '+p.url+' и выдели главное. '+$('#prompt').value;format19='reader';render();break}
case'csv20':csv20();break;
case'calculate20':calculate20();break;
case'start22':if(v==='Разобрать документ')$('#fileinput').click();else{let p=$('#prompt');p.value=v==='Собрать план'?'Составь пошаговый план для ':'Подготовь повестку встречи по теме ';p.dispatchEvent(new Event('input'));p.focus()}break;
case'plus22':menu(el,[['Добавить файл','attach22',''],['Сделать фото','camera23',''],[S.studies23.includes(chatId)?'Выключить обучение':'Режим обучения','study23',''],['Скачать диалог · Markdown','export23',''],['Создать изображение','use14','draw'],['Инструменты','panel19',''],['Режим работы','mode22','']]);break;
case'attach22':close();$('#fileinput').click();break;
case'mode22':modal('Инструмент на одно сообщение','<div class="form"><select id="tool22">'+modeOptions()+'</select>'+(model.startsWith('gpt-6')?options12().replace('id="effort"','id="effort22"'):'')+btn('Применить','apply22')+'</div>');break;
case'apply22':if($('#effort22'))localStorage.setItem(effortKey(),$('#effort22').value);mode=$('#tool22').value;format19='';close();render();break;
case'browser22':modal('Браузер','<p>Облачная сессия Browserbase на 5 минут. Возможна оплата. Не передавайте ссылку на сессию.</p>'+btn('Запустить','live22','','primary')+'<div id="live22"></div>'+btn('Читать через Tavily','reader20'));break;
case'live22':{el.disabled=true;try{let r=await api('/studio/chrome','POST',{});if(el.isConnected)$('#live22').innerHTML='<a target="_blank" rel="noopener noreferrer" href="'+esc(r.url)+'">Открыть интерактивную сессию</a>'}finally{el.disabled=false}break}
case'config22':config22();break;
case'branch23':{
 if(busy||files.length||$('#prompt')?.value)return toast('Сначала завершите текущую работу или сохраните черновик')
 let origin=chatId,r=await api('/branch23/'+origin+'/'+v,'POST',{})
 await refresh(false);if(origin===chatId&&page==='chat')await openChat(r.id);break}
case'export23':saveText21('PLAYNIK.md',messages.map(m=>'## '+(m.role==='user'?'Вы':'PLAYNIK')+'\n\n'+m.content).join('\n\n'));break;
case'fav23':await api('/toggle23/fav/'+v,'POST',{});await refresh();break;
case'filter23':favOnly23=!favOnly23;render();break;
case'camera23':{close();let pick=document.createElement('input');pick.type='file';pick.accept='image/*';pick.setAttribute('capture','environment');pick.onchange=()=>upload(pick.files);pick.click();break}
case'study23':{close();if(!chatId){let c=await api('/chats','POST',{agent_id:agentId,project:projectId20,title:'Обучение'});chatId=c.id}
 await api('/toggle23/study/'+chatId,'POST',{});await refresh();toast(S.studies23.includes(chatId)?'Обучение включено в этом чате':'Обычный режим');break}
case'room22':form('Совместная работа',field('Код комнаты или оставьте пустым для новой','code')+'<p>Два участника. Срок действия два часа. Передавайте код только приглашённому человеку.</p>',async d=>{let r=await api('/studio/room','POST',{id:d.code.trim(),action:'join'});setTimeout(()=>room22(r),0)},'Войти');break;
case'design22':design22();break;
case'home20':home20();break;
case'projects20':projects20();break;
case'project20':project20(v);break;
case'newProjectChat20':close();newChat();projectId20=v;render();break;
case'goto20':close();await openChat(v);break;
case'link20':await api('/studio/link/'+chatId,'POST',{project:v});projectId20=v;close();await refresh();break;
case'editProject20':{
 let p=S.projects20.find(x=>x.id===v)||{};
 form('Проект',field('Название','title',p.title||'')+'<label>Общий контекст для модели<textarea name="brief" rows="6" maxlength="5000">'+esc(p.brief||'')+'</textarea></label>',async d=>{let r=await api('/studio/project','POST',{...d,id:v});await refresh();if(!v){newChat();projectId20=r.id;render()}});break}
case'removeProject20':if(confirm('Удалить проект и инструкции? Чаты сохранятся.')){await api('/studio/project','POST',{id:v,title:'Удаление',remove:true});if(projectId20===v)projectId20='';close();await refresh()}break;
case'draft20':await draft20(v);break;
case'saveDraft20':case'export20':{
 let box=$('#editor20');if(!box)break;
 el.disabled=true;
 try{
 let res=await api('/studio/draft/'+box.dataset.chat,'POST',{value:box.value,format:v,base:Number(box.dataset.base)});
 if(!box.isConnected)break;
 if(res.version){box.dataset.base=res.version;$('#saved20').textContent='Сохранено · версия '+res.version;$('#versions20').add(new Option('Версия '+res.version,res.version),1)}
 else{$('#saved20').innerHTML=result19({content:res.result});await refresh(false)}
 }finally{el.disabled=false}break}
case'jobs20':queue20();await watchJobs20();break;
case'cancel20':await api('/studio/jobs/'+v,'DELETE');await watchJobs20();toast('Остановка запрошена. Уже принятые вызовы могут оплачиваться.');break;
case'agent20':agent20($('#prompt')?.value);break;
case'find20':modal('Поиск в переписке','<input id="find20" placeholder="Текст сообщения"><div class="form" id="hits20"></div>');{
 let field20=$('#find20'),timer;
 field20.oninput=()=>{clearTimeout(timer);let q=field20.value;timer=setTimeout(async()=>{try{let rows=await api('/studio/find?q='+encodeURIComponent(q));if(field20.isConnected&&field20.value===q)$('#hits20').innerHTML=rows.map(x=>btn(esc(x.title)+' · '+esc(x.content),'goto20',x.chat_id)).join('')||'Нет совпадений'}catch{}},350)};break}
case'auth-toggle':authView(v==='1',false);break;case'collapse':if(innerWidth<721)mobile=false;else collapsed=!collapsed;render();break;case'mobile':mobile=!mobile;render();break;case'nav':end16();close();page=v;q='';only=false;mobile=false;drawer='';if(v==='admin'){adminData=await api('/admin');history.replaceState(null,'','/admin')}else history.replaceState(null,'','/');render();break;case'newchat':newChat();break;case'agentchat':newChat(v);break;case'openchat':await openChat(v);break;case'chatmenu':{let c=S.chats.find(x=>x.id===v);menu(el,[[c?.mark==='pin'?'Открепить':'Закрепить','mark21',(c?.mark==='pin'?'normal:':'pin:')+v],['В архив','mark21','archive:'+v],['Скачать переписку','history21',v],[icon('edit')+' Переименовать','renamechat',v],[icon('trash')+' Удалить','delchat',v]]);break}
case'mark21':{let [mark,id]=v.split(':');await api('/studio/mark/'+id,'POST',{mark});close();await refresh();break}
case'history21':{const rows=await api('/chats/'+v);saveText21('PLAYNIK.txt',rows.map(m=>(m.role==='user'?'Вы':'PLAYNIK')+' · '+m.content).join('\n\n'));close();break}
case'archiveChats21':archiveChats21();break;
case'library21':library21();break;
case'site242':await siteView242(v);break;
case'preview21':await preview21(v);break;
case'pack21':{let ids=Array.from(document.querySelectorAll('#list21 input:checked'),x=>x.value);el.disabled=true;try{let d=await api('/studio/archive','POST',{ids});if(el.isConnected)$('#archive21').innerHTML=result19({content:d.result});await refresh()}finally{el.disabled=false}break}
case'renamechat':form('Переименовать чат',field('Название','title',S.chats.find(c=>c.id===v)?.title,'text','required'),async d=>{await api('/chats/'+v,'PATCH',d);await refresh()});break;case'delchat':if(runs.has(v))return toast('Сначала завершите запрос');confirmAction('Удалить чат','История будет удалена.',async()=>{await api('/chats/'+v,'DELETE');await refresh(false);if(chatId===v)newChat();else render()});break;case'profile':menu(el,[[icon('settings')+' Настройки','nav','settings'],[icon('chart')+' Лимиты','nav','limits'],[icon('logout')+' Выйти','logout','']]);break;case'logout':Console300.signout();leave22();pages20=[];jobs20=[];projectId20='';flow17=null;end16();waitingArt.clear();route++;for(let j of runs.values())j.control.abort();runs.clear();files=[];agentId='';mode='chat';adminData=null;await api('/logout','POST',{});close();clearInterval(poll);S=null;messages=[];chatId='';currentDraft='';authView(false,location.pathname==='/admin');break;case'filter':only=v==='connected';render();break;case'modelpicker':modelPicker();break;case'modelsrefresh':close();await getModels();modelPicker();break;case'choosemodel':model=v;localStorage.setItem(pref17(),v);close();render();break;case'keys14':keys14();break;case'keyedit':keyEdit14(v);break;
case'pick14':{let [k,t]=v.split('|'),town=$('#town14').value.trim();close();mode=k;page='chat';mobile=false;let value=(t+' '+town).trim();if($('#prompt'))$('#prompt').value=value;currentDraft=value;render();$('#prompt')?.focus();break}
case'use14':{flow17=null;close();if(v==='draw'&&!kie16())break;mode=v;page='chat';mobile=false;render();$('#prompt')?.focus();break}
case'mcpconnect261':{let m=S.mcp261?.[v];if(!m)break;let options=[m.mode];if(m.mode==='public')options.push('oauth','bearer');let fields='<p class="muted">Подключение персонального аккаунта. Модель получит данные, необходимые для запрошенной задачи. Значимые действия требуют подтверждения.</p>'+ '<label>Способ подключения<select name="mode">'+options.map(x=>'<option value="'+esc(x)+'">'+esc(({public:'Публичный каталог',oauth:'OAuth · официальный вход',key:'API-ключ',bearer:'Bearer-токен'})[x])+'</option>').join('')+'</select></label>'+field(m.mode==='key'?'API-ключ (пусто — ключ сервера для 2ГИС)':'Токен (только для Bearer)','token','','password','autocomplete="new-password"')+field('Client ID (если сервис требует регистрацию)','client_id','','text','autocomplete="off"')+field('Client Secret (если выдан)','client_secret','','password','autocomplete="new-password"')+field('OAuth scopes (если указаны в документации)','scope','','text','autocomplete="off"');form('Подключить '+m.name,fields,async d=>{let r=await api('/mcp261/connect/'+v,'POST',d);if(r.authorize_url){location.assign(r.authorize_url);return}await refresh();toast('MCP настроен. Каталог загрузится при первом использовании.')},'Подключить');break}
case'mcpdisconnect261':confirmAction('Отключить MCP','Токены будут удалены из PLAYNIK. При необходимости отзовите доступ в настройках самого сервиса.',async()=>{await api('/mcp261/connect/'+v,'DELETE');await refresh()});break;
case'mcpinspect261':{try{let r=await api('/mcp261/tools/'+v);await refresh(false);modal('Инструменты MCP',r.tools.length?r.tools.map(t=>'<div class="item"><div><strong>'+esc(t.name)+'</strong><p class="muted">'+esc(t.description)+'</p><span class="tag">'+(t.read_only?'Чтение (для публичного доступа)':'Требует подтверждения')+'</span></div></div>').join(''):'<p>Сервис не предоставил инструменты.</p>',true)}catch(e){toast(e.message)}break}
case'mcpaction261':{let a=await api('/mcp261/action/'+v);let args=JSON.stringify(a.arguments,null,2);modal('Подтверждение действия','<p><strong>'+esc(a.service)+'</strong> · '+esc(a.name)+'</p><p class="muted">'+esc(a.description)+'</p><pre style="white-space:pre-wrap;overflow-wrap:anywhere;max-height:280px;overflow:auto">'+esc(args)+'</pre><p class="muted">Проверьте все параметры, включая сумму, адрес и получателя. Вызов выполняется один раз.</p><div class="formactions">'+(a.state==='pending'?btn('Отменить','mcpdecision261',v+':cancel','soft')+btn('Подтвердить действие','mcpdecision261',v+':approve','primary'):'<span class="tag">'+esc(({done:'Выполнено',failed:'Ошибка сервиса',unknown:'Результат неизвестен',executing:'Выполняется',cancelled:'Отменено',expired:'Истекло'})[a.state]||a.state)+'</span>')+'</div>',true);break}
case'mcpdecision261':{let [id,decision]=v.split(':');let buttons=overlay.querySelectorAll('button');buttons.forEach(b=>b.disabled=true);try{let r=await api('/mcp261/action/'+id,'POST',{decision});close();await refresh(false);if(chatId===r.chat)await openChat(r.chat);else render();toast(({done:'Сервис вернул результат',cancelled:'Отменено',failed:'Сервис вернул ошибку',unknown:'Результат неизвестен — проверьте сервис'})[r.state]||r.state)}finally{buttons.forEach(b=>b.disabled=false)}break}
case'partner260':{close();mode='chat';localStorage.setItem(accessKey17(),'auto');page='chat';mobile=false;currentDraft=v+' ';render();$('#prompt')?.focus();break}
case'mailconnect260':form('Подключение почты','<p class="muted">В настройках почтового сервиса включите IMAP и создайте отдельный пароль приложения. Не используйте основной пароль.</p>'+field('Адрес почты','login','','email','required autocomplete="off"')+field('Пароль приложения','password','','password','required autocomplete="new-password"'),async d=>{await api('/mail260/'+v,'POST',d);await refresh();toast('Настройка сохранена')},'Сохранить');break;
case'maildelete260':confirmAction('Удалить подключение','Пароль приложения будет удалён из PLAYNIK. При необходимости отзовите его в почтовом сервисе.',async()=>{await api('/mail260/'+v,'DELETE');await refresh()});break;
case'accent':setPref('accent',v);break;case'textsize':setPref('size',v);break;case'entersend':setPref('enter',!prefs.enter);break;case'password':form('Смена пароля',field('Текущий пароль','old','','password','required')+field('Новый пароль','next','','password','required minlength="12"'),async d=>{await api('/account/password','POST',d);toast('Пароль изменён')},'Сменить пароль');break;case'endsessions':await api('/account/sessions/end','POST',{});toast('Другие сеансы завершены');break;case'toolbox':toolbox();break;case'tool':close();toolForm(v);break;case'web16':{close();mode='search';page='chat';mobile=false;currentDraft=v+' ';if($('#prompt'))$('#prompt').value=currentDraft;render();$('#prompt')?.focus();break}
case'plugin':{let p=S.plugins.find(x=>x.id===Number(v));if(!p)break;
if(S.mcp261?.[p.kind]){mcpModal261(p);break}

if(p.kind.startsWith('partner_')||p.kind==='lenta'){let avail=S.available[p.kind];modal(p.name,'<p class="muted">Публичные страницы каталога через подключённые поисковые API. Регион, цены и наличие зависят от источников. Вход, заказ и бронь не выполняются.</p><div class="formactions">'+(selected('plugin',p.id)?btn('Искать в чате','partner260',p.name,'primary'):'')+(avail?btn(selected('plugin',p.id)?'Отключить':'Включить','toggleplugin',v,'soft'):S.user.role==='admin'?btn('Настроить поиск','keyedit','search','primary'):'Нужен поисковой API')+'</div>');break}
if(['rambler_mail','mailru_mail'].includes(p.kind)){let avail=S.available[p.kind];modal(p.name,'<p class="muted">Чтение входящих по IMAP. Пароль приложения хранится зашифрованным. По вашему запросу заголовки писем и запрошенные фрагменты передаются выбранной модели. Отправка, удаление и календарь не поддерживаются. Настройка не проверяется до первого чтения.</p><div class="formactions">'+btn(avail?'Заменить пароль':'Настроить IMAP','mailconnect260',p.kind,'primary')+(avail?btn(selected('plugin',p.id)?'Отключить':'Включить','toggleplugin',v,'soft')+btn('Удалить пароль','maildelete260',p.kind,'danger'):'')+(selected('plugin',p.id)?btn('Читать в чате','partner260','Покажи последние письма '+p.name,'soft'):'')+'</div>');break}

if(!p.kind&&['Город и события','Покупки и доставка','Путешествия'].includes(p.category)){toolForm(p.category==='Путешествия'?'travel':p.category==='Покупки и доставка'?'shop':'cafe',p.name);break}if(false){modal(p.name,'<p class="muted">Поиск публичных страниц через подключённые поисковые API. Без входа в аккаунт, покупки и бронирования.</p><div class="formactions">'+btn('Искать в интернете','web16',p.name,'primary')+'</div>');break}let avail=!!p.kind&&S.available[p.kind],personal=['todoist','readwise'].includes(p.kind);modal(p.name,`<div class="item"><span class="plugicon">${icon(plugIcon(p))}</span><div><strong>${esc(p.name)}</strong><p class="muted">${esc(p.description)}</p></div></div><p class="muted">${personal?(avail?'Персональный токен сохранён в зашифрованном виде. Только чтение.':'Подключите собственный токен сервиса. Только чтение.'):(avail?'Инструмент доступен в PLAYNIK.':p.kind?'Администратор должен добавить ключ API в конфигурацию сервера.':'Для сервиса нет API-адаптера. Подключение пока недоступно.')}</p><div class="formactions">${selected('plugin',p.id)&&['gis','events','search','lenta','kie','workspace','todoist','readwise','image'].includes(p.kind)?btn('Открыть в чате','use14',p.kind==='kie'?'draw':p.kind,'soft'):''}${avail?btn(selected('plugin',p.id)?'Отключить':'Включить','toggleplugin',v,'primary'):personal?btn('Подключить токен','connectpersonal',p.kind,'primary'):S.user.role==='admin'&&p.kind?btn('Настроить API','keyedit',['events','lenta'].includes(p.kind)?'search':p.kind,'primary'):btn('Закрыть','closemodal')}${personal&&avail?btn('Удалить токен','disconnectpersonal',p.kind,'danger'):''}</div>`);break}case'connectpersonal':{let n=v==='todoist'?'Todoist':'Readwise Reader';form('Подключить '+n,'<p class="muted">Используйте личный токен из настроек сервиса. Данные передаются модели только при выборе соответствующего режима в чате. Токен модели не передаётся.</p>'+field('Личный API-токен','token','','password','required autocomplete="off"'),async d=>{await api('/connectors/'+v,'POST',d);await refresh();toast('Сервис подключён')},'Подключить');break}case'disconnectpersonal':confirmAction('Отключить сервис','Сохранённый токен будет удалён из PLAYNIK.',async()=>{await api('/connectors/'+v,'DELETE');await refresh()});break;case'toggleplugin':await api('/select','POST',{kind:'plugin',item:Number(v),enabled:!selected('plugin',Number(v))});close();await refresh();break;case'pluginhelp':modal('Плагины','<p>Рекомендуемое доступны автоматически; сторонние сервисы требуют API-адаптера и разрешений.</p>');break;case'skill':await api('/select','POST',{kind:'skill',item:Number(v),enabled:!selected('skill',Number(v))});await refresh();break;case'editagent':{let x=S.agents.find(a=>a.id===v)||{};form(v?'Редактировать агента':'Новый агент',field('Название','name',x.name,'text','required')+area('Описание','description',x.description)+area('Промпт','prompt',x.prompt),async d=>{await api('/agents','POST',{...d,id:v||undefined});await refresh()},v?'Сохранить':'Создать');break}case'delagent':confirmAction('Удалить агента','Агент будет удалён, история чатов сохранится.',async()=>{await api('/agents/'+v,'DELETE');await refresh()});break;case'reuse':{let f=S.files.find(x=>x.id===v);if(!f)return;if(runs.has(chatId))newChat();if(!canAttach255(f))return toast('До 16 фотографий или 5 файлов');if(!files.some(x=>x.id===v))files.push(f);page='chat';mobile=false;render();break}case'attach':$('#fileinput')?.click();break;case'detach':files=files.filter(f=>f.id!==v);render();break;case'newfolder':form('Новая папка',field('Название','name','','text','required'),async d=>{await api('/folders','POST',d);await refresh()},'Создать');break;case'openfolder':folder=v;render();break;case'delfolder':confirmAction('Удалить папку','Файлы будут перемещены в основную папку.',async()=>{await api('/folders/'+v,'DELETE');folder='';await refresh()});break;case'delfile':confirmAction('Удалить файл','Файл будет удалён.',async()=>{await api('/files/'+v,'DELETE');await refresh()});break;case'settingtab':tab=v;render();break;case'theme':await api('/settings','PATCH',{theme:v});await refresh();break;case'name':form('Изменить имя',field('Имя','name',S.user.name,'text','required'),async d=>{await api('/settings','PATCH',d);await refresh()});break;case'push':await enablePush();break;case'install':if(installEvent){await installEvent.prompt();installEvent=null}else toast('Откройте меню браузера → Установить приложение / На экран «Домой»');break;case'deleteaccount':form('Удаление аккаунта','<p>Данные будут удалены без восстановления.</p>'+field('Введите пароль','password','','password','required'),async d=>{await api('/account','DELETE',d);S=null;clearInterval(poll);authView()},'Удалить');break;case'drawer':drawer=drawer===v?'':v;render();break;case'closedrawer':drawer='';render();break;case'readnot':await api('/notifications/read','POST',{});await refresh();break;case'edittask':{let t=S.tasks.find(x=>x.id===v)||{};form(v?'Редактировать задачу':'Новая задача',field('Название','title',t.title,'text','required')+field('Срок и время','due',dateValue(t.due),'datetime-local'),async d=>{await api('/tasks','POST',{id:v||undefined,title:d.title,due:d.due?Math.floor(new Date(d.due).getTime()/1000):0,done:t.done});await refresh()});break}case'taskcheck':{let t=S.tasks.find(x=>x.id===v);await api('/tasks','POST',{...t,done:el.checked});await refresh();break}case'deltask':confirmAction('Удалить задачу','Напоминание будет удалено.',async()=>{await api('/tasks/'+v,'DELETE');await refresh()});break;case'suggest':if(v==='Создать изображение'){await action('use14','draw');break}if(v==='Разобрать документ'){$('#fileinput').click();break}if(!$('#prompt').value&&!files.length&&briefing17(v)){let b=briefing17(v);start17(v,b.steps,b.tool);break}currentDraft=v;if($('#prompt'))$('#prompt').value=v;$('#prompt')?.focus();break;case'send':await send();break;case'stop':{let job=runs.get(chatId);if(job?.token)await api('/chat/'+chatId+'/stop','POST',{token:job.token});abort?.abort();break};case'copymsg':await navigator.clipboard.writeText(noEmoji(messages[Number(v)].content));toast('Скопировано');break;case'imageview':modal('Изображение',`<img style="width:100%;border-radius:8px" src="/api/image/${esc(v)}" alt="Изображение"><div class="formactions"><a href="/api/files/${esc(v)}" download>Скачать</a></div>`,true);break;case'audio16':{close();if(!kie16())break;let f=document.createElement('input');f.type='file';f.accept='audio/*,.webm,.m4a,.mp4';f.onchange=()=>{if(f.files.length&&confirm('Отправить аудио в Kie для платного распознавания?'))transcribe16(f.files[0],chatId,S.user.id)};f.click();break}case'voice':speech();break;case'cloudvoice':close();await cloudVoice();break;case'admintab':adminTab=v;q='';render();break;case'adminlogout':await api('/admin/users','POST',{id:v,action:'logout'});toast('Сеансы завершены');await adminRefresh();break;case'admincsv':adminCsv();break;case'adminrefresh':await adminRefresh();break;case'adminuser':{let u=adminData.users.find(x=>x.id===v)||{};form(v?'Редактировать пользователя':'Добавить пользователя',field('Имя','name',u.name,'text','required')+field('Email','email',u.email,'email','required')+field(v?'Новый пароль (необязательно)':'Пароль','password','','password',v?'minlength="12" maxlength="256"':'required minlength="12" maxlength="256"'),async d=>{await api('/admin/users','POST',{...d,id:v,action:v?'edit':'create'});await adminRefresh()});break}case'blockuser':await api('/admin/users','POST',{id:v,action:'block'});await adminRefresh();break;case'deluser':confirmAction('Удаление пользователя','Все данные пользователя будут удалены.',async()=>{await api('/admin/users','POST',{id:v,action:'delete'});await adminRefresh()});break;case'admincatalog':{let t=adminTab,r=adminData[t].find(x=>x.id===Number(v))||{};form(v?'Редактировать':'Добавить',field('Название','name',r.name,'text','required')+(t==='skills'?area('Инструкция','prompt',r.prompt):field('Категория','category',r.category)+area('Описание','description',r.description)+field('Значок','icon',r.icon)+`<label>Обработчик<select name="kind">${['','search','image','reminders','archive','documents','workspace','todoist','readwise','kie','gis','lenta','events','sandbox','partner_samokat','partner_megamarket','partner_lemanapro','partner_ozontravel','partner_trip','rambler_mail','mailru_mail','mcp_vkusvill','mcp_tutu',...Object.keys(S.mcp261||{})].filter((k,n,a)=>a.indexOf(k)===n).map(k=>`<option value="${k}" ${r.kind===k?'selected':''}>${k||'Нет адаптера'}</option>`).join('')}</select></label>`),async d=>{await api('/admin/catalog','POST',{...d,table:t,id:v?Number(v):undefined,enabled:r.enabled!==0,action:'save'});await adminRefresh();await refresh()});break}case'togglecatalog':{let r=adminData[adminTab].find(x=>x.id===Number(v));await api('/admin/catalog','POST',{...r,table:adminTab,enabled:!r.enabled,action:'save'});await adminRefresh();await refresh();break}case'delcatalog':confirmAction('Удалить запись','Запись исчезнет из каталога.',async()=>{await api('/admin/catalog','POST',{table:adminTab,id:Number(v),action:'delete'});await adminRefresh();await refresh()});break;case'closemodal':close();break}}
document.addEventListener('click',e=>{let el=e.target.closest('[data-act]');if(!el){if(overlay.querySelector('.popover')&&!e.target.closest('.popover'))close();return}if(el.classList.contains('modalback')&&e.target!==el)return;if(el.tagName==='INPUT')return;action(el.dataset.act,el.dataset.v||'',el).catch(e=>toast(e.message))});document.addEventListener('change',e=>{if(e.target.dataset.act==='taskcheck')action('taskcheck',e.target.dataset.v,e.target).catch(e=>toast(e.message))});document.addEventListener('submit',async e=>{if(e.target.id==='memoryform'||e.target.id==='adminsettings'){e.preventDefault();try{let d=Object.fromEntries(new FormData(e.target));if(e.target.id==='memoryform'){await api('/settings','PATCH',d);await refresh()}else{d.registration=d.registration==='1';await api('/admin/settings','POST',d);Console300.saved();await adminRefresh();await refresh()}toast('Сохранено')}catch(e){toast(e.message)}}});document.addEventListener('keydown',e=>{if(e.key==='Escape'){close();if(drawer){drawer='';render()}}});boot();

function storagePanel18(d){
 return '<div class="content narrow"><h2>Selectel S3</h2><p>laynik55 · Москва · ru-6</p><p class="muted">https://s3.ru-6.storage.selcloud.ru · HTTPS 443</p><div class="item"><div><strong>'+ (d.configured?'Ключи сохранены':'Ожидает подключения')+'</strong><p>'+esc(d.state)+'</p><p>В S3 '+d.copied+' из '+d.total+' файлов · '+(d.bytes/1048576).toFixed(2)+' МБ</p><progress max="'+Math.max(1,d.total)+'" value="'+d.copied+'"></progress></div></div><div class="form"><label>Access key<input id="access18" type="password" autocomplete="off"></label><label>Secret key<input id="secret18" type="password" autocomplete="new-password"></label><p class="muted">После сохранения начнётся фоновое копирование. Заменяйте ключи только на ключи того же бакета.</p>'+btn('Сохранить и перенести','save18','','primary')+(d.configured?btn('Повторить перенос','sync18')+btn('Освободить место на VDS','clean18','','ghost'):'')+'</div></div>'
}
document.addEventListener('change',async e=>{
 if(e.target.id!=='avatar18'||!e.target.files.length)return;
 let fd=new FormData();fd.append('file',e.target.files[0]);
 try{await api('/avatar18','POST',fd);await refresh();toast('Фото обновлено')}catch(ex){toast(ex.message)}
})
let fx22='',format19='',clipStart19=0,clipLength19=30,mute19=false;
const types19={txt:'Текст · TXT',md:'Markdown',csv:'Таблица · CSV',zip:'Проект · ZIP',pptx:'Презентация · PPTX',docx:'Документ · Word',pdf:'Документ · PDF',xlsx:'Таблица · Excel',site:'Сайт · ZIP',game:'Игра · ZIP',video:'Видеомонтаж · MP4',reader:'Прочитать страницу'};
function detect19(t){
 if(format19)return format19;
 if(mode!=='chat'||access17()==='text')return '';
 if(/https:\/\//i.test(t)&&/прочитай|открой|изучи|проанализируй|перескажи/i.test(t))return 'reader';
 if(/^(?:как |почему |что такое |объясни|не создавай|не делай)/i.test(t))return '';
 if(/^(?:изучи|проверь|проанализируй|объясни|разбери|прочитай)/i.test(t))return '';
 if(!/(?:нужен|нужна|нужно|хочу|можешь|собрать|подготовить|закажу|в формате|создать|разработать|сделать|сделай|создай|собери|подготовь|разработай|сгенерируй|напиши|оформи|составь|сверстай|выгрузи)/i.test(t))return '';
 if(/^(?:(?:сделай|создай|сверстай|разработай|собери|подготовь)\s+(?:мне\s+)?(?:(?:красивый|современный|адаптивный|простой|готовый|новый|маркетинговый)\s+){0,3}(?:сайт|лендинг)|(?:сайт|лендинг)\s+(?:сделай|создай|сверстай|разработай|собери))/i.test(t))return 'site';
 if(/(?:логотип|картинк|изображени|рисунок|иллюстраци)/i.test(t))return '';
 for(let [k,re] of Object.entries({csv:/\bcsv\b/i,txt:/\btxt\b|текстовый файл/i,md:/markdown/i,zip:/\bzip\b|архив/i,pptx:/презентаци|pptx/i,xlsx:/excel|xlsx|таблиц/i,pdf:/pdf/i,docx:/docx|word|документ|договор|резюме|бизнес.план|коммерческое предложение/i,site:/сайт|лендинг/i,game:/игру|мини-игр/i}))if(re.test(t))return k;
 return ''
}
function panel19(){
 modal('Что подготовить?',btn('Фоновый агент','agent20','','primary')+btn('Студия','home20')+ '<div class="grid2">'+Object.entries(types19).map(([k,n])=>btn(n,'kind19',k,'soft')).join('')+'</div><p class="muted">Результаты сохраняются в файлах. Чтение публичных страниц использует Tavily.</p>')
}
function result19(m){
 const lines=String(m.content||'').trim().split(/\n+/), cards=lines.map(x=>x.match(/^\[result19:([a-f0-9]{32}):([a-zA-Z0-9._-]+)\]$/));
 if(!cards.some(Boolean))return '';
 return cards.map((a,n)=>{if(!a)return '<p class="muted">'+esc(lines[n])+'</p>';let f=S?.files?.find(x=>x.id===a[1]);let size=f?' · '+(f.size>=1048576?(f.size/1048576).toFixed(1)+' МБ':Math.max(1,Math.round(f.size/1024))+' КБ'):'';return '<div class="item" style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;border:1px solid #8884;border-radius:12px;padding:12px;margin:6px 0">'+icon(a[2].endsWith('.zip')?'archive':'file')+'<div style="flex:1"><strong>'+esc(a[2])+'</strong><div class="muted">'+esc(a[2].split('.').pop().toUpperCase()+size)+'</div></div>'+(a[2]==='site.zip'?btn('Открыть сайт','site242',a[1],'soft'):'')+'<a class="soft" download href="/api/files/'+a[1]+'">Скачать</a></div>'}).join('')
}
function workContent256(m,active=false){
 let steps=m.work256||[];if(typeof steps==='string')try{steps=JSON.parse(steps)}catch{steps=[]}
 if(!Array.isArray(steps)||!steps.length)return '';
 let sec=Math.max(0,(m.work_end256||Math.floor(Date.now()/1000))-(m.work_start256||0));
 if(!active&&sec<4&&steps.length<4)return '';
 return '<details '+(active?'open':'')+' style="font-size:12px;color:var(--muted,#888);margin:0 0 12px;border-bottom:1px solid #8883;padding-bottom:8px"><summary style="cursor:pointer">'+(active?'Ход выполнения':'Выполнение · '+sec+' с')+'</summary>'+steps.map((x,i)=>'<div style="margin-top:8px">'+esc(new Date(x.at*1000).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'}))+' · '+esc(x.label)+'</div>').join('')+'</details>'
}
async function recover256(id){
 if(!S||runs.has(id))return;
 let owner=S.user.id, state=await api('/chat/'+id+'/run').catch(()=>null);
 if(!state||S?.user.id!==owner||runs.has(id))return;
 if(state.state!=='running'){
  if(state.error&&state.state!=='done'&&state.question_mid)sendErrors.set(id,state.error);
  if(chatId===id&&page==='chat')render();
  return;
 }
 let control=new AbortController(), list=await api('/chats/'+id).catch(()=>null);
 if(!list||runs.has(id)||S?.user.id!==owner)return;
 let reply={role:'assistant',content:state.answer||'',refs:state.refs,work256:state.steps,work_start256:state.created,work_end256:state.updated};
 list.push(reply);let job={token:state.token,control,list,phase:state.phase};runs.set(id,job);
 if(chatId===id){messages=list;render()}
 try{
  while(!control.signal.aborted&&S?.user.id===owner){
   await new Promise(r=>setTimeout(r,950));
   let data=await api('/chat/'+id+'/run').catch(()=>null);
   if(!data)continue;
   if(data.token!==job.token||data.state!=='running'){if(data.error)sendErrors.set(id,data.error);break}
   job.phase=data.phase;Object.assign(reply,{content:data.answer||'',refs:data.refs,work256:data.steps,work_start256:data.created,work_end256:data.updated});
   if(chatId===id&&page==='chat'){
    if(data.question_mid&&!list.some(m=>m.id===data.question_mid)){let fresh=await api('/chats/'+id).catch(()=>null);if(fresh){list.splice(0,list.length,...fresh,reply);messages=list;render()}}
    let box=$('#messages'),follow=box&&box.scrollHeight-box.scrollTop-box.clientHeight<100;
    let el=$('#messageinner .msg:last-child .msgbody');if(el)el.innerHTML=reply17(reply);
    let work=$('#messageinner .msg:last-child .work256');if(work)work.innerHTML=workContent256(reply,true);
    let phase=$('.phase');if(phase)phase.innerHTML=icon('refresh')+' '+esc(job.phase);if(follow)scrollMessages()
   }
  }
 }finally{
  runs.delete(id);
  if(S?.user.id===owner){let history=await api('/chats/'+id).catch(()=>null);await refresh(false).catch(()=>{});if(chatId===id&&history)messages=history;if(page==='chat')render()}
 }
}

let projectId20='',jobs20=[],sending20=false,watch20=false;
function home20(){
 modal('Рабочее пространство','<div class="grid2">'+btn(icon('spark')+' Агент','agent20')+btn(icon('workspace')+' Python / Blender','start22','Создай 3D-модель в Blender: ')+btn(icon('panel')+' Браузер','browser22')+btn(icon('mic')+' Комната','room22')+btn(icon('edit')+' Веб-редактор','design22')+btn(icon('image')+' Видеомонтаж','kind19','video')+btn(icon('search')+' Чтение сайтов','reader20')+btn(icon('chart')+' Анализ таблиц','csv20')+btn(icon('archive')+' Архив чатов','archiveChats21')+btn(icon('folder')+' Собрать ZIP','library21')+btn(icon('clock')+' Автоматизации','timers20')+btn(icon('folder')+' Проекты','projects20')+btn(icon('file')+' Редактор','draft20')+btn(icon('clock')+' Очередь','jobs20')+btn(icon('workspace')+' Создать файл','panel19')+btn(icon('search')+' Поиск в чатах','find20')+'</div>')
}
function projects20(){
 let rows=S.projects20||[];
 modal('Проекты','<div class="form">'+btn('Новый проект','editProject20','','primary')+rows.map(p=>'<div class="row">'+btn(esc(p.title),'project20',p.id,'soft')+ib('settings','editProject20',p.id,'Изменить')+'</div>').join('')+'</div>')
}
function project20(id){
 let p=S.projects20.find(x=>x.id===id);if(!p)return;
 modal(p.title,'<p class="muted">'+esc(p.brief)+'</p><div class="form">'+btn('Новый чат проекта','newProjectChat20',id,'primary')+(chatId?btn('Перенести текущий чат сюда','link20',id):'')+S.chats.filter(c=>c.project===id).map(c=>btn(esc(c.title),'goto20',c.id)).join('')+btn('Удалить проект, оставить чаты','removeProject20',id,'ghost')+'</div>')
}
function bar20(){
 let p=S.projects20?.find(x=>x.id===projectId20),j=jobs20.find(x=>x.chat===chatId&&['queued','running'].includes(x.state));
 return (p?btn(icon('folder')+esc(p.title),'project20',p.id,'soft small'):'')+(j?btn(icon('refresh')+esc(j.phase),'jobs20','','soft small'):'')
}
async function draft20(index='',v=0){
 if(!chatId)return toast('Откройте чат с сообщениями');
 let id=chatId,data=await api('/studio/draft/'+id+'?v='+v);
 let value=index!==''?messages[Number(index)].content:data.draft?.body||'';
 modal('Редактор чата','<div class="toolbar">'+btn('Сохранить версию','saveDraft20','','primary')+'<select id="versions20"><option value="">История</option>'+data.versions.map(x=>'<option value="'+x.version+'">Версия '+x.version+'</option>').join('')+'</select></div><textarea id="editor20" aria-label="Содержимое документа">'+esc(value)+'</textarea><div class="toolbar">'+['docx','pdf','pptx','xlsx','site','game'].map(k=>btn(k.toUpperCase(),'export20',k)).join('')+'</div><div id="saved20" class="muted">Последние 20 сохранений. Для XLSX нужна таблица Markdown, для ZIP — полный HTML.</div>',true);
 let box=$('#editor20');box.dataset.chat=id;box.dataset.base=data.versions[0]?.version||0;
 $('#versions20').onchange=e=>{if(e.target.value&&confirm('Заменить текст редактора выбранной версией?'))draft20('',Number(e.target.value))}
}
function queue20(){
 modal('Фоновые задания','<div id="queue20">'+queueRows20()+'</div>')
}
function queueRows20(){
 return jobs20.map(j=>'<div class="row"><div>'+btn(esc(S.chats.find(x=>x.id===j.chat)?.title||'Чат'),'goto20',j.chat,'ghost')+'<p class="muted">'+esc(j.phase)+'</p></div>'+(['queued','running'].includes(j.state)?btn('Остановить','cancel20',j.id):'')+'</div>').join('')||'<p class="muted">Заданий пока нет</p>'
}
async function watchJobs20(force=false){
 if(!S||watch20)return;watch20=true;
 try{
 let owner=S.user.id,rows=await api('/studio/jobs');if(owner!==S?.user.id)return;
 let changes=rows.filter(x=>jobs20.some(j=>j.id===x.id&&j.state!==x.state)||(!jobs20.some(j=>j.id===x.id)&&x.created>Date.now()/1000-25));
 jobs20=rows;
 if($('#queue20'))$('#queue20').innerHTML=queueRows20();
 if($('#bar20'))$('#bar20').innerHTML=bar20();
 let finished=changes.filter(j=>['done','error','cancelled'].includes(j.state));
 if(finished.length||force){
 let id=chatId;
 let state=await api('/state');if(owner!==S?.user.id)return;S=state;
 if(finished.length)toast('Агент · '+finished[0].phase);
 if(id&&id===chatId&&page==='chat'&&!runs.has(id)&&(force||finished.some(j=>j.chat===id))){
 let hist=await api('/chats/'+id);if(id===chatId&&!runs.has(id)&&page==='chat'&&owner===S?.user.id){messages=hist;render()}
 }
 }
 }finally{watch20=false}
}
setInterval(()=>{if(S&&(jobs20.some(j=>['queued','running'].includes(j.state))||Date.now()%21000<3500))watchJobs20().catch(()=>{})},3500);
async function submit20(prompt,web,image){
 if(sending20||!model||!S)return toast('Выберите модель и дождитесь отправки');
 sending20=true;
 try{
 let owner=S.user.id,id=chatId,prior=files.map(f=>f.id),oldRoute=route;
 if(!id){
 let c=await api('/chats','POST',{title:prompt.slice(0,70),agent_id:agentId,project:projectId20});
 if(oldRoute!==route||owner!==S?.user.id)return;
 id=chatId=c.id
 }
 await api('/studio/jobs/'+id,'POST',{prompt,web,image,model,files:prior});
 if(id===chatId&&owner===S?.user.id){files=[];currentDraft='';format19='';mode='chat';if($('#prompt'))$('#prompt').value='';messages.push({role:'user',content:prompt});render()}
 toast('Задание добавлено в очередь');await watchJobs20(true)
 }finally{sending20=false}
}
function agent20(prompt){
 form('Фоновый агент','<label>Задача<textarea name="prompt" required maxlength="8000" rows="5">'+esc(prompt||'')+'</textarea></label><p class="muted">Модель составит план и подготовит до четырёх форматов. Можно попросить ZIP. Вложено документов · '+files.length+'. Каждый вызов расходует лимит и может оплачиваться.</p><label><input type="checkbox" name="web" '+(active17('search')?'':'disabled')+'> Поиск через Tavily · до трёх запросов</label><label><input type="checkbox" name="image" '+(active17('kie')?'':'disabled')+'> Разрешить одну генерацию GPT Image 2</label>',d=>submit20(d.prompt,!!d.web,!!d.image),'Запустить')
}
async function timers20(){
 let rows=await api('/studio/timers');
 modal('Автоматизации','<div class="form">'+(chatId?btn('Создать для текущего чата','addtimer20','','primary'):'<p>Откройте чат, чтобы задать расписание.</p>')+rows.map(t=>'<div class="row"><div><strong>'+esc(t.prompt)+'</strong><p class="muted">'+esc(new Date(t.due*1000).toLocaleString())+' · '+(t.period===0?'Один раз':t.period===86400?'Ежедневно':'Еженедельно')+'</p></div>'+ib('close','delTimer20',t.id,'Отменить расписание')+'</div>').join('')+'</div>')
}
async function stats20(){
 let d=await api('/admin/operations20');
 modal('Работа платформы','<p>Проектов · '+d.projects+' / Расписаний · '+d.timers+'</p><h3>Фоновые задания</h3>'+d.jobs.map(x=>'<p>'+esc(({queued:'В очереди',running:'В работе',done:'Завершено',error:'Ошибка',cancelled:'Остановлено'})[x.state])+' · '+x.n+'</p>').join(''))
}
let pages20=[],pageOwner20='',current20=0;
function reader20(){
 if(pageOwner20!==S.user.id){pages20=[];pageOwner20=S.user.id}
 let p=pages20[current20];
 modal('Чтение сайтов','<div class="toolbar"><input id="url20" type="url" placeholder="https://…" value="'+esc(p?.url||'')+'">'+btn('Открыть','read20','','primary')+'</div><p class="muted">Только публичные страницы. Адрес получит Tavily. Не вставляйте ссылки для входа или доступа к личным файлам.</p><div class="toolbar">'+pages20.map((x,i)=>btn(esc(x.title),'selectPage20',i,i===current20?'primary':'soft')).join('')+'</div>'+(p?'<div class="toolbar">'+btn('В редактор','pageDraft20')+btn('Обсудить в чате','pageAsk20')+btn('Закрыть вкладку','dropPage20')+'</div><article id="article20">'+esc(p.text)+'</article>':''),true)
}
function csv20(){
 modal('Быстрый анализ таблицы','<p>Вставьте данные с заголовками из Excel или CSV. Числа анализируются на вашем устройстве.</p><textarea id="csv20" rows="6" placeholder="Месяц;Продажи"></textarea>'+btn('Рассчитать','calculate20','','primary')+'<div id="chart20"></div>',true)
}
function calculate20(){
 let rows=$('#csv20').value.trim().split(/\r?\n/).slice(0,10001);
 let sep=rows[0].includes('\t')?'\t':rows[0].includes(';')?';':',';
 if(rows.some(x=>x.includes('"')))return toast('Для сложного CSV используйте вставку из Excel без кавычек');
 let heads=rows.shift().split(sep).slice(0,40),cells=rows.map(x=>x.split(sep));
 const label=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:3});
 $('#chart20').innerHTML=heads.map((h,k)=>{
 let nums=cells.map(r=>(r[k]||'').trim().replace(/\s/g,'').replace(',','.')).filter(v=>v&&Number.isFinite(Number(v))).map(Number);
 if(!nums.length)return '';
 let total=nums.reduce((s,n)=>s+n,0),min=Math.min(...nums),max=Math.max(...nums);
 let points=nums.slice(-100).map((v,i,a)=>(5+590*i/Math.max(1,a.length-1))+','+(95-85*(v-min)/(max-min||1))).join(' ');
 return '<h3>'+esc(h)+'</h3><div>Значений '+nums.length+' · Сумма '+label(total)+' · Среднее '+label(total/nums.length)+' · Мин. '+label(min)+' · Макс. '+label(max)+'</div><svg viewBox="0 0 600 110" width="100%" aria-label="Последние числовые значения"><polyline fill="none" stroke="currentColor" stroke-width="2" points="'+points+'"/></svg>'
 }).join('')||'Не нашлось числовых столбцов'
}
function library21(){
 modal('Собрать архив','<p class="muted">До 30 файлов, до 19 МБ вместе</p><div class="form" id="list21">'+S.files.map(f=>'<label><input type="checkbox" value="'+esc(f.id)+'"> '+esc(f.name)+' · '+Math.ceil(f.size/1024)+' КБ</label>').join('')+'</div><div id="archive21">'+btn('Собрать ZIP','pack21','','primary')+'</div>',true)
}
function archiveChats21(){
 let rows=S.chats.filter(c=>c.mark==='archive');
 modal('Архив чатов','<div class="form">'+(rows.map(c=>'<div class="row">'+btn(esc(c.title),'goto20',c.id)+btn('Вернуть','mark21','normal:'+c.id)+'</div>').join('')||'Архив пуст')+'</div>')
}
async function preview21(id){
 let f=S.files.find(x=>x.id===id);if(!f)return;
 if(f.name==='site.zip')return siteView242(id);
 if(/\.(png|jpe?g|webp)$/i.test(f.name))return action('imageview',id);
 modal(f.name,'<div id="article20">Извлекаю текст…</div><a download href="/api/files/'+id+'">Скачать оригинал</a>',true);
 let box=$('#article20');
 try{box.textContent=(await api('/studio/preview/'+id)).text||'Нет текста'}catch(e){box.textContent=e.message}
}
function saveText21(name,content){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
document.addEventListener('paste',e=>{
 if(e.target.id!=='prompt'||!e.clipboardData?.files?.length)return;
 e.preventDefault();upload(e.clipboardData.files)
})
document.addEventListener('dragover',e=>{if(S&&page==='chat'&&e.dataTransfer.types.includes('Files'))e.preventDefault()})
document.addEventListener('drop',e=>{if(S&&page==='chat'&&e.dataTransfer.files.length){e.preventDefault();upload(e.dataTransfer.files)}})
function config22(){form('Подключения','<p class="muted">Оставьте поля пустыми, чтобы сохранить текущие значения.</p>'+field('Browserbase · Project ID','project','','password')+field('Browserbase · API key','browser','','password')+field('TURN URL','turn')+field('TURN пользователь','turn_user')+field('TURN пароль','turn_pass','','password'),async d=>{await api('/admin/extras','POST',d);toast('Сохранено')})}
let roomState22=null;
function leave22(){
 let r=roomState22;if(!r)return;
 roomState22=null;clearInterval(r.timer);r.pc.close();r.tracks.forEach(t=>t.stop())
}
window.addEventListener('pagehide',leave22)
function room22(r){
 modal('Комната для двоих','<p>Код для приглашения</p><input readonly id="invite22" value="'+esc(r.id)+'"><p id="state22">Ожидаем второго участника</p><video autoplay playsinline controls id="remote22" style="width:100%;max-height:30dvh"></video><div class="toolbar"><button class="soft" id="talk22">Микрофон</button><button class="soft" id="share22">Показать экран</button><button class="ghost" id="end22">Завершить</button></div><textarea maxlength="50000" id="doc22" rows="5" style="width:100%"></textarea><div class="toolbar"><button id="write22" class="primary">Передать правки</button><button id="reload22" class="soft">Загрузить общую версию</button><button id="save22" class="soft">Скачать</button></div>',true)
 let pc=new RTCPeerConnection({iceServers:r.ice}),tracks=new Set(),pending=[],after=0,dirty=false,started=false,polling=false;
 roomState22={pc,tracks}
 let box=$('#doc22'),state=$('#state22'),video=$('#remote22'),stream=new MediaStream()
 box.value=r.doc||'';box.oninput=()=>dirty=true;video.srcObject=stream
 let call=(action,args={})=>api('/studio/room','POST',{id:r.id,action,...args}),send=value=>call('signal',{value}).catch(e=>toast(e.message))
 let audio=pc.addTransceiver('audio',{direction:'sendrecv'}).sender,screen=pc.addTransceiver('video',{direction:'sendrecv'}).sender
 pc.onicecandidate=e=>{if(e.candidate)send({ice:e.candidate.toJSON()})}
 pc.ontrack=e=>{stream.addTrack(e.track);video.play().catch(()=>state.textContent='Нажмите воспроизведение для звука')}
 pc.onconnectionstatechange=()=>state.textContent=({connected:'Соединение установлено',connecting:'Соединяемся',failed:'Нет соединения. Может потребоваться TURN.',disconnected:'Связь прервалась'})[pc.connectionState]||'Ожидание'
 for(let [selector,sender,kind] of [['#talk22',audio,'audio'],['#share22',screen,'video']]){
  let button=$(selector),initial=button.textContent;
  button.onclick=async()=>{
   try{
    if(sender.track){sender.track.stop();await sender.replaceTrack(null);button.textContent=initial;return}
    let capture=kind==='audio'?await navigator.mediaDevices.getUserMedia({audio:true}):await navigator.mediaDevices.getDisplayMedia({video:true,audio:false})
    let t=capture.getTracks()[0];if(roomState22?.pc!==pc){t.stop();return}
    tracks.add(t);t.onended=()=>{sender.replaceTrack(null).catch(()=>{});button.textContent=initial}
    try{await sender.replaceTrack(t)}catch(e){t.stop();throw e}
    button.textContent=kind==='audio'?'Выключить микрофон':'Остановить показ'
   }catch{toast('Проверьте разрешения и поддержку устройства')}
  }
 }
 $('#save22').onclick=()=>saveText21('notes.txt',box.value)
 $('#write22').onclick=async()=>{try{let value=box.value;let x=await call('write',{doc:value,rev:r.rev});r.rev=x.rev;dirty=box.value!==value;toast('Правки сохранены')}catch(e){toast(e.message)}}
 $('#reload22').onclick=async()=>{if(!dirty||confirm('Заменить местные правки?')){let x=await call('poll');box.value=x.doc;r.rev=x.rev;dirty=false}}
 $('#end22').onclick=()=>{call('close').catch(()=>{});close()}
 roomState22.timer=setInterval(async()=>{
  if(polling)return;polling=true
  try{
   let x=await call('poll',{after,rev:r.rev})
   if(roomState22?.pc!==pc)return
   if(x.rev>r.rev&&!dirty){box.value=x.doc;r.rev=x.rev}
   if(r.owner&&x.connected&&!started){started=true;await pc.setLocalDescription(await pc.createOffer());await send({sdp:pc.localDescription})}
   for(let ev of x.signals){
    let v=JSON.parse(ev.body);after=ev.id
    if(v.ice){if(pc.remoteDescription)await pc.addIceCandidate(v.ice);else pending.push(v.ice)}
    if(v.sdp){
     await pc.setRemoteDescription(v.sdp)
     for(let c of pending.splice(0))await pc.addIceCandidate(c)
     if(v.sdp.type==='offer'){await pc.setLocalDescription(await pc.createAnswer());await send({sdp:pc.localDescription})}
    }
   }
  }catch(e){if(roomState22?.pc===pc){state.textContent=e.message;leave22()}}finally{polling=false}
 },1600)
}
function design22(){
 modal('Веб-редактор','<div class="toolbar"><select id="type22"><option value="site">Страница</option><option value="game">Игра на реакцию</option></select><input id="title22" value="Новый проект" maxlength="80"><input type="color" id="color22" value="#314bcc"><input type="color" id="bg22" value="#edf1ff"></div><textarea id="desc22" rows="2" style="width:100%">Подзаголовок проекта</textarea><div id="canvas22" style="padding:36px 12px;border-radius:20px;text-align:center"><h1 id="h22"></h1><p id="p22"></p><button class="primary" id="target22">Подробнее</button></div><div class="toolbar"><input id="label22" value="Подробнее"><select id="size22"><option value="100%">Компьютер</option><option value="360px">Телефон</option></select><button class="primary" id="html22">Скачать HTML</button><button class="soft" id="lab22">Скачать JS-лабораторию</button></div><p class="muted">Шаблонный редактор. Для запуска своего JavaScript откройте скачанную лабораторию в браузере.</p>',true)
 let n=0,canvas=$('#canvas22'),target=$('#target22')
 function paint(){
  canvas.style.background=$('#bg22').value;canvas.style.color=$('#color22').value;canvas.style.maxWidth=$('#size22').value;canvas.style.margin='16px auto'
  $('#h22').textContent=$('#title22').value;$('#p22').textContent=$('#desc22').value;target.style.background=$('#color22').value;target.style.color='white'
  target.textContent=$('#type22').value==='game'?'Очки · '+n:$('#label22').value
 }
 for(let x of overlay.querySelectorAll('input,textarea,select'))x.oninput=paint
 paint()
 target.onclick=()=>{if($('#type22').value==='game'){n++;target.style.transform='translateX('+(Math.random()*120-60)+'px)';paint()}else $('#p22').hidden=!$('#p22').hidden}
 $('#html22').onclick=()=>{
 let game=$('#type22').value==='game';n=0;target.style.transform='';$('#p22').hidden=false;paint()
 saveText21('index.html','<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc($('#title22').value)+'</title><style>body{font:17px system-ui;margin:5vw;overflow-wrap:anywhere}button{border:none;border-radius:12px;padding:14px;cursor:pointer}#canvas22{min-height:50vh;display:grid;place-items:center}</style>'+canvas.outerHTML+'<script>let n=0;document.querySelector("#target22").onclick=function(){'+(game?'this.textContent="Очки · "+(++n);this.style.transform="translateX("+(Math.random()*120-60)+"px)"':'let p=document.querySelector("#p22");p.hidden=!p.hidden')+'}</script></html>')
 }
 $('#lab22').onclick=()=>saveText21('playnik-js.html',lab22())
}
function lab22(){
 return '<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' \'unsafe-eval\'; worker-src blob:; style-src \'unsafe-inline\'; connect-src \'none\'"><title>PLAYNIK JS</title><style>body{font:18px system-ui;margin:6vw}textarea{width:100%;height:42vh}button{padding:12px}</style><h2>PLAYNIK · JavaScript</h2><p>Локальный Worker без DOM. До двух секунд. Запускайте только доверенный код.</p><textarea id="src">console.log(2+2)</textarea><button id="go">Запустить</button><pre id="out"></pre><script>document.getElementById("go").onclick='+runLab22.toString()+'</script>'
}
function runLab22(){
 let out=document.getElementById('out'),url=URL.createObjectURL(new Blob(['console.log=(...v)=>postMessage(v.join(" "));'+document.getElementById('src').value],{type:'text/javascript'}))
 let worker=new Worker(url);out.textContent='';URL.revokeObjectURL(url)
 worker.onmessage=e=>{if(out.textContent.length<20000)out.textContent+=String(e.data).slice(0,2000)+'\n';else worker.terminate()}
 worker.onerror=e=>out.textContent=e.message;setTimeout(()=>worker.terminate(),2000)
}

async function siteView242(id){
 modal('Просмотр сайта','<div id="view242">Загружаю страницу…</div>',true)
 const host=$('#view242')
 try{
  const data=await api('/studio/site242/'+id,'POST',{})
  if(!host.isConnected)return
  host.innerHTML='<div class="toolbar"><button class="soft" id="desktop242">Страница</button><button class="soft" id="phone242">Телефон</button><button class="soft" id="code242">HTML</button><a class="primary" download href="/api/files/'+id+'">Скачать ZIP</a></div><p class="muted" id="info242"></p><div id="body242"></div>'
  const area=$('#body242')
  $('#info242').textContent=data.refusal?'В этом архиве обнаружено сообщение о недоступном исходнике. Прикрепите снимок заново и повторите запрос.':'Статический просмотр без скриптов и внешних ресурсов.'
  function show(phone){
   const frame=document.createElement('iframe')
   frame.title='Макет сайта';frame.setAttribute('sandbox','');frame.referrerPolicy='no-referrer'
   frame.style.cssText='display:block;margin:auto;background:white;width:100%;height:58dvh;border:1px solid #8884;border-radius:12px;max-width:'+(phone?'390px':'100%')
   const t=document.createElement('template')
   t.innerHTML=data.source
   t.content.querySelectorAll('script,iframe,object,embed,meta,link,base,template,frame,frameset,noscript,foreignObject').forEach(n=>n.remove())
   for(const node of t.content.querySelectorAll('*')){
    for(const attr of [...node.attributes]){
     if(/^on|href$|^action$|^formaction$|^srcdoc$|^srcset$|^ping$|^autofocus$/i.test(attr.name))node.removeAttribute(attr.name)
    }
   }
   frame.srcdoc='<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; font-src data:; base-uri \'none\'; form-action \'none\'">'+t.innerHTML
   area.replaceChildren(frame)
  }
  $('#desktop242').onclick=()=>show(false);$('#phone242').onclick=()=>show(true)
  $('#code242').onclick=()=>{let pre=document.createElement('pre');pre.style.cssText='max-height:58dvh;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere';pre.textContent=data.source;area.replaceChildren(pre)}
  show(false)
 }catch(e){if(host.isConnected)host.textContent=e.message}
}

function mcpModal261(p){
 let m=S.mcp261[p.kind],configured=m.status!=='not_configured';
 let fallback='';
 if(p.kind==='lenta'||p.kind==='partner_samokat')fallback=btn('Веб-поиск','partner260',p.name,'soft');
 if(p.kind==='mailru_mail')fallback=btn('Резервный IMAP','mailconnect260',p.kind,'soft');
 if(p.kind==='gis')fallback=btn('Обычный поиск в 2ГИС','use14','gis','soft');
 modal(p.name,'<div class="item"><span class="plugicon">'+icon(plugIcon(p))+'</span><div><strong>Прямое MCP-подключение</strong><p class="muted">'+esc(m.url)+'</p><span class="tag">'+esc(plugStatus(p))+'</span></div></div><p class="muted">Инструменты загружаются с сервера. Для личного доступа используется авторизация сервиса; изменения и заказы требуют отдельного подтверждения. Подключение подтверждается при получении каталога.</p><div class="formactions">'+btn(configured?'Переподключить':'Подключить','mcpconnect261',p.kind,'primary')+(configured?btn('Инструменты','mcpinspect261',p.kind,'soft')+btn('Открыть в чате','partner260',p.name,'soft')+(m.status!=='reauth'?btn(m.enabled?'Отключить временно':'Включить','toggleplugin',p.id,'soft'):'')+btn('Удалить подключение','mcpdisconnect261',p.kind,'danger'):'')+fallback+'</div>');
}
