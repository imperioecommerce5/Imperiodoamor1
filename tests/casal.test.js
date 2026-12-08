import test from 'node:test';
import assert from 'node:assert/strict';
process.env.STORAGE_REST_API_URL='https://mock.invalid';process.env.STORAGE_REST_API_TOKEN='test-only';
const {default:handler}=await import('../api/casal.js');
const hashes=new Map(),rates=new Map();
const H=k=>{if(!hashes.has(k))hashes.set(k,new Map());return hashes.get(k)};
globalThis.fetch=async(_url,opts)=>{const [cmd,k,...a]=JSON.parse(opts.body);let result;switch(cmd){case 'HGET':result=H(k).get(a[0])??null;break;case 'HGETALL':result=[...H(k)].flat();break;case 'HSET':for(let i=0;i<a.length;i+=2)H(k).set(a[i],a[i+1]);result=a.length/2;break;case 'HDEL':result=a.reduce((n,f)=>n+Number(H(k).delete(f)),0);break;case 'DEL':result=+rates.delete(k);break;case 'EVAL':{const [_,key,...args]=a;if(k.includes('INCR')){result=(rates.get(key)||0)+1;rates.set(key,result)}else if(k.includes('-- manage-invite')){
 const [field,actor,op,text]=args,v=JSON.parse(H(key).get(field)||'null');result=0;
 if(v&&op==='reopen'&&v.to===actor&&v.status==='accepted'){v.status='pending';H(key).set(field,JSON.stringify(v));result=1}
 else if(v&&v.from===actor&&v.status==='pending'&&op==='remove'){result=+H(key).delete(field)}
 else if(v&&v.from===actor&&v.status==='pending'&&op==='edit'){v.text=text;H(key).set(field,JSON.stringify(v));result=1}
}else if(k.includes('-- manage-reaction')){
 const [field,id,day,op,code,nextId]=args,v=JSON.parse(H(key).get(field)||'null');result=0;
 if(v?.id===id&&v.day===day){if(op==='remove')result=+H(key).delete(field);else{v.code=code;v.id=nextId;H(key).set(field,JSON.stringify(v));result=1}}
}else if(k.includes('HGETALL')){const [who,field,value]=args;result=0;if(![...H(key)].some(([f,v])=>f.startsWith('i:')&&JSON.parse(v).from===who&&JSON.parse(v).status==='pending')){H(key).set(field,value);result=1}}else{const [field,who,status]=args;const v=JSON.parse(H(key).get(field)||'null');result=0;if(v?.status==='pending'&&(status==='cancelled'?v.from===who:v.to===who)){v.status=status;H(key).set(field,JSON.stringify(v));result=1}}break}default:throw Error(cmd)}return {ok:true,json:async()=>({result})}};
async function call(body,session='',method=body?'POST':'GET',csrf=true){let status,output;const headers={};const req={method,body,headers:{cookie:session,'content-type':'application/json','x-imperio-request':csrf?'1':''}};const res={setHeader:(k,v)=>headers[k]=v,status(n){status=n;return this},json(v){output=v;return this}};await handler(req,res);return {status,body:output,cookie:headers['Set-Cookie']?.split(';')[0],headers};}
test('seleção sem senha, sincronização e regras de interface',async()=>{
 assert.equal((await call()).status,401);
 assert.equal((await call({action:'login',who:'outro'})).status,400);
 const r=await call({action:'login',who:'rhuan'}),a=await call({action:'login',who:'anne'});assert.equal(r.status,200);assert.equal(a.status,200);assert.match(r.headers['Set-Cookie'],/HttpOnly; Secure; SameSite=Strict/);assert.equal((await call(null,r.cookie+'tamper')).status,401);
 assert.equal((await call({action:'moment',day:r.body.day,present:true},r.cookie)).status,200);assert.deepEqual((await call(null,a.cookie)).body.moments,[r.body.day]);assert.equal((await call({action:'moment',day:'2099-01-01',present:true},a.cookie)).status,400);assert.equal((await call({action:'moment',day:r.body.day,present:false},a.cookie)).body.moments.length,0);
 assert.equal((await call({action:'desire',level:80},r.cookie)).body.mine,80);assert.equal((await call(null,a.cookie)).body.theirs,null);assert.equal((await call({action:'desire',level:90},a.cookie)).body.theirs,80);assert.equal((await call(null,r.cookie)).body.theirs,90);assert.equal((await call({action:'remove-desire'},a.cookie)).body.theirs,null);assert.equal((await call(null,r.cookie)).body.theirs,null);
 const invite=await call({action:'invite',text:'Estou com saudade de você!'},r.cookie);const id=invite.body.invites[0].id;assert.equal((await call({action:'invite',text:'Estou com saudade de você!'},r.cookie)).status,409);assert.equal((await call({action:'reply',id,response:'accepted'},r.cookie)).status,409);assert.equal((await call({action:'reply',id,response:'accepted'},a.cookie)).body.invites[0].status,'accepted');assert.equal((await call({action:'reminders',enabled:true},r.cookie)).body.reminders,true);assert.equal((await call(null,a.cookie)).body.reminders,false);
 assert.equal((await call({action:'reminders',enabled:false},r.cookie,'POST',false)).status,403);assert.match((await call({action:'logout'},r.cookie)).headers['Set-Cookie'],/Max-Age=0/);
 // Selecionar qualquer perfil é deliberadamente permitido, sem autenticação.
 assert.equal((await call({action:'login',who:'rhuan'})).status,200);
});

