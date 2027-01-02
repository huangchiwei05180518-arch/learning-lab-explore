import assert from 'node:assert/strict';
import {PerspectiveCamera,Vector3,Raycaster,MeshBasicMaterial,DoubleSide} from '../../vendor/three.module.js';
import {mall as build} from '../../city/architecture/mall.js';
import {build as cinema} from '../../city/architecture/cinema.js';
import {mall} from '../../city/architecture/sites.js';
import {screens,wideBank,eastDoor,pictureWalls,promenade,linkX} from '../../city/architecture/mall-plan.js';
import {canWalkCinemaUpper,cinemaVerticalZone} from '../../city/mall-stairs.js';
import {streetStep} from '../../city/walk.js';
import {inspection} from './mall-clearance.mjs';
import {districtAt} from '../../city/districts.js';
import {chairView} from '../../city/careers/movie-view.js';
import {stock} from '../../city/architecture/fixtures.js';
import {createCounterVisit} from '../../city/counter-visit.js';
import {pathTo} from '../../city/architecture/visits.js';
const h=2.55;
const {aisle,report,blocked}=inspection();
for(const d of [-.172,0,.172]){
  aisle(-4,37.172+d,linkX,37.172+d,h);
  aisle(linkX+d,37.172,linkX+d,promenade,h);
  aisle(linkX,promenade+d,eastDoor,promenade+d,h);
  aisle(eastDoor+d,promenade,eastDoor+d,33.634,h);
  aisle(eastDoor,33.634+d,10.528,33.634+d,h);
  aisle(10.528+d,33.634,10.528+d,37.344,h);
  aisle(eastDoor,37.344+d,10.528,37.344+d,h);
}
for(const [l,r,n,s] of [...pictureWalls,wideBank])blocked((l+r)*.5,(n+s)*.5,h);
assert.equal(districtAt(8,35,0).id,'clothing-shop');
assert.equal(districtAt(8,33.7,h).id,'cinema');
assert.equal(cinemaVerticalZone(8,33.7,h),'cinema-east');
assert.equal(cinemaVerticalZone(8,35,0),null);
assert.equal(canWalkCinemaUpper(8,35),false);
assert.equal(mall.roofAt(8,35)>9.8,true);
for(const [x,z]of [[8,38.71],screens[1].aisle,[linkX,promenade]]){
  assert.equal(districtAt(x,z,h).id,'cinema');
  assert.equal(canWalkCinemaUpper(x,z),true);
}
report();
const walk=createCounterVisit();
const p={mode:'walk',elevation:0,x:-12,z:42.034};
const equipment={active:()=>false,setSwitch(){},clearSwitches(){}};
assert.equal(walk.begin(p,equipment),undefined,'nothing to buy at the door');
const [rx,rz,ryaw]=mall.pose(stock[0].view);
const rack={...p,x:rx,z:rz,yaw:ryaw};
walk.deskAt(rack,equipment,()=>{},()=>{}).toggle();
const trip=walk.itinerary(rack);
const at=id=>{
  const [,x,z,yaw,pitch,elevation=0]=trip.stops[id];
  return {x,z,yaw,pitch,elevation,mode:'walk'};
};
for(const [i,j] of [[0,1],[1,2],[1,3],[3,4],[3,5],[2,4],[2,5]]){
  const route=pathTo(at(i),trip,trip.stops[j],streetStep);
  assert.ok(route.length,'missing path '+i+' → '+j);
  console.log(i,'→',j,route.length,'legs');
}
assert.equal(walk.deskAt(p,equipment),undefined);
const sale=walk.deskAt(at(0),equipment,()=>{},()=>{});
sale.scan();sale.job.paid=true;sale.next('cinema');
const ticket=walk.deskAt(at(1),equipment,()=>{},()=>{});
ticket.issue(1,0,1);
assert.equal(ticket.job.code,undefined,'sold chair');
ticket.issue(1,2,2);ticket.next('show');
assert.equal(walk.deskAt(at(2),equipment),undefined,'wrong house');
assert.equal(walk.deskAt(at(3),equipment).job.code,'C3');
// Project the seat corners in three aspect ratios. Cast into the real room,
// ignoring the target sheet itself, the translucent beam and alternate props.
const list=[];
for(const part of [build,cinema])for(const _ of part(list)){}
const solids=list.filter(m=>m.userData.architecture!=='light'&&m.userData.architecture!=='glass'&&
  !m.userData.channel&&!m.userData.film);
for(const m of solids){
  m.material=new MeshBasicMaterial({side:DoubleSide});
  m.updateMatrixWorld();
}
// Short brackets and the street canopies must finish below the carpet.
for(let x=linkX-.18;x<=10.78;x+=.077){
  for(const offset of [-.37,0,.37]){
    const [hit]=new Raycaster(new Vector3(x,3.85,promenade+offset),new Vector3(0,-1,0),.01,1.39).intersectObjects(solids,false);
    assert.ok(hit&&hit.point.y<2.603&&hit.point.y>2.54,'carpet '+[x,offset,hit?.point.y]);
  }
}
let rays=0,framed=0;
for(const [i,s]of screens.entries()){
  const [,,,,cols,rows]=s.seat,[u,v,w,width,height]=s.screen;
  for(let a=0;a<rows;a++)for(let b=0;b<cols;b++){
    for(const aspect of [390/844,1280/900,844/390]){
      const view=chairView(s,a,b,aspect);
      const cam=new PerspectiveCamera(view.fov,aspect,.02,300);
      cam.position.set(view.x,view.y,view.z);
      cam.rotation.set(view.pitch,view.yaw,0,'YXZ');cam.updateMatrixWorld();
      for(const [nx,ny]of [[-.499,.499],[.499,.499],[.499,-.499],[-.499,-.499],[0,0]]){
        const point=new Vector3(u+nx*width,v+ny*height,w);
        const p=point.clone().project(cam);
        assert.ok(Math.abs(p.x)<=.93&&Math.abs(p.y)<=.74,[i,a,b,p.x,p.y].join());
        framed++;
        if(aspect>1)continue;
        const dir=point.sub(cam.position),len=dir.length();
        const [hit]=new Raycaster(cam.position,dir.normalize(),.005,len-.002).intersectObjects(solids,false);
        assert.ok(!hit,'seat, corner, obstruction '+[i,a,b,nx,ny,hit?.point?.toArray()].join());
        rays++;
      }
    }
  }
}
console.log('OK',framed,'corner/centre projections;',rays,'sightlines through both houses');
