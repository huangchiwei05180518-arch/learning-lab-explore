// Actual walk graph + shelf/desk boundaries. Never writes to the catalogue.
import assert from 'node:assert/strict';
import {present as project} from '../../city/architecture/cinema.js';
import {mall} from '../../city/architecture/sites.js';
import {screens as houses} from '../../city/architecture/mall-plan.js';
import {fixtureAt} from '../../city/architecture/equipment.js';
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
assert.equal(bill.page,'checkout');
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
bill.scan();
const fresh=desk(place(stock[0].view));
assert.equal(fresh.total(),0);
assert.ok(!eq.active('book'));
assert.notEqual(fresh.job,bill.job);

// Goods before the till, a ticket before the seats.
const aisles=houses.map(s=>place([...s.aisle,-.5,0],2.55));
const gallery=place([2,38.7,0,0],2.55);
const use=p=>(counter.fixture(p)||fixtureAt(p)||[]).slice(0,2).join(' ');
for(const p of [door,place(mall.views.atrium),place(mall.entrances.cinema),place([-2,38.063,0,0])]){
  assert.equal(use(p),'','a door sells nothing');
  assert.equal(counter.begin(p,eq),undefined);
}
assert.match(counter.prompt(place(mall.entrances.cinema)).note,/售票台/);
// An empty bag reaches the till, is told so and is never scanned.
assert.equal(use(counterAt),'studySale 結帳');
assert.match(counter.prompt(counterAt).note,/提袋是空的/);
assert.equal(counter.begin(counterAt,eq),undefined);
const none=desk(counterAt);
assert.equal(none.page,'empty');
for(const i of [undefined,0,1])none.scan(i);
assert.deepEqual([none.total(),none.job.scanned,eq.active('book')],[0,undefined,false]);
none.next('counter');none.next('cinema');
assert.equal(desk(counterAt).page,'empty');
// Without a ticket no house offers a seat, only the way to the box office.
for(const p of [...aisles,gallery]){
  assert.ok(!/studySale|startSale/.test(use(p)),use(p));
  assert.equal(desk(p),undefined);
  assert.match(counter.prompt(p).note,/還沒有票/);
  assert.equal(counter.prompt(p).label,'去售票台');
}
// Unpaid goods go back to the till before the box office.
desk(place(stock[0].view)).toggle();
for(const p of [tickets,...aisles]){
  assert.ok(!/Sale|ticket/.test(use(p)),use(p));
  assert.equal(counter.begin(p,eq),undefined);
  assert.match(counter.prompt(p).note,/還沒結帳/);
}
assert.equal(use(counterAt),'studySale 結帳找零');
const paid=desk(counterAt);
paid.scan();paid.job.paid=true;
assert.equal(use(tickets),'startSale 選片劃位');
counter.leave();
// The chip in a house leads to the same desk and a film comes before a seat.
assert.ok(counter.begin(aisles[1],eq));
reaches(aisles[1],counter.itinerary(aisles[1]));
assert.equal(desk(aisles[1]),undefined);
assert.match(counter.prompt(aisles[1]).note,/還沒有票/);
assert.equal(use(tickets),'studySale 選片劃位');
const box=desk(tickets);
assert.equal(box.page,'choose');
box.next('show');
assert.equal(desk(aisles[0]),undefined);
box.issue(0,1,1);box.next('show');
assert.equal(use(aisles[0]),'studySale 入座看片');
assert.equal(desk(aisles[1]),undefined);
assert.equal(use(tickets),'');
counter.leave();
console.log('PASS shop floor · 4 shelves, two entrances, facing, floor, returns, bill, sold seat, programme transfer, reset, goods before till, ticket before seat');
