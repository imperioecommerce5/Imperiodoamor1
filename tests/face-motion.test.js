import test from 'node:test';
import assert from 'node:assert/strict';
import {facePlan,faceMarkup} from '../public/face-motion.js';
import {moods} from '../public/checkin.js';

test('os vinte humores têm sequências faciais distintas e uma base coerente',()=>{
 const plans=Object.keys(moods).map(facePlan);
 assert.equal(new Set(plans.map(x=>JSON.stringify(x.keys))).size,20);
 for(const p of plans){
  assert.ok(p.duration>=1500&&p.duration<=2600);
  assert.ok(p.keys.every((row,i)=>row.every(Number.isFinite)&&row.length===7&&(!i||row[0]>p.keys[i-1][0])));
  assert.ok(p.keys.some(([,lid,gaze,brow,open,smile])=>!!lid&&!!brow&&(!!smile||!!open||!!gaze)));
 }
 assert.notEqual(facePlan('cansado').tile,facePlan('exausto').tile);
 assert.notEqual(facePlan('carente').tile,facePlan('saudade').tile);
 assert.notEqual(facePlan('espaco').tile,facePlan('irritado').tile);
 assert.match(faceMarkup('anne','feliz','sintonia'),/anne-v6/);
 assert.match(faceMarkup('anne','feliz','home'),/anne-v5/);
 assert.equal(faceMarkup('desconhecido','feliz','home'),'');
 assert.equal(facePlan('constructor').id,'neutral');
});
