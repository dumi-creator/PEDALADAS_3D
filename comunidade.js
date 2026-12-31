"use strict";
// Os dados do Supabase ficam no config.js, para não os teres de colar outra vez

(()=>{
const box=document.querySelector('#page>div'),tab=document.querySelector('#nav [data-t=c]');
let sb=null,ver=0;
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const field=(type,label)=>{const i=el('input');i.type=type;i.placeholder=label;i.setAttribute('aria-label',label);i.style.cssText='padding:12px;border-radius:10px;border:1px solid #5f8a8f;background:#111a22;color:#fff;font-size:16px';return i};
const must=r=>{if(r.error)throw r.error.code==='23505'?Error('esse nome de utilizador já existe'):r.error;return r.data};
const button=(text,fn,cls)=>{const b=el('button',text,cls);b.onclick=async()=>{b.disabled=true;try{await fn()}catch(e){say('Não deu: '+e.message)}b.disabled=false};return b};
const avatar=url=>{const i=el('img');i.alt='';i.style.cssText='width:44px;height:44px;border-radius:50%;object-fit:cover;background:#2a4650';if(url){i.src=url;i.style.cursor='zoom-in';i.onclick=()=>zoom(url)}return i};
function zoom(url){
 const o=el('div'),i=el('img');i.src=url;i.alt='Foto de perfil';
 o.style.cssText='position:fixed;inset:0;z-index:20;background:#000e;display:grid;place-items:center;cursor:zoom-out';
 i.style.cssText='width:min(85vw,85vh,420px);height:auto;border-radius:50%';o.onclick=()=>o.remove();o.append(i);document.body.append(o);
}
// desenho da rota, à escala: recebe [lat,lon]
function route(pts){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),line=document.createElementNS(ns,'polyline');
 const k=Math.cos(pts[0][0]*Math.PI/180),xs=pts.map(p=>p[1]*k),ys=pts.map(p=>-p[0]),x=Math.min(...xs),y=Math.min(...ys);
 const s=Math.min(280/(Math.max(...xs)-x||1e-9),140/(Math.max(...ys)-y||1e-9)),w=(Math.max(...xs)-x)*s,h=(Math.max(...ys)-y)*s;
 line.setAttribute('pathLength','1');line.setAttribute('points',xs.map((v,i)=>((v-x)*s+(300-w)/2).toFixed(1)+','+((ys[i]-y)*s+(160-h)/2).toFixed(1)).join(' '));
 for(const[n,v]of[['fill','none'],['stroke','#fc4c02'],['stroke-width','4'],['stroke-linejoin','round'],['stroke-linecap','round']])line.setAttribute(n,v);
 svg.setAttribute('viewBox','-10 -10 320 180');svg.setAttribute('class','map');svg.style.cssText='width:100%;height:150px;flex:none';svg.append(line);return svg;
}
// frequência cardíaca média por tempo em movimento; recebe [distância,tempo,fc]
function heart(P){
 let sum=0,time=0;
 for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],t=b[1]-a[1];if(a[2]&&b[2]&&t>0&&(b[0]-a[0])/t>.8){sum+=(a[2]+b[2])/2*t;time+=t}}
 return time?Math.round(sum/time):0;
}

