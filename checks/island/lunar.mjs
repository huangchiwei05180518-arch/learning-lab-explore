// Geometry, sky consistency, real delays, camera continuity and resource use.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {Body,Illumination} from '../../vendor/astronomy-sky-2.1.19.js';
import {locations,calculateSky} from '../../city/taiwan-sky.js';
import {spaceCentre} from '../../city/architecture/sites.js';
import {sceneBytes} from '../../city/architecture/resources.js';
import {createJourney,WINDOW} from '../../city/flight/journey.js';
import {ephemeris,path,framing,EARTH,MOON,BASE} from '../../city/flight/lunar-astronomy.js';
import {course,travelSeconds,blocked,signalTime,MEAN_KM,NEAR,FAR,RISE,LAND,stops} from '../../city/flight/lunar-course.js';
import {lander} from '../../city/flight/lunar-lander.js';
import {landscape,PAD_X,PAD_Z} from '../../city/flight/lunar-ground.js';

const close=(a,b,e=1e-6)=>assert.ok(Math.abs(a-b)<e,[a,b,e]);
const utc=Date.parse('2026-12-15T21:00:00Z');
assert.equal(MEAN_KM,384400);
close(signalTime(384400),1282.22,.01);
close(signalTime(384400)*2,2564.44,.01);
close(signalTime(0),0);
for(const [s,d,r,want] of [
  [[-10,1,0],[20,0,0],1,false],[[-10,1,0],[20,0,0],1.1,true],
  [[0,0,12],[0,0,2],1,false],[[0,0,12],[0,0,-8],1,false],[[0,0,2],[0,0,-12],1,true]
])assert.equal(blocked(...s,...d,r),want);
for(const step of [.013,.07,.17,.28]){
  const trip=course(utc);
  const run=()=>{
    let prev=trip.read();
    for(let j=0;j<=6000&&!prev.held;j++){
      trip.advance(step);
      const state=trip.read();
      assert.ok(state.epoch>=prev.epoch);
      assert.ok(state.remaining<=prev.remaining&&state.remaining>=0);
      assert.ok(state.progress>=prev.progress&&state.progress<=1);
      prev=state;
    }
    return prev;
  };
  trip.advance(step);trip.primary();
  const frozen=trip.read();
  assert.equal(frozen.moving,false);
  trip.advance(step);
  assert.deepEqual(frozen,trip.read());
  trip.primary();
  let old=0;
  for(const [t] of stops){
    const end=run();
    assert.equal(end.t,t);
    assert.ok(end.held&&!end.done&&end.epoch>old);
    old=end.epoch;
    trip.primary();
  }
  assert.ok(trip.read().back);
  trip.hurry();
  const home=run();
  assert.ok(home.done);
  const first=createJourney();
  first.go(WINDOW,true);
  while(first.read().moving)first.advance(.1);
  const dock=first.read();
  first.returnHome(home.seconds,2);
  assert.equal(first.read().speed,2);
  close(first.read().elapsed-dock.elapsed,2*travelSeconds(LAND));
  for(const [target] of stops){
    const j=course(utc,2);
    j.go(target);
    j.advance(step);
    assert.ok(j.read().skip>0);
    j.faster();assert.equal(j.read().speed,5);assert.equal(j.read().skip,0);
    j.faster();assert.equal(j.read().speed,1);
    j.go(target);
    while(j.read().moving)j.advance(step);
    assert.equal(j.read().t,target);
    j.home();j.hurry();
    while(j.read().moving)j.advance(step);
    assert.equal(j.read().done,true);
  }
}

