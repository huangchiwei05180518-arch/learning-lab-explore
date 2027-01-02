// Contract, deck clearance, passenger sight lines and flight headroom for
// the two representations of the harbour. No renderer or pose overrides.
import assert from 'node:assert/strict';
import {Vector3,Raycaster,Group,Box3} from '../../../vendor/three.module.js';
import {buildingById} from '../../../city/landmarks.js';
import {eyeHeight,walkingHeight,seaLevel} from '../../../city/terrain.js?v=city-seabed-2';
import {pierPlane as p,pierFloor,pierElevation} from '../../../city/passenger-pier.js?v=city-passenger-service-1';
import {ferryPose,ferryCounter,passageChart,helm,serviceObstacle} from '../../../city/passenger-service.js?v=city-passenger-service-1';
import {harbour as site} from '../../../city/architecture/sites.js';
import * as original from '../../../city/architecture/harbour.js';
import * as added from '../../../city/architecture/civic-landmarks/port-entry.js';
import {passengerRoof} from '../../../city/architecture/civic-landmarks/port-front.js';
import {portico} from '../../../city/architecture/pier-deck.js';
import {landing} from '../../../city/architecture/civic-landmarks/port.js';
import {studio} from '../../../city/architecture/studio.js';
import {disposeBlock,sceneBytes} from '../../../city/architecture/resources.js';

const id='passenger-pier';
const stops=added.walks[0].stops;
assert.equal(stops.length,12);
for(const key of Object.keys(original))if(key!=='build')assert.equal(added[key],original[key]);
assert.equal(added.frameLimit({},false),undefined);
for(const [n,key] of [[3,'ferryTicket'],[4,'ferryMap'],[5,'rudder'],[9,'deckLight']]){
  const [,x,z,yaw,pitch]=stops[n-1];
  assert.equal(added.fixtureAt({x,z,yaw,pitch})[0],key);
}
let rails=0;
for(let x=p.foot;x<=p.walkEnd;x+=.025){
  for(const d of [-1,1]){
    const [u,v]=site.world(x,p.z+d*(p.walkHalf-.01));
    assert.equal(pierElevation(u,v,...site.world(x,p.z+d*(p.walkHalf+.012))),null);
    rails++;
  }
}
for(let z=p.z-p.walkHalf+.01;z<p.z+p.walkHalf;z+=.025){
  assert.equal(pierElevation(...site.world(p.walkEnd-.01,z),...site.world(p.walkEnd+.01,z)),null);
  rails++;
}
console.log(rails,'crossings blocked by original pier edges');
// The rear sill is level but the planks underneath follow the shore.
// Measure the highest plank under the complete width of each rescue ring.
// Checking the mesh extremes also catches the rope, wraps and mounting plate.
{
  const floor=[],hall=studio(floor);
  portico(hall);hall.finish();
  const solid=floor.filter(m=>!m.material.transparent);
  new Group().add(...solid).updateMatrixWorld(true);
  const gear=[],fixtures=studio(gear);
  landing(fixtures);fixtures.finish();
  for(const centre of [89.956,94.584]){
    const bounds=new Box3();
    for(const part of gear){
      const v=part.geometry.attributes.position;
      for(let i=0;i<v.count;i++){
        const point=new Vector3().fromBufferAttribute(v,i);
        if(Math.abs(point.x-centre)<.45 && Math.abs(point.z-54.70)<.12 && point.y<1)
          bounds.expandByPoint(point);
      }
    }
    const {min,max}=bounds;
    assert.ok(max.x-min.x>.4 && max.y-min.y>.4,'missing rescue ring at '+centre);
    let high=-Infinity;
    for(const x of [min.x,centre,max.x]){
      for(const z of [54.69,max.z]){
        const ray=new Raycaster(new Vector3(x,.43,z),new Vector3(0,-1,0),.001,.5);
        const plank=ray.intersectObjects(solid,false)[0];
        assert.ok(plank,'missing timber apron at '+[x,z]);
        high=Math.max(high,plank.point.y);
      }
      assert.ok(serviceObstacle(...site.world(x,max.z)),'ring extends into aisle');
    }
    assert.ok(min.y-high>.015,'floor cuts through rescue ring '+[centre,min.y,high]);
    assert.ok(max.y<.76,'rescue ring crosses the glazing at '+centre);
    console.log('rescue ring / floor clearance / top / front',centre,min.y-high,max.y,max.z);
  }
  disposeBlock(new Group().add(...floor,...gear));
}