// capa: o ícone desenha-se, depois escreve-se o nome, em ciclo
function cover(title,sub){
 const h=el('div','','hero'),logo=el('div','','draw'),t=el('div');
 logo.innerHTML='<svg viewBox="0 0 360 130" role="img" aria-label="SkyTrail 3D"><g class="all" transform="translate(12 10)" fill="none" stroke-linecap="round" stroke-linejoin="round"><path class="m" pathLength="1" d="M14 76L45 26L58 46L67 36L88 76Z" stroke="#8fb4bd" stroke-width="3"/><path class="m" pathLength="1" d="M37.5 37L43 35L47 39L52 37" stroke="#fff" stroke-width="3"/><path class="r" pathLength="1" d="M24 89L62 80L40 70L56 60L42 50L45 27" stroke="#fc4c02" stroke-width="5"/><circle class="d" cx="45" cy="26" r="8" fill="#fc4c02" stroke="#fff" stroke-width="3"/><text class="w" x="108" y="66" font-family="Barlow Semi Condensed,sans-serif" font-weight="600" font-size="52" stroke="#fff" stroke-width="1.5" fill="#fff">SkyTrail <tspan fill="#c8f04a" stroke="#c8f04a">3D</tspan></text></g></svg>';
 t.append(el('h2',title),el('span',sub));h.append(logo,t);return h;
}
function tiles(list){
 const g=el('div','','tiles');
 for(const[label,value]of list){const c=el('div');c.append(el('small',label),el('b',value));g.append(c)}
 return g;
}
document.head.append(el('style',`.hero{flex:none;display:flex;flex-direction:column;gap:10px}
.draw{border-radius:20px;background:#0f1d24;border:1px solid #ffffff1f;padding:6px}.draw svg{display:block;width:100%;height:auto}
.m,.r{stroke-dasharray:1;animation:7s linear infinite}.m{animation-name:mount}.r{animation-name:trail}.d{animation:dot 7s linear infinite;transform-origin:45px 26px}.w{stroke-dasharray:260;animation:word 7s linear infinite}.all{animation:fade 7s linear infinite}
@keyframes mount{0%{stroke-dashoffset:1}20%,100%{stroke-dashoffset:0}}
@keyframes trail{0%,20%{stroke-dashoffset:1;opacity:0}21%{opacity:1}45%,100%{stroke-dashoffset:0}}
@keyframes dot{0%,44%{transform:scale(0)}49%{transform:scale(1.3)}53%,100%{transform:scale(1)}}
@keyframes word{0%,48%{stroke-dashoffset:260;fill-opacity:0;stroke-opacity:0}49%{stroke-opacity:1}70%{fill-opacity:0}78%,100%{stroke-dashoffset:0;fill-opacity:1}}
@keyframes fade{0%,92%{opacity:1}100%{opacity:0}}
.card{flex:none;border-radius:20px!important;border:1px solid #ffffff1f!important;background:#172b34f2!important;animation:rise .45s ease-out both}@keyframes rise{from{opacity:0;transform:translateY(18px)}}
.map{border-radius:14px;background:radial-gradient(circle at 25% 30%,#2f6a7066,transparent 55%),repeating-radial-gradient(circle at 80% 110%,transparent 0 18px,#5f8a8f2e 19px 20px),#0f1d24}
.map polyline{stroke-dasharray:1;animation:trace 2.4s ease-out both;filter:drop-shadow(0 0 4px #fc4c02)}@keyframes trace{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(78px,1fr));gap:6px}.tiles>div{background:#ffffff0d;border-radius:10px;padding:7px 9px}
.tiles small{display:block;color:#a9b8bd;font-size:11px}.tiles b{font:600 20px 'Barlow Semi Condensed',sans-serif;white-space:nowrap}
@media(prefers-reduced-motion:reduce){.m,.r,.d,.w,.all,.card,.map polyline{animation:none}}`));

function client(){
 return new Promise((ok,no)=>{
  if(sb)return ok(sb);
  const s=el('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
  s.onerror=()=>no(Error('sem ligação à internet'));
  s.onload=()=>{const c=el('script');c.src='config.js';c.onerror=()=>no(Error('falta o ficheiro config.js'));
   c.onload=()=>{try{sb=supabase.createClient(window.SB_URL.replace(/\/rest\/v1\/?$/,''),window.SB_KEY);ok(sb)}catch(e){no(Error('os dados no config.js não estão certos'))}};document.head.append(c)};
  document.head.append(s);
 });
}
const local=()=>new Promise((ok,no)=>{const q=indexedDB.open('pedalas',1);q.onupgradeneeded=()=>q.result.createObjectStore('a',{keyPath:'id'});q.onsuccess=()=>{const r=q.result.transaction('a').objectStore('a').getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)};q.onerror=()=>no(q.error)});

