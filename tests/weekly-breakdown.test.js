import test from 'node:test';
import assert from 'node:assert/strict';
import {weeklyBreakdown} from '../public/weekly-breakdown.js';
test('termômetro detalha a semana de domingo a sábado sem contar o futuro',()=>{
 const w=weeklyBreakdown(['2026-12-05','2026-12-06','2026-12-07','2026-12-07','2026-12-12'],'2026-12-08');
 assert.equal(w.previous,1);assert.equal(w.count,2);
 assert.deepEqual(w.days.map(d=>d.label),['Dom','Seg','Ter','Qua','Qui','Sex','Sáb']);
 assert.deepEqual(w.days.filter(d=>d.logged).map(d=>d.date),['2026-12-06','2026-12-07']);
 assert.deepEqual(w.days.filter(d=>d.future).map(d=>d.date),['2026-12-09','2026-12-10','2026-12-11','2026-12-12']);
 const roll=weeklyBreakdown(['2026-12-31'],'2027-01-03');
 assert.equal(roll.previous,1);assert.equal(roll.count,0);
});
