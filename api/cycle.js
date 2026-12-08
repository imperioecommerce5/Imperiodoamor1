import {createHash} from 'node:crypto';
const env=['preview','development'].includes(process.env.VERCEL_ENV)?process.env.VERCEL_ENV:'production';
const namespace='imperio-amor:cycle:v1:'+env+':';
const SECRET=/^[A-Za-z0-9_-]{43}$/, IV=/^[A-Za-z0-9_-]{16}$/, BLOB=/^[A-Za-z0-9_-]{24,1024}$/;
const prefixes=['STORAGE_REST_API','STORAGE_REDIS_REST','STORAGE_REST','STORAGE_KV_REST_API','STORAGE_UPSTASH_REDIS_REST','KV_REST_API','UPSTASH_REDIS_REST'];
export const idFromWrite=x=>createHash('sha256').update(Buffer.from(x,'base64url')).digest('base64url');
const putScript="if redis.call('GET',KEYS[1])=='revoked' then return 0 end; redis.call('SET',KEYS[1],ARGV[1],'EX',ARGV[2]); return 1";
async function redis(...command){
 const p=prefixes.find(x=>process.env[x+'_URL']&&process.env[x+'_TOKEN']);
 if(!p||!process.env[p+'_URL'].startsWith('https://'))throw Error('configuration');
 const r=await fetch(process.env[p+'_URL'],{method:'POST',headers:{Authorization:'Bearer '+process.env[p+'_TOKEN'],'Content-Type':'application/json'},body:JSON.stringify(command),signal:AbortSignal.timeout(8000)});
 const d=await r.json();if(!r.ok||d.error)throw Error('storage');return d.result;
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store, max-age=0');
 if(req.method!=='POST'||req.headers['x-imperio-request']!=='1'||!String(req.headers['content-type']||'').startsWith('application/json'))return res.status(403).json({error:'Solicitação inválida.'});
 let b;try{b=typeof req.body==='string'?JSON.parse(req.body):req.body;if(!b||typeof b!=='object')throw Error()}catch{return res.status(400).json({error:'Solicitação inválida.'})}
 try{
  if(b.op==='read'&&typeof b.id==='string'&&SECRET.test(b.id)){
   const stored=await redis('GET',namespace+b.id);
   if(!stored||stored==='revoked')return res.status(404).json({error:'Resumo expirado ou não compartilhado.'});
   const {iv,blob}=typeof stored==='string'?JSON.parse(stored):stored;
   return res.status(200).json({iv,blob});
  }
  if(typeof b.write==='string'&&SECRET.test(b.write)){
   const path=namespace+idFromWrite(b.write);
   if(b.op==='revoke'){await redis('SET',path,'revoked','EX',365*86400);return res.status(200).json({ok:true})}
   if(b.op==='put'&&typeof b.iv==='string'&&IV.test(b.iv)&&typeof b.blob==='string'&&BLOB.test(b.blob)){
    const ok=await redis('EVAL',putScript,1,path,JSON.stringify({iv:b.iv,blob:b.blob}),120*86400);
    return ok?res.status(200).json({ok:true}):res.status(410).json({error:'Compartilhamento encerrado. Gere outro código.'});
   }
  }
  return res.status(400).json({error:'Solicitação inválida.'});
 }catch{return res.status(503).json({error:'Não foi possível acessar o resumo agora.'})}
}
