import test from 'node:test';
import assert from 'node:assert/strict';
import {todayPriority as pick} from '../public/today-priority.js';
test('Hoje seleciona uma única ação prioritária',()=>{
 assert.equal(pick({}), 'quick-checkin');
 assert.equal(pick({note:true,reaction:true,checkedIn:true,partnerCheckedIn:true}), 'inbox-note');
 assert.equal(pick({reaction:true}), 'inbox-reaction');
 assert.equal(pick({partnerCheckedIn:true}), 'quick-checkin');
 assert.equal(pick({checkedIn:true,partnerCheckedIn:true}), 'our-scene');
 assert.equal(pick({checkedIn:true}), 'write-note');
 assert.equal(pick({checkedIn:true,wroteNote:true}), 'our-space');
});
