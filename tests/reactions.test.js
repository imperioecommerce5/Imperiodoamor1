import test from 'node:test';
import assert from 'node:assert/strict';
import {validReaction,reactions,unreadFlags} from '../public/reactions.js';
import {avatarReaction} from '../public/avatar.js';
test('oito reações com poses distintas; cada aviso pode ser lido separadamente',()=>{
 assert.equal(Object.keys(reactions).length,8);
 assert.equal(new Set(Object.values(reactions).map(x=>avatarReaction(x.mood).key)).size,8);
 assert.equal(validReaction('constructor'),false);
 const received={theirNoteId:'a',theirReaction:{id:'b'}};
 assert.deepEqual(unreadFlags(received,{note:'a'}),{note:false,reaction:true});
 assert.deepEqual(unreadFlags(received,{note:'a',reaction:'b'}),{note:false,reaction:false});
 assert.deepEqual(unreadFlags({...received,theirNoteId:'c'},{note:'a',reaction:'b'}),{note:true,reaction:false});
});