// privacidade: corta 300 m no início e no fim e não envia a frequência cardíaca
function prepare(a,withHR){
 const r=build(parseGPX(a.text).pts),P=r.P.filter(p=>p.d>=300&&p.d<=r.total-300);
 if(r.total<1500||P.length<2)throw Error('a volta é curta demais para publicar');
 const step=Math.ceil(P.length/2000),pts=P.filter((p,i)=>i%step===0||i===P.length-1);
 let move=0;for(let i=1;i<P.length;i++){const s=P[i].t-P[i-1].t;if(s>0&&(P[i].d-P[i-1].d)/s>.8)move+=s}
 const n=(v,k)=>v===null?null:+v.toFixed(k);
 return{name:a.name.slice(0,80),ridden_at:new Date(a.date).toISOString(),km:+a.km.toFixed(1),up:Math.round(a.up),moving:Math.round(move),
  points:pts.map(p=>[n(p.lat,5),n(p.lon,5),n(p.ele,1),n(p.t,0),...(withHR?[n(p.hr,0)]:[])])};
}

async function render(){
 const job=++ver,add=(...e)=>{if(job===ver&&tab.classList.contains('on'))box.append(...e)};
 const gated=document.body.classList.contains('gate');
 box.replaceChildren(cover(gated?'SkyTrail 3D':'Comunidade',gated?'Entra e junta-te ao pelotão':'As voltas do pelotão'));
 try{
  await client();
  const user=must(await sb.auth.getSession()).session?.user;
  if(!user)return login(add);
  const me=must(await sb.from('profiles').select().eq('id',user.id).maybeSingle());
  if(!me)return profile(add,user,null);
  if(!me.approved){add(el('p','O teu pedido foi enviado. Espera que o administrador o aceite.'),button('Verificar outra vez',render,'on'),button('Sair',async()=>{await sb.auth.signOut();location.reload()}));return}
  if(gated){document.body.classList.remove('gate');tab.classList.remove('on');document.querySelector('#nav [data-t=l]').click();return}
  const head=el('div','','row'),publish=el('div');publish.style.cssText='display:flex;flex-direction:column;gap:8px';
  head.append(button('Publicar uma volta',async()=>{
    const all=await local();publish.replaceChildren(el('p',all.length?'Todos os membros vão ver a volta, o teu nome, idade e foto. Cortamos 300 m no início e no fim.':'Ainda não tens voltas. Carrega um GPX primeiro.'));
    const hr=el('input');hr.type='checkbox';const lab=el('label');lab.append(hr,' Mostrar a minha frequência cardíaca');publish.append(lab);
    for(const a of all)publish.append(button(a.name+', '+a.km.toFixed(1)+' km',async()=>{must(await sb.from('rides').insert(prepare(a,hr.checked)));say('Volta publicada.');render()}));
   }),button('O meu perfil',async()=>{box.replaceChildren(el('h2','O meu perfil'));profile(add,user,me)}),
   button('Sair',async()=>{await sb.auth.signOut();location.reload()}));
  if(me.is_admin)head.append(button('Administração',admin,'on'));
  add(head,publish);
  const rides=must(await sb.from('rides').select('id,user_id,name,ridden_at,km,up,moving,profiles!rides_user_id_fkey(name,age,avatar_url),likes(user_id),comments(count)').order('created_at',{ascending:false}).limit(30));
  if(!rides.length)add(el('p','Ainda não há voltas. Publica a primeira.'));
  for(const r of rides){
   const c=el('div','','card');c.style.cssText='display:flex;flex-direction:column;gap:10px;padding:14px';
   const who=el('div');who.style.cssText='display:flex;gap:10px;align-items:center';
   who.append(avatar(r.profiles.avatar_url),el('span',r.profiles.name+', '+r.profiles.age+' anos'));
   const map3=el('div'),title=el('b',r.name);title.style.font="600 22px 'Barlow Semi Condensed',sans-serif";
   const stats=tiles([['Distância',r.km+' km'],['Subida',r.up+' m'],...(r.moving?[['Tempo',fmt(r.moving)]]:[]),['Data',new Date(r.ridden_at).toLocaleDateString('pt-PT',{day:'2-digit',month:'short'})]]);
   map3.style.minHeight='150px';
   c.append(who,title,map3,stats,
    button('Ver em 3D',async()=>{
     if(!ready)throw Error('o mapa ainda está a arrancar');
     const d=must(await sb.from('rides').select('points').eq('id',r.id).single());
     tab.click();extra=[];viewing=r.user_id!==user.id;load(d.points.map(([lat,lon,ele,t,hr])=>({lat,lon,ele,t,hr:hr??null,cad:null})),r.name);
    },'on'));
   if(r.user_id===user.id||me.is_admin){let sure=false;const del=button('Apagar',async()=>{if(!sure){sure=true;del.textContent='Carrega outra vez para apagar';return}must(await sb.from('rides').delete().eq('id',r.id));render()});c.append(del)}
   c.append(social(r,user,me));
   add(c);
   // só pede os pontos quando o cartão aparece no ecrã
   new IntersectionObserver(async(e,o)=>{
    if(!e[0].isIntersecting)return;o.disconnect();
    const d=(await sb.from('rides').select('points').eq('id',r.id).single()).data;if(!d)return;
    map3.append(route(d.points));
    let dist=0;const bpm=heart(d.points.map((p,i,a)=>{if(i){const q=a[i-1];dist+=Math.hypot((p[0]-q[0])*111200,(p[1]-q[1])*111200*Math.cos(p[0]*Math.PI/180))}return[dist,p[3],p[4]]}));
    if(bpm)stats.append(...tiles([['FC média',bpm+' bpm']]).children);
   }).observe(c);
  }
 }catch(e){add(el('p','Não foi possível ligar: '+e.message),button('Tentar outra vez',render,'on'))}
}

