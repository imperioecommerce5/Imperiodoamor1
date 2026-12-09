export const MATCH_MIN = 60;
const level = value => Number.isInteger(value) && value>=0 && value<=100 ? value : null;

export function desireStatus(myValue, theirValue) {
 const mine=level(myValue),theirs=mine===null?null:level(theirValue);
 if(mine===null)return {mine,theirs,kind:'waiting-self'};
 if(theirs===null)return {mine,theirs,kind:'waiting-other'};
 return {mine,theirs,kind:mine>=MATCH_MIN&&theirs>=MATCH_MIN?'match':mine<MATCH_MIN&&theirs<MATCH_MIN?'quiet':'different'};
}

const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function renderDesireMatch({myValue,theirValue,partnerName}) {
 const {mine,theirs,kind}=desireStatus(myValue,theirValue),partner=escape(partnerName);
 const summary={
  'waiting-self':['Faça seu check-in','A porcentagem do outro aparece depois que os dois responderem.'],
  'waiting-other':['Aguardando '+partner,partner+' ainda não registrou a vontade de hoje.'],
  match:['Deu match!','Os dois marcaram que estão no clima. O match não é um convite automático.'],
  different:['Hoje, ritmos diferentes','Tudo bem se a vontade não for a mesma. Respeitem o ritmo um do outro.'],
  quiet:['Hoje, sem match','Os dois marcaram uma vontade mais baixa. Dá pra curtir o dia juntos sem pressão.'],
 }[kind];
 const meter=(name,value,missing)=>`<div class="desire-score"><span>${name}</span>${value===null?`<span class="desire-empty">${missing}</span>`:`<strong>${value}%</strong><div class="desire-bar" aria-hidden="true"><i style="width:${value}%"></i></div>`}</div>`;
 return `<section class="card desire-match" data-match="${kind}" aria-labelledby="desire-match-title">
 <div class="eyebrow">Vontade de namorar · Hoje</div>
 <h2 id="desire-match-title">${summary[0]}</h2>
 <p>${summary[1]}</p>
 <div class="desire-scores">${meter('Você',mine,'Sem check-in')}${meter(partner,theirs,mine===null?'Após os dois responderem':'Ainda não respondeu')}</div>
 <button class="link" type="button" data-act="quick-checkin">${mine===null?'Fazer meu check-in':'Editar minha vontade'}</button></section>`;
}
