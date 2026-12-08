import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {momentNames,momentForDate} from '../public/calendar-moment.js';
test('há quinze cenas válidas com uma imagem estável por data',()=>{
 assert.equal(momentNames.length,15);
 const scenes=Array.from({length:15},(_,i)=>momentForDate('2026-12-'+String(i+1).padStart(2,'0')));
 assert.equal(new Set(scenes.map(s=>s.src)).size,15);
 for(const s of scenes)assert.ok(existsSync(new URL('../public'+s.src,import.meta.url)),s.src);
 const day='2026-11-29';
 assert.deepEqual(momentForDate(day),momentForDate(day));
 assert.equal(momentForDate('2026-02-30'),null);
 assert.equal(momentForDate('hoje'),null);
});
