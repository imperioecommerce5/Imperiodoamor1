import test from 'node:test';
import assert from 'node:assert/strict';
import {avatarReaction,reactions} from '../public/avatar.js';
import {moods} from '../public/checkin.js';
test('20 humores usam 8 reações e perfil sem check-in fica neutro',()=>{
 const positions=new Set(Object.keys(moods).map(m=>avatarReaction(m).key));
 assert.equal(positions.size,8);
 assert.equal(avatarReaction().key,'neutral');
 assert.notDeepEqual(avatarReaction('feliz'),avatarReaction('cansado'));
 assert.equal(new Set(Object.values(reactions).map(r=>r.tile)).size,9);
 for(const mood of Object.keys(moods)){
  const art=avatarReaction(mood);
  assert.ok([0,50,100].includes(art.x)&&[0,50,100].includes(art.y));
 }
});
