import {desireStatus,renderDesireMatch} from './desire-match.js';
import { weeklyBreakdown } from './weekly-breakdown.js';
import { faceMarkup, playFace } from './face-motion.js';
import { reactions as faceReactions, validReaction, unreadFlags } from './reactions.js';
import { renderDaily, mountDaily, upcomingDates } from './daily.js';
import { renderCycle, mountCycle } from './cycle.js';
import { questionOf, togetherScene, sceneCaption } from './together.js';
import { warmth } from './warmth.js';
import { momentForDate } from './calendar-moment.js';
import { avatarReaction } from './avatar.js';
import { moodGroups, moods, careGroups, invitations, inviteGroups } from './checkin.js';
const couple=[{uid:'rhuan',name:'Rhuan'},{uid:'anne',name:'Anne'}];
const $=s=>document.querySelector(s), app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dateKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const dateObj=s=>new Date(...s.split('-').map((v,i)=>+v-(i===1?1:0)));
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const daysAgo=(a,b=today())=>Math.round((Date.UTC(...b.split('-').map((v,i)=>+v-(i===1?1:0)))-Date.UTC(...a.split('-').map((v,i)=>+v-(i===1?1:0))))/86400000);
const nice=s=>dateObj(s).toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric'});
let user=null,other=null,demo=false,tab='home',selected=today(),month=dateObj(today().slice(0,7)+'-01'),momentSet=new Set(),mine=null,theirs=null,draft=50,invites=[],toastTimer,ready=false,reminders=false,watchedDay='',busy=false,refreshing=false,epoch=0,lastState='';
let myMood=[],theirMood=[],draftMoods=[],edited=false,currentDaily={};
const openMoodGroups=new Set(), expanded=new Set();
function moodsLabel(ids){return ids.length?ids.map(id=>moods[id].emoji+' '+moods[id].label).join(' · '):'Sem check-in hoje'}
function avatarArt(person,kind,id,look='home'){
 const {key,motion,x,y}=avatarReaction(id);
 return `<span aria-hidden="true" class="avatar-art atlas-${person.uid}-${kind}${look==='sintonia'?' sintonia-look':''}" data-expression="${key}" data-motion="${motion}" style="--tile-x:${x}%;--tile-y:${y}%"></span>`
}
function inboxSeen(){
 const key='imperio-inbox:'+user.uid;
 try{const seen=JSON.parse(localStorage.getItem(key)||'{}');return seen&&typeof seen==='object'?{...seen,...localSeen[user.uid]}:localSeen[user.uid]||{}}catch{return localSeen[user.uid]||{}}
}
const localSeen={};
function markInbox(kind,id){
 const seen={...inboxSeen(),[kind]:id};localSeen[user.uid]=seen;
 try{localStorage.setItem('imperio-inbox:'+user.uid,JSON.stringify(seen))}catch{}
}
function pageFocus(selector){
 const target=app.querySelector(selector);if(!target)return;
 if(target.matches('details'))target.open=true;
 const heading=target.matches('details')?target.querySelector('summary'):target;
 if(heading){if(!heading.matches('summary,button,input,textarea'))heading.tabIndex=-1;heading.focus({preventScroll:true});}
 target.scrollIntoView({block:'start'});
}
function navigate(next,selector){
 tab=next;render();
 if(selector)pageFocus(selector);
 else {window.scrollTo(0,0);app.querySelector('h1')?.focus({preventScroll:true});}
}
function home(){
 const flags=unreadFlags(currentDaily,inboxSeen()),events=upcomingDates(currentDaily);
 const person=p=>{
  const mine=p.uid===user.uid, mood=mine?myMood:theirMood;
  return `<button class="bare-character" type="button" data-act="${mine?'quick-checkin':'partner-glance'}">${avatarArt(p,'body',mood[0])}<strong>${esc(p.name)}${mine?' <small>· Você</small>':''}</strong><span>${mood.length?esc(moodsLabel(mood)):'Sem check-in hoje'}</span></button>`;
 };
 const messages=flags.note||flags.reaction;
 const matchKind=desireStatus(watchedDay===today()?mine:null,watchedDay===today()?theirs:null).kind;
 const glance={'waiting-other':'Aguardando o outro check-in',match:'Deu match!',different:'Hoje, ritmos diferentes',quiet:'Hoje, sem match'}[matchKind];

 return `<div class="today-page v13-today"><section class="today-front" aria-labelledby="today-title"><div class="today-intro"><div class="eyebrow">${esc(new Intl.DateTimeFormat('pt-BR',{weekday:'long',day:'numeric',month:'long'}).format(dateObj(today())))}</div><h2 id="today-title">Hoje</h2></div><div class="bare-pair">${couple.map(person).join('')}</div><div class="daily-ribbon" aria-label="Atalhos de hoje">
 <button type="button" data-act="quick-checkin"><span aria-hidden="true">◇</span>Meu check-in</button>
 <button type="button" data-act="write-note" ${messages?'data-has-new="true"':''}><span aria-hidden="true">✉</span>Deixar recado${messages?'<small>Novo pra você</small>':''}</button>
 <button type="button" data-act="our-scene"><span aria-hidden="true">♡</span>Ver nosso dia</button></div>
 ${messages?`<div class="fresh-note">${flags.note?`<button class="link" data-act="inbox-note">Ler recado de ${esc(other.name)}</button>`:''}${flags.reaction?`<button class="link" data-act="inbox-reaction">Ver reação de ${esc(other.name)}</button>`:''}</div>`:''}
 </section>${renderCheckin('home')}${glance?`<div class="desire-glance"><span><small>Vontade de namorar</small><strong>${glance}</strong></span><button type="button" class="link" data-act="desire-match-jump">Ver em Nós</button></div>`:''}<details class="card action-sheet note-drawer" id="daily-drawer"><summary><strong>Recados de hoje</strong><small>${currentDaily.myNote?'Seu recado tá salvo':'O cantinho dos recados'}</small></summary><div class="sheet-body">${renderDaily(currentDaily,'note')}</div></details>
 <section class="upcoming-wrap" aria-labelledby="upcoming-title"><div class="row"><h2 id="upcoming-title">Próximas datas</h2><button class="link" type="button" data-act="open-dates">${events.length?'Ver calendário':'Cadastrar datas'}</button></div>${events.length?`<ul class="upcoming-list">${events.map(x=>`<li><span class="upcoming-icon" aria-hidden="true">${x.icon}</span><div><strong>${esc(x.title)}</strong><small>${x.short}${x.detail?' · '+esc(x.detail):''}</small></div><span class="days-until">${esc(x.count)}</span></li>`).join('')}</ul>`:'<p>As contagens aparecem quando vocês cadastram as datas.</p>'}</section></div>`;
}
function createDialog(title,body,origin){
 if(document.querySelector('dialog[open]'))return null;
 const d=document.createElement('dialog');d.className='mood-dialog interaction-dialog';d.setAttribute('aria-labelledby','interaction-title');
 d.innerHTML=`<div class="stack"><div class="avatar-detail-top"><h2 id="interaction-title">${esc(title)}</h2><form method="dialog"><button class="secondary avatar-close" autofocus aria-label="Fechar">×</button></form></div>${body}</div>`;
 document.body.append(d);d.addEventListener('close',()=>{d.remove();if(origin?.isConnected)origin.focus()},{once:true});d.showModal();return d;
}
function previewPartner(button){openAvatar(button,{partnerFromHome:true});}
function showSintonia(checkin=false){
 navigate('desire',checkin?'#checkin-sheet':null);
}
function showInbox(kind,button){
 const isNote=kind==='note',item=currentDaily.theirReaction;
 const id=isNote?currentDaily.theirNoteId:item?.id;
 if(isNote?!currentDaily.theirNote:!validReaction(item?.code))return;
 if(id)markInbox(kind,id);
 render();
 const rec=isNote?null:faceReactions[item.code];
 const label=isNote?'Recado de ':'Reação de ';
 const body=isNote
  ?`<div class="inbox-message"><p>${esc(currentDaily.theirNote)}</p></div><button type="button" data-reply-note>Reagir com meu personagem</button>`
  :`<div class="received-face">${faceMarkup(other.uid,'reaction:'+item.code,tab==='desire'?'sintonia':'home')}</div><p class="received-label">${esc(rec.label)}${item.toNote&&item.toNote===currentDaily.myNoteId?' · No seu recado':''}</p><button type="button" data-reply-note>Mandar uma reação de volta</button>`;
 const d=createDialog(label+other.name,body,app.querySelector('nav [aria-current=page]')||button);
 if(!isNote)playFace(d?.querySelector('[data-face-atlas]'));
 d?.querySelector('[data-reply-note]')?.addEventListener('click',()=>{d.close();reactionPicker(isNote?id:'',app.querySelector('[data-act="face-picker"]'))});
}
function reactionPicker(toNote='',from,existing=null){
 const visual=Object.entries(faceReactions).map(([k,r])=>`<button type="button" class="secondary face-choice" aria-pressed="${existing?.code===k}" data-face="${k}">${faceMarkup(user.uid,'reaction:'+k,tab==='desire'?'sintonia':'home')}<span>${esc(r.label)}</span></button>`).join('');
 const d=createDialog(existing?'Editar minha reação':'Como você quer reagir?',`<p>${existing?'Escolha uma expressão diferente pra substituir a que você enviou.':toNote?'Vai aparecer como reação ao recado.':'O outro vai ver seu rosto reagindo quando abrir o app.'}</p><div class="face-picker" role="group" aria-label="Expressões do meu personagem">${visual}</div><button type="button" data-face-send disabled>${existing?'Salvar edição':'Enviar reação'}</button><p class="face-feedback" role="status"></p>`,from);
 if(!d)return;
 let choice='',sending=false;
 d.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b||sending)return;
  if(validReaction(b.dataset.face)){
   choice=b.dataset.face;for(const option of d.querySelectorAll('[data-face]'))option.setAttribute('aria-pressed',String(option.dataset.face===choice));
   playFace(b.querySelector('[data-face-atlas]'),{manual:true});
   d.querySelector('[data-face-send]').disabled=existing?.code===choice;return;
  }
  if(!b.hasAttribute('data-face-send')||!choice||existing?.code===choice||busy)return;
  sending=true;busy=true;epoch++;b.disabled=true;
  try{await mutate(existing?{action:'reaction-manage',op:'edit',id:existing.id,day:currentDaily.day,code:choice}:{action:'reaction',code:choice,toNote,day:currentDaily.day});d.close();render();toast(existing?'Reação editada':'Reação enviada ♥')}
  catch(e){d.querySelector('.face-feedback').textContent=e.message;sending=false;b.disabled=false}
  finally{busy=false}
 });
}
function moodPicker(){return `<div class="mood-picker"><h3 id="mood-question">Como você tá hoje?</h3><small>Escolha até dois. Seu humor aparece pro outro quando você salvar.</small><div class="picked" aria-live="polite">${draftMoods.length?esc(moodsLabel(draftMoods)):'Nenhum humor escolhido'}</div>${moodGroups.map(([group,opts])=>`<details class="mood-group" ${openMoodGroups.has(group)?'open':''}><summary>${group}</summary><div class="mood-options">${opts.map(([id,label,emoji])=>`<button type="button" class="secondary mood-option" data-mood="${id}" aria-pressed="${draftMoods.includes(id)}">${emoji} ${label}</button>`).join('')}</div></details>`).join('')}</div>`}
function openAvatar(button,{partnerFromHome=false}={}){
 if(document.querySelector('.avatar-dialog'))return;
 const isMine=!partnerFromHome&&button.dataset.person===user.uid, person=isMine?user:other, ids=isMine?myMood:theirMood;
 const d=document.createElement('dialog');d.className='mood-dialog avatar-dialog';d.setAttribute('aria-labelledby','avatar-title');
 const look=partnerFromHome?'home':button.dataset.look;
 let active=ids[0];
 const portrait=()=>faceMarkup(person.uid,active,look);
 const showsMassage=()=>!isMine&&!ids.includes('espaco')&&['cansado','exausto','estressado','sobrecarregado'].includes(active);
 const suggestions=()=>{
  const list=isMine||!active?[]:careGroups(ids.includes('espaco')?['espaco']:[active],mine>=60&&theirs>=60);
  return list.length?`<p class="care-lead">${esc(list[0][1][0])}</p>${showsMassage()?'<button type="button" class="secondary" data-massage>Oferecer uma massagem</button>':''}<details class="more-care"><summary>Mais ideias de carinho</summary>${list.map(([theme,lines])=>`<section><h3 class="care-theme">${theme}</h3><ul>${lines.map(line=>`<li>${esc(line)}</li>`).join('')}</ul></section>`).join('')}</details>`:'';
 };
 const partnerActions=partnerFromHome?`${currentDaily.theirNote?'<button type="button" class="secondary" data-jump="note">Ler recado</button>':''}${validReaction(currentDaily.theirReaction?.code)?'<button type="button" class="secondary" data-jump="reaction">Ver reação</button>':''}<button type="button" class="secondary" data-jump="sintonia">Ir pra Nós</button>`:'';
 const startFace=manual=>playFace(d.querySelector('[data-face-atlas]'),{manual});
 d.innerHTML=`<div class="avatar-detail"><div class="avatar-detail-top"><div><div class="eyebrow">Humor de hoje</div><h2 id="avatar-title">${esc(person.name)}${isMine?' · Você':''}</h2></div><form method="dialog"><button class="secondary avatar-close" autofocus aria-label="Fechar">×</button></form></div><div class="avatar-detail-grid"><div class="portrait-block"><div class="avatar-close-stage">${portrait()}</div>${active?'<button type="button" class="secondary portrait-replay" data-replay-face>↻ Rever expressão</button>':''}</div><div class="avatar-detail-copy"><p id="avatar-current" aria-live="polite">${active?esc(moodsLabel([active])):'Ainda não fez check-in hoje'}</p>${ids.length>1?`<div class="avatar-switch" role="group" aria-label="Escolher qual humor ver">${ids.map(id=>`<button type="button" class="secondary mood-option" data-show-expression="${id}" aria-pressed="${id===active}">${esc(moodsLabel([id]))}</button>`).join('')}</div>`:''}<div data-mood-care>${suggestions()}</div>${isMine?`<button type="button" data-open-checkin>${ids.length?'Editar meu check-in':'Fazer meu check-in'}</button>`:'<button type="button" data-avatar-reaction>Mandar uma reação</button>'}${partnerActions}</div></div></div>`;
 d.addEventListener('click',e=>{
  const target=e.target.closest('button');if(!target)return;
  const id=target.dataset.showExpression;
  if(id&&ids.includes(id)){
   active=id;
   d.querySelectorAll('[data-show-expression]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.showExpression===active)));
   d.querySelector('#avatar-current').textContent=moodsLabel([active]);
   d.querySelector('.avatar-close-stage').innerHTML=portrait();
   d.querySelector('[data-mood-care]').innerHTML=suggestions();startFace(false);
  }else if(target.hasAttribute('data-replay-face')){startFace(true)}
  else if(target.hasAttribute('data-massage')){
   d.close();navigate('desire','#invite-sheet');const pick=app.querySelector('#phrase');if(pick)pick.value='6';
  }
  else if(target.dataset.jump){d.close();if(target.dataset.jump==='sintonia')showSintonia();else showInbox(target.dataset.jump,button);}
  else if(target.hasAttribute('data-avatar-reaction')){d.close();reactionPicker('',button)}else if(target.hasAttribute('data-open-checkin')){
   d.close();showSintonia(true);
  }
 });
 document.body.append(d);d.addEventListener('close',()=>{d.remove();if(button.isConnected&&!document.querySelector('dialog[open]'))button.focus()},{once:true});d.showModal();if(active)startFace(false);
}
const mood=x=>x===null?'—':x<20?'😴':x<40?'🙂':x<60?'💕':x<80?'😏':'❤️‍🔥';
function toast(s){const el=$('#toast');el.textContent=s;el.style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.style.display='none',3500)}
function fail(e){toast(e.message||'Não foi possível concluir. Confira a conexão.');}
async function request(body){const opts={cache:'no-store',credentials:'same-origin'};if(body)Object.assign(opts,{method:'POST',headers:{'Content-Type':'application/json','X-Imperio-Request':'1'},body:JSON.stringify(body)});let r;try{r=await fetch('/api/casal',opts)}catch{throw Error('Sem conexão com o aplicativo.')}let data;try{data=await r.json()}catch{throw Error('API indisponível. Confira a publicação na Vercel.')}if(!r.ok)throw Object.assign(new Error(data.error||'Não foi possível concluir.'),{status:r.status});return data;}
function gate(msg=''){user=null;ready=false;draftMoods=[];openMoodGroups.clear();expanded.clear();app.innerHTML=`<section class="gate romance-gate"><div class="gate-title"><div class="eyebrow">Rhuan ♡ Anne</div><h1>Império do Amor</h1></div><figure class="gate-embrace"><img src="/assets/abraco-login-v9.webp" alt="Os personagens de Rhuan e Anne se abraçam e se beijam, de pijamas xadrez." fetchpriority="high" width="960" height="640"><span class="gate-spark" aria-hidden="true">✦</span></figure><div class="gate-choice"><h2>Quem está entrando?</h2><div class="profiles" id="profiles">${couple.map(p=>`<button type="button" class="profile profile-direct" data-profile="${p.uid}" aria-label="Entrar como ${p.name}"><span>${avatarArt(p,'face')}<b>${p.name}</b><small>Entrar <i aria-hidden="true">›</i></small></span></button>`).join('')}</div></div><p class="error" id="login-error" role="status">${esc(msg)}</p><small>Sem senha. Quem tem o link pode entrar nos dois perfis.</small></section>`;$('#profiles').addEventListener('click',async e=>{const b=e.target.closest('[data-profile]');if(!b||b.disabled)return;const buttons=[...$('#profiles').querySelectorAll('button')];buttons.forEach(x=>x.disabled=true);$('#login-error').textContent='';try{enter(await request({action:'login',who:b.dataset.profile}));}catch(err){$('#login-error').textContent=err.message;buttons.forEach(x=>x.disabled=false);}})}
function applyState(data,force=false){
 const snapshot=JSON.stringify(data);if(!force&&snapshot===lastState)return false;
 lastState=snapshot;currentDaily=data;const changedDay=watchedDay!==data.day;watchedDay=data.day;
 if(changedDay){selected=today();month=dateObj(today().slice(0,7)+'-01');edited=false;openMoodGroups.clear()}
 myMood=(data.myMood||[]).filter(id=>Object.hasOwn(moods,id));theirMood=(data.theirMood||[]).filter(id=>Object.hasOwn(moods,id));
 if(!edited){draft=data.mine??50;draftMoods=[...myMood]}
 mine=data.mine;theirs=data.theirs;momentSet=new Set(data.moments);invites=data.invites;reminders=data.reminders;ready=true;return true;
}
function enter(data){epoch++;user=data.user;other=couple.find(p=>p.uid!==user.uid);tab='home';watchedDay='';lastState='';applyState(data,true);render();setTimeout(preloadPoses,200);}
function preloadPoses(){for(const person of couple)for(const kind of ['body','face']){const i=new Image();i.src='/assets/'+person.uid+'-v5-'+kind+'.webp'}}
function stats(){const dates=[...momentSet].filter(d=>d<=today()).sort(),last=dates.at(-1),ago=last?daysAgo(last):null, recent=dates.filter(d=>daysAgo(d)<30).length, current=dates.filter(d=>d.startsWith(today().slice(0,7))).length;let counts={};dates.forEach(d=>{const k=d.slice(0,7);counts[k]=(counts[k]||0)+1});return {ago,recent,current,record:Math.max(0,...Object.values(counts)),total:dates.length,counts}}
const sceneTokens={ 'care-anne':['🤍','✦','🤍'],'care-rhuan':['🤍','✦','🤍'],rest:['☁️','🤍','☁️'],celebrate:['✨','🎉','✨'],coffee:['☕','✦','☕'],embrace:['💕','✦','🤍'] };
function sceneSparkles(key){return (sceneTokens[key]||[]).map((token,i)=>`<span style="--flight:${i}">${token}</span>`).join('');}
function sceneOfUs(){
 const [rhuanMood,anneMood]=user.uid==='rhuan'?[myMood,theirMood]:[theirMood,myMood];
 const scene=togetherScene(rhuanMood,anneMood),caption=scene?sceneCaption(scene.key,rhuanMood,anneMood):null;
 const personButton=(p,fallback=false)=>`<button class="${fallback?'waiting-person':'scene-person'}" type="button" data-act="avatar-detail" data-person="${p.uid}" data-look="sintonia" aria-label="Ver humor de ${p.name}" aria-haspopup="dialog">${fallback?avatarArt(p,'face',(p.uid===user.uid?myMood:theirMood)[0],'sintonia'):''}<span>${p.name} <small aria-hidden="true">↗</small></span></button>`;
 const done=mine!==null&&myMood.length>0;
 return `<section class="card pair-story shared-story" aria-labelledby="scene-title"><div class="eyebrow">Da sintonia de vocês</div><h2 id="scene-title">Uma cena nossa hoje</h2>${scene?`<div class="scene-touch"><figure class="pair-stage shared-stage" data-duo="${scene.key}"><img src="/assets/duo-v13/${scene.key}.webp" width="600" height="400" alt="${esc(scene.alt)}"><div class="scene-sparkles" data-spark-scene="${scene.key}" aria-hidden="true">${sceneSparkles(scene.key)}</div></figure><div class="scene-hotspots">${couple.map(p=>personButton(p)).join('')}</div></div><div class="scene-caption"><div><h3>${esc(caption[0])}</h3><p>${esc(caption[1])}</p></div>${sceneTokens[scene.key]?'<button class="secondary" type="button" data-act="replay-scene" aria-label="Rever os emojis da cena">↻ Rever</button>':''}</div><p class="scene-helper">Toque em um personagem pra ver o humor dele.</p>`:`<div class="scene-waiting">${couple.map(p=>personButton(p,true)).join('')}</div><p>${done?'A cena aparece quando '+esc(other.name)+' fizer o check-in.':'A cena aparece quando vocês dois fizerem o check-in.'}</p>`}</section>`;
}
function dailyQuestion(){
 const {day,myAnswer,theirAnswer}=currentDaily;
 return `<details class="card daily-question" id="question-sheet"><summary>💭 Uma pergunta pros dois</summary><div class="stack"><h3>${esc(questionOf(day||today()))}</h3>${theirAnswer?`<p class="notice"><strong>${esc(other.name)}:</strong> ${esc(theirAnswer)}</p>`:`<p>As respostas aparecem quando os dois responderem. Dá pra pular.</p>`}<form class="stack" data-answer><label for="day-answer">Minha resposta</label><textarea id="day-answer" name="text" maxlength="240" rows="2" placeholder="Uma linha já vale">${esc(myAnswer||'')}</textarea><small>Sem informações íntimas. A entrada do app é sem senha.</small><div class="buttons"><button type="submit">${myAnswer?'Editar resposta':'Salvar minha resposta'}</button>${myAnswer?'<button type="button" class="secondary" data-remove-answer>Apagar resposta</button>':''}</div></form></div></details>`;
}
function mountQuestion(){
 const form=app.querySelector('[data-answer]');if(!form)return;
 const save=async text=>{
  if(busy)return;busy=true;epoch++;
  try{await mutate({action:'question',day:currentDaily.day,text});render();const d=app.querySelector('.daily-question');if(d)d.open=true;toast(text?'Resposta salva':'Resposta apagada')}
  catch(e){fail(e)}finally{busy=false}
 };
 form.addEventListener('submit',e=>{e.preventDefault();const text=new FormData(form).get('text').trim();if(text)save(text);else toast('Escreva uma resposta ou deixe pra depois.')});
 form.querySelector('[data-remove-answer]')?.addEventListener('click',()=>save(''));
}
function weeklyDial(w){
 const heat=warmth(w.count);
 return `<div class="weekly-dial large-dial" data-heat="${heat.key}" role="img" aria-label="${esc(heat.name+', '+w.count+' dias registrados')}" style="--heat:${heat.color}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="dial-track" cx="60" cy="60" r="52"/><circle class="dial-arc" cx="60" cy="60" r="52" pathLength="100" stroke-dasharray="${heat.arc} 100" transform="rotate(-90 60 60)"/></svg><div class="dial-center"><span>${heat.icon} ${esc(heat.name)}</span><strong>${w.count}</strong><small>${w.count===1?'dia registrado':'dias registrados'}</small></div></div>`;
}
function showCalendarMoment(day,{saved=false,from='day'}={}){
 if(!momentSet.has(day)||document.querySelector('dialog[open]'))return;
 const scene=momentForDate(day);if(!scene)return;
 const d=document.createElement('dialog');
 d.className='mood-dialog moment-dialog calendar-moment-dialog';
 d.setAttribute('aria-labelledby','moment-title');
 d.innerHTML=`<div class="moment-result calendar-moment" data-calendar-date="${day}"><img src="${scene.src}" width="600" height="400" alt="${esc(scene.alt)}"><div class="moment-copy"><div class="eyebrow">${saved?'Momento registrado':'Um dia de vocês'}</div><h2 id="moment-title">${nice(day)}</h2><form method="dialog"><button autofocus>${from==='week'?'Voltar ao termômetro':'Voltar ao calendário'}</button></form></div></div>`;
 document.body.append(d);
 d.addEventListener('close',()=>{
  d.remove();
  const target=from==='week'?`[data-week-day="${day}"]`:from==='day'?`[data-day="${day}"]`:'[data-act="view-moment"]';
  app.querySelector(target)?.focus({preventScroll:true});
 },{once:true});
 d.showModal();
}
function weekSummaryCard(){
 const now=today(),s=stats(),w=weeklyBreakdown(momentSet,now);
 const short=d=>dateObj(d).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'});
 const days=w.days.map(({date,label,logged,future})=>{
  const caption=`${label}, ${short(date)}${logged?', ver cena do momento':future?', dia futuro':', sem registro'}`;
  const inner=`<span>${label}</span><b aria-hidden="true">${logged?'♥':'·'}</b><small>${short(date)}</small>`;
  return logged?`<button class="week-day is-logged" aria-label="${caption}" aria-haspopup="dialog" data-week-day="${date}">${inner}</button>`:`<span class="week-day${future?' is-future':''}" aria-label="${caption}">${inner}</span>`;
 }).join('');
 return `<section class="card hero week expanded-week" aria-labelledby="week-title"><div class="eyebrow">${short(w.start)} a ${short(w.end)} · domingo a sábado</div><h2 id="week-title">Termômetro do casal</h2>${weeklyDial(w)}<div class="week-days" aria-label="Dias desta semana">${days}</div><div class="week-context"><p>Semana passada: <strong>${w.previous} ${w.previous===1?'dia':'dias'}</strong></p><small>Conta dias registrados, não mede o amor.</small></div>${reminders&&s.ago!==null&&s.ago>=5?'<p class="notice">Que tal um tempo a dois? Só se os dois estiverem a fim.</p>':''}</section>`;
}
function calendar(){
 const y=month.getFullYear(),m=month.getMonth(),first=new Date(y,m,1).getDay(),n=new Date(y,m+1,0).getDate();
 let cells=['D','S','T','Q','Q','S','S'].map(d=>`<div class="weekday">${d}</div>`).join('')+'<div></div>'.repeat(first);
 for(let d=1;d<=n;d++){
  const k=dateKey(new Date(y,m,d)),marked=momentSet.has(k);
  cells+=`<button class="day ${marked?'marked':''} ${k===selected?'selected':''} ${k===today()?'today':''}" data-day="${k}" aria-pressed="${k===selected}" ${marked?'aria-haspopup="dialog"':''} aria-label="${nice(k)}${marked?', ver cena do momento':''}" ${k>today()?'disabled':''}>${d}${marked?'<span aria-hidden="true">♥</span>':''}</button>`;
 }
 const logged=momentSet.has(selected);
 return `<div class="page-intro"><div class="eyebrow">Nosso tempo</div><h2>Calendário</h2></div><div class="calendar-layout v13-calendar"><section class="card calendar-main"><div class="row calendar-header"><button class="secondary" data-act="prev" aria-label="Mês anterior">‹</button><h3>${month.toLocaleDateString('pt-BR',{month:'long',year:'numeric'})}</h3><button class="secondary" data-act="next" aria-label="Próximo mês" ${dateKey(month).slice(0,7)>=today().slice(0,7)?'disabled':''}>›</button></div><div class="calendar">${cells}</div><small class="calendar-legend">♥ Toque num dia marcado pra ver a cena.</small>
 <div class="calendar-entry" id="moment-entry"><div><h2>${nice(selected)}</h2><small>${logged?'Momento registrado por vocês.':'Nenhum registro neste dia.'}</small></div><div class="calendar-entry-actions">${logged?'<button data-act="view-moment" aria-haspopup="dialog">Ver cena</button>':''}<button ${logged?'class="link remove-moment"':''} data-act="toggle" ${selected>today()?'disabled':''}>${logged?'Remover registro':'Registrar momento'}</button></div></div></section>
 <div class="calendar-sections"><details class="card action-sheet" id="date-archive"><summary><strong>Nossas datas</strong><small>Aniversários e casamento</small></summary><div class="sheet-body">${renderDaily(currentDaily,'dates')}</div></details><div data-cycle-root>${renderCycle(user.uid,today())}</div><details class="card action-sheet calendar-archive" id="history-sheet"><summary><strong>Histórico e conquistas</strong><small>Momentos dos últimos meses</small></summary><div class="sheet-body">${report()}</div></details></div></div>`;
}
function renderCheckin(placement='couple'){
 const done=mine!==null&&myMood.length>0;
 return `<details class="card action-sheet ${placement==='home'?'home-checkin':''}" id="checkin-sheet"><summary><strong>Meu check-in</strong><small>${done?esc(moodsLabel(myMood)):'Escolher meu humor e minha vontade'}</small></summary><div class="stack sheet-body">${moodPicker()}<div class="row"><h3>Minha vontade de namorar</h3><b id="draft-label">${draft}% ${mood(draft)}</b></div><input id="desire-range" aria-label="Nível de vontade" type="range" min="0" max="100" step="10" value="${draft}"><div class="row"><small>Hoje não</small><small>Muita vontade</small></div><small>A porcentagem aparece pro outro depois que os dois fizerem o check-in.</small><button data-act="save-desire" ${draftMoods.length?'':'disabled'}>${done?'Atualizar check-in':'Salvar check-in'}</button>${mine!==null||myMood.length?'<button class="link remove-checkin" data-act="delete-desire">Retirar meu check-in</button>':''}</div></details>`;
}
function inviteOptions(){
 return inviteGroups.map(([theme,choices])=>`<optgroup label="${theme}">${choices.map(i=>`<option value="${i}">${esc(invitations[user.uid][i])}</option>`).join('')}</optgroup>`).join('');
}
function inviteCard(i){
 const sent=i.from===user.uid,id=esc(i.id),pending=i.status==='pending',accepted=i.status==='accepted';
 const statuses={pending:'Pendente',accepted:'Aceito',declined:'Recusado',cancelled:'Cancelado'};
 return `<div class="invite" data-invite="${id}"><div class="row"><b>${sent?'Você':esc(other.name)}</b><span class="pill">${statuses[i.status]||'—'}</span></div><p>${esc(i.text)}</p>${pending?(sent?`<div class="care-actions"><button class="secondary" data-act="invite-edit" data-id="${id}">Editar</button><button class="secondary" data-act="invite-remove" data-id="${id}">Remover</button></div>`:`<div class="buttons"><button data-response="accepted" data-id="${id}">Aceitar</button><button class="secondary" data-response="declined" data-id="${id}">Hoje não</button></div>`):accepted&&!sent?`<button class="secondary" data-act="invite-reopen" data-id="${id}">Desfazer aceite</button>`:' '}</div>`;
}
function openInviteEditor(button){
 const found=invites.find(i=>i.id===button.dataset.id&&i.from===user.uid&&i.status==='pending');if(!found)return;
 const current=invitations[user.uid].indexOf(found.text);
 const d=createDialog('Editar convite',`<form data-invite-editor class="stack"><label for="invite-edit-option">Nova frase</label><select id="invite-edit-option" required>${current<0?'<option value="" selected disabled>Escolha uma frase</option>':''}${inviteOptions()}</select><button type="submit">Salvar edição</button><p class="face-feedback" role="status"></p></form>`,button);
 if(!d)return;
 const pick=d.querySelector('select'),form=d.querySelector('[data-invite-editor]');
 if(current>=0)pick.value=String(current);
 form.addEventListener('submit',async e=>{
  e.preventDefault();
  if(busy||!pick.value)return;
  busy=true;epoch++;const submit=form.querySelector('button');submit.disabled=true;
  try{await mutate({action:'invite-manage',op:'edit',id:found.id,text:invitations[user.uid][Number(pick.value)]});d.close();render();app.querySelector('[data-act="invite-edit"][data-id="'+found.id+'"]')?.focus();toast('Convite editado')}
  catch(err){form.querySelector('[role="status"]').textContent=err.message}
  finally{busy=false;submit.disabled=false}
 });
}
function desire(){
 const sent=currentDaily.myReaction,got=currentDaily.theirReaction;
 const pending=invites.filter(i=>i.to===user.uid&&i.status==='pending').length;
 const active=invites.filter(i=>i.status==='pending'||i.status==='accepted');
 const closed=invites.filter(i=>!active.includes(i)).slice(0,12);
 return `<div class="page-intro"><div class="eyebrow">Só vocês dois</div><h2>Nós</h2></div>${renderDesireMatch({myValue:watchedDay===today()?mine:null,theirValue:watchedDay===today()?theirs:null,partnerName:other.name})}<div class="together-layout"><div>${sceneOfUs()}${weekSummaryCard()}</div><div class="together-actions">
 ${renderCheckin()}
 <details class="card action-sheet" id="invite-sheet"><summary><strong>Convite carinhoso</strong><small>${pending?pending+' pra responder':'Escolher uma frase ou reagir'}</small></summary><div class="stack sheet-body"><div class="quiet-actions invite-reactions"><button class="link" data-act="face-picker">Mandar reação</button>${validReaction(got?.code)?'<button class="link" data-act="inbox-reaction">Ver reação recebida</button>':''}</div>${validReaction(sent?.code)?`<div class="own-reaction"><small>Você mandou: ${esc(faceReactions[sent.code].label)}</small><div class="care-actions"><button class="secondary" data-act="reaction-edit">Editar</button><button class="secondary" data-act="reaction-remove">Remover</button></div></div>`:''}<label for="phrase">Escolher convite</label><select id="phrase">${inviteOptions()}</select><button data-act="invite">Enviar convite</button>${active.map(inviteCard).join('')}${closed.length?`<details class="invite-history"><summary>Convites anteriores</summary>${closed.map(inviteCard).join('')}</details>`:''}</div></details>
 ${dailyQuestion()}</div></div>`;
}
function report(){const s=stats(),months=Array.from({length:6},(_,i)=>{let d=new Date(new Date().getFullYear(),new Date().getMonth()-5+i,1);return [d.toLocaleDateString('pt-BR',{month:'short'}),s.counts[dateKey(d).slice(0,7)]||0]});return `<section class="card"><h2>Histórico de momentos</h2><p>Últimos seis meses · dias registrados</p><small>Neste mês: ${s.current} · Desde o último: ${s.ago===null?'sem registro':s.ago===0?'hoje':s.ago===1?'1 dia':s.ago+' dias'}</small>${months.map(([m,n])=>`<div class="barrow"><span>${m}</span><div class="bar"><i style="width:${100*n/Math.max(1,...months.map(x=>x[1]))}%"></i></div><b>${n}</b></div>`).join('')}<div class="stats"><div class="stat"><b>${s.total}</b><small>Total de dias</small></div><div class="stat"><b>${s.recent}</b><small>Últimos 30 dias</small></div><div class="stat"><b>${s.record}</b><small>Recorde mensal</small></div></div></section><section class="card stack"><h2>Conquistas</h2>${[[1,'💗 Primeiro capítulo'],[5,'✨ Cinco memórias'],[30,'🏆 Trinta dias registrados']].map(([n,t])=>`<div class="row"><span>${t}</span><span class="pill">${s.total>=n?'Conquistada':'Ainda não'}</span></div>`).join('')}</section><section class="card stack"><h2>Preferências</h2><p>Lembretes de humor dentro do aplicativo. Ative apenas se gostar da brincadeira.</p><button class="secondary" data-act="reminders">${reminders?'Desativar':'Ativar'} lembretes divertidos</button><small>O termômetro mostra os dias registrados de domingo a sábado. Ele reinicia a cada domingo sem apagar o histórico.</small><button class="secondary" data-act="logout">Trocar perfil</button></section>`}
function render(){if(!user)return;const cycleWasOpen=!!app.querySelector('[data-cycle][open]');
 for(const node of app.querySelectorAll('.action-sheet[id],.daily-details[id],.daily-question[id]')){if(node.open)expanded.add(node.id);else expanded.delete(node.id);}
 const open=app.querySelectorAll('.mood-group');if(open.length){openMoodGroups.clear();for(const node of open)if(node.open)openMoodGroups.add(node.querySelector('summary').textContent)}
 app.innerHTML=`<header class="app-head"><div class="app-mast"><span aria-hidden="true">♡</span><div><div class="eyebrow">Império do Amor</div><h1 tabindex="-1">Oi, ${esc(user.name)}.</h1></div></div><button class="secondary profile-switch" data-act="logout">${avatarArt(user,'face')}<span>Trocar perfil</span></button></header>${demo?'<div class="demo">Demonstração • dados fictícios • nada é salvo</div>':!ready?'<div class="notice">Sincronizando registros…</div>':''}${({home,calendar,desire})[tab]()}<nav class="nav" aria-label="Navegação principal">${[['home','⌂','Hoje'],['desire','♡','Nós'],['calendar','▦','Calendário']].map(([k,i,l])=>`<button data-tab="${k}" class="${tab===k?'active':''}" ${tab===k?'aria-current="page"':''}><b aria-hidden="true">${i}</b>${l}</button>`).join('')}</nav>`;$('#desire-range')?.addEventListener('input',e=>{edited=true;draft=+e.target.value;$('#draft-label').textContent=draft+'% '+mood(draft)});
 for(const node of app.querySelectorAll('.action-sheet[id],.daily-details[id],.daily-question[id]'))node.open=expanded.has(node.id);
 mountDaily(app,{mutate:async payload=>{if(busy)throw Error('Aguarde a ação anterior.');busy=true;epoch++;try{await mutate({...payload,day:currentDaily.day})}finally{busy=false}},render,notify:toast});
 const cycle=app.querySelector('[data-cycle-root]');if(cycle){mountCycle(cycle,user.uid,today());if(cycleWasOpen)cycle.querySelector('[data-cycle]').open=true;}
 mountQuestion();

}
async function refresh(){if(!user||busy||refreshing||document.hidden||document.querySelector('dialog[open]')||app.contains(document.activeElement)&&['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)||tab==='desire'&&(edited||app.contains(document.activeElement)&&['INPUT','SELECT','SUMMARY'].includes(document.activeElement.tagName)))return;refreshing=true;const e=epoch;try{const data=await request();if(e===epoch&&!busy&&user&&applyState(data))render();}catch(err){if(e===epoch&&!busy&&err.status===401){epoch++;gate('Selecione seu perfil novamente.');}}finally{refreshing=false;}}
async function mutate(body){const data=await request(body);applyState(data,true);}
app.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||!user||busy)return;
 const ia=b.dataset.act;
 if(ia==='inbox-note'||ia==='inbox-reaction'){showInbox(ia==='inbox-note'?'note':'reaction',b);return}
 if(ia==='quick-checkin'){pageFocus('#checkin-sheet');return}
 if(ia==='write-note'){const drawer=app.querySelector('#daily-drawer');if(drawer)drawer.open=true;pageFocus('#note-sheet');app.querySelector('#note-sheet textarea')?.focus();return}
 if(ia==='view-moment'){showCalendarMoment(selected,{from:'entry'});return}
 if(ia==='open-dates'){navigate('calendar','#date-archive');return}
 if(ia==='our-scene'){navigate('desire','#scene-title');return}
 if(ia==='our-space'){navigate('desire');return}
 if(ia==='desire-match-jump'){navigate('desire','#desire-match-title');return}
 if(ia==='today'){selected=today();month=dateObj(today().slice(0,7)+'-01');navigate('calendar','#moment-entry h2');return}
 if(ia==='partner-glance'){previewPartner(b);return}
 if(b.dataset.weekDay){showCalendarMoment(b.dataset.weekDay,{from:'week'});return}
 if(ia==='invite-edit'){openInviteEditor(b);return}
 if(ia==='reaction-edit'){const mine=currentDaily.myReaction;if(mine)reactionPicker(mine.toNote,b,mine);return}
 if(ia==='face-picker'){reactionPicker('',b);return}
 if(ia==='replay-scene'){const layer=b.closest('.shared-story')?.querySelector('[data-spark-scene]');if(layer)layer.replaceWith(layer.cloneNode(true));return}
 if(b.closest('[data-cycle],.daily-grid,.daily-question'))return;
 if(b.dataset.mood){
 const picker=b.closest('.mood-picker');openMoodGroups.clear();picker.querySelectorAll('details[open]').forEach(d=>openMoodGroups.add(d.querySelector('summary').textContent));
 const id=b.dataset.mood;
 if(draftMoods.includes(id))draftMoods=draftMoods.filter(m=>m!==id);
 else if(draftMoods.length<2)draftMoods.push(id);
 else {toast('Desmarque um humor para escolher outro.');return}
 edited=true;
 b.setAttribute('aria-pressed',String(draftMoods.includes(id)));picker.querySelector('.picked').textContent=draftMoods.length?moodsLabel(draftMoods):'Nenhum humor escolhido';
 app.querySelector('[data-act="save-desire"]').disabled=!draftMoods.length;return;
 }if(b.dataset.act==='avatar-detail'){openAvatar(b);return}if(b.dataset.tab){navigate(b.dataset.tab);return}if(b.dataset.day){selected=b.dataset.day;render();if(momentSet.has(selected))showCalendarMoment(selected);else app.querySelector(`[data-day="${selected}"]`)?.focus({preventScroll:true});return}const a=b.dataset.act;busy=true;epoch++;b.disabled=true;try{if(a==='prev'||a==='next'){month=new Date(month.getFullYear(),month.getMonth()+(a==='prev'?-1:1),1);selected=dateKey(month);if(selected>today())selected=today()}else if(a==='toggle'){if(selected>today()||!ready)return;const exists=momentSet.has(selected);if(exists&&!confirm('Remover este registro para os dois?'))return;const day=selected;await mutate({action:'moment',day,present:!exists});if(exists)toast('Registro removido');else if(momentSet.has(day)){render();showCalendarMoment(day,{saved:true,from:'entry'});return}}else if(a==='save-desire'){await mutate({action:'checkin',level:draft,moods:draftMoods});edited=false;expanded.delete('checkin-sheet');if(app.querySelector('#checkin-sheet'))app.querySelector('#checkin-sheet').open=false;toast('Check-in salvo ♥')}else if(a==='delete-desire'){const data=await request({action:'remove-checkin'});edited=false;applyState(data,true);toast('Check-in retirado')}else if(a==='invite'){await mutate({action:'invite',text:invitations[user.uid][Number($('#phrase').value)]});toast('Convite enviado!')}else if(a==='invite-remove'||a==='invite-reopen'){
 const reopen=a==='invite-reopen';
 if(!confirm(reopen?'Desfazer o aceite? O convite volta a ficar pendente.':'Remover este convite pendente?'))return;
 await mutate({action:'invite-manage',op:reopen?'reopen':'remove',id:b.dataset.id});toast(reopen?'Aceite desfeito':'Convite removido');
 }else if(a==='reaction-remove'){
 const sent=currentDaily.myReaction;if(!sent||!confirm('Remover a sua reação?'))return;
 await mutate({action:'reaction-manage',op:'remove',id:sent.id,day:currentDaily.day});toast('Reação removida');
 }else if(b.dataset.response){await mutate({action:'reply',id:b.dataset.id,response:b.dataset.response});toast('Resposta registrada')}else if(a==='reminders'){await mutate({action:'reminders',enabled:!reminders});toast(reminders?'Lembretes ativados':'Lembretes desativados')}else if(a==='logout'){await request({action:'logout'});momentSet.clear();mine=theirs=null;invites=[];lastState='';gate();return}else return;render()}catch(err){if(err.status===401){gate('Selecione seu perfil novamente.')}else fail(err)}finally{busy=false;b.disabled=false;}});
async function init(){try{enter(await request())}catch(e){gate(e.status===401?'':e.message)}}
setInterval(refresh,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});window.addEventListener('focus',refresh);init();