function login(add){
 const mail=field('email','Email'),code=field('text','Código recebido por email');
 code.inputMode='numeric';code.autocomplete='one-time-code';
 const enter=button('Entrar',async()=>{must(await sb.auth.verifyOtp({email:mail.value.trim(),token:code.value.trim(),type:'email'}));render()},'on');
 code.hidden=enter.hidden=true;
 const who=field('text','Nome de utilizador ou email'),pass=field('password','Palavra-passe');who.autocomplete='username';who.autocapitalize='none';pass.autocomplete='current-password';
 const withPass=button('Entrar com palavra-passe',async()=>{
  let email=who.value.trim();
  if(!email.includes('@'))email=must(await sb.rpc('login_email',{uname:email.toLowerCase(),pass:pass.value}));
  if(!email||(await sb.auth.signInWithPassword({email,password:pass.value})).error)throw Error('dados errados. Depois de várias tentativas, espera 15 minutos ou entra com código.');
  render();
 },'on');
 add(el('p','Escreve o teu email e enviamos um código para entrares.'),mail,button('Enviar código',async()=>{
  must(await sb.auth.signInWithOtp({email:mail.value.trim()}));code.hidden=enter.hidden=false;say('Código enviado. Vê também o spam.');
 }),code,enter,(()=>{const l=el('a','Ao entrares aceitas a privacidade e as regras');l.href='privacidade.html';l.style.color='#d8fb66';return l})(),el('h2','Ou com palavra-passe'),who,pass,withPass,el('p','A palavra-passe define-se em "O meu perfil", depois de entrares a primeira vez com código.'));
}

