import test from 'node:test';
import assert from 'node:assert/strict';
import {weeklySummary,moods,moodIdeas} from '../public/checkin.js';

test('termômetro vira no domingo, ignora duplicatas e datas futuras, preserva o histórico',()=>{
 const dates=new Set(['2026-12-05','2026-12-06','2026-12-09','2026-12-12']);
 assert.deepEqual(weeklySummary(dates,'2026-12-06'),{start:'2026-12-06',end:'2026-12-12',count:1,band:'medium',level:50});
 assert.equal(weeklySummary([...dates,'2026-12-09'],'2026-12-09').count,2);
 assert.equal(weeklySummary(dates,'2026-12-12').count,3);
 assert.deepEqual(weeklySummary(dates,'2026-12-13'),{start:'2026-12-13',end:'2026-12-19',count:0,band:'low',level:0});
 assert.equal(dates.size,4);
 assert.equal(weeklySummary(['2027-01-01'],'2027-01-02').start,'2026-12-27');
});

test('vinte humores com sugestões próprias, sem mimo e respeitando pedido de espaço',()=>{
 assert.equal(Object.keys(moods).length,20);
 for(const id of Object.keys(moods))assert.equal(moodIdeas([id]).length,2);
 const choices=moodIdeas(['feliz','cansado']);
 assert.equal(choices.length,3);
 assert.ok(choices.includes(moods.feliz.ideas[0])&&choices.includes(moods.cansado.ideas[0]));
 assert.deepEqual(moodIdeas(['feliz','espaco']),moods.espaco.ideas);
});
