// Append, empty and deeply extend the catalogue through the production
// module loader. The browser test additionally edits and restores the file.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {Raycaster,Vector3} from '../../vendor/three.module.js';
const deep=process.argv.includes('--deep'),empty=process.argv.includes('--empty');
let intercepted=0;
if(deep||empty)registerHooks({load(url,context,next){
  const out=next(url,context);
  if(!url.endsWith('/air-collection.js'))return out;
  intercepted++;
  const delta=empty?'airWorks.length=0;':`
    const start=airWorks[0];
    for(let j=0;j<16;j++)airWorks.push({...start,id:'rib-'+j,name:'剖面'+j,
      size:[2.521+j%4*.203,1.178,1.207]});
  `;
  return {...out,source:String(out.source)+'\n{'+delta+'}'};
}});
const {airfield:s}=await import('../../city/architecture/sites.js');
const {airWorks}=await import('../../city/architecture/air-collection.js');
const {landsideIndoor,landsideDecision,airportWalls,airPoles,apron}=await import('../../city/airport-landside.js');
const {airPlan}=await import('../../city/architecture/air-zones.js');
const {blocks}=await import('../../city/architecture/blocks.js');
const {builder}=await import('../../city/district-world.js');
const {batchMeshes}=await import('../../city/world.js');
const {canWalk}=await import('../../city/places.js');
const {districtAt}=await import('../../city/districts.js');
const {arrivalNote}=await import('../../city/architecture/guide-notes.js');
const {pathTo,indoorFloor,createVisit}=await import('../../city/architecture/visits.js');
const {walkingHeight}=await import('../../city/terrain.js');
assert.equal(intercepted,deep||empty?1:0);
assert.equal(airPlan.byId.size,airPlan.mounted.length);
assert.ok([...airPlan.byId.values()].every(b=>b.spec));
const e=s.gallery,block=blocks.find(b=>b.site===s);
const terminal=await block.load();
const [course,tour]=terminal.walks;
const exterior=[],inside=[],street=[];
for(const _ of terminal.build(exterior)){}
const room=await terminal.interior.load();
for(const _ of room.build(inside)){}
block.preview(builder(street));
function meshes(list){
  const g=batchMeshes(list);g.updateMatrixWorld(true);
  return g.children.filter(m=>m.isMesh&&!m.userData.active&&!m.userData.fromStreet);
}
const all=meshes([...exterior,...inside]);
const solid=all.filter(m=>!m.material.transparent);
const glass=all.filter(m=>m.userData.architecture==='glass');
const lamps=all.filter(m=>m.userData.architecture==='light');
const far=meshes(street).filter(m=>!m.material.transparent);
let rays=0,positions=0,bulbs=0,paths=0;
function hit(set,x,y,z,dx,dy,dz,range){
  const ray=new Raycaster(new Vector3(x,y,z),new Vector3(dx,dy,dz).normalize(),.002,range);
  ray.layers.enableAll();rays++;
  return ray.intersectObjects(set,false)[0]?.distance;
}
// Lamp heads, low placards and windsock overhang the path. Sample
// actual upward rays at eye-height, as well as open sky beside them.
for(const [i,[x,z]] of airPoles.entries()){
  assert.ok(canWalk(x+.4,z)&&hit(solid,x+.4,1.76,z,0,1,0,2.1)>1.6);
  assert.ok(s.roofAt(x+.4,z)>3.65);
  assert.equal(s.roofAt(x+.4,z-.41),0);
  if(i===1)for(const dx of [-.66,.66]){
    assert.ok(canWalk(x+dx,z-.08)&&s.roofAt(x+dx,z-.08));
    assert.equal(hit(solid,x+dx,1.76,z-.47,0,0,1,.83),undefined);
  }
}
// The high court's eastern drip edge extends past the original -32.12
// bound. A walker can stand here but must clear the roof before launch.
for(const x of [-32.1199,-32.107]){
  const z=66.124;
  assert.ok(canWalk(x,z));
  const edge=hit(solid,x,1.76,z,0,1,0,3.2);
  assert.ok(edge>2.15&&edge+1.76<s.roofAt(x,z),[x,z,edge,s.roofAt(x,z)]);
}
assert.ok(canWalk(-32.04,66.124)&&!s.roofAt(-32.04,66.124));
const [sx,sz]=apron.sock;
assert.ok(canWalk(sx+.257,sz-.328)&&hit(solid,sx+.257,1.76,sz-.328,0,1,0,1.16)>.43);
assert.ok(s.roofAt(sx+.257,sz-.328)>2.9);
assert.equal(s.roofAt(sx-.47,sz-.328),0);
assert.equal(course.stops.length,18);
assert.ok(!s.shifted);
const [u,v]=s.entrances['aviation-terminal'];
assert.ok(canWalk(u,v)&&course.near({x:u,z:v}));
if(!airWorks.length){
  assert.ok(!e&&!tour&&!s.wingRoof);
  assert.equal(airportWalls.length,5);
  for(const x of [-40.26,-39.61,-39.052]){
    assert.ok(!canWalk(x,75.71)&&!canWalk(x,77.1));
    for(const set of [solid,far])assert.ok(hit(set,x,1.718,74.527,0,0,1,1.4));
  }
  console.log('PASS empty collection, closed wall, no extension or tour');
}else{
  const {x,front,end,back,link,half,lip,side,items}=e;
  assert.equal(items.length,airWorks.length);
  assert.equal(tour.stops.length,items.length+2);
  assert.ok(!deep||end>128);
  for(let z=74.113;z<end-.123;z+=.031){
    assert.ok(canWalk(x,z)&&landsideIndoor(x,z)&&landsideDecision(x,z),'centre '+z);
    assert.ok(walkingHeight(x,z)===0,'floor height');
    assert.equal(districtAt(x,z).id,'aviation-terminal');
    assert.equal(s.distance({x,z}),0);
    assert.ok(s.roofAt(x,z)>4);
    positions++;
    if(z<front+lip)continue;
    assert.ok(canWalk(x-.529,z),'return '+z);positions++;
  }
  for(const u of [-.643,-.317,.026,.527]){
    for(const y of [.261,1.079,1.795,2.105]){
      for(const set of [solid,far])
        assert.equal(hit(set,x+u,y,74.672,0,0,1,1.857),undefined,'blocked portal '+[u,y]);
    }
  }
  for(const side of [-1,1]){
    assert.ok(!canWalk(x+side*.908,link[2]+.214));
    assert.ok(!canWalk(x+side*(half+.164),back-.445));
  }
  let pos=front+lip;
  for(const [i,t] of items.entries()){
    const {work,z,base,lights,view,plate}=t;
    assert.equal(t.at,pos);assert.equal(t.end-t.at>0,true);
    assert.ok(canWalk(...view.slice(0,2))&&!canWalk(t.x,z));
    assert.ok(terminal.interior.contains({x,z,elevation:0}));
    assert.equal(terminal.interior.area({x,z,elevation:0}),work.name);
    assert.ok(!course.near({x,z})&&tour.near({x,z}));
    assert.deepEqual(tour.stops[i],['看'+work.name,...view]);
    assert.ok(arrivalNote(tour.stops[i][0],tour));
    for(const v of [t.at+.104,z,t.end-.115]){
      for(const a of [-1,1]){
        assert.ok(!canWalk(x+a*half,v));
        assert.ok(hit(solid,x+a*(half-.217),.587,v,a,0,0,.43)<.178);
      }
      assert.ok(hit(solid,x,1.763,v,0,-1,0,1.73)>1.531,'floor');
      assert.ok(hit(solid,x-1.357,1.946,v,0,1,0,2.411)>1.294,'ceiling');
      positions+=2;
    }
    assert.ok(hit(glass,x+.063,1.74,z,0,1,0,2.44)>2.133,'skylight');
    assert.ok(hit(glass,x,1.67,z,-side,0,0,2.391)>2.147,'side window');
    assert.ok(hit(solid,x,plate[1],z,side,0,0,2.138)>1.745,'label');
    // Check the centre, corners and edge midpoints from the real guide view.
    const span=Math.min(t.width,2.245)-.028;
    for(const dz of [-.465,0,.465])for(const dy of [-.15,0,.15]){
      const d=new Vector3(plate[0]-view[0],plate[1]+dy-1.76,plate[2]+span*dz-view[1]);
      assert.equal(hit(solid,view[0],1.76,view[1],d.x,d.y,d.z,d.length()-.004),
        undefined,'hidden caption '+work.id+' '+[dz,dy]);
    }
    for(const l of lights){
      assert.ok(l>t.at&&l<t.end);
      assert.ok(hit(lamps,x+side*.565,1.732,l,0,1,0,1.519)>1.227);bulbs++;
    }
    for(let v=base[2]+.036;v<base[3];v+=.041){
      assert.ok(canWalk(base[0]-.13,v)&&!canWalk(base[0],v));positions+=2;
    }
    pos=t.end;
  }
  assert.equal(pos,end);assert.equal(end+lip,back);
  assert.ok(canWalk(x,end-.129)&&!canWalk(x,end-.021)&&!canWalk(x,back+.436));
  assert.ok(!landsideIndoor(x,back+.323));
  assert.ok(hit(glass,x+.259,1.732,end-.571,0,0,1,.779)>.551);
  for(const set of [solid,far]){
    assert.ok(hit(set,x,6,back-.07,0,-1,0,3.156)>1.838,'rear cap');
    assert.equal(hit(set,x,6,back+.283,0,-1,0,3.156),undefined,'empty roof bay');
  }
  // Actual path solver, then a denser sweep of every returned segment.
  const at={x:tour.start[0],z:tour.start[1],elevation:0};
  const advance=(x,z,h,u,v)=>canWalk(u,v)?indoorFloor(x,z,h,u,v):null;
  for(const stop of tour.stops){
    const route=pathTo(at,tour,stop,advance);
    assert.ok(route.length,stop[0]);paths++;
    for(const [u,v] of route){
      const {x,z}=at,n=Math.ceil(Math.hypot(x-u,z-v)/.021);
      for(let i=1;i<=n;i++){
        const a=x+(u-x)*i/n,b=z+(v-z)*i/n;
        assert.equal(advance(at.x,at.z,0,a,b),0,'route '+[a,b]);
        at.x=a;at.z=b;positions++;
      }
    }
  }
  assert.ok(course.near(at)&&!tour.near(at));
  assert.equal(course.freeStep(at,0),9);
  // Free walking leaves the gallery before the final guided mark. Sample
  // the centre and both edges while preserving a visit already in progress.
  for(const u of [link[0]+.19,x,link[1]-.19])for(const v of [link[2]-.03,link[2]-.5]){
    const p={x:u,z:v,mode:'walk',yaw:0,pitch:0,elevation:0};
    assert.ok(canWalk(u,v)&&course.near(p)&&!tour.near(p));
    assert.equal(course.freeStep(p,0),9);
    assert.equal(course.freeStep(p,8),8);
    const visit=createVisit(p,null,advance,()=>course);
    visit.sync();visit.start();
    assert.ok(visit.moving&&visit.corridor&&visit.progress.label===course.stops[9][0]);
  }
  assert.equal(course.freeStep({x:u,z:v},0),0);
  // The new wing shares the terminal's gentle turns even without a separate room.
  const p={x:x-.038,z:front+.489,mode:'walk',yaw:-Math.PI,pitch:.015,elevation:0};
  const visit=createVisit(p,null,advance,t=>terminal.walks.find(w=>w.near(t)));
  visit.sync();
  let count=0,gap=0,turn=0;
  for(const stop of tour.stops){
    visit.start();
    assert.ok(visit.moving&&visit.corridor,stop[0]);
    while(visit.moving){
      const last={...p};
      assert.ok(++count<1800,stop[0]);
      for(let dt=.16;dt>.0001&&visit.moving;dt-=.024)visit.update(Math.min(dt,.024));
      const yaw=p.yaw-last.yaw;
      gap=Math.max(gap,Math.hypot(p.x-last.x,p.z-last.z));
      turn=Math.max(turn,Math.hypot(Math.atan2(Math.sin(yaw),Math.cos(yaw)),p.pitch-last.pitch));
      assert.ok(gap<=.56&&turn<.53,[stop[0],gap,turn]);
    }
    assert.ok(Math.hypot(p.x-stop[1],p.z-stop[2])<.001);
  }
  visit.start();
  assert.equal(visit.progress.label,course.stops[9][0]);
  console.log('Gallery at slow cadence',count,'frames',gap,'units',turn,'rad');
  console.log(JSON.stringify({count:items.length,length:back-front,back,bulbs,paths}));
}
console.log('PASS',rays,'rays',positions,'positions');