function social(r,user,me){
 const wrap=el('div'),row=el('div','','row'),list=el('div');wrap.style.cssText=list.style.cssText='display:flex;flex-direction:column;gap:8px';
 let liked=r.likes.some(l=>l.user_id===user.id),likes=r.likes.length,count=r.comments[0]?.count||0,open=false;
 const like=button('',async()=>{
  must(liked?await sb.from('likes').delete().eq('ride_id',r.id).eq('user_id',user.id):await sb.from('likes').insert({ride_id:r.id}));
  liked=!liked;likes+=liked?1:-1;paint();
 });
 const talk=button('',async()=>{open=!open;if(open)await comments();else list.replaceChildren()});
 const paint=()=>{like.textContent=(liked?'♥ ':'♡ ')+likes;like.classList.toggle('on',liked);talk.textContent='Comentários '+count};
 async function comments(){
  const all=must(await sb.from('comments').select('id,user_id,text,profiles!comments_user_id_fkey(name)').eq('ride_id',r.id).order('created_at'));
  count=all.length;paint();list.replaceChildren();
  for(const m of all){
   const line=el('div'),b=el('b',m.profiles.name+': ');line.style.overflowWrap='anywhere';line.append(b,m.text+' ');
   if(m.user_id===user.id||r.user_id===user.id||me.is_admin)line.append(button('Apagar',async()=>{must(await sb.from('comments').delete().eq('id',m.id));await comments()}));
   list.append(line);
  }
  const t=field('text','Escreve um comentário');t.maxLength=300;
  list.append(t,button('Comentar',async()=>{if(!t.value.trim())return;must(await sb.from('comments').insert({ride_id:r.id,text:t.value.trim()}));await comments()},'on'));
 }
 paint();row.append(like,talk);wrap.append(row,list);return wrap;
}

async function admin(){
 const job=++ver;box.replaceChildren(el('h2','Administração'),button('Voltar',render));
 const users=must(await sb.rpc('admin_users')),ideas=must(await sb.from('suggestions').select('id,text,done,created_at,profiles(name)').order('done').order('created_at',{ascending:false}));
 if(job!==ver)return;
 const card=(...e)=>{const c=el('div');c.style.cssText='display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:14px;background:#1e343dee;overflow-wrap:anywhere';c.append(...e);box.append(c)};
 const act=(text,fn,ask)=>button(text,async()=>{if(ask&&!confirm(ask))return;must(await fn());await admin()});
 const wait=users.filter(u=>!u.approved).length;
 box.append(el('h2','Utilizadores'),el('p',wait+' à espera, '+(users.length-wait)+' aceites'));
 for(const u of users)card(el('b',u.name+', '+u.age+' anos'),el('span',u.email),
  ...(u.is_admin?[el('span','Administrador')]:[
   act(u.approved?'Bloquear':'Aceitar',()=>sb.rpc('admin_approve',{target:u.id,ok:!u.approved})),
   act('Apagar conta',()=>sb.rpc('admin_delete',{target:u.id}),'Apagar a conta de '+u.name+' e todas as voltas?')]));
 box.append(el('h2','Sugestões'));
 if(!ideas.length)box.append(el('p','Ainda não há sugestões.'));
 for(const i of ideas)card(el('span',(i.done?'✓ ':'')+i.text),el('small',i.profiles.name+', '+new Date(i.created_at).toLocaleDateString('pt-PT')),
  act(i.done?'Tirar o visto':'Dar visto',()=>sb.from('suggestions').update({done:!i.done}).eq('id',i.id)),
  act('Apagar',()=>sb.from('suggestions').delete().eq('id',i.id),'Apagar esta sugestão?'));
}

async function mine(){
 const job=++ver,head=el('div'),list=el('div');
 head.style.cssText='display:flex;gap:12px;align-items:center';list.style.cssText='display:flex;flex-direction:column;gap:12px';
 head.className='card';head.style.padding='14px';head.append(el('h2','Eu'));box.replaceChildren(cover('Eu','O teu diário de estrada'),head,list);
 try{
  await client();
  const user=must(await sb.auth.getSession()).session?.user;
  const me=user&&must(await sb.from('profiles').select('name,avatar_url').eq('id',user.id).maybeSingle());
  if(me&&job===ver){const i=avatar(me.avatar_url);i.style.width=i.style.height='72px';head.replaceChildren(i,el('h2',me.name))}
 }catch(e){/* sem ligação: mostra só as atividades */}
 const all=await local();if(job!==ver)return;
 list.append(all.length?tiles([['Atividades',String(all.length)],['Total',all.reduce((t,a)=>t+a.km,0).toFixed(0)+' km'],['Subida',Math.round(all.reduce((t,a)=>t+a.up,0))+' m'],['Maior volta',Math.max(...all.map(a=>a.km)).toFixed(0)+' km']]):el('p','Ainda não tens atividades. Carrega o teu primeiro treino.'));
 for(const a of all.sort((x,y)=>y.date-x.date)){
  const P=build(parseGPX(a.text).pts).P,bpm=heart(P.map(p=>[p.d,p.t,p.hr])),c=el('button','','card');
  c.style.cssText='display:flex;flex-direction:column;gap:6px;align-items:stretch;text-align:left;padding:12px';
  c.append(el('b',a.name),route(P.map(p=>[p.lat,p.lon])),tiles([['Distância',a.km.toFixed(1)+' km'],['Subida',Math.round(a.up)+' m'],['Data',new Date(a.date).toLocaleDateString('pt-PT',{day:'2-digit',month:'short'})],...(bpm?[['FC média',bpm+' bpm']]:[])]));
  c.onclick=()=>openFile(new File([a.text],a.file));
  list.append(c,button('Apagar do aparelho',async()=>{
   if(!confirm('Apagar "'+a.name+'" deste aparelho? Se a publicaste, continua na Comunidade.'))return;
   await new Promise((ok,no)=>{const q=indexedDB.open('pedalas',1);q.onsuccess=()=>{const t=q.result.transaction('a','readwrite');t.objectStore('a').delete(a.id);t.oncomplete=ok;t.onerror=()=>no(t.error)};q.onerror=()=>no(q.error)});
   mine();suggestion();
  }));
 }
}

async function suggestion(){
 const wrap=el('div');wrap.style.cssText='order:9;display:flex;flex-direction:column;gap:8px;margin-top:12px';
 wrap.append(el('h2','Sugestões'));box.append(wrap);
 try{
  await client();
  const user=must(await sb.auth.getSession()).session?.user;
  const me=user&&must(await sb.from('profiles').select('approved').eq('id',user.id).maybeSingle());
  if(!me?.approved){wrap.append(el('p','Para enviares sugestões, entra na Comunidade e espera pela aprovação.'));return}
  const t=el('textarea');t.maxLength=500;t.rows=4;t.placeholder='O que melhoravas na app?';t.setAttribute('aria-label','Sugestão');
  t.style.cssText='padding:12px;border-radius:10px;border:1px solid #5f8a8f;background:#111a22;color:#fff;font:16px Barlow,sans-serif';
  wrap.append(t,button('Enviar sugestão',async()=>{
   if(t.value.trim().length<3)throw Error('escreve a tua sugestão');
   must(await sb.from('suggestions').insert({text:t.value.trim()}));t.value='';say('Sugestão enviada. Obrigado!');
  },'on'));
 }catch(e){wrap.append(el('p','Não foi possível abrir as sugestões: '+e.message))}
}

