(() => {
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const EMOJIS=['😂','🥲','🤝','👍','🔥','🤭','🫣','💔','🫂','⏳','🤔','🤫','😡'];
const ALLOWED=new Set(EMOJIS), ACTIVE_KEY='galrush_social_active_room_v1';
let sb=null,session=null,profile=null,root=null,screen=null,modal=null,room=null,roomChannel=null,reactionChannel=null;
let backendState='loading',backendError='';
const PENDING_USERNAME_KEY='galrush_pending_username_v1';
let activeTab='profile',friends=[],invites=[],boardStarted=false,appliedActions=0,finishSent=false,toastTimer=0;
const css=[
'#grsOpen{min-height:34px;padding:0 10px;border:1px solid #dce6f3;border-radius:11px;background:#fff;color:#245fc4;font-size:10px;font-weight:950}',
'#grsModal{position:fixed;inset:0;z-index:2147483645;display:none;align-items:center;justify-content:center;padding:calc(8px + env(safe-area-inset-top)) 8px calc(8px + env(safe-area-inset-bottom));box-sizing:border-box;background:#10223cbf;backdrop-filter:blur(9px);font-family:inherit;color:#1b2f48}',
'#grsModal.open{display:flex}#grsModal .panel{width:min(680px,100%);height:min(820px,100%);max-height:100%;display:flex;flex-direction:column;overflow:hidden;border:1px solid #dfe8f3;border-radius:20px;background:#f7f9fd;box-shadow:0 24px 80px #10233b55}',
'#grsModal .head{display:flex;align-items:center;gap:10px;padding:13px 14px;background:#fff;border-bottom:1px solid #e6ecf4}#grsModal .mark{width:38px;height:38px;display:grid;place-items:center;flex:none;border-radius:12px;background:linear-gradient(145deg,#347ff3,#1755bd);color:#fff;font-size:18px;font-weight:1000}',
'#grsModal .headcopy{flex:1;min-width:0}#grsModal .headcopy b{display:block;font-size:12px;letter-spacing:1px}#grsModal .headcopy small{display:block;margin-top:3px;color:#8291a6;font-size:9px}#grsModal .close{width:34px;height:34px;border:1px solid #e4eaf2;border-radius:10px;background:#fff;color:#64758c;font-size:20px}',
'#grsModal .tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;padding:8px;background:#fff;border-bottom:1px solid #e7edf5}#grsModal .tab{min-width:0;min-height:34px;border:1px solid transparent;border-radius:9px;background:#f2f5fa;color:#7889a0;font-size:9px;font-weight:950}#grsModal .tab.active{border-color:#cfe0ff;background:#eaf2ff;color:#215fc6}',
'#grsModal .body{min-height:0;overflow:auto;overscroll-behavior:contain;padding:12px}#grsModal .card{padding:13px;margin:0 0 9px;border:1px solid #e2eaf4;border-radius:15px;background:#fff;box-shadow:0 5px 16px #2b4d7610}#grsModal .card h3{margin:0 0 6px;font-size:13px;color:#20354e}#grsModal .card p{margin:5px 0;color:#7a8aa0;font-size:10px;line-height:1.5}',
'#grsModal .muted{color:#8796a9;font-size:9px;line-height:1.45}#grsModal .field{display:grid;gap:5px;margin:9px 0}#grsModal .field label{font-size:8px;font-weight:950;letter-spacing:1px;color:#8292a8}#grsModal input{width:100%;min-width:0;box-sizing:border-box;min-height:40px;padding:0 11px;border:1px solid #dfe7f1;border-radius:10px;background:#fbfcfe;color:#1c314b;font:inherit;font-size:11px;outline:none}#grsModal input:focus{border-color:#82aef5;box-shadow:0 0 0 3px #347ff318}',
'#grsModal .btnrow{display:flex;gap:6px;flex-wrap:wrap;margin-top:9px}#grsModal .btn{min-height:34px;padding:0 10px;border:1px solid #dce6f2;border-radius:10px;background:#fff;color:#49627f;font-size:8px;font-weight:950}#grsModal .btn.primary{border-color:#2569d7;background:#2569d7;color:#fff}#grsModal .btn.danger{border-color:#f1d4d4;background:#fff2f2;color:#b33d3d}#grsModal .btn.soft{border-color:#d6e5ff;background:#edf4ff;color:#235db7}',
'#grsModal .rowitem{display:flex;align-items:center;gap:8px;padding:9px 0;border-bottom:1px solid #edf1f6}#grsModal .rowitem:last-child{border-bottom:0}#grsModal .avatar{width:36px;height:36px;display:grid;place-items:center;flex:none;border:1px solid #e2eaf4;border-radius:12px;background:linear-gradient(145deg,#f3f7ff,#eaf1fb);font-size:18px}#grsModal .rowcopy{flex:1;min-width:0}#grsModal .rowcopy b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#20354e;font-size:10px}#grsModal .rowcopy small{display:block;margin-top:3px;color:#8796a9;font-size:8px}',
'#grsModal .code{margin:10px 0;padding:14px;border:1px dashed #9bb9e7;border-radius:14px;background:#f0f6ff;text-align:center;color:#1d5bc0;font-size:25px;font-weight:1000;letter-spacing:5px}#grsModal .notice{padding:10px;border:1px solid #dbe8f9;border-radius:11px;background:#f1f6ff;color:#607b9c;font-size:9px;line-height:1.5}#grsModal .shopgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}#grsModal .shopitem{padding:10px;border:1px solid #e2eaf4;border-radius:13px;background:#fff}#grsModal .shopitem b{display:block;margin-top:5px;font-size:10px}#grsModal .shopitem small{display:block;min-height:28px;margin-top:4px;color:#8291a6;font-size:8px;line-height:1.35}',
'#grsToast{position:fixed;z-index:20001;left:50%;bottom:calc(82px + env(safe-area-inset-bottom));transform:translate(-50%,12px);max-width:92vw;padding:10px 14px;border:1px solid #dfe8f3;border-radius:12px;background:#183352;color:#fff;font-size:10px;font-weight:800;opacity:0;pointer-events:none;transition:opacity .2s,transform .2s}#grsToast.show{opacity:1;transform:translate(-50%,0)}',
'#grsReactions{position:fixed;z-index:12000;left:50%;bottom:calc(12px + env(safe-area-inset-bottom));transform:translateX(-50%);display:none;align-items:flex-end;gap:6px;max-width:calc(100vw - 18px);font-family:inherit}#grsReactions.visible{display:flex}#grsReactions .toggle{width:42px;height:42px;border:1px solid #d9e5f4;border-radius:14px;background:#fff;color:#245fbf;box-shadow:0 5px 18px #172f4a24;font-size:20px}#grsReactions .tray{display:none;grid-template-columns:repeat(7,36px);gap:5px;padding:7px;border:1px solid #dbe6f3;border-radius:15px;background:#fffffff5;box-shadow:0 8px 26px #172f4a30}#grsReactions.open .tray{display:grid}#grsReactions .emoji{width:36px;height:36px;padding:0;border:1px solid #e6edf6;border-radius:10px;background:#f7f9fc;font-size:19px;transition:transform .15s,background .15s}#grsReactions .emoji:active{transform:scale(.82);background:#e2edff}',
'.grs-bubble{position:fixed;z-index:11999;left:50%;top:42%;transform:translate(-50%,0);pointer-events:none;font-size:42px;filter:drop-shadow(0 5px 8px #132a4a40);animation:grsFloat 1.35s cubic-bezier(.16,.7,.25,1) forwards}@keyframes grsFloat{0%{opacity:0;transform:translate(-50%,24px) scale(.65)}15%{opacity:1;transform:translate(-50%,0) scale(1.15)}72%{opacity:1;transform:translate(calc(-50% + var(--drift,0px)),-95px) scale(1)}100%{opacity:0;transform:translate(calc(-50% + var(--drift,0px)),-150px) scale(.8)}}',
'@media(max-width:410px){#grsModal{padding-left:5px;padding-right:5px}#grsModal .panel{border-radius:16px}#grsModal .body{padding:8px}#grsModal .card{padding:10px}#grsReactions .tray{grid-template-columns:repeat(7,30px);gap:3px;padding:5px}#grsReactions .emoji{width:30px;height:30px;font-size:16px}}'
].join('\n');
function toast(message){let el=$('#grsToast');if(!el){el=document.createElement('div');el.id='grsToast';document.body.appendChild(el)}el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2700)}
async function waitForBundledSupabase(){
 const getApi=()=>window.GALRUSH_SUPABASE_API||window.supabase;
 const current=getApi();
 if(typeof current?.createClient==='function')return current;
 if(window.GALRUSH_SUPABASE_READY&&typeof window.GALRUSH_SUPABASE_READY.then==='function'){
  const api=await window.GALRUSH_SUPABASE_READY;
  if(typeof api?.createClient==='function')return api;
 }
 return await new Promise((resolve,reject)=>{
  const timeout=setTimeout(()=>{
   window.removeEventListener('galrush:supabase-ready',onReady);
   reject(new Error('Встроенная библиотека аккаунтов не загрузилась в этой сборке. Обнови игру и повтори попытку.'));
  },15000);
  const onReady=()=>{
   const api=getApi();
   if(typeof api?.createClient!=='function')return;
   clearTimeout(timeout);
   window.removeEventListener('galrush:supabase-ready',onReady);
   resolve(api);
  };
  window.addEventListener('galrush:supabase-ready',onReady);
  onReady();
 });
}
async function initBackend(){
 backendState='loading';backendError='';
 try{
  const cfg=window.GALRUSH_BACKEND_CONFIG||{};
  if(!cfg.url||!cfg.publishableKey)throw new Error('Не найдены настройки аккаунта GAL RUSH.');
  const api=await waitForBundledSupabase();
  const create=api?.createClient;
  if(typeof create!=='function')throw new Error('Встроенная библиотека аккаунтов не найдена в сборке GAL RUSH.');
  sb=create(cfg.url,cfg.publishableKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  const {data,error}=await sb.auth.getSession();if(error)throw error;session=data.session||null;
  sb.auth.onAuthStateChange((_event,next)=>{session=next;document.dispatchEvent(new CustomEvent('galrush:session-updated',{detail:{session}}));if(session?.user)setTimeout(()=>loadProfile(),0);else{profile=null;render()}});
  backendState='ready';
  if(session?.user)await loadProfile();else render();
 }catch(e){backendState='error';backendError=e?.message||'Ошибка подключения к аккаунтам.';console.warn('GAL RUSH social backend unavailable:',backendError);render()}
}
async function rpc(name,args={}){if(!sb||backendState!=='ready')throw new Error(backendError||'Сервис аккаунтов ещё подключается. Нажми «Повторить».');if(!session?.user)throw new Error('Сначала войди в аккаунт GAL RUSH.');const {data,error}=await sb.rpc(name,args);if(error)throw error;return data}
async function loadProfile(){
 if(!session?.user||!sb)return;
 try{
  const pending=localStorage.getItem(PENDING_USERNAME_KEY);
  profile=await rpc('ensure_social_profile',{p_username:pending||null});
  if(pending&&profile?.username===pending)localStorage.removeItem(PENDING_USERNAME_KEY);
  await refreshLists();render();
 }catch(e){toast(e.message);render()}
}
async function refreshLists(){if(!session?.user)return;const [f,i]=await Promise.all([sb.rpc('list_social_friends'),sb.rpc('list_my_room_invites')]);if(!f.error)friends=f.data||[];if(!i.error)invites=i.data||[]}
function stat(label,value){return '<div class="shopitem"><small>'+label+'</small><b style="font-size:18px">'+esc(value)+'</b></div>'}
function loginMarkup(){
 const status=backendState==='loading'
  ? '<div class="notice">Подключаем безопасный сервис аккаунтов…</div>'
  : backendState==='error'
    ? '<div class="notice error">'+esc(backendError||'Сервис аккаунтов временно недоступен.')+'<div class="btnrow"><button class="btn primary" data-grs-retry-backend>ПОВТОРИТЬ ПОДКЛЮЧЕНИЕ</button></div></div>'
    : '<div class="notice success">Сервис аккаунтов подключён. Для друзей и онлайн-комнат создай отдельный игровой аккаунт.</div>';
 const disabled=backendState!=='ready'?' disabled':'';
 return '<article class="card"><h3>АККАУНТ GAL RUSH</h3>'+status+'<p>Аккаунт нужен для username, друзей, приглашений и онлайн-комнат. Матчи против ИИ доступны без регистрации.</p><div class="field"><label>EMAIL</label><input id="grsEmail" type="email" placeholder="name@example.com" autocomplete="email"></div><div class="field"><label>ПАРОЛЬ</label><input id="grsPassword" type="password" minlength="8" placeholder="Не менее 8 символов" autocomplete="current-password"></div><div class="field"><label>USERNAME ДЛЯ НОВОГО АККАУНТА</label><input id="grsUsername" maxlength="16" placeholder="например, gal_player"></div><div class="btnrow"><button class="btn primary" data-grs-login'+disabled+'>ВОЙТИ</button><button class="btn soft" data-grs-signup'+disabled+'>СОЗДАТЬ АККАУНТ</button></div><p class="muted">Username: 3–16 символов, латинские буквы, цифры и _. Email другим игрокам не показывается. Если включено подтверждение email, сначала подтверди адрес, затем войди с тем же email.</p></article>';
}
function profileMarkup(){const p=profile||{};return '<article class="card"><h3>ПРОФИЛЬ ИГРОКА</h3><div class="rowitem"><div class="avatar">'+esc(p.avatar||'♟')+'</div><div class="rowcopy"><b>@'+esc(p.username||'')+'</b><small>'+esc(p.nickname||'Игрок')+' · рейтинг '+(Number(p.rating)||500)+'</small></div></div><div class="field"><label>ТВОЙ USERNAME</label><input id="grsChangeUsername" maxlength="16" value="'+esc(p.username||'')+'"></div><div class="btnrow"><button class="btn primary" data-grs-save-username>СОХРАНИТЬ ИМЯ</button><button class="btn" data-grs-refresh>ОБНОВИТЬ</button></div><p class="muted">По этому имени другие игроки смогут найти тебя и отправить заявку в друзья.</p></article><article class="card"><h3>СТАТИСТИКА</h3><div class="shopgrid">'+stat('Матчи',p.matches||0)+stat('Победы',p.wins||0)+stat('Поражения',p.losses||0)+stat('Опыт',p.xp||0)+'</div></article><article class="card"><h3>ВНУТРЕННИЕ ПОКУПКИ</h3><div class="notice">Покупки за реальные деньги — <b>СКОРО</b>. Сейчас GAL RUSH развивается за счёт рекламы. Игровые предметы за GC доступны в магазине.</div></article><article class="card"><div class="btnrow"><button class="btn" data-grs-signout>ВЫЙТИ ИЗ АККАУНТА</button><button class="btn danger" data-grs-delete-account>УДАЛИТЬ АККАУНТ И ДАННЫЕ</button></div><p class="muted">Удаление необратимо: профиль, список друзей, игровые комнаты и связанные серверные данные будут удалены.</p></article>'}
function friendsMarkup(){const rows=friends.map(f=>{const incoming=f.relationship==='pending'&&f.direction==='incoming';const actions=incoming?'<button class="btn primary" data-grs-accept="'+esc(f.username)+'">ПРИНЯТЬ</button><button class="btn" data-grs-decline="'+esc(f.username)+'">ОТКЛОНИТЬ</button>':f.relationship==='accepted'?'<button class="btn soft" data-grs-invite="'+esc(f.username)+'">ИГРАТЬ</button><button class="btn" data-grs-remove="'+esc(f.username)+'">УДАЛИТЬ</button>':'<small>ОЖИДАЕТ ОТВЕТА</small>';return '<div class="rowitem"><div class="avatar">'+esc(f.avatar||'♟')+'</div><div class="rowcopy"><b>@'+esc(f.username)+'</b><small>'+esc(f.nickname||'Игрок')+' · '+(f.relationship==='accepted'?'В друзьях':incoming?'Заявка в друзья':'Заявка отправлена')+'</small></div><div class="btnrow">'+actions+'</div></div>'}).join('');
 return '<article class="card"><h3>ДОБАВИТЬ ИГРОКА</h3><p>Введи точный username.</p><div class="field"><label>USERNAME</label><input id="grsFriendSearch" maxlength="16" placeholder="например, gal_player"></div><div class="btnrow"><button class="btn primary" data-grs-add-friend>ОТПРАВИТЬ ЗАЯВКУ</button><button class="btn" data-grs-refresh>ОБНОВИТЬ</button></div></article><article class="card"><h3>ДРУЗЬЯ И ЗАЯВКИ</h3>'+(rows||'<p>Пока нет друзей и входящих заявок. Найди игрока по username выше.</p>')+'</article><article class="card"><h3>ПРИГЛАШЕНИЯ В ИГРУ</h3>'+(invites.length?invites.map(x=>'<div class="rowitem"><div class="avatar">♜</div><div class="rowcopy"><b>Комната от друга</b><small>Код '+esc(x.invite_code)+'</small></div><button class="btn primary" data-grs-join-invite="'+esc(x.invite_code)+'">ПРИНЯТЬ</button></div>').join(''):'<p>Новых приглашений нет.</p>')+'</article>'}
function roomsMarkup(){const current=room?'<article class="card"><h3>'+(room.status==='waiting'?'КОМНАТА ОЖИДАЕТ ДРУГА':'ОНЛАЙН-ПАРТИЯ')+'</h3><div class="code">'+esc(room.invite_code||'------')+'</div><p>'+(room.status==='waiting'?'Отправь код другу. Он введёт его в разделе «Войти по коду».':'Игрок подключён. Ходы и реакции синхронизируются.')+'</p><div class="btnrow"><button class="btn primary" data-grs-copy-code>СКОПИРОВАТЬ КОД</button><button class="btn" data-grs-leave>ЗАКРЫТЬ КОМНАТУ</button></div></article>':'';return current+'<article class="card"><h3>СОЗДАТЬ КОМНАТУ</h3><p>Создай код и отправь его другу. Можно пригласить друга прямо из списка контактов.</p><div class="btnrow"><button class="btn primary" data-grs-create-room>СОЗДАТЬ КОМНАТУ</button></div></article><article class="card"><h3>ВОЙТИ ПО КОДУ</h3><div class="field"><label>КОД КОМНАТЫ</label><input id="grsRoomCode" maxlength="8" placeholder="6 символов"></div><div class="btnrow"><button class="btn primary" data-grs-join-code>ПОДКЛЮЧИТЬСЯ</button></div></article><article class="card"><h3>ПРАВИЛА ОНЛАЙНА</h3><p>Оба игрока должны войти в аккаунт. Сейчас доступны дружеские партии. Онлайн-рейтинг и турниры пока отключены.</p></article>'}
function shopMarkup(){return '<article class="card"><h3>МАГАЗИН GAL RUSH</h3><p>Предметы за внутриигровые GC. Реальные платежи отключены.</p><div class="btnrow"><button class="btn primary" data-grs-open-main-shop>ОТКРЫТЬ ПОЛНУЮ КОЛЛЕКЦИЮ</button></div></article><article class="card"><h3>КАТЕГОРИИ</h3><div class="shopgrid"><div class="shopitem"><div style="font-size:22px">◇</div><b>Рамки профиля</b><small>Серебро, золото, космос</small></div><div class="shopitem"><div style="font-size:22px">▦</div><b>Оформление поля</b><small>Сетки и неоновые эффекты</small></div><div class="shopitem"><div style="font-size:22px">✷</div><b>Эффекты победы</b><small>Звёзды и импульсы</small></div><div class="shopitem"><div style="font-size:22px">♛</div><b>Новые темы</b><small>Дополнительные палитры</small></div></div></article>'}
function render(){if(!modal)return;const body=$('.body',modal);$$('.tab',modal).forEach(t=>t.classList.toggle('active',t.dataset.tab===activeTab));if(!session?.user)body.innerHTML=loginMarkup();else if(!profile?.username)body.innerHTML='<article class="card"><h3>ПРОФИЛЬ НЕ ЗАГРУЖЕН</h3><button class="btn primary" data-grs-refresh>ПОВТОРИТЬ</button></article>';else body.innerHTML=activeTab==='friends'?friendsMarkup():activeTab==='rooms'?roomsMarkup():activeTab==='shop'?shopMarkup():profileMarkup()}
function open(tab='profile'){activeTab=['profile','friends','rooms','shop'].includes(tab)?tab:'profile';modal?.classList.add('open');render();document.dispatchEvent(new CustomEvent('galrush:social-open',{detail:{tab:activeTab}}));if(session?.user)refreshLists().then(render)}
function close(){if(!modal?.classList.contains('open'))return;modal.classList.remove('open');document.dispatchEvent(new CustomEvent('galrush:social-close'))}
async function doLogin(){
 if(!sb||backendState!=='ready')return toast(backendError||'Сервис аккаунтов ещё подключается.');
 const email=$('#grsEmail',modal)?.value.trim(),password=$('#grsPassword',modal)?.value||'';
 if(!email||!password)return toast('Укажи email и пароль.');
 const {data,error}=await sb.auth.signInWithPassword({email,password});
 if(error)return toast(error.message);
 session=data.session;await loadProfile();open(activeTab);toast('Вход выполнен.');
}
async function doSignup(){
 if(!sb||backendState!=='ready')return toast(backendError||'Сервис аккаунтов ещё подключается.');
 const email=$('#grsEmail',modal)?.value.trim(),password=$('#grsPassword',modal)?.value||'',username=$('#grsUsername',modal)?.value.trim().toLowerCase();
 if(!email||password.length<8||! /^[a-z0-9_]{3,16}$/.test(username||''))return toast('Проверь email, пароль и username.');
 localStorage.setItem(PENDING_USERNAME_KEY,username);
 const {data,error}=await sb.auth.signUp({email,password});
 if(error){localStorage.removeItem(PENDING_USERNAME_KEY);return toast(error.message)}
 session=data.session||null;
 if(!session)return toast('Аккаунт создан. Подтверди email по ссылке из письма, затем войди. Выбранный username сохранён.');
 try{profile=await rpc('ensure_social_profile',{p_username:username});localStorage.removeItem(PENDING_USERNAME_KEY);open(activeTab)}catch(e){toast(e.message)}
}

async function authenticateCredentials({mode='signin',email='',password='',username=''}={}){
 email=String(email||'').trim().toLowerCase();password=String(password||'');username=String(username||'').trim().toLowerCase();
 if(backendState!=='ready'||!sb){
  if(backendState!=='loading')await initBackend();
  else for(let i=0;i<60&&backendState==='loading';i++)await new Promise(resolve=>setTimeout(resolve,100));
  if(!sb||backendState!=='ready')return{ok:false,reason:'backend-unavailable',message:backendError||'Сервис аккаунтов ещё подключается. Повтори попытку.'};
 }
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return{ok:false,reason:'invalid-email',message:'Проверь адрес электронной почты.'};
 if(password.length<8)return{ok:false,reason:'weak-password',message:'Пароль должен содержать минимум 8 символов.'};
 try{
  if(mode==='signup'){
   if(!/^[a-z0-9_]{3,16}$/.test(username))return{ok:false,reason:'invalid-username',message:'Username: 3–16 символов, только латинские буквы, цифры и _.'};
   localStorage.setItem(PENDING_USERNAME_KEY,username);
   const {data,error}=await sb.auth.signUp({email,password});
   if(error){localStorage.removeItem(PENDING_USERNAME_KEY);return{ok:false,reason:error.code||'signup-failed',message:authErrorMessage(error)};}
   session=data.session||null;
   if(!session){
    if(Array.isArray(data.user?.identities)&&data.user.identities.length===0){localStorage.removeItem(PENDING_USERNAME_KEY);return{ok:false,reason:'already-registered',message:'Этот email уже зарегистрирован. Переключись на вход.'};}
    return{ok:true,requiresEmailConfirmation:true,email};
   }
   document.dispatchEvent(new CustomEvent('galrush:session-updated',{detail:{session}}));
   try{await loadProfile();}catch(e){return{ok:false,reason:'profile-setup-failed',message:'Аккаунт создан, но профиль не завершён: '+(e?.message||'ошибка сервера')};}
   return{ok:true,user:session.user,username:profile?.username||username};
  }
  const {data,error}=await sb.auth.signInWithPassword({email,password});
  if(error)return{ok:false,reason:error.code||'signin-failed',message:authErrorMessage(error)};
  session=data.session||null;document.dispatchEvent(new CustomEvent('galrush:session-updated',{detail:{session}}));
  await loadProfile();
  return{ok:true,user:session?.user||data.user,username:profile?.username||null};
 }catch(error){return{ok:false,reason:'auth-request-failed',message:authErrorMessage(error)};}
}
function authErrorMessage(error){
 const raw=String(error?.message||error||'Не удалось выполнить запрос.');
 const lower=raw.toLowerCase();
 if(lower.includes('invalid login credentials'))return'Неверный email или пароль.';
 if(lower.includes('email not confirmed'))return'Сначала подтверди email по ссылке из письма.';
 if(lower.includes('user already registered'))return'Этот email уже зарегистрирован. Переключись на вход.';
 if(lower.includes('signup is disabled')||lower.includes('signups not allowed'))return'Регистрация отключена в настройках сервиса аккаунтов.';
 if(lower.includes('rate limit')||lower.includes('too many requests'))return'Слишком много попыток. Подожди немного и повтори.';
 if(lower.includes('password should be at least'))return'Пароль слишком короткий. Используй минимум 8 символов.';
 if(lower.includes('failed to fetch')||lower.includes('network'))return'Нет соединения с сервисом аккаунтов. Проверь интернет и VPN.';
 return raw;
}
async function resendSignupConfirmation(email){
 email=String(email||'').trim().toLowerCase();
 if(!sb||backendState!=='ready')return{ok:false,message:backendError||'Сервис аккаунтов недоступен.'};
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return{ok:false,message:'Проверь адрес электронной почты.'};
 try{const {error}=await sb.auth.resend({type:'signup',email});if(error)return{ok:false,message:authErrorMessage(error)};return{ok:true};}
 catch(error){return{ok:false,message:authErrorMessage(error)};}
}
async function requestPasswordReset(email){
 email=String(email||'').trim().toLowerCase();
 if(!sb||backendState!=='ready')return{ok:false,message:backendError||'Сервис аккаунтов недоступен.'};
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return{ok:false,message:'Сначала укажи корректный email.'};
 try{const {error}=await sb.auth.resetPasswordForEmail(email);if(error)return{ok:false,message:authErrorMessage(error)};return{ok:true};}
 catch(error){return{ok:false,message:authErrorMessage(error)};}
}
async function socialSignOut(){try{await sb?.auth.signOut({scope:'local'});session=null;profile=null;friends=[];invites=[];room=null;unsubscribeRoom();localStorage.removeItem(ACTIVE_KEY);document.dispatchEvent(new CustomEvent('galrush:session-updated',{detail:{session:null}}));return{ok:true};}catch(error){return{ok:false,message:authErrorMessage(error)};}}

async function saveUsername(){const username=$('#grsChangeUsername',modal)?.value.trim().toLowerCase()||'';try{profile=await rpc('ensure_social_profile',{p_username:username});toast('Username сохранён.');render()}catch(e){toast(e.message)}}
async function addFriend(){const u=$('#grsFriendSearch',modal)?.value.trim().replace(/^@/,'').toLowerCase()||'';if(!u)return toast('Введи username.');try{await rpc('send_friend_request',{p_username:u});toast('Заявка отправлена.');await refreshLists();render()}catch(e){toast(e.message)}}
async function inviteFriend(username){try{room=await rpc('create_online_room',{p_invited_username:username});localStorage.setItem(ACTIVE_KEY,room.id);subscribeRoom();activeTab='rooms';render();toast('Комната создана. Приглашение появится у друга.')}catch(e){toast(e.message)}}
async function createRoom(invitedUsername=null){try{room=await rpc('create_online_room',{p_invited_username:invitedUsername||null});localStorage.setItem(ACTIVE_KEY,room.id);subscribeRoom();render();toast(invitedUsername?'Приглашение создано. Отправь другу код комнаты.':'Комната создана. Отправь код другу.');emitOnlineRoomUpdate();return{ok:true,room:getOnlineRoomSnapshot()}}catch(e){toast(e.message);return{ok:false,message:e.message}}}
async function joinCode(code){code=String(code||'').trim().toUpperCase();if(!code)return{ok:false,message:'Введи код комнаты.'};try{room=await rpc('join_online_room',{p_code:code});localStorage.setItem(ACTIVE_KEY,room.id);subscribeRoom();await syncRoom(room);activeTab='rooms';render();toast('Подключение выполнено.');emitOnlineRoomUpdate();return{ok:true,room:getOnlineRoomSnapshot()}}catch(e){toast(e.message);return{ok:false,message:e.message}}}
function unsubscribeRoom(){if(roomChannel&&sb)sb.removeChannel(roomChannel).catch(()=>{});if(reactionChannel&&sb)sb.removeChannel(reactionChannel).catch(()=>{});roomChannel=null;reactionChannel=null}
function subscribeRoom(){if(!room||!sb)return;unsubscribeRoom();roomChannel=sb.channel('gr-room-'+room.id).on('postgres_changes',{event:'UPDATE',schema:'public',table:'online_rooms',filter:'id=eq.'+room.id},e=>syncRoom(e.new)).subscribe();reactionChannel=sb.channel('gr-reactions-'+room.id).on('postgres_changes',{event:'INSERT',schema:'public',table:'online_room_reactions',filter:'room_id=eq.'+room.id},e=>{if(e.new.user_id!==session?.user?.id)showBubble(e.new.emoji)}).subscribe()}
async function restoreRoom(){const id=localStorage.getItem(ACTIVE_KEY);if(!id||!sb||!session?.user)return;try{const {data,error}=await sb.from('online_rooms').select('*').eq('id',id).maybeSingle();if(!error&&data&&['waiting','playing'].includes(data.status)){room=data;subscribeRoom();if(data.status==='playing')await syncRoom(data)}}catch{}}
function api(){return window.GALRUSH_EXTENSION_API||null}
function startBoard(row){const a=api();if(!a||typeof a.applyOnlineAction!=='function'){toast('Сетевой модуль не загрузился. Обнови страницу.');return}if(!boardStarted){const ok=a.startOnlineMatch?.(row.host_user_id===session.user.id)??a.startMatch?.('local','normal',false);if(!ok){toast('Не удалось запустить онлайн-партию.');return}boardStarted=true;appliedActions=0;document.body.classList.remove('grs-result-open')}
 const actions=row.game_state?.actions||[];while(appliedActions<actions.length){const action=actions[appliedActions],owner=action.player_id===session.user.id?'you':'cpu';a.setOnlineTurn?.(owner);if(!a.applyOnlineAction({...action,owner})){toast('Не удалось восстановить историю ходов.');break}appliedActions++}a.setOnlineTurn?.(row.turn_user_id===session.user.id?'you':'cpu');if(row.status==='playing'){close();toast(row.host_user_id===session.user.id?'Соперник подключился. Ты ходишь первым.':'Ты подключился к партии.')}}
function getOnlineRoomSnapshot(){return room?{id:room.id,invite_code:room.invite_code,status:room.status,host_user_id:room.host_user_id,guest_user_id:room.guest_user_id,turn_user_id:room.turn_user_id,winner_user_id:room.winner_user_id,version:Number(room.version)||0,game_state:room.game_state||{actions:[]}}:null}
function emitOnlineRoomUpdate(){document.dispatchEvent(new CustomEvent('galrush:online-room-updated',{detail:getOnlineRoomSnapshot()}))}
async function syncRoom(row){if(!row||!room||row.id!==room.id)return;room=row;const modernScript=!!document.querySelector('script[src*="gal-rush-web-experience.js"]');if(row.status==='playing'){if(typeof window.GALRUSH_WEB_EXPERIENCE?.applyOnlineRoom==='function')window.GALRUSH_WEB_EXPERIENCE.applyOnlineRoom(row,session?.user?.id);else if(!modernScript)startBoard(row)}if(row.status==='completed'){if(typeof window.GALRUSH_WEB_EXPERIENCE?.applyOnlineRoom==='function')window.GALRUSH_WEB_EXPERIENCE.applyOnlineRoom(row,session?.user?.id);else if(!modernScript)startBoard(row);toast('Онлайн-партия завершена.')}if(row.status==='expired'){toast('Комната закрыта.');room=null;localStorage.removeItem(ACTIVE_KEY)}if(modal?.classList.contains('open'))render();emitOnlineRoomUpdate()}
async function onLocalAction(action){if(!room||room.status!=='playing'||!session?.user||action?.owner!=='you')return{ok:false,reason:'not-your-turn'};appliedActions++;const payload={type:action.type};if(action.type==='move')payload.to=action.to;if(action.type==='wall'){payload.center=action.center;payload.orientation=action.orientation}try{const data=await rpc('submit_online_action',{p_room_id:room.id,p_expected_version:Number(room.version)||0,p_action:payload});if(data?.version!==undefined){room={...room,...data};await syncRoom(room)}return{ok:true,room:getOnlineRoomSnapshot()}}catch(e){toast('Не удалось отправить ход: '+e.message);return{ok:false,reason:'send-failed',message:e.message}}}
async function finishMatch(localWinner){if(!room||room.status!=='playing'||finishSent||localWinner!=='you')return{ok:false};finishSent=true;try{room=await rpc('finish_online_room',{p_room_id:room.id,p_winner_user_id:session.user.id});await syncRoom(room);return{ok:true}}catch(e){finishSent=false;toast('Не удалось завершить комнату на сервере: '+e.message);return{ok:false,message:e.message}}}
async function leaveRoom(skipConfirm=false){if(!room)return{ok:true};if(!skipConfirm&&window.GALRUSH_SETTINGS?.get?.('confirmExit')!==false&&!window.confirm('Закрыть текущую онлайн-комнату?'))return{ok:false,reason:'cancelled'};try{await rpc('leave_online_room',{p_room_id:room.id})}catch{}room=null;boardStarted=false;appliedActions=0;finishSent=false;localStorage.removeItem(ACTIVE_KEY);unsubscribeRoom();activeTab='rooms';render();toast('Комната закрыта.');emitOnlineRoomUpdate();return{ok:true}}
function showBubble(emoji){if(!ALLOWED.has(emoji))return;const el=document.createElement('div');el.className='grs-bubble';el.textContent=emoji;el.style.setProperty('--drift',(Math.round(Math.random()*80)-40)+'px');document.body.appendChild(el);setTimeout(()=>el.remove(),1400)}
async function sendEmoji(emoji){showBubble(emoji);if(room&&room.status==='playing'&&sb&&session?.user){try{await rpc('send_online_reaction',{p_room_id:room.id,p_emoji:emoji})}catch(e){toast('Реакция не отправлена сопернику.')}}$('#grsReactions')?.classList.remove('open')}
function updateReactionBar(){const inMatch=api()?.getMatchState?.().state==='playing';let bar=$('#grsReactions');if(!inMatch){bar?.remove();return}if(!bar){bar=document.createElement('div');bar.id='grsReactions';bar.innerHTML='<div class="tray">'+EMOJIS.map(e=>'<button class="emoji" type="button" data-grs-emoji="'+e+'" aria-label="Реакция '+e+'">'+e+'</button>').join('')+'</div><button class="toggle" type="button" aria-label="Реакции">☺</button>';document.body.appendChild(bar);bar.addEventListener('click',e=>{const b=e.target.closest('[data-grs-emoji]');if(b)sendEmoji(b.dataset.grsEmoji);else if(e.target.closest('.toggle'))bar.classList.toggle('open')})}bar.classList.add('visible')}
function fixResultLayer(){const candidates=$$('body *').filter(el=>{if(el.id==='grsModal'||el.id==='grsToast'||el.id==='grsReactions'||el.classList?.contains('grs-bubble'))return false;const t=(el.innerText||el.textContent||'').toUpperCase();if(!t.includes('ПАРТИЯ ЗАВЕРШЕНА')||!t.includes('РЕВАНШ'))return false;const st=getComputedStyle(el);return st.display!=='none'&&st.visibility!=='hidden'&&el.getClientRects().length>0});const board=$('#boardWrap');if(candidates.length){candidates.sort((a,b)=>(a.innerText||a.textContent).length-(b.innerText||b.textContent).length);let layer=candidates[0];for(let i=0;i<5&&layer.parentElement;i++){if(['fixed','absolute'].includes(getComputedStyle(layer).position))break;layer=layer.parentElement}if(getComputedStyle(layer).position==='static')layer.style.position='relative';if(layer.style.zIndex!=='15000')layer.style.zIndex='15000';if(layer.style.isolation!=='isolate')layer.style.isolation='isolate';if(board&&board.style.visibility!=='hidden'){if(board.dataset.grsPriorVisibility===undefined)board.dataset.grsPriorVisibility=board.style.visibility||'';board.style.visibility='hidden'}document.body.classList.add('grs-result-open')}else{if(board&&board.style.visibility==='hidden'){board.style.visibility=board.dataset.grsPriorVisibility||'';delete board.dataset.grsPriorVisibility}document.body.classList.remove('grs-result-open')}}
function attach(){root=$('#grV2');if(!root||root.dataset.grsInstalled)return !!root;screen=$('#g2-screen',root);if(!screen)return false;root.dataset.grsInstalled='1';const st=document.createElement('style');st.id='grs-style';st.textContent=css;document.head.appendChild(st);modal=document.createElement('div');modal.id='grsModal';modal.innerHTML='<section class="panel" role="dialog" aria-modal="true" aria-label="Социальный центр GAL RUSH"><header class="head"><div class="mark">G</div><div class="headcopy"><b>GAL RUSH SOCIAL</b><small>Профиль · друзья · онлайн-комнаты</small></div><button class="close" type="button" data-grs-close aria-label="Закрыть">×</button></header><nav class="tabs"><button class="tab active" data-tab="profile">ПРОФИЛЬ</button><button class="tab" data-tab="friends">ДРУЗЬЯ</button><button class="tab" data-tab="rooms">ОНЛАЙН</button></nav><main class="body"></main></section>';document.body.appendChild(modal);
 document.addEventListener('click',async e=>{const t=e.target;if(t.closest('[data-grs-close]')||t===modal){close();return}const tab=t.closest('[data-tab]');if(tab&&modal.contains(tab)){activeTab=tab.dataset.tab;await refreshLists();render();return}
 if(t.closest('[data-grs-retry-backend]')){await initBackend();return}if(t.closest('[data-grs-login]')){await doLogin();return}if(t.closest('[data-grs-signup]')){await doSignup();return}if(t.closest('[data-grs-save-username]')){await saveUsername();return}if(t.closest('[data-grs-add-friend]')){await addFriend();return}
 if(t.closest('[data-grs-refresh]')){await refreshLists();if(session?.user)await loadProfile();else render();return}if(t.closest('[data-grs-delete-account]')){
  if(!session?.user)return toast('Сначала войди в аккаунт.');
  if(!window.confirm('Удалить аккаунт GAL RUSH? Username, друзья, приглашения, онлайн-комнаты и связанные серверные данные будут удалены без возможности восстановления.'))return;
  try{
    const {data,error}=await sb.functions.invoke('delete-account');
    if(error||data?.deleted!==true)throw new Error(error?.message||data?.error||'Не удалось удалить аккаунт.');
    try{await sb.auth.signOut({scope:'global'})}catch{}
    session=null;profile=null;friends=[];invites=[];room=null;boardStarted=false;appliedActions=0;finishSent=false;
    localStorage.removeItem(ACTIVE_KEY);localStorage.removeItem(PENDING_USERNAME_KEY);unsubscribeRoom();render();
    toast('Аккаунт и связанные серверные данные удалены.');
  }catch(error){toast(error?.message||'Ошибка удаления аккаунта.')}
  return;
}
if(t.closest('[data-grs-signout]')){await sb?.auth.signOut();session=null;profile=null;friends=[];invites=[];room=null;unsubscribeRoom();render();return}
 const inv=t.closest('[data-grs-invite]');if(inv){await inviteFriend(inv.dataset.grsInvite);return}const ac=t.closest('[data-grs-accept]');if(ac){try{await rpc('answer_friend_request',{p_requester_username:ac.dataset.grsAccept,p_accept:true});await refreshLists();render()}catch(x){toast(x.message)}return}
 const de=t.closest('[data-grs-decline]');if(de){try{await rpc('answer_friend_request',{p_requester_username:de.dataset.grsDecline,p_accept:false});await refreshLists();render()}catch(x){toast(x.message)}return}
 const rm=t.closest('[data-grs-remove]');if(rm){try{await rpc('remove_social_friend',{p_username:rm.dataset.grsRemove});await refreshLists();render()}catch(x){toast(x.message)}return}
 if(t.closest('[data-grs-create-room]')){await createRoom();return}if(t.closest('[data-grs-join-code]')){await joinCode($('#grsRoomCode',modal)?.value);return}const ji=t.closest('[data-grs-join-invite]');if(ji){await joinCode(ji.dataset.grsJoinInvite);return}
 if(t.closest('[data-grs-copy-code]')){try{await navigator.clipboard.writeText(room?.invite_code||'');toast('Код скопирован.')}catch{toast('Не удалось скопировать код.')}return}if(t.closest('[data-grs-leave]')){await leaveRoom();return}if(t.closest('[data-grs-open-main-shop]')){close();$('#grxOpen')?.click();return}
 });
 modal.addEventListener('click',e=>{if(e.target===modal)close()});
 document.addEventListener('click',e=>{if(e.target.closest('[data-grs-shortcut]'))open('profile');if(e.target.closest('[data-grs-open-friends]')){e.preventDefault();open('friends')}if(e.target.closest('[data-gr29-online]')){e.preventDefault();open('rooms')}},true);
 function addShortcut(){return}

 const mo=new MutationObserver(updateReactionBar);mo.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
 
 const ro=new MutationObserver(fixResultLayer);ro.observe(root,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class','style']});ro.observe(document.body,{childList:true,subtree:true});
 document.addEventListener('pointerup',e=>{if(room?.status==='playing'&&e.target.closest('#boardWrap')&&api()?.getMatchState?.().turn!=='you'){e.stopImmediatePropagation();e.preventDefault()}},true);
 
 window.GALRUSH_SOCIAL={open,close,onLocalAction,finishMatch,fixResultLayer,refreshReactions:updateReactionBar,authenticate:authenticateCredentials,resendSignupConfirmation,requestPasswordReset,retryBackend:initBackend,getAuthState:()=>({status:backendState,error:backendError,user:session?.user?{id:session.user.id,email:session.user.email}:null,username:profile?.username||null}),signOut:socialSignOut,getCurrentUserId:()=>session?.user?.id||null,getSession:()=>session,createOnlineRoom:createRoom,joinOnlineRoom:joinCode,leaveOnlineRoom:()=>leaveRoom(true),getOnlineRoom:getOnlineRoomSnapshot,getRoom:()=>room?{id:room.id,code:room.invite_code,status:room.status}:null,get status(){return backendState},get backendError(){return backendError}};
 initBackend().then(async()=>{await restoreRoom();const active=getOnlineRoomSnapshot();if(active?.status==='playing'&&typeof window.GALRUSH_WEB_EXPERIENCE?.applyOnlineRoom==='function')window.GALRUSH_WEB_EXPERIENCE.applyOnlineRoom(active,session?.user?.id)}).catch(()=>{});return true}
if(!attach()){document.addEventListener('DOMContentLoaded',attach,{once:true});const watcher=new MutationObserver(()=>{if(attach())watcher.disconnect()});watcher.observe(document.documentElement,{childList:true,subtree:true})}
})();