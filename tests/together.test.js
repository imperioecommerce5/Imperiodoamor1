import test from 'node:test';
import assert from 'node:assert/strict';
import {questions,questionOf,togetherScene} from '../public/together.js';
test('48 perguntas únicas, ordem diária estável',()=>{
 const dates=Array.from({length:48},(_,i)=>new Date(Date.UTC(2026,11,8+i)).toISOString().slice(0,10));
 assert.equal(questions.length,48);
 assert.equal(new Set(dates.map(questionOf)).size,48);
});
test('cena respeita os dois humores e dá prioridade ao pedido de espaço',()=>{
 assert.equal(togetherScene(['feliz'],[]),null);
 assert.equal(togetherScene(['cansado'],['feliz']).key,'mixed');
 assert.equal(togetherScene(['feliz'],['espaco']).key,'space');
 assert.equal(togetherScene(['triste'],['tranquilo']).key,'listen');
 assert.equal(togetherScene(['animado'],['feliz']).key,'rejoice');
});