const [entryX,entryZ]=site.entrances[id];
function eye(x,z){
  const ground=x>=p.foot?pierFloor(x):walkingHeight(...site.world(x,z));
  return [x,ground+eyeHeight,z];
}
const stopEye=n=>eye(...site.local(...stops[n-1].slice(1,3)));
for(const near of [false,true]){
  const pieces=[],s=studio(pieces);
  if(near)landing(s);
  else passengerRoof(s,false);
  s.finish();
  const group=new Group().add(...pieces);
  group.updateMatrixWorld(true);
  let count=0,top=0,margin=Infinity;
  for(const mesh of pieces){
    assert.ok(!mesh.material.map&&!mesh.userData.channel);
    const {position}=mesh.geometry.attributes;
    for(let i=0;i<position.count;i++){
      const {x,y,z}=new Vector3().fromBufferAttribute(position,i);
      top=Math.max(top,y);
      // Cruising clearance does not cover the first and last metres of flight.
      if(y>eyeHeight&&x<p.deck){
        const guard=site.roofAt(...site.world(x,z));
        assert.ok(guard>y+.02,'unguarded folded roof '+[x,y,z,guard]);
      }
      // Minimum altitude, accounting for the camera's ground blend at lift 3.
      const h=walkingHeight(...site.world(x,z));
      const floor=eyeHeight+3+Math.min(0,h)*.4;
      margin=Math.min(margin,floor-y);
      assert.ok(floor>y+.05,'above flight floor '+[x,y,z]);
      count++;
    }
  }
  const solid=pieces.filter(m=>!m.material.transparent);
  let rays=0;
  function clear(from,to){
    const start=new Vector3(...from),ray=new Vector3(...to).sub(start);
    const length=ray.length();
    const hits=new Raycaster(start,ray.normalize(),.001,length).intersectObjects(solid,false);
    assert.ok(!hits.length,'blocked '+from+' to '+to+' at '+hits[0]?.point.toArray());
    rays++;
  }
  const {mount,name}=buildingById.get(id);
  const [mx,my,mz,,w]=mount,h=w/(1.54+.69*name.length);
  for(let i=-10;i<=10;i++)for(let j=-5;j<=5;j++){
    // Original two-way sign, departure arrow, western street name.
    clear(eye(entryX,entryZ),[95.699,2.589+j*.0313,p.z+i*.07565]);
    clear(stopEye(1),[95.823,2.589+j*.0313,p.z+i*.07565]);
    clear(eye(mx-3.46,mz),[mx,my+j*h/10,mz+i*w/20]);
    for(const [fixture,u,y,d,width,height] of [
      [ferryCounter,0,2.204,-.066,1.758,.378],
      [ferryCounter,.418,.732,.36,.972,.283],
      [passageChart,0,1.441,.1,2.949,1.787],
      [helm,0,2.101,.096,1.764,.329],
      [helm,.061,1.166,.511,.78,.78]
    ]){
      const [[x,z]]=fixture.views;
      const [a,b]=fixture.world(u+width*i/20,d);
      clear(eye(x,z),[a,y+fixture.mount()[1]+height*j/10,b]);
    }
    // Both lit and unlit positions use the original wheelhouse mount.
    for(const d of [-1,1])
      clear(stopEye(9),[ferryPose.x+.938+i*.01,seaLevel+3.262+j*.019,ferryPose.z+d*1.52]);
  }
  for(let i=-6;i<=6;i++){
    const z=p.z+i*.11;
    for(const level of [.15,.72,1.39,eyeHeight,2.02]){
      for(const [a,b] of [[p.foot,p.deck],[p.deck,p.walkEnd]])
        clear([a,pierFloor(a)+level,z],[b,pierFloor(b)+level,z]);
    }
  }
  console.log(near?'near':'street',sceneBytes(group).total,'B,',count,'vertices, highest',top.toFixed(3),
    'min. vertex flight gap',margin.toFixed(3),rays,'rays clear of additions');
  disposeBlock(group);
}