const q=new T.Quaternion().setFromEuler(new T.Euler(-Math.acos(EARTH/BASE),spaceCentre.heading-.217,0,'YXZ'));
const station={quaternion:q,fov:79};
let maxTurn=0,maxRange=0,maxPhase=0,samples=0,returns=0;
const dates=['2026-12-15','2024-04-08','2024-08-12','2026-01-23','2026-06-23'];
const asVector=([north,east,up])=>new T.Vector3(east,up,-north);
for(const day of dates)for(const site of locations){
  const epoch=Date.parse(day+'T21:00:00Z');
  const get=ephemeris(site,epoch);
  for(const start of [LAND,46,35.5,13,11.7,6,.2]){
    let last,was=false,switches=0;
    const dt=start===LAND?.1:.2;
    const steps=Math.ceil(start/dt);
    // The camera reversal happens at the same position and UTC, even
    // on an early return before the Earth departure curve has finished.
    for(let j=-steps;j<=steps;j++){
      const t=Math.max(0,start-Math.abs(j)*dt);
      const back=j>0;
      const seconds=back?2*travelSeconds(start)-travelSeconds(t):travelSeconds(t);
      const when=epoch+Math.round(seconds*1000);
      const at=get(when);
      const v=path({t,start:back?start:0,back,epoch:when},at);
      assert.ok(v.earth.length()>=BASE-.0001&&v.height>=.00164);
      assert.ok(v.odometer>=0&&v.odometer<=MEAN_KM);
      assert.ok(v.earthFrame&&v.moonFrame&&v.light>=0&&v.light<=1);
      if(t===NEAR||t===RISE||t===LAND)assert.equal(v.blackout,false);
      if(t===FAR)assert.equal(v.blackout,true);
      if(t===LAND){
        close(v.height,.00165);
        const elevation=Math.asin(v.earth.clone().normalize().dot(v.normal))*180/Math.PI;
        close(elevation,22,.4);
      }
      if(was!==v.blackout)switches++;
      was=v.blackout;
      if(t>=NEAR)close(v.odometer,MEAN_KM);
      const {aim,fov}=framing(v,station,.49);
      close(aim.length(),1);
      assert.ok(fov>0&&fov<130);
      if(last){
        const turn=last.angleTo(aim)*180/Math.PI*.1/dt;
        maxTurn=Math.max(maxTurn,turn);
        assert.ok(turn<4.3,[site.id,day,start,t,turn]);
      }
      last=aim;samples++;
      if(j%40===0||!t){
        const date=new Date(when);
        const illumination=Illumination(Body.Moon,date);
        const range=illumination.geo_dist*149597870.7;
        maxRange=Math.max(maxRange,Math.abs(v.distance-range));
        maxPhase=Math.max(maxPhase,Math.abs(v.light-illumination.phase_fraction));
        // Invert the inertial frame at arrival. Compare with the same
        // horizon calculation used by the island at 400 km.
        if(!t){
          close(aim.angleTo(at.home.clone().multiply(q)),0,1e-5);
          const actual=calculateSky(date,[],{...site,elevationMeters:400000},false);
          const inv=at.home.clone().invert();
          const difference=asVector(actual.moon.vector).angleTo(v.moon.clone().applyQuaternion(inv));
          assert.ok(difference<.001,[site.name,date,difference]);
        }
      }
    }
    if(start===LAND)assert.equal(switches,4);
    if(start===FAR)assert.equal(switches,2);
    if(start<NEAR)assert.equal(switches,0);
    returns++;
  }
}
assert.ok(maxRange<2&&maxPhase<.00001,[maxRange,maxPhase]);
console.log({returns,samples,maxTurn,maxRange,maxPhase});

const ground=landscape(new T.Texture()),ferry=lander();
const combined=sceneBytes([ground.stage,ferry.rig]);
assert.ok(combined.total<2*1024*1024,combined);
for(const root of [ground.stage,ferry.rig])root.traverse(obj=>{
  if(obj.geometry){
    obj.geometry.computeBoundingSphere();
    assert.ok(Number.isFinite(obj.geometry.boundingSphere.radius));
  }
});
const earthward=new T.Quaternion(),at=ephemeris(locations[3],utc);
const v=path({t:LAND},at(utc));
const surface=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(v.tangent.clone().cross(v.normal),
  v.normal,v.tangent.clone().negate()));
ground.place(v,surface);
ferry.position(v,earthward,surface,78,.467);
ferry.rig.updateMatrixWorld(true);
const base=new T.Vector3().applyMatrix4(ferry.rig.matrixWorld)
  .applyQuaternion(surface.clone().invert());
close(base.x,PAD_X);close(base.y,-1.65,.00001);close(base.z,PAD_Z);
// Raycast rather than relying on the location of the "Earth" label.
// Verify the centre and edges of the actual disk during its rise and
// while the 3D lander is settling into its final position.
let lines=0;
const eye=new T.Vector3(),cast=new T.Raycaster();
for(const aspect of [.43,.49,.65,.97,1,1.5,1.94,2.31]){
  for(let i=530;i<=680;i++){
    const t=i/10;
    const v=path({t},at(utc+travelSeconds(t)*1000));
    if(v.blackout)continue;
    const {aim,fov}=framing(v,station,aspect);
    const camera=new T.PerspectiveCamera(fov,aspect,.04,2700);
    camera.quaternion.copy(aim);camera.updateProjectionMatrix();camera.updateMatrixWorld();
    const frame=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(
      v.tangent.clone().cross(v.normal),v.normal,v.tangent.clone().negate()));
    ferry.position(v,aim,frame,fov,aspect);ferry.rig.updateMatrixWorld(true);
    for(const [x,y] of [[0,0],[.017,0],[-.017,0],[0,.017],[0,-.017]]){
      const ray=v.earth.clone().normalize().add(new T.Vector3(x,y,0).applyQuaternion(aim)).normalize();
      const p=ray.clone().project(camera);
      assert.ok(Math.abs(p.x)<.73&&Math.abs(p.y)<.6,[aspect,t,p.x,p.y]);
      cast.set(eye,ray);
      assert.equal(cast.intersectObject(ferry.rig,true).length,0,[aspect,t,x,y].join('/'));
      lines++;
    }
  }
}
console.log('Earth clear of lander',lines);
ground.dispose();ferry.dispose();
console.log({geometry:combined.geometry,triangles:combined.triangles,scratch:Math.max(ferry.peak,ground.peak)});
