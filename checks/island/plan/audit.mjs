import assert from 'node:assert/strict';
import {districts,districtAt} from '../../../city/districts.js';
import {isMarketLocation,marketAt} from '../../../city/neighborhood-market.js';
import {siteFor,marketSite,metroLine as metro,spaceCentre} from '../../../city/architecture/sites.js';
import {metroFoot,metroLevel} from '../../../city/architecture/metro-plan.js';
import {doors,canWalk,roomStep} from '../../../city/places.js';
import {streetStep,roofAt,flightClear} from '../../../city/walk.js';
import {distance,sampler,walking} from './source.mjs';
import {clear} from './network.mjs';
import {actions,stops} from '../../../city/first-route.js';
import {firstGoals,ground as desks,orbit} from '../../../city/passport-targets.js';
import {stops as launch} from '../../../city/architecture/port-plan.js';
import {deckPath,deckPlan} from '../../../city/flight/deck-route.js';

// Convex plan parts only. Check each component after its actual rotation,
// including narrow annexes. Shared boundaries have zero intersection area.
export function overlaps(a,b){
  for(const p of [a,b])for(let j=0;j<p.length;j++){
    const [x,z]=p[j],[u,v]=p[(j+1)%p.length];
    const projection=([i,k])=>(i*(v-z)-k*(u-x))/Math.hypot(v-z,u-x);
    const A=a.map(projection),B=b.map(projection);
    if(Math.min(Math.max(...A),Math.max(...B))-Math.max(Math.min(...A),Math.min(...B))<=1e-6)return false;
  }
  return true;
}

function floorChecks(d){
  const near=sampler(),checks=[];
  for(const p of d.transit.subway){
    const stair=metro.stairs.find(s=>s.id===p.id);
    const count=stair.steps*3;
    let [x,z]=metro.world(...stair.point(stair.top-.12)),h=0;
    for(const back of [false,true]){
      for(let i=1;i<=count;i++){
        const t=back?1-i/count:i/count;
        const [tx,tz]=metro.world(...stair.point(stair.top-.12+(stair.end+.2-stair.top+.12)*t));
        const next=streetStep(x,z,h,tx,tz);
        assert.ok(Number.isFinite(next)&&Math.abs(next-h)<.32,p.id+' stair '+i);
        x=tx;z=tz;h=next;
      }
      assert.equal(h,back?0:metro.datum,p.id);
    }
    const [u,v]=p.boarding;
    assert.equal(metroLevel(u,v,metro.datum),'B1');
    assert.equal(districtAt(u,v,metro.datum)?.id,p.id);
    assert.notEqual(districtAt(u,v,0)?.id,p.id);
    assert.equal(near(u,v,0,metro.datum),metro.id);
    assert.equal(metroFoot(...p.train),false);
    checks.push(p.code);
  }
  // The public passage lies above the B1 track. At the surface the
  // astronaut's door wins. Below, the track is not a pedestrian floor.
  const [x,z]=spaceCentre.pose(spaceCentre.entrances.spaceport);
  assert.equal(near(x,z),spaceCentre.id);
  if(metro.within(x,z,metro.track)){
    assert.equal(streetStep(x,z,0,x,z),0);
    assert.equal(near(x,z,0,metro.datum),metro.id);
    assert.equal(streetStep(x,z,metro.datum,x,z),null);
  }
  for(const door of doors){
    const [x,z]=door.site.world(0,.1);
    const step=roomStep(walking(x,z,door.site.heading),...door.site.world(0,-.1));
    assert.equal(step.room,door.id);
    const out=roomStep(step,step.x,.1);
    assert.equal(out.room,'');
    assert.ok(distance([out.x,out.z],[x,z])<1e-6);
  }
  return checks;
}

// Validate the existing passport's references without copying lessons
// or assigning a fictitious street address to an orbital experiment.
function passportSites(d){
  const landings=new Map(d.entries.map(q=>[q.id,q])),seen=new Set();
  function record(id,name){
    assert.ok(id&&name&&!seen.has(id),'invalid passport key '+id);
    seen.add(id);
  }
  for(const [id,name] of stops){
    assert.equal(landings.get(id)?.name,name);
    record(actions[id],firstGoals.get(actions[id]));
  }
  assert.equal(landings.get('spaceport').owner,spaceCentre.id);
  for(const [id,name,,k] of desks){
    const [,x,z]=launch[k];
    assert.ok(spaceCentre.world(x,z).every(Number.isFinite));
    record(id,name);
  }
  for(const [id,name] of orbit){
    assert.ok(deckPath(deckPlan,...deckPlan.entry,id).every(p=>p&&p.every(Number.isFinite)));
    record(id,name);
  }
  return seen.size;
}

