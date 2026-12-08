export const NOTE_LIMIT=160;
const datePattern=/^(\d{4})-(\d{2})-(\d{2})$/;
const pad=n=>String(n).padStart(2,'0');
const dateId=(y,m,d)=>String(y).padStart(4,'0')+'-'+pad(m)+'-'+pad(d);
const endOfMonth=(y,m)=>new Date(Date.UTC(y,m,0)).getUTCDate();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function isDailyDate(value,{allowEmpty=true,today}={}){
 if(value==='')return allowEmpty;
 if(typeof value!=='string')return false;
 const m=value.match(datePattern);
 if(!m)return false;
 const [year,month,day]=m.slice(1).map(Number);
 return year>=1900&&year<=9999&&month>=1&&month<=12&&day>=1&&day<=endOfMonth(year,month)&&(!today||value<=today);
}
const parts=date=>date.split('-').map(Number);
const adjust=(y,m,d)=>dateId(y,m,Math.min(d,endOfMonth(y,m)));
const elapsed=(x,y)=>Math.round((Date.parse(x+'T00:00:00Z')-Date.parse(y+'T00:00:00Z'))/86400000);

export function nextAnnual(date,today){
 if(!isDailyDate(date,{allowEmpty:false,today})||!isDailyDate(today,{allowEmpty:false}))return null;
 const [origin,m,d]=parts(date),[year]=parts(today);
 let y=year,at=adjust(y,m,d);
 if(at<today){if(y>=9999)return null;at=adjust(++y,m,d);}
 return {at,days:elapsed(at,today),years:y-origin};
}
export function nextMonthly(date,today){
 if(!isDailyDate(date,{allowEmpty:false,today})||!isDailyDate(today,{allowEmpty:false}))return null;
 const [, ,d]=parts(date);
 let [year,month]=parts(today),at=adjust(year,month,d);
 if(at<today){
  if(month===12){if(year>=9999)return null;year++;month=1;}
  else month++;
  at=adjust(year,month,d);
 }
 return {at,days:elapsed(at,today)};
}
const names={rhuan:'Rhuan',anne:'Anne'};
const formatShort=at=>{const [,m,d]=parts(at);return pad(d)+'/'+pad(m)};
const countdown=n=>n===0?'Hoje!':n===1?'Falta 1 dia':'Faltam '+n+' dias';
const labelYear=n=>n===1?'1 ano':n+' anos';
const inputDate=(field,label,value,today)=>`<label>${label}<input type="date" name="${field}" value="${esc(value)}" min="1900-01-01" max="${esc(today)}" aria-label="${label}"></label>`;
const controls=`<button type="submit" class="primary daily-save">Salvar</button>`;

export function upcomingDates({user,day,dates={}}={}){
 if(!Object.hasOwn(names,user?.uid)||!isDailyDate(day,{allowEmpty:false}))return [];
 const other=user.uid==='rhuan'?'anne':'rhuan',birth=dates?.birthdays||{},wedding=dates?.wedding||'',monthly=dates?.monthly===true;
 const items=[];
 const birthday=nextAnnual(birth[other],day);
 const anniversary=nextAnnual(wedding,day);
 const month=monthly?nextMonthly(wedding,day):null;
 if(birthday)items.push({...birthday,icon:'🎂',title:'Aniversário '+(other==='anne'?'da Anne':'do Rhuan')});
 if(anniversary)items.push({...anniversary,icon:'💍',title:'Aniversário de casamento',detail:anniversary.years>0?labelYear(anniversary.years)+' de casados':''});
 if(month)items.push({...month,icon:'♡',title:'Nosso dia no mês'});
 items.sort((a,b)=>a.days-b.days);
 return items.map(item=>({...item,count:countdown(item.days),short:formatShort(item.at)}));
}

