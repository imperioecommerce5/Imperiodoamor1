import test from 'node:test';
import assert from 'node:assert/strict';
import {desireStatus,renderDesireMatch} from '../public/desire-match.js';
test('a missing check-in stays private and is not a zero',()=>{
 assert.deepEqual(desireStatus(null,80),{mine:null,theirs:null,kind:'waiting-self'});
 assert.deepEqual(desireStatus(0,null),{mine:0,theirs:null,kind:'waiting-other'});
 assert.equal(desireStatus(100,undefined).kind,'waiting-other');
 assert.equal(desireStatus(100,101).kind,'waiting-other');
 const view=renderDesireMatch({myValue:null,theirValue:80,partnerName:'Anne'});
 assert.doesNotMatch(view,/80%/);
 assert.match(view,/Após os dois responderem/);
});
test('match is mutual and separate from different or quiet moods',()=>{
 assert.equal(desireStatus(60,60).kind,'match');
 assert.equal(desireStatus(60,100).kind,'match');
 assert.equal(desireStatus(59,60).kind,'different');
 assert.equal(desireStatus(90,0).kind,'different');
 assert.equal(desireStatus(0,90).kind,'different');
 assert.equal(desireStatus(59,0).kind,'quiet');
 assert.equal(desireStatus(0,0).kind,'quiet');
 const view=renderDesireMatch({myValue:90,theirValue:0,partnerName:'Anne'});
 assert.match(view,/90%/);assert.match(view,/0%/);assert.match(view,/Hoje, ritmos diferentes/);
});