export function audit(d){
  const required=new Set(['plaza',...districts.map(q=>q.id),...siteFor.keys(),...doors.map(q=>q.id)]);
  const ids=d.entries.map(p=>p.id);
  assert.equal(ids.length,new Set(ids).size,'duplicate landing ID');
  assert.deepEqual(new Set(ids),required);
  assert.equal(new Set(d.entries.map(p=>p.href)).size,ids.length);
  const accessIds=new Set(ids);
  for(const {access,id} of d.doors){
    if(!access)continue;
    assert.ok(!accessIds.has(access.id),'duplicate portal '+access.id);
    accessIds.add(access.id);
    assert.equal(access.href,'knowledge-city.html?place='+access.id);
    assert.ok(canWalk(...access.landing)&&districtAt(...access.landing)?.id===id,'blocked portal '+access.id);
  }
  const known=new Set([...required,...(d.z01?.postOffice?[d.z01.postOffice.id]:[])]);
  const owners=new Set(d.owners);
  for(const p of [...d.parts,...d.zones,...d.doors,...d.prefetch,...d.galleries]){
    assert.ok(known.has(p.id),'unknown geometry ID '+p.id);
    if(p.poly)assert.ok(p.poly.length>=3&&p.poly.every(q=>q.every(Number.isFinite)),'invalid outline '+p.id);
    if(p.edge)assert.ok(distance(...p.edge)>0&&distance(p.point,[(p.edge[0][0]+p.edge[1][0])/2,
      (p.edge[0][1]+p.edge[1][1])/2])<1e-6,'invalid opening '+p.id);
  }
  assert.equal(owners.size,d.owners.length);
  const conflicts=[];
  for(const p of d.entries){
    const key=p.id==='physics'?'physics-lab':p.id;
    assert.equal(p.href,'knowledge-city.html?place='+key,'link '+p.id);
    const [x,z]=p.point;
    assert.ok(p.name&&p.href&&canWalk(x,z)&&p.walking===0,'blocked '+p.id);
    if(p.owner)assert.ok(owners.has(p.owner)&&p.at===p.owner,'wrong arrival '+p.id);
    const site=siteFor.get(p.id);
    if(site){
      assert.ok(distance(site.local(x,z),site.entrances[p.id])<1e-6,'inverse '+p.id);
      const registered=districts.find(a=>a.id===p.id);
      if(registered)assert.ok(distance(registered.entry,p.point)<1e-6,'entry drift '+p.id);
    }
    const district=districtAt(x,z,0);
    const state={marketSite:marketSite.within(x,z,marketSite.approach),market:marketAt(x,z)};
    const display=isMarketLocation(state)?'market':district?.id;
    if(district||p.id==='market')assert.equal(display,p.id,'identity '+p.id);
  }
  const ground=d.parts.filter(part=>part.layer==='ground'&&part.type!=='cover');
  for(const [i,a] of ground.entries()){
    assert.ok(known.has(a.id)&&a.poly.every(p=>p.every(Number.isFinite)));
    for(const b of ground.slice(i+1)){
      if(a.id!==b.id&&overlaps(a.poly,b.poly))conflicts.push([a.id,b.id]);
    }
  }
  assert.deepEqual(conflicts,[],'same-level collision candidate');
  assert.deepEqual(d.unconnected,[],'review walking path from plaza');
  const keys=new Set();
  for(const link of d.links){
    const pair=[link.from,link.to].sort().join('/');
    assert.ok(!keys.has(pair)&&link.length>0,pair);
    assert.ok(link.from!==link.to&&required.has(link.from)&&required.has(link.to),'unknown endpoint '+pair);
    assert.ok(distance(d.entries.find(e=>e.id===link.from).point,link.line[0])<1e-5&&
      distance(d.entries.find(e=>e.id===link.to).point,link.line.at(-1))<1e-5,'link endpoints '+pair);
    keys.add(pair);
    for(const [i,p] of link.line.entries()){
      if(!i)continue;
      const a=link.line[i-1];
      assert.ok(clear(a,p)&&clear(p,a),'blocked '+pair+' at '+p);
    }
  }
  const found=new Set(['plaza']);
  for(const id of found){
    for(const e of d.links)if(e.from===id||e.to===id)found.add(e.from===id?e.to:e.from);
  }
  assert.deepEqual(found,required,'disconnected walking graph');
  const levels=floorChecks(d);
  for(const p of d.parts.filter(t=>t.layer==='ground'&&t.type==='building')){
    const x=p.poly.reduce((n,c)=>n+c[0],0)/p.poly.length,z=p.poly.reduce((n,c)=>n+c[1],0)/p.poly.length;
    const roof=roofAt(x,z);
    if(roof>0){
      assert.ok(flightClear(x,z,roof-d.clearance.eyeHeight));
      assert.ok(!flightClear(x,z,roof-d.clearance.eyeHeight-.01));
    }
  }
  return {sites:owners.size,places:ids.length,ground:ground.length,conflicts,levels,
    guides:d.links.filter(q=>q.kind==='guide').length,connections:keys.size,entrances:d.doors.length,
    passport:passportSites(d),vertical:d.galleries.map(g=>[g.id,g.legs.length])};
}
