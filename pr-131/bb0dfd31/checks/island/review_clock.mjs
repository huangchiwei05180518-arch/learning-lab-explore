import assert from 'node:assert/strict';
import {recommend,remember} from '../../city/review-clock.js';
import {nearby} from '../../city/passport.js';
import {plazaStart} from '../../city/places.js?v=island-streets-1';

const day=86400000, start=Date.UTC(2026,0,1);
const entries=['old','miss','new'].map(id=>({id}));
const done=new Set(['old']);
const get=(time,items=entries)=>recommend(items,id=>done.has(id),start+time);
assert.equal(get(0,[]),null);
assert.equal(get(0,[entries[0]]),null); // old stamps have no practice date
assert.equal(get(0).goal.id,'miss');
done.add('miss');
remember('miss',false,start+day);
assert.equal(get(day).kind,'retry');
remember('miss',undefined,start+day);
assert.equal(get(day).kind,'retry');
remember('miss',false,start+5*day);
assert.equal(get(5*day).goal.id,'new'); // an older discovery will not starve
remember('miss',true,start+5*day);
const one=[entries[1]];
remember('miss',true,start+5*day+10);
assert.equal(get(6*day-1,one),null);
assert.equal(get(6*day,one).kind,'due');
remember('miss',true,start+6*day);
assert.equal(get(9*day-1,one),null);
assert.equal(get(9*day,one).kind,'due');
remember('miss',true,start+9*day);
assert.equal(get(16*day-1,one),null);
assert.equal(get(16*day,one).kind,'due');
assert.equal(get(-1,[entries[2]]).waited,0);
assert.ok(nearby(plazaStart,null,id=>false).every(g=>g.id!=='tracking'&&g.area!==2));
assert.ok(nearby(plazaStart,[0,0],()=>false).every(g=>g.area===2));
console.log('PASS new, old undated stamps, wrong vs unanswered, aging, 1/3/7 day boundaries, clock rollback, prerequisites, deck.');