test('humor aparece no outro perfil sem revelar vontade e sem sair do dia atual',async()=>{
 const r=(await call({action:'login',who:'rhuan'})).cookie,a=(await call({action:'login',who:'anne'})).cookie;
 for(const ids of [[],['feliz','feliz'],['feliz','exausto','animado'],['invalido']]){
  assert.equal((await call({action:'checkin',moods:ids,level:70},r)).status,400);
 }
 const first=await call({action:'checkin',moods:['feliz','cansado'],level:70},r);
 assert.equal(first.status,200);
 assert.deepEqual(first.body.myMood,['feliz','cansado']);
 const before=(await call(null,a)).body;
 assert.deepEqual(before.theirMood,['feliz','cansado']);assert.equal(before.theirs,null);
 assert.equal((await call({action:'checkin',moods:['saudade'],level:0},a)).body.theirs,70);
 assert.equal((await call(null,r)).body.theirs,0);
 const data=[...hashes.values()][0];
 data.set('h:rhuan',JSON.stringify({day:'2000-01-01',ids:['feliz']}));
 assert.deepEqual((await call(null,a)).body.theirMood,[]);
 const removed=(await call({action:'remove-checkin'},a)).body;
 assert.deepEqual(removed.myMood,[]);assert.equal(removed.mine,null);
 assert.equal((await call(null,r)).body.theirs,null);
});

test('convites novos respeitam o perfil e preservam o histórico',async()=>{
 const {invitations}=await import('../public/checkin.js');
 const r=(await call({action:'login',who:'rhuan'})).cookie,a=(await call({action:'login',who:'anne'})).cookie;
 assert.equal(invitations.rhuan.length,10);assert.equal(invitations.anne.length,10);
 assert.equal((await call({action:'invite',text:invitations.anne[0]},r)).status,400);
 const invite=await call({action:'invite',text:invitations.rhuan[2]},r);
 assert.equal(invite.status,200);
 assert.equal((await call(null,a)).body.invites[0].text,invitations.anne[2]);
 assert.ok((await call(null,a)).body.invites.some(v=>v.text==='Estou com saudade de você!'));
});

