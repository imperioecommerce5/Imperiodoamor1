const NS='imperio:cycle:v1:', DAY=86400000;
const TOKEN=/^[A-Za-z0-9_-]{43}$/;
const date=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T00:00Z'))&&new Date(d+'T00:00Z').toISOString().slice(0,10)===d;
const ts=d=>Date.parse(d+'T00:00Z');
const shift=(d,n)=>new Date(ts(d)+n*DAY).toISOString().slice(0,10);
const format=d=>date(d)?d.slice(8,10)+'/'+d.slice(5,7)+'/'+d.slice(0,4):'—';
const get=(k,f)=>{try{return JSON.parse(localStorage.getItem(NS+k))??f}catch{return f}};
const set=(k,v)=>localStorage.setItem(NS+k,JSON.stringify(v));
const del=k=>localStorage.removeItem(NS+k);
const enc=b=>btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const dec=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-s.length%4)%4)),c=>c.charCodeAt(0));
const key=s=>crypto.subtle.importKey('raw',dec(s),'AES-GCM',false,['encrypt','decrypt']);
const secret=()=>enc(crypto.getRandomValues(new Uint8Array(32)));
const channel=async write=>enc(new Uint8Array(await crypto.subtle.digest('SHA-256',dec(write))));

export function cycleSummary(raw,today){
 const starts=[...new Map((Array.isArray(raw)?raw:[]).filter(r=>r&&date(r.start)&&r.start<=today).map(r=>[r.start,{start:r.start,end:date(r.end)&&r.end>=r.start&&r.end<=today?r.end:null}])).values()].sort((a,b)=>a.start.localeCompare(b.start));
 const last=starts.at(-1)||null, out={last,next:null,ovulation:null};
 if(starts.length<4)return out;
 const recent=starts.slice(-7), gaps=recent.slice(1).map((p,i)=>(ts(p.start)-ts(recent[i].start))/DAY);
 if(gaps.some(d=>d<21||d>35)||Math.max(...gaps)-Math.min(...gaps)>7)return out;
 const from=shift(last.start,Math.min(...gaps)),to=shift(last.start,Math.max(...gaps));
 if(to<today)return out;
 return {last,next:[from,to],ovulation:[shift(from,-16),shift(to,-10)]};
}
function sane(s){
 if(!s||typeof s!=='object')throw Error('Resumo inválido.');
 const last=s.last&&date(s.last.start)?{start:s.last.start,end:date(s.last.end)&&s.last.end>=s.last.start?s.last.end:null}:null;
 const range=r=>Array.isArray(r)&&r.length===2&&r.every(date)&&r[0]<=r[1]?r:null;
 return {last,next:range(s.next),ovulation:range(s.ovulation)};
}
async function service(body){
 const r=await fetch('/api/cycle',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json','X-Imperio-Request':'1'},body:JSON.stringify(body)});
 const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(typeof d.error==='string'?d.error:'Serviço indisponível.');return d;
}
async function push(s,summary){
 const iv=crypto.getRandomValues(new Uint8Array(12));
 const blob=await crypto.subtle.encrypt({name:'AES-GCM',iv},await key(s.secret),new TextEncoder().encode(JSON.stringify(summary)));
 return service({op:'put',write:s.write,iv:enc(iv),blob:enc(new Uint8Array(blob))});
}
async function pull(code){
 const [id,s]=code.split('.');
 if(!TOKEN.test(id)||!TOKEN.test(s)||code.length!==87)throw Error('Cole o código inteiro enviado pela Anne.');
 const {iv,blob}=await service({op:'read',id});
 try{
  const b=await crypto.subtle.decrypt({name:'AES-GCM',iv:dec(iv)},await key(s),dec(blob));
  return sane(JSON.parse(new TextDecoder().decode(b)));
 }catch{throw Error('Não foi possível abrir esse resumo. Confira o código com a Anne.')}
}
const empty={last:null,next:null,ovulation:null};
function summaryHTML(s){
 const fmt=a=>a[0]===a[1]?format(a[0]):format(a[0])+' a '+format(a[1]);
 return '<div class="cycle-summary">'+
  (s.last?'<p><strong>Último início registrado:</strong> '+format(s.last.start)+(s.last.end?' · <strong>Fim:</strong> '+format(s.last.end):'')+'</p>':'<p>Nenhuma menstruação registrada.</p>')+
  (s.next&&s.ovulation?'<p><strong>Próxima menstruação estimada:</strong> '+fmt(s.next)+'</p><p><strong>Faixa estimada de ovulação:</strong> '+fmt(s.ovulation)+'</p>':s.last?'<p>Ainda não há histórico regular suficiente para uma estimativa útil.</p>':'')+'</div>';
}
export function calendarMonth(month,periods,s){
 const first=month+'-01', at=new Date(ts(first)), year=at.getUTCFullYear(), m=at.getUTCMonth();
 const count=new Date(Date.UTC(year,m+1,0)).getUTCDate();
 const cells=Array(at.getUTCDay()).fill(null);
 for(let i=1;i<=count;i++){
  const d=month+'-'+String(i).padStart(2,'0'), inRange=(v)=>v&&d>=v[0]&&d<=v[1];
  const mark=periods.some(p=>date(p.start)&&d>=p.start&&d<=(date(p.end)?p.end:p.start))?'recorded':inRange(s?.next)?'estimated':inRange(s?.ovulation)?'ovulation':'';
  cells.push({d,i,mark});
 }
 return cells;
}
const monthTitle=d=>new Intl.DateTimeFormat('pt-BR',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(ts(d+'-01')));
function calendarHTML(m,periods,s){
 const marks={recorded:'Menstruação registrada',estimated:'Menstruação estimada',ovulation:'Ovulação estimada'};
 const days=calendarMonth(m,periods,s).map(p=>p?'<span data-mark="'+p.mark+'" aria-label="'+format(p.d)+(p.mark?' · '+marks[p.mark]:'')+'">'+p.i+'</span>':'<span aria-hidden="true"></span>').join('');
 return '<div class="cycle-calendar"><div class="row"><button type="button" class="secondary" data-cycle-act="prev" aria-label="Mês anterior do ciclo">‹</button><strong>'+monthTitle(m)+'</strong><button type="button" class="secondary" data-cycle-act="next" aria-label="Próximo mês do ciclo">›</button></div><div class="cycle-grid">'+['D','S','T','Q','Q','S','S'].map(d=>'<small>'+d+'</small>').join('')+days+'</div><small>● Registro real · ◇ Menstruação estimada · ◇ Ovulação estimada</small></div>';
}
export function renderCycle(uid,today){
 if(!['anne','rhuan'].includes(uid))return '';
 return '<details class="card cycle-card" data-cycle><summary>Ciclo menstrual</summary><div class="stack cycle-inner"><div data-cycle-content></div>'+
  (uid==='anne'?'<p>Seu histórico fica neste navegador. Compartilhe apenas o resumo mais recente, se quiser.</p><form data-cycle-form="period" class="cycle-fields"><label>Primeiro dia<input name="start" required type="date" max="'+today+'"></label><label>Último dia, se souber<input name="end" type="date" max="'+today+'"></label><button>Guardar menstruação</button></form><div data-cycle-actions></div>':
  '<p>Somente leitura. A Anne decide se quer enviar um código de acesso ao resumo.</p><form data-cycle-form="pair" class="stack"><label>Código enviado pela Anne<input name="code" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" required maxlength="100"></label><button>Conectar resumo</button></form><div class="cycle-pair-actions"><button class="secondary" type="button" data-cycle-act="reload" hidden>Atualizar resumo</button><button class="secondary" type="button" data-cycle-act="forget" hidden>Esquecer código</button></div>')+
  '<p data-cycle-status role="status"></p><small>Ovulação e próxima menstruação são apenas estimativas. Não use o calendário para evitar gravidez.</small></div></details>';
}
export function mountCycle(root,uid,today){
 const card=root.querySelector('[data-cycle]');if(!card||card.dataset.mounted)return;card.dataset.mounted='1';
 const pane=card.querySelector('[data-cycle-content]'),status=card.querySelector('[data-cycle-status]');
 let busy=false,shownMonth=today.slice(0,7),view=null;
 const say=v=>{status.textContent=v};
 const rows=()=>{const a=get('records',[]);return Array.isArray(a)?a.filter(r=>r&&date(r.start)):[]};
 const share=()=>get('share',null);
 const summary=()=>cycleSummary(rows(),today);
 function paint(){
  if(uid==='anne'){
   const data=rows(), s=summary();pane.innerHTML=calendarHTML(shownMonth,data,s)+summaryHTML(s)+data.slice().reverse().map(r=>'<div class="cycle-period"><span>'+format(r.start)+(date(r.end)?' a '+format(r.end):'')+'</span><button class="secondary" type="button" data-cycle-act="edit" data-start="'+r.start+'">Editar</button><button class="secondary" type="button" data-cycle-act="remove" data-start="'+r.start+'">Remover</button></div>').join('');
   const m=share(), actions=card.querySelector('[data-cycle-actions]');
   actions.innerHTML=m?'<div class="stack"><label>Código privado para Rhuan<input type="text" readonly data-cycle-code></label><small>Envie só pra ele. Quem tiver o código pode abrir o resumo. A cópia no servidor expira em 120 dias sem atualização.</small><div class="cycle-pair-actions"><button type="button" data-cycle-act="copy">Copiar código</button><button class="secondary" type="button" data-cycle-act="sync">Atualizar resumo</button><button class="secondary" type="button" data-cycle-act="revoke">Parar de compartilhar</button></div></div>':'<button class="secondary" type="button" data-cycle-act="share">Ativar compartilhamento</button>';
   if(m){const f=card.querySelector('[data-cycle-code]');f.value=m.id+'.'+m.secret;f.onclick=()=>f.select()}
  }else{
   const code=get('viewer',null);
   for(const act of ['reload','forget'])card.querySelector('[data-cycle-act="'+act+'"]').hidden=!code;
   card.querySelector('[data-cycle-form="pair"]').hidden=Boolean(code);
   pane.innerHTML=view?calendarHTML(shownMonth,view.last?[view.last]:[],view)+summaryHTML(view):'';
  }
 }
 async function fetchView(code){try{view=await pull(code);paint()}catch(e){view=null;paint();throw e}}
 async function sync(){const m=share();if(m)await push(m,summary())}
 async function work(fn){if(busy)return;busy=true;card.setAttribute('aria-busy','true');say('');try{await fn()}catch(e){say(e.message||'Não foi possível concluir.')}finally{busy=false;card.removeAttribute('aria-busy')}}
 paint();
 card.addEventListener('toggle',()=>{const code=get('viewer',null);if(card.open&&uid==='rhuan'&&code)work(()=>fetchView(code))});
 card.addEventListener('submit',e=>{
  const f=e.target,a=f.dataset.cycleForm;if(!a)return;e.preventDefault();const data=new FormData(f);
  if(a==='period'&&uid==='anne')work(async()=>{
   const start=data.get('start'),end=data.get('end')||null, previous=f.dataset.editStart;
   if(!date(start)||start>today||end&&(!date(end)||end<start||end>today))throw Error('Confira as datas. O fim não pode vir antes do início.');
   const remaining=rows().filter(r=>r.start!==start&&r.start!==previous);
   if(remaining.some(r=>r.start<=(end||start)&&(r.end||r.start)>=start))throw Error('Esse período cruza outro registro.');
   set('records',[...remaining,{start,end}].sort((x,y)=>x.start.localeCompare(y.start)).slice(-120));shownMonth=start.slice(0,7);
   delete f.dataset.editStart;f.reset();paint();
   try{await sync();say('Menstruação guardada.')}catch{say('Guardada neste aparelho. Toque em Atualizar resumo pra tentar compartilhar de novo.')}
  });
  if(a==='pair'&&uid==='rhuan')work(async()=>{const code=String(data.get('code')||'').trim();await fetchView(code);set('viewer',code);f.reset();paint();say('Resumo conectado.')});
 });
 card.addEventListener('click',e=>{
  const b=e.target.closest('[data-cycle-act]');if(!b)return;const act=b.dataset.cycleAct;
  work(async()=>{
   if(act==='prev'||act==='next'){const d=new Date(ts(shownMonth+'-01'));d.setUTCMonth(d.getUTCMonth()+(act==='prev'?-1:1));shownMonth=d.toISOString().slice(0,7);paint();return}
   if(uid==='anne'){
    if(act==='edit'){const r=rows().find(x=>x.start===b.dataset.start);if(!r)return;const f=card.querySelector('[data-cycle-form="period"]');f.dataset.editStart=r.start;f.elements.start.value=r.start;f.elements.end.value=r.end||'';f.elements.start.focus()}
    if(act==='remove'&&confirm('Remover este registro do ciclo?')){set('records',rows().filter(r=>r.start!==b.dataset.start));paint();try{await sync();say('Registro removido.')}catch{say('Removido deste aparelho. O resumo não sincronizou.')}}
    if(act==='share'){
     if(!summary().last)throw Error('Guarde pelo menos um início antes de compartilhar.');
     if(!confirm('Compartilhar um resumo do seu ciclo por um código? Envie o código apenas para o Rhuan.'))return;
     const write=secret(),m={write,id:await channel(write),secret:secret()};set('share',m);paint();await push(m,summary());say('Resumo pronto. Copie o código e envie só para o Rhuan.');
    }
    if(act==='sync'){await sync();say('Resumo atualizado.')}
    if(act==='copy'){const f=card.querySelector('[data-cycle-code]');f.select();try{await navigator.clipboard.writeText(f.value);say('Código copiado.')}catch{say('Código selecionado. Copie manualmente.')}}
    if(act==='revoke'&&confirm('Parar de compartilhar? Seu histórico neste aparelho será mantido.')){await service({op:'revoke',write:share().write});del('share');paint();say('Compartilhamento encerrado.')}
   }else{
    if(act==='reload')await fetchView(get('viewer',''));
    if(act==='forget'){del('viewer');view=null;paint();say('Código removido deste aparelho.')}
   }
  });
 });
}
