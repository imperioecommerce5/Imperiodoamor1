import {existsSync} from 'node:fs';
import {moods} from '../public/checkin.js';
import {duoMotion} from '../public/duo-motion.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {questions,questionOf,togetherScene,sceneCaption} from '../public/together.js';
test('48 perguntas únicas, ordem diária estável',()=>{
 const dates=Array.from({length:48},(_,i)=>new Date(Date.UTC(2026,11,8+i)).toISOString().slice(0,10));
 assert.equal(questions.length,48);
 assert.equal(new Set(dates.map(questionOf)).size,48);
});
test('cuidado tem direção e não depende de quem abriu o app',()=>{
 assert.equal(togetherScene(['feliz'],[]),null);
 assert.equal(togetherScene(['feliz'],['triste']).key,'care-anne');
 assert.equal(togetherScene(['cansado'],['feliz']).key,'care-rhuan');
 assert.equal(togetherScene(['triste'],['tranquilo']).key,'care-rhuan');
 assert.equal(togetherScene(['cansado'],['ansioso']).key,'rest');
 assert.equal(togetherScene(['animado'],['feliz']).key,'celebrate');
 assert.equal(togetherScene(['feliz'],['tranquilo']).key,'coffee');
 assert.equal(togetherScene(['saudade'],['tranquilo']).key,'embrace');
});
test('espaço vem antes de qualquer gesto de contato',()=>{
 assert.equal(togetherScene(['feliz'],['espaco','carente']).key,'space-anne');
 assert.equal(togetherScene(['espaco','triste'],['carente']).key,'space-rhuan');
 assert.match(togetherScene(['espaco'],['espaco']).text,/os dois pediram espaço/);
});
test('cada combinação escolhe uma cena integrada animada',()=>{
 const ids=Object.keys(moods),used=new Set();
 for(const a of ids)for(const b of ids){
  const {key,alt}=togetherScene([a],[b]);
  assert.ok(alt); assert.ok(duoMotion[key]);
  assert.ok(existsSync(new URL('../public/assets/duo-v11/'+key+'.webp',import.meta.url)));
  used.add(key);
 }
 assert.equal(used.size,8);
});

test('legenda do acolhimento fala do humor, não narra a ilustração',()=>{
 assert.deepEqual(sceneCaption('care-anne',['feliz'],['saudade','cansado']),['Anne tá cansada hoje.','Hoje o carinho é por conta dele.']);
 assert.deepEqual(sceneCaption('care-rhuan',['preocupado'],['feliz']),['Rhuan tá preocupado hoje.','Hoje o carinho é por conta dela.']);
 assert.deepEqual(sceneCaption('space-rhuan',['espaco'],['espaco']),['Hoje os dois precisam de um tempinho.','Dar espaço também é carinho.']);
});