function profile(add,user,me){
 const name=field('text','Nome'),age=field('number','Idade'),photo=field('file','Foto de perfil');photo.accept='image/*';
 const uname=field('text','Nome de utilizador (opcional)'),pass=field('password','Nova palavra-passe (opcional, mínimo 8)');
 uname.maxLength=20;uname.autocapitalize='none';uname.value=me?.username||'';pass.autocomplete='new-password';
 name.maxLength=40;age.min=13;age.max=120;if(me){name.value=me.name;age.value=me.age}
 add(el('p','O nome, a idade e a foto ficam visíveis para os membros.'),name,age,el('span','Foto de perfil'),photo,el('span','Para entrar também com palavra-passe'),uname,pass,button('Guardar perfil',async()=>{
  if(name.value.trim().length<2||!(+age.value>=13&&+age.value<=120))throw Error('escreve o nome e uma idade a partir dos 13');
  let url=me?me.avatar_url:null;const f=photo.files[0];
  if(f){
   const img=await createImageBitmap(f),s=Math.min(img.width,img.height),c=el('canvas');c.width=c.height=256;
   c.getContext('2d').drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,256,256);
   const blob=await new Promise(ok=>c.toBlob(ok,'image/jpeg',.85)),path=user.id+'/avatar.jpg';
   must(await sb.storage.from('avatars').upload(path,blob,{upsert:true,contentType:'image/jpeg'}));
   url=sb.storage.from('avatars').getPublicUrl(path).data.publicUrl+'?v='+Date.now();
  }
  const nick=uname.value.trim().toLowerCase();
  if(nick&&!/^[a-z0-9_.]{3,20}$/.test(nick))throw Error('o nome de utilizador tem 3 a 20 letras sem acentos, números, ponto ou _');
  if(pass.value&&pass.value.length<8)throw Error('a palavra-passe precisa de 8 caracteres');
  if(pass.value)must(await sb.auth.updateUser({password:pass.value}));
  const data={name:name.value.trim(),age:+age.value,avatar_url:url,username:nick||null};
  must(me?await sb.from('profiles').update(data).eq('id',user.id):await sb.from('profiles').insert({id:user.id,...data}));render();
 },'on'));
}
tab.addEventListener('click',()=>{ver++;if(tab.classList.contains('on'))render()});
const eu=document.querySelector('#nav [data-t=e]');
eu.onclick=()=>{
 ver++;const open=!eu.classList.contains('on');
 document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',open&&b===eu));
 document.getElementById('page').style.display=open?'block':'none';
 if(open){mine();suggestion()}
};
// voltas dos outros: só para ver
let viewing=false;
const openRide=load;
load=(raw,name)=>{document.body.classList.toggle('view',viewing);viewing=false;document.getElementById('more').style.display='none';document.getElementById('sum').style.display='none';openRide(raw,name)};
document.head.append(el('style','.view #rec,.view #more,.view #sum,.view #top button:not(#open):not(#full){display:none!important}'));

// telemóvel: o nome do local só aparece 1,7 s, para não tapar a bolinha
document.head.append(el('style','@media(max-width:700px){#place.gone,.poi.gone{visibility:hidden!important}}'));
let spot='',spotTimer;
setInterval(()=>{
 const p=document.getElementById('place'),now=p.style.display==='block'?p.textContent:'';
 if(now===spot)return;
 spot=now;clearTimeout(spotTimer);
 p.classList.remove('gone');document.querySelectorAll('.poi').forEach(e=>e.classList.remove('gone'));
 if(now)spotTimer=setTimeout(()=>{p.classList.add('gone');document.querySelectorAll('.poi').forEach(e=>{if(e.textContent===now)e.classList.add('gone')})},1700);
},100);

// telemóvel: menos carga para não travar
if(innerWidth<700){
 const obj=document.getElementById('obj'),light=()=>{if(!ready)return setTimeout(light,500);obj.checked=false;obj.dispatchEvent(new Event('change'))};
 light();
 // ao arrastar o dedo, atualiza o mapa no máximo 8 vezes por segundo
 const jump=seek;let last=0,wait;
 seek=f=>{clearTimeout(wait);const left=120-(performance.now()-last);const go=()=>{last=performance.now();jump(f)};if(left<=0)go();else wait=setTimeout(go,left)};
}

