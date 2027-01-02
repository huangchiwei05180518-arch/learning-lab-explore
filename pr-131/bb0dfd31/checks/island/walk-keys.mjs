// Table of simultaneous surfaces. Every key has one visible target at most.
import assert from 'node:assert/strict';
import {createVisit} from '../../city/architecture/visits.js';
import {walkControls,walkKey} from '../../city/walk-keys.js';

const key={key:'e',code:'KeyE',target:{closest:()=>null}};
assert.equal(walkKey(key),'E');
assert.equal(walkKey({...key,code:'KeyF',key:'F'}),'F');
for(const flag of ['isComposing','defaultPrevented','altKey','ctrlKey','metaKey']){
  assert.equal(walkKey({...key,[flag]:true}),'');
}
assert.equal(walkKey({...key,target:{closest:()=>({})}}),'');
assert.equal(walkKey({...key,code:'Space',key:' '}),'');

const ids=['building-use','near-action','rail-action','rail-direction','city-place-action','building-visit'];
const buttons=ids.map(id=>{
  const attrs=new Map();
  return {id,textContent:id,dataset:{},attrs,
    setAttribute:(k,v)=>attrs.set(k,v),getAttribute:k=>attrs.get(k),removeAttribute:k=>attrs.delete(k),
    closest:()=>null,getClientRects:()=>[{}]};
});
const [use,near,rail,change,place,guide]=buttons;
guide.attrs.set('aria-keyshortcuts','F');
const controls=walkControls({querySelector:q=>buttons.find(b=>q==='#'+b.id)});
const cases=[
  [[use,near,guide],{},use],
  [[use,near,guide],{door:'museum'},near],
  [[near,use],{sportsAction:'basket'},near],
  [[rail,guide,change],{},rail],
  [[change,guide],{connection:'步行到學校'},change],
  [[place,guide],{},null],
  [[place],{},place],
  [[],{},null]
];
for(const [active,scene,target] of cases){
  for(const b of buttons)b.hidden=!active.includes(b);
  controls.sync(scene);
  const e=buttons.filter(b=>b.attrs.get('aria-keyshortcuts')==='E');
  assert.deepEqual(e,target?[target]:[]);
  assert.equal(controls.target('E'),target);
  assert.equal(controls.target('F'),guide.hidden?null:guide);
  if(target){
    target.disabled=true;
    assert.equal(controls.target('E'),null);
    target.disabled=false;
  }
}
// Stop beyond a corner after leaving the local tour. An F resume must not
// restart the ordered walk at its first turn, even if a new district loads.
const pos={mode:'walk',x:0,z:0,elevation:0,yaw:0,pitch:0};
const road={id:'test',ordered:true,via:[[1,0]],stops:[['去終點',1,2,0,0]]};
const trip=createVisit(pos,guide,()=>0,()=>null);
trip.start(road);
for(let i=0;i<32;i++)trip.update(.02);
assert.ok(pos.z>.1);
const progress=trip.progress.percent;
trip.start();
assert.equal(trip.held,road);
assert.equal(guide.hidden,false);
assert.equal(guide.textContent,'去終點');
const z=pos.z;
trip.update(.02);
assert.equal(pos.z,z);
trip.start();
assert.equal(trip.progress.percent,progress);
trip.update(.02);
assert.ok(pos.z>z);
trip.start();
trip.cancel();
assert.equal(trip.held,null);
assert.ok(guide.hidden);
console.log('PASS E/F ownership, input guards and resuming a walk across an unmarked junction');
