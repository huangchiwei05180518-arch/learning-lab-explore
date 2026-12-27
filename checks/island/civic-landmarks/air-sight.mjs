// Prove height clearance against the local flight floor for every added
// triangle, including the overhang outside the terminal's taller roof zone.
import assert from 'node:assert/strict';
import {Vector3,Raycaster,Group} from '../../../vendor/three.module.js';
import {buildingById} from '../../../city/landmarks.js';
import {eyeHeight} from '../../../city/terrain.js?v=city-seabed-2';
import {airfield as site} from '../../../city/architecture/sites.js';
import {airBoard,airBelt,airCounter,landsidePlan,vehicles} from '../../../city/airport-landside.js?v=city-airport-landside-1';
import {partitions} from '../../../city/architecture/air-zones.js';
import * as original from '../../../city/architecture/terminal.js';
import * as added from '../../../city/architecture/civic-landmarks/air-entry.js';
import {terminalWing} from '../../../city/architecture/civic-landmarks/air-front.js';
import {departures} from '../../../city/architecture/civic-landmarks/air.js';
import {studio} from '../../../city/architecture/studio.js';
import {disposeBlock} from '../../../city/architecture/resources.js';

// Do not fork the route, doors, dispatch points or equipment state.
for(const key of Object.keys(original))if(key!=='build')assert.equal(added[key],original[key]);
assert.equal(added.walks[0].stops.length,18);
assert.ok(added.interior.entries?.length);
const id='aviation-terminal';
const {mount,name}=buildingById.get(id);
const [u,y,z,,w]=mount,h=w/(1.54+.69*name.length);
const [x,v]=site.entrances[id];
const [left,right,front,back,ceiling]=site.roofs[0];
// Keep the pedestrian entrance, the second tour stop and the cab rim
// clear overhead. Open pavement before the roof must still allow flight.
const [,[,stopX,stopZ]]=added.walks[0].stops;
assert.ok(site.roofAt(stopX,stopZ)>4.1);
for(const point of [[-37.45,61.625],[-32.098,62.5]])assert.ok(site.roofAt(...site.world(...point))>=4.6);
assert.equal(site.roofAt(...site.world(-37.45,60.72)),0);
assert.equal(site.roofAt(...site.entrances[id]),0);
for(const near of [false,true]){
  const pieces=[],s=studio(pieces);
  if(near)departures(s);
  else terminalWing(s,false);
  s.finish();
  const group=new Group().add(...pieces);
  group.updateMatrixWorld(true);
  let maxY=0,checks=0,high=0;
  for(const mesh of pieces){
    const {index,attributes:{position}}=mesh.geometry;
    const point=i=>new Vector3().fromBufferAttribute(position,index?index.getX(i):i);
    for(let i=0;i<(index?.count??position.count);i+=3){
      const abc=[point(i),point(i+1),point(i+2)];
      const top=Math.max(...abc.map(p=>p.y));
      maxY=Math.max(maxY,top);
      checks++;
      // A minimum cruise altitude alone does not protect the first frames
      // of a vertical takeoff. Check even the low sections outside the hall.
      if(top>eyeHeight) {
        const center=new Vector3().add(abc[0]).add(abc[1]).add(abc[2]).multiplyScalar(1/3);
        for(const p of [...abc,center]) {
          if(p.y<=eyeHeight)continue;
          const clearance=site.roofAt(...site.world(p.x,p.z));
          assert.ok(clearance>=p.y+.04,'unprotected ascent '+p.toArray()+' under '+clearance);
        }
      }
      if(top<eyeHeight+3-.04)continue;
      // A triangle entirely inside a convex roof rectangle cannot escape it.
      high++;
      for(const p of abc){
        assert.ok(p.x>=left&&p.x<right&&p.z>=front&&p.z<back,'tower footprint '+p.toArray());
        assert.equal(site.roofAt(...site.world(p.x,p.z)),ceiling);
        assert.ok(p.y<ceiling-.04);
      }
    }
  }
  assert.ok(high>0);
  const solids=pieces.filter(p=>!p.material.transparent);
  let rays=0;
  function check(start,end){
    const origin=new Vector3(...start),ray=new Vector3(...end).sub(origin),length=ray.length();
    const cast=new Raycaster(origin,ray.normalize(),.001,length);
    const hits=cast.intersectObjects(solids,false);
    assert.equal(hits.length,0,'blocked at '+hits[0]?.point.toArray()+' on '+start+' to '+end);
    rays++;
  }
  for(let i=-25;i<=25;i++)for(let j=-7;j<=7;j++)
    check([x,eyeHeight,v],[u+i*w/50,y+j*h/14,z-.013]);
  const {cx}=landsidePlan;
  for(let i=-20;i<=20;i++)for(const level of [.25,.93,1.52,eyeHeight,2.08])
    check([cx+i*.031,level,61.914],[cx+i*.031,level,66.704]);
  const [wx,wz]=site.views.window;
  const {plane}=vehicles;
  for(const dx of [-4,-1,0,1,4])for(const dz of [-4,-2,0,2,4])
    check([wx,eyeHeight,wz],[plane.x+dx,1.53,plane.z+dz]);
  console.log(near?'near':'street',checks,'triangles,',high,'high within roof,',maxY.toFixed(3),'top,',rays,'rays clear');
  if(near){
    const first=rays;
    const [,x,z]=added.walks[0].stops[2];
    const [doorX,doorZ]=site.local(x,z);
    const entrance=[doorX,eyeHeight,doorZ];
    // Read the two raised icons through the wings, and both the timetable
    // and the service desk from the real stop, across the full sign area.
    for(let i=-10;i<=10;i++)for(let j=-4;j<=4;j++){
      for(const k of [0,1]){
        const middle=(partitions[k][1]+partitions[k+1][0])/2;
        check(entrance,[middle+i*.0827,3.462+j*.096,68.878]);
      }
      check(entrance,[cx+i*.1176,2.166+j*.205,69.139]);
      for(const [unit,middle,y,d,width,height] of [
        [airCounter,0,2.584,-.309,2.398,.462],
        [airCounter,.418,1.487,.29,.894,.248],
        [airBelt,0,2.584,-.309,1.785,.484],
        [airBoard,0,2.069,.074,2.352,1.647]
      ]){
        const [[px,pz]]=unit.views;
        const [ax,az]=unit.world(middle+width*i/20,d);
        check([px,eyeHeight,pz],[ax,y+unit.mount()[1]+height*j/8,az]);
      }
    }
    assert.equal(rays-first,1323);
    console.log(rays-first,'interior rays clear');
  }
  disposeBlock(group);
}
