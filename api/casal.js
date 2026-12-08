import { validReaction } from '../public/reactions.js';
import { randomUUID } from 'node:crypto';
const people={rhuan:'Rhuan',anne:'Anne'};
import { validMoods, validInvite } from '../public/checkin.js';
const prefix='imperio-amor:v2:'+(['preview','development'].includes(process.env.VERCEL_ENV)?process.env.VERCEL_ENV:'production');
const key=prefix+':data';
const cookie='imperio_amor_profile';
const ttl=60*60*24*30;
const fail=(status,message)=>Object.assign(new Error(message),{status});
const dayNow=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
function settings(){
 const pairs=[['STORAGE_REST_API_URL','STORAGE_REST_API_TOKEN'],['STORAGE_REDIS_REST_URL','STORAGE_REDIS_REST_TOKEN'],['STORAGE_REST_URL','STORAGE_REST_TOKEN'],['STORAGE_KV_REST_API_URL','STORAGE_KV_REST_API_TOKEN'],['STORAGE_UPSTASH_REDIS_REST_URL','STORAGE_UPSTASH_REDIS_REST_TOKEN'],['KV_REST_API_URL','KV_REST_API_TOKEN'],['UPSTASH_REDIS_REST_URL','UPSTASH_REDIS_REST_TOKEN']];
 const pair=pairs.find(([u,t])=>process.env[u]&&process.env[t]);
 if(!pair)throw fail(503,'Configuração pendente na Vercel. Confira as variáveis do banco Upstash.');
 const url=process.env[pair[0]];if(!url.startsWith('https://'))throw fail(503,'URL REST do banco inválida.');
 return {url,token:process.env[pair[1]],};
}
async function redis(cfg,...command){
 const r=await fetch(cfg.url,{method:'POST',headers:{Authorization:'Bearer '+cfg.token,'Content-Type':'application/json'},body:JSON.stringify(command),signal:AbortSignal.timeout(8000)});
 const j=await r.json();if(!r.ok||j.error)throw fail(503,'Não foi possível acessar o banco. Confira a integração Upstash.');return j.result;
}
// Profile selection only: this cookie is not authentication.
function session(req){const raw=(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(cookie+'='))?.slice(cookie.length+1);return Object.hasOwn(people,raw)?raw:null;}
function setCookie(res,value,maxAge){res.setHeader('Set-Cookie',`${cookie}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`)}
const other=who=>who==='rhuan'?'anne':'rhuan';
const parse=v=>{try{return JSON.parse(v)}catch{return null}};
function validDay(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s)||s>'9999-12-31'||s<'1900-01-01')return false;const d=new Date(s+'T00:00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===s&&s<=dayNow()}
async function state(cfg,who){
 const raw=await redis(cfg,'HGETALL',key);const entries=Array.isArray(raw)?Object.fromEntries(Array.from({length:raw.length/2},(_,i)=>[raw[i*2],raw[i*2+1]])):raw||{};
 const day=dayNow(),my=parse(entries['d:'+who]),their=parse(entries['d:'+other(who)]);const mine=my?.day===day?my.level:null;
 const myMood=parse(entries['h:'+who]),theirMood=parse(entries['h:'+other(who)]);
 const readDaily=key=>{const item=parse(entries[key]);return item?.day===day&&typeof item.text==='string'?item.text:''};
 const myNote=readDaily('note:'+who),theirNote=readDaily('note:'+other(who)),myAnswer=readDaily('qa:'+who),otherAnswer=readDaily('qa:'+other(who));
 const noteId=(item)=>item?.day===day&&typeof item.text==='string'&&item.text?(typeof item.id==='string'?item.id:day+'-legacy'):'';
 const myNoteId=noteId(parse(entries['note:'+who])),theirNoteId=noteId(parse(entries['note:'+other(who)]));
 const readReaction=field=>{const r=parse(entries[field]);return r?.day===day&&validReaction(r.code)&&typeof r.id==='string'?{id:r.id,code:r.code,toNote:r.toNote||''}:null};
 const myReaction=readReaction('rx:'+who),theirReaction=readReaction('rx:'+other(who));
 const dates={birthdays:{rhuan:entries['birthday:rhuan']||'',anne:entries['birthday:anne']||''},wedding:entries.wedding||'',monthly:entries.monthly==='1'};
 const todayMood=m=>m?.day===day&&validMoods(m.ids)?m.ids:[];
 return {user:{uid:who,name:people[who]},day,dates,myNote,theirNote,myNoteId,theirNoteId,myReaction,theirReaction,myAnswer,theirAnswer:myAnswer?otherAnswer:'',moments:Object.keys(entries).filter(k=>k.startsWith('m:')).map(k=>k.slice(2)).sort(),mine,myMood:todayMood(myMood),theirMood:todayMood(theirMood),theirs:mine!==null&&their?.day===day?their.level:null,invites:Object.entries(entries).filter(([k])=>k.startsWith('i:')).map(([,v])=>parse(v)).filter(Boolean).sort((a,b)=>b.createdAt-a.createdAt),reminders:entries['r:'+who]==='1'};
}
const inviteScript=`local values=redis.call('HGETALL',KEYS[1]); for i=1,#values,2 do if string.sub(values[i],1,2)=='i:' then local v=cjson.decode(values[i+1]); if v.from==ARGV[1] and v.status=='pending' then return 0 end end end; redis.call('HSET',KEYS[1],ARGV[2],ARGV[3]); return 1`;
const replyScript=`local raw=redis.call('HGET',KEYS[1],ARGV[1]); if not raw then return 0 end; local v=cjson.decode(raw); if v.status~='pending' then return 0 end; if (ARGV[3]=='cancelled' and v.from~=ARGV[2]) or (ARGV[3]~='cancelled' and v.to~=ARGV[2]) then return 0 end; v.status=ARGV[3]; redis.call('HSET',KEYS[1],ARGV[1],cjson.encode(v)); return 1`;
const manageInviteScript=`-- manage-invite
local raw=redis.call('HGET',KEYS[1],ARGV[1])
if not raw then return 0 end
local v=cjson.decode(raw)
local actor,op=ARGV[2],ARGV[3]
if op=='reopen' then
 if v.to~=actor or v.status~='accepted' then return 0 end
 v.status='pending'
elseif v.from~=actor or v.status~='pending' then return 0
elseif op=='remove' then return redis.call('HDEL',KEYS[1],ARGV[1])
elseif op=='edit' then v.text=ARGV[4]
else return 0 end
redis.call('HSET',KEYS[1],ARGV[1],cjson.encode(v))
return 1`;
const manageReactionScript=`-- manage-reaction
local raw=redis.call('HGET',KEYS[1],ARGV[1])
if not raw then return 0 end
local v=cjson.decode(raw)
if v.id~=ARGV[2] or v.day~=ARGV[3] then return 0 end
if ARGV[4]=='remove' then return redis.call('HDEL',KEYS[1],ARGV[1]) end
v.code=ARGV[5]
v.id=ARGV[6]
redis.call('HSET',KEYS[1],ARGV[1],cjson.encode(v))
return 1`;
const validId=id=>typeof id==='string'&&/^[a-f0-9-]{36}$/.test(id);
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store, max-age=0');res.setHeader('Vary','Cookie');
 try{
  if(!['GET','POST'].includes(req.method))throw fail(405,'Método não permitido.');
  if(req.method==='POST'&&(req.headers['x-imperio-request']!=='1'||!String(req.headers['content-type']||'').startsWith('application/json')))throw fail(403,'Solicitação não autorizada.');
  const cfg=settings();let body={};if(req.method==='POST'){try{body=typeof req.body==='string'?JSON.parse(req.body):req.body||{}}catch{throw fail(400,'Solicitação inválida.')}}
  if(body.action==='login'){
   const who=body.who;if(!Object.hasOwn(people,who))throw fail(400,'Selecione um perfil válido.');
   const result=await state(cfg,who);setCookie(res,who,ttl);return res.status(200).json(result);
  }
  if(body.action==='logout'){setCookie(res,'',0);return res.status(200).json({ok:true})}
  const who=session(req);if(!who)throw fail(401,'Entre no seu perfil.');
  if(req.method==='POST'){
   switch(body.action){
    case 'dates':{
     const {birthday,wedding,monthly}=body;
     if(typeof monthly!=='boolean'||typeof birthday!=='string'||typeof wedding!=='string'||birthday&&!validDay(birthday)||wedding&&!validDay(wedding))throw fail(400,'Confira as datas antes de salvar.');
     await redis(cfg,'HSET',key,'birthday:'+who,birthday,'wedding',wedding,'monthly',monthly?'1':'0');break;
    }
    case 'note':
    case 'question':{
     const field=(body.action==='note'?'note:':'qa:')+who, limit=body.action==='note'?160:240;
     const day=dayNow();
     if(typeof body.text!=='string'||body.text.trim().length>limit)throw fail(400,'Texto muito longo.');
     if(body.day!==undefined&&body.day!==day)throw fail(409,'Virou o dia. Abra a tela novamente e tente outra vez.');
     const text=body.text.trim();
     if(text)await redis(cfg,'HSET',key,field,JSON.stringify({day,text,id:randomUUID()}));else await redis(cfg,'HDEL',key,field);
     break;
    }
    case 'reaction':{
     const day=dayNow();
     if(!validReaction(body.code)||typeof body.toNote!=='string'||body.toNote.length>45)throw fail(400,'Escolha uma reação válida.');
     if(body.day!==day)throw fail(409,'Virou o dia. Atualize antes de reagir.');
     const toNote=body.toNote;
     if(toNote){
      const note=parse(await redis(cfg,'HGET',key,'note:'+other(who)));
      if(note?.day!==day||!note.text||(note.id||day+'-legacy')!==toNote)throw fail(409,'O recado mudou. Abra de novo para responder.');
     }
     await redis(cfg,'HSET',key,'rx:'+who,JSON.stringify({day,code:body.code,id:randomUUID(),toNote}));
     break;
    }
    case 'reaction-manage':{
     const day=dayNow(), {id,op,code}=body;
     if(!validId(id)||!['edit','remove'].includes(op)||op==='edit'&&!validReaction(code))throw fail(400,'Reação inválida.');
     if(body.day!==day)throw fail(409,'Virou o dia. Atualize a tela.');
     if(!await redis(cfg,'EVAL',manageReactionScript,1,key,'rx:'+who,id,day,op,op==='edit'?code:'',randomUUID()))throw fail(409,'A reação mudou. Atualize a tela e tente de novo.');
     break;
    }
    case 'moment': if(!validDay(body.day)||typeof body.present!=='boolean')throw fail(400,'Data inválida.');if(body.present)await redis(cfg,'HSET',key,'m:'+body.day,'1');else await redis(cfg,'HDEL',key,'m:'+body.day);break;
    case 'checkin':{
     if(!Number.isInteger(body.level)||body.level<0||body.level>100||!validMoods(body.moods)||!body.moods.length)throw fail(400,'Escolha um ou dois humores e confira o nível de vontade.');
     const day=dayNow();
     await redis(cfg,'HSET',key,'d:'+who,JSON.stringify({day,level:body.level}),'h:'+who,JSON.stringify({day,ids:body.moods}));break;
    }
    case 'desire': if(!Number.isInteger(body.level)||body.level<0||body.level>100)throw fail(400,'Nível inválido.');await redis(cfg,'HSET',key,'d:'+who,JSON.stringify({day:dayNow(),level:body.level}));break;
    case 'remove-checkin':await redis(cfg,'HDEL',key,'d:'+who,'h:'+who);break;
    case 'remove-desire':await redis(cfg,'HDEL',key,'d:'+who);break;
    case 'invite':{if(!validInvite(who,body.text))throw fail(400,'Convite inválido.');const id=randomUUID(),v={id,from:who,to:other(who),text:body.text,status:'pending',createdAt:Date.now()};if(!await redis(cfg,'EVAL',inviteScript,1,key,who,'i:'+id,JSON.stringify(v)))throw fail(409,'Você já tem um convite pendente.');break;}
    case 'reply': if(typeof body.id!=='string'||! /^[a-f0-9-]{36}$/.test(body.id)||!['accepted','declined','cancelled'].includes(body.response))throw fail(400,'Resposta inválida.');if(!await redis(cfg,'EVAL',replyScript,1,key,'i:'+body.id,who,body.response))throw fail(409,'Convite indisponível ou já respondido.');break;
    case 'invite-manage':{
     const {id,op,text}=body;
     if(!validId(id)||!['reopen','edit','remove'].includes(op)||op==='edit'&&!validInvite(who,text))throw fail(400,'Convite inválido.');
     if(!await redis(cfg,'EVAL',manageInviteScript,1,key,'i:'+id,who,op,op==='edit'?text:''))throw fail(409,'O convite mudou ou essa ação não está disponível.');
     break;
    }
    case 'reminders':if(typeof body.enabled!=='boolean')throw fail(400,'Preferência inválida.');await redis(cfg,'HSET',key,'r:'+who,body.enabled?'1':'0');break;
    default:throw fail(400,'Ação inválida.');
   }
  }
  return res.status(200).json(await state(cfg,who));
 }catch(e){if(!e.status)console.error('Falha interna no app:',e.name);return res.status(e.status||503).json({error:e.status?e.message:'Serviço indisponível. Tente novamente.'});}
}
