// Actual walk graph + shelf/desk boundaries. Never writes to the catalogue.
import assert from 'node:assert/strict';
import {present as project} from '../../city/architecture/cinema.js';
import {mall} from '../../city/architecture/sites.js';
import {bookDesk,stock,till,sewingBench} from '../../city/architecture/fixtures.js';
import {pathTo,walks} from '../../city/architecture/visits.js';
import {createCounterVisit} from '../../city/counter-visit.js';
import {streetStep} from '../../city/walk.js';

const counter=createCounterVisit();
const switches=new Set(),eq={
  active:k=>switches.has(k),
  setSwitch(k,on){if(on)switches.add(k);else switches.delete(k);},
  clearSwitches(...keys){for(const k of keys)switches.delete(k);}
};
function place(view,elevation=0){
  const [x,z,yaw,pitch]=mall.pose(view);
  return {mode:'walk',x,z,yaw,pitch,elevation};
}
const counterAt=place(bookDesk.views[0]),tickets=place(till.views[0],2.55);
const desk=p=>counter.deskAt(p,eq,()=>{},()=>{});
const door=place(mall.entrances['shopping-centre']);
const street=place(mall.entrances['clothing-shop']);
function reaches(p,next){
  assert.ok(next&&pathTo(p,next,next.stops[0],streetStep).length,'unreachable '+next?.stops[0]);
}
reaches(door,counter.browse(door));
// One F action at the shop door. The regular walk, not a second
// counter shortcut, leads to the first in-store rack.
const entry=walks.find(t=>t.id==='clothing-shop');
reaches(street,entry);
assert.equal(counter.browse(street),null);
const [,x,z,yaw,pitch]=entry.stops[0];
const shirt=counter.shelf({...street,x,z,yaw,pitch});
assert.equal(shirt,stock[2]);
assert.equal(shirt.price,185);
assert.equal(counter.shelf(door),undefined);
assert.equal(counter.shelf(counterAt),undefined);
assert.equal(counter.shelf(place(sewingBench.views[0])),undefined);
for(const item of stock){
  const p=place(item.view);
  assert.equal(counter.shelf(p),item);
  assert.equal(counter.shelf({...p,elevation:2.55}),undefined);
  assert.equal(counter.shelf({...p,flying:true}),undefined);
  assert.equal(counter.shelf({...p,room:'physics'}),undefined);
  reaches(p,counter.browse(p));
  const before=desk(p).total();
  desk(p).toggle();
  assert.equal(desk(p).total(),before+item.price);
  reaches(p,counter.itinerary(p));
  desk(p).toggle();
  assert.equal(desk(p).total(),before);
  desk(p).toggle();
}
const bill=desk(counterAt);
assert.deepEqual(bill.bag,[0,1,2,3]);
assert.equal(bill.total(),640);
bill.scan();
assert.ok(eq.active('book'));
assert.equal(counter.shelf(place(stock[2].view)),undefined);
bill.job.paid=true;
bill.next('cinema');
assert.ok(!eq.active('book'));
const ticket=desk(tickets);
ticket.job.film=0;
ticket.issue(1,0,1);
assert.equal(ticket.job.code,undefined);
// The two rooms keep the very same stills (including while revisiting
// after a reload). A sold seat must not change the bill on either screen.
const maps=[{},{}];
const room=()=>({userData:{},children:maps.map((map,i)=>({userData:{film:i+1},material:{map}}))});
const show=(model,first)=>{
  project(model,counter);
  assert.equal(model.children[0].material.map,maps[first]);
  assert.equal(model.children[1].material.map,maps[1-first]);
};
const screens=room();
show(screens,0);
ticket.issue(1,2,3);
show(screens,1);
show(screens,1);
show(room(),1);
assert.equal(ticket.job.code,'C4');
ticket.next('show');
assert.match(counter.prompt(tickets).note,/2 廳.*C4.*燈塔來信/);
counter.leave();
show(screens,0);
bill.scan(0);
const fresh=desk(place(stock[0].view));
assert.equal(fresh.total(),0);
assert.ok(!eq.active('book'));
assert.notEqual(fresh.job,bill.job);
console.log('PASS shop floor · 4 shelves, two entrances, facing, floor, returns, bill, sold seat, programme transfer, reset');