// vídeo em MP4 (H.264) com duração certa; o gravador antigo fica para navegadores sem WebCodecs
const oldRecord=document.getElementById('bVid').onclick,recButton=document.getElementById('bVid');
let video=null,starting=false;
const script=src=>new Promise((ok,no)=>{const c=el('script');c.src=src;c.onload=ok;c.onerror=no;document.head.append(c)});
function offer(blob){
 const file=new File([blob],'skytrail.mp4',{type:'video/mp4'}),panel=el('div','','g');
 panel.style.cssText='left:50%;top:50%;transform:translate(-50%,-50%);z-index:12;padding:18px;display:flex;flex-direction:column;gap:12px;width:min(300px,90vw)';
 panel.append(el('b','O teu vídeo está pronto'));
 if(navigator.canShare?.({files:[file]}))panel.append(button('Partilhar (TikTok, etc.)',()=>navigator.share({files:[file]}).catch(e=>{if(e.name!=='AbortError')throw e}),'on'));
 panel.append(button('Guardar no dispositivo',async()=>save(blob,'skytrail.mp4')),button('Fechar',async()=>panel.remove()));
 document.body.append(panel);
}
async function stopVideo(){
 const v=video;if(!v)return;video=null;
 clearInterval(v.timer);map.off('render',v.frame);recButton.textContent='A preparar o vídeo…';
 try{
  await v.encoder.flush();v.encoder.close();v.muxer.finalize();
  if(!v.count)throw Error('não foi gravada nenhuma imagem');
  offer(new Blob([v.muxer.target.buffer],{type:'video/mp4'}));
 }catch(e){say('Não foi possível criar o vídeo: '+e.message)}
 recButton.textContent='Gravar vídeo';moreBtn.textContent='Mais';
}
recButton.onclick=async e=>{
 if(video)return stopVideo();
 if(starting)return;
 if(!window.VideoEncoder)return oldRecord.call(recButton,e);
 if(!ready){say('O mapa ainda está a arrancar.');return}
 starting=true;
 try{
  if(!window.Mp4Muxer)await script('https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/build/mp4-muxer.js');
  const m=map.getCanvas(),k=Math.min(1,1920/Math.max(m.width,m.height),Math.sqrt(2000000/(m.width*m.height)));
  const width=Math.floor(m.width*k/2)*2,height=Math.floor(m.height*k/2)*2;
  let config=null;
  for(const codec of['avc1.640028','avc1.4d0028','avc1.42e028']){
   const c={codec,width,height,bitrate:6e6,framerate:30};
   if((await VideoEncoder.isConfigSupported(c)).supported){config=c;break}
  }
  if(!config){oldRecord.call(recButton,e);return}
  out.width=width;out.height=height;
  const muxer=new Mp4Muxer.Muxer({target:new Mp4Muxer.ArrayBufferTarget(),video:{codec:'avc',width,height},fastStart:'in-memory',firstTimestampBehavior:'offset'});
  const v={muxer,count:0};
  v.encoder=new VideoEncoder({output:(chunk,meta)=>muxer.addVideoChunk(chunk,meta),error:err=>{say('Erro no vídeo: '+err.message);stopVideo()}});
  v.encoder.configure(config);
  let next=0;
  v.frame=()=>{
   const now=performance.now();if(now<next||v.encoder.encodeQueueSize>4)return;next=now+30;
   compose();
   const f=new VideoFrame(out,{timestamp:Math.round(now*1000)});
   v.encoder.encode(f,{keyFrame:v.count++%60===0});f.close();
  };
  map.on('render',v.frame);v.timer=setInterval(()=>map.triggerRepaint(),33);video=v;
  recButton.textContent='Parar e guardar vídeo';moreBtn.textContent='● A gravar';document.getElementById('more').style.display='none';
  if(!playing)document.getElementById('play').click();
 }catch(err){say('Não foi possível iniciar a gravação.')}finally{starting=false}
};

// sem conta aceite só aparece o ecrã de entrada
const css=el('style','.gate #map,.gate #top,.gate #hud,.gate #dock,.gate #gear,.gate #side,.gate #place,.gate #center,.gate #more,.gate #sum,.gate #nav,.gate #msg+#exit{visibility:hidden}html body.gate #page{display:block!important}');
document.head.append(css);document.body.classList.add('gate');tab.classList.add('on');render();
})();
