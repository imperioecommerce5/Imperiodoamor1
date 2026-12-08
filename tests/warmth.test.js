import test from 'node:test';
import assert from 'node:assert/strict';
import {warmth,pickScene,scenes} from '../public/warmth.js';
test('termômetro passa por cinco fases e a última começa em quatro dias',()=>{
 assert.deepEqual([0,1,2,3,4,5,7].map(n=>warmth(n).key),['ice','spark','warm','ember','fire','fire','fire']);
 assert.deepEqual([0,1,2,3,4].map(n=>warmth(n).arc),[8,26,51,76,100]);
});
test('seis cenas e escolha nunca repete a confirmação anterior',()=>{
 assert.equal(scenes.length,6);
 for(let i=0;i<6;i++)for(const rnd of [0,.2,.4,.6,.8,.99])assert.notEqual(pickScene(i,()=>rnd),i);
});