test('datas, recados e perguntas ficam independentes do check-in',async()=>{
 const r=(await call({action:'login',who:'rhuan'})).cookie,a=(await call({action:'login',who:'anne'})).cookie;
 assert.equal((await call({action:'dates',birthday:'1991-02-30',wedding:'',monthly:false},r)).status,400);
 assert.equal((await call({action:'dates',birthday:'1991-02-28',wedding:'2023-03-31',monthly:true},r)).body.dates.monthly,true);
 assert.equal((await call(null,a)).body.dates.birthdays.rhuan,'1991-02-28');
 assert.equal((await call({action:'note',text:'Bom dia!'},r)).status,200);
 assert.equal((await call(null,a)).body.theirNote,'Bom dia!');
 const first=await call({action:'question',text:'Café na varanda'},r);
 assert.equal(first.body.theirAnswer,'');
 assert.equal((await call(null,a)).body.theirAnswer,'');
 assert.equal((await call({action:'question',text:'O passeio'},a)).body.theirAnswer,'Café na varanda');
 assert.equal((await call(null,r)).body.theirAnswer,'O passeio');
 assert.equal((await call({action:'note',text:'',day:first.body.day},r)).body.myNote,'');
});

test('reação de rosto chega só do outro e responde ao recado vigente',async()=>{
 const r=(await call({action:'login',who:'rhuan'})).cookie,a=(await call({action:'login',who:'anne'})).cookie;
 const posted=(await call({action:'note',text:'Oi!'},a)).body;
 assert.ok(posted.myNoteId);
 assert.equal((await call({action:'reaction',day:posted.day,code:'invalida',toNote:''},r)).status,400);
 assert.equal((await call({action:'reaction',day:posted.day,code:'love',toNote:'obsoleto'},r)).status,409);
 const sent=await call({action:'reaction',day:posted.day,code:'love',toNote:posted.myNoteId},r);
 assert.equal(sent.status,200);assert.equal(sent.body.myReaction.code,'love');
 assert.equal(sent.body.theirReaction,null);
 const received=(await call(null,a)).body;
 assert.equal(received.theirReaction.code,'love');
 assert.equal(received.theirReaction.toNote,posted.myNoteId);
 assert.equal(received.myReaction,null);
});

test('quem enviou só gerencia convites pendentes e só quem aceitou desfaz o aceite',async()=>{
 hashes.clear();
 const r=(await call({action:'login',who:'rhuan'})).cookie,a=(await call({action:'login',who:'anne'})).cookie;
 const create=await call({action:'invite',text:'Estou com saudade de você!'},r),id=create.body.invites[0].id;
 const op=(actor,op,text)=>call({action:'invite-manage',id,op,text},actor);
 const text='Que tal um tempo a dois?';
 assert.equal((await op(a,'edit',text)).status,409);assert.equal((await op(a,'remove')).status,409);
 assert.equal((await op(r,'edit',text)).body.invites[0].text,text);
 assert.equal((await call({action:'reply',id,response:'accepted'},a)).body.invites[0].status,'accepted');
 assert.equal((await op(r,'remove')).status,409);assert.equal((await op(r,'edit',text)).status,409);
 assert.equal((await op(r,'reopen')).status,409);
 assert.equal((await op(a,'reopen')).body.invites[0].status,'pending');
 assert.deepEqual((await op(r,'remove')).body.invites,[]);
 assert.deepEqual((await call(null,a)).body.invites,[]);
});
test('editar a própria reação mantém o vínculo e remoção não afeta a do outro',async()=>{
 hashes.clear();
 const r=(await call({action:'login',who:'rhuan'})).cookie,a=(await call({action:'login',who:'anne'})).cookie;
 const posted=(await call({action:'note',text:'Oi'},a)).body;
 const {day,myNoteId}=posted;
 await call({action:'reaction',day,code:'smile',toNote:''},a);
 const initial=(await call({action:'reaction',day,code:'love',toNote:myNoteId},r)).body.myReaction;
 const op=(actor,op,id,code)=>call({action:'reaction-manage',day,id,op,code},actor);
 assert.equal((await op(a,'remove',initial.id)).status,409);
 const edited=(await op(r,'edit',initial.id,'support')).body.myReaction;
 assert.equal(edited.toNote,myNoteId);assert.equal(edited.code,'support');assert.notEqual(edited.id,initial.id);
 assert.equal((await op(r,'remove',initial.id)).status,409);
 assert.equal((await op(r,'remove',edited.id)).body.myReaction,null);
 const rest=(await call(null,a)).body;assert.equal(rest.myReaction.code,'smile');assert.equal(rest.theirReaction,null);assert.equal(rest.myNote,'Oi');
});
