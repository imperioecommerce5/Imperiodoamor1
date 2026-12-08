import test from 'node:test';
import assert from 'node:assert/strict';
import {calendarMonth,cycleSummary} from '../public/cycle.js';
import handler,{idFromWrite} from '../api/cycle.js';
test('registros reais e previsões são distintos; exige histórico suficiente',()=>{
 const p=['2026-06-01','2026-06-29','2026-07-27','2026-08-24'].map(start=>({start,end:null}));
 const s=cycleSummary(p,'2026-09-02');
 assert.deepEqual(s.next,['2026-09-21','2026-09-21']);
 assert.deepEqual(s.ovulation,['2026-09-05','2026-09-11']);
 assert.equal(cycleSummary(p.slice(1),'2026-09-02').next,null);
 assert.equal(cycleSummary(p,'2026-09-22').next,null);
 assert.equal(calendarMonth('2026-09',p,s).find(x=>x?.i===7).mark,'ovulation');
 assert.equal(calendarMonth('2026-08',p,s).find(x=>x?.i===24).mark,'recorded');
 assert.equal(calendarMonth('2028-02',[],s).at(-1).i,29);
});
test('resumo só armazena pacote cifrado, com escrita separada e revogação',async()=>{
 process.env.STORAGE_REST_API_URL='https://example.test';process.env.STORAGE_REST_API_TOKEN='mock';
 const values=new Map(), old=globalThis.fetch;
 globalThis.fetch=async(_,opts)=>{
  const [cmd,...x]=JSON.parse(opts.body);let result;
  if(cmd==='EVAL'){if(values.get(x[2])==='revoked')result=0;else{values.set(x[2],x[3]);result=1}}
  if(cmd==='SET'){values.set(x[0],x[1]);result='OK'}
  if(cmd==='GET')result=values.get(x[0])||null;
  return {ok:true,json:async()=>({result})};
 };
 const call=body=>{const res={setHeader(){},status(n){this.n=n;return this},json(d){return {status:this.n,body:d}}};return handler({method:'POST',headers:{'x-imperio-request':'1','content-type':'application/json'},body},res)};
 try{
  const write=Buffer.alloc(32,1).toString('base64url'),id=idFromWrite(write),iv='B'.repeat(16),blob='Z'.repeat(50);
  assert.equal((await call({op:'put',write,start:'2026-12-01'})).status,400);
  assert.equal((await call({op:'put',write,iv,blob})).status,200);
  assert.deepEqual(await call({op:'read',id}),{status:200,body:{iv,blob}});
  assert.equal((await call({op:'revoke',write:id})).status,200);
  assert.equal((await call({op:'read',id})).status,200);
  assert.equal((await call({op:'revoke',write})).status,200);
  assert.equal((await call({op:'read',id})).status,404);
  assert.equal((await call({op:'put',write,iv,blob})).status,410);
 }finally{globalThis.fetch=old;delete process.env.STORAGE_REST_API_URL;delete process.env.STORAGE_REST_API_TOKEN}
});