export function renderDaily({user,day,dates={},myNote='',theirNote=''}={},view='both'){
 if(!Object.hasOwn(names,user?.uid)||!isDailyDate(day,{allowEmpty:false}))return '';
 const own=user.uid,other=own==='rhuan'?'anne':'rhuan';
 const partner=names[other],birth=dates?.birthdays||{},wedding=dates?.wedding||'',monthly=dates?.monthly===true;
 const items=upcomingDates({user,day,dates});
 const list=items.map(x=>`<li><span class="daily-date-icon" aria-hidden="true">${x.icon}</span><div><strong>${x.title}</strong><small>${formatShort(x.at)}${x.detail?' · '+x.detail:''}</small></div><span class="daily-count${x.days===0?' is-today':''}">${countdown(x.days)}</span></li>`).join('');
 const yourBirthday=isDailyDate(birth[own],{today:day})?birth[own]:'';
 const weddingValue=isDailyDate(wedding,{today:day})?wedding:'';
 return `<div class="daily-grid" data-daily>
 ${view!=='note'? `<section class="card stack daily-dates" aria-labelledby="daily-dates-title">
  <div><div class="eyebrow">O que vem por aí</div><h2 id="daily-dates-title">Nossas datas</h2></div>
  ${list?`<ul class="daily-date-list">${list}</ul>`:'<p>As próximas datas aparecem aqui assim que vocês preencherem.</p>'}
  <details class="daily-details" id="dates-sheet"><summary>Configurar datas</summary><form data-daily-form="dates" class="daily-form" autocomplete="off">
   ${inputDate('birthday','Meu aniversário',yourBirthday,day)}
   ${inputDate('wedding','Dia do casamento',weddingValue,day)}
   <label class="daily-check"><input type="checkbox" name="monthly"${monthly?' checked':''}> Mostrar nosso dia todo mês</label>
   ${controls}<p class="daily-status" role="status" aria-live="polite"></p>
  </form></details>
 </section>` : ''}
 ${view!=='dates'? `<section class="card stack daily-note" aria-labelledby="daily-note-title">
  <div><div class="eyebrow">Um detalhe do dia</div><h2 id="daily-note-title">Recado de hoje</h2></div>
  ${theirNote?`<div class="daily-incoming"><strong>${partner}</strong><p>${esc(theirNote)}</p><button type="button" class="link" data-act="inbox-note">Ler e reagir</button></div>`:`<p>${partner} ainda não deixou um recado hoje.</p>`}
  ${myNote?`<div class="daily-incoming daily-own-note"><strong>Meu recado</strong><p>${esc(myNote)}</p><div class="quiet-actions"><button type="button" class="link" data-edit-note>Editar</button><button type="button" class="link" data-remove-note>Remover</button></div><p class="daily-status" data-note-action-status role="status"></p></div>`:''}
  <details class="daily-details ${myNote?'own-note-form':''}" id="note-sheet"><summary>${myNote?'Editar meu recado':'Deixar um recado'}</summary>
   <form data-daily-form="note" data-day="${day}" class="daily-form" autocomplete="off">
    <label>Seu recado pra ${partner}<textarea name="text" maxlength="${NOTE_LIMIT}" rows="3" placeholder="Escreve um bom dia ou algo leve…">${esc(myNote)}</textarea></label>
    <small>É um recado por dia, sem aviso fora do app. A entrada é sem senha: não escreva mensagens íntimas.</small>
    <div class="daily-buttons">${controls}</div>
    <p class="daily-status" role="status" aria-live="polite"></p>
   </form>
  </details>
 </section>` : ''}</div>`;
}

export function mountDaily(root,{mutate,render,notify}={}){
 const panel=root?.querySelector('[data-daily]');
 if(!panel||panel.dataset.mounted||typeof mutate!=='function')return;
 panel.dataset.mounted='1';
 let saving=false;
 async function save(form,payload,message,trigger){
  if(saving)return;
  saving=true;
  const status=trigger?panel.querySelector('[data-note-action-status]'):form.querySelector('.daily-status');
  const buttons=[...form.querySelectorAll('button'),...(trigger?[trigger]:[])];
  buttons.forEach(b=>b.disabled=true);
  status.textContent='Salvando…';
  try{
   await mutate(payload);
   render?.();
   notify?.(message);
  }catch(error){
   status.textContent=error?.message||'Não deu para salvar agora. Tente de novo.';
  }finally{
   saving=false;buttons.forEach(b=>b.disabled=false);
  }
 }
 panel.addEventListener('submit',event=>{
  const form=event.target;
  const kind=form.dataset.dailyForm;
  if(!kind)return;
  event.preventDefault();
  const values=new FormData(form);
  if(kind==='dates'){
   void save(form,{action:'dates',birthday:String(values.get('birthday')||''),wedding:String(values.get('wedding')||''),monthly:values.has('monthly')},'Datas salvas.');
  }else if(kind==='note'){
   const value=String(values.get('text')||'').trim();
   if(!value){form.querySelector('.daily-status').textContent='Escreva um recado antes de salvar.';return;}
   void save(form,{action:'note',text:value,day:form.dataset.day},'Recado salvo.');
  }
 });
 panel.addEventListener('click',event=>{
  const form=panel.querySelector('[data-daily-form=note]');
  if(!form)return;
  if(event.target.closest('[data-edit-note]')){
   form.closest('details').open=true;form.querySelector('textarea')?.focus();return;
  }
  const button=event.target.closest('[data-remove-note]');
  if(!button||saving||!window.confirm('Remover o seu recado de hoje?'))return;
  void save(form,{action:'note',text:'',day:form.dataset.day},'Recado removido.',button);
 });
}
