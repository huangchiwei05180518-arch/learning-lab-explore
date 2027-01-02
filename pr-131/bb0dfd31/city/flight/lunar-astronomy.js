// Same Astronomy Engine, observation time, site and HYG frame as the telescope.
// Keep an inertial east/up/south basis fixed at departure. The Earth rotates
// in this frame. Terrestrial latitude must not tilt space once per day.
import * as T from '../../vendor/three.module.js';
import {Body,Illumination,Rotation_EQJ_HOR} from '../../vendor/astronomy-sky-2.1.19.js';
import {observerAt} from '../taiwan-sky.js';
import {RAD} from '../sky-frame.js';
import {MEAN_KM,NEAR,FAR,RISE,LAND,smooth,mix,blocked,travelSeconds} from './lunar-course.js';

const V=T.Vector3,M=T.Matrix3,Q=T.Quaternion,PI=Math.PI;
const origin=new V(),up=new V(0,1,0);
const AU=149597870.7,STEP=900000;
export const EARTH=6371,MOON=1737.4,ALT=110,BASE=EARTH+400;
const radius=MOON+ALT;
const siteAngle=2*PI-68*RAD;
const vector=v=>new V(v.x,v.y,v.z);
function basis(time,observer){
  const [x,y,z]=Rotation_EQJ_HOR(time,observer).rot;
  return new M().set(-x[1],-y[1],-z[1],x[2],y[2],z[2],-x[0],-y[0],-z[0]);
}
function earthAtlas({latitude,longitude}){
  const f=latitude*RAD,l=longitude*RAD;
  return new M().set(
    -Math.sin(l),Math.cos(f)*Math.cos(l),Math.sin(f)*Math.cos(l),
    0,Math.sin(f),-Math.cos(f),
    Math.cos(l),Math.cos(f)*Math.sin(l),Math.sin(f)*Math.sin(l));
}
function quaternion(m){
  return new Q().setFromRotationMatrix(new T.Matrix4().setFromMatrix3(m));
}
function orientation(forward,sky){
  return new Q().setFromRotationMatrix(new T.Matrix4().lookAt(origin,forward,sky));
}
export function ephemeris(reference,departure){
  const observer=observerAt(reference);
  const base=basis(new Date(departure),observer),inv=base.clone().transpose();
  const globe=earthAtlas(reference);
  const cache=new Map();
  function sample(epoch){
    if(cache.has(epoch))return cache.get(epoch);
    const date=new Date(epoch);
    const moon=Illumination(Body.Moon,date),sun=Illumination(Body.Sun,date);
    const row={
      moon:vector(moon.gc).applyMatrix3(base).multiplyScalar(AU),
      sun:vector(sun.gc).applyMatrix3(base).multiplyScalar(AU),
      fraction:moon.phase_fraction,
      q:quaternion(basis(date,observer).multiply(inv))
    };
    if(cache.size>=6)cache.delete(cache.keys().next().value);
    cache.set(epoch,row);
    return row;
  }
  let previous;
  function departureFrame(state,current){
    // Use fixed endpoints for the short curve at Earth, including on
    // return. Continuously re-choosing the nearer quaternion can reverse
    // the camera roll on dates with an almost antipodal initial roll.
    const early=state.back&&state.start<12;
    const inbound=state.back&&!early;
    const stamp=inbound?Math.round(state.epoch+travelSeconds(state.t)*1000):departure;
    if(previous?.stamp!==stamp||previous.inbound!==inbound){
      const home=at(stamp).home;
      const far=at(stamp+(inbound?-1:1)*5400000);
      const start=up.clone().applyQuaternion(home);
      const dest=far.moon.clone().normalize();
      const axis=start.clone().cross(dest);
      const angle=Math.atan2(axis.length(),start.dot(dest));
      if(axis.lengthSq()<1e-14)axis.copy(far.axis);
      axis.normalize();
      const end=orientation(dest.clone().negate(),far.axis);
      const transport=new Q().setFromAxisAngle(axis,-angle).multiply(end);
      previous={stamp,inbound,home,axis,angle,start,transport};
    }
    const {home,axis,angle,start,transport}=previous;
    const arc=new Q().setFromAxisAngle(axis,angle*smooth(1,12,state.t));
    if(early){
      const forward=at(departure+Math.round(travelSeconds(state.t)*1000)).home;
      arc.premultiply(current.clone().multiply(forward.invert()));
    }
    return {home,transport,arc,direction:start.clone().applyQuaternion(arc)};
  }
  function at(epoch){
    // Interpolate adjacent quarter-hour samples at every rendered frame.
    // Rotate via quaternions: a leap across 0° must not unwind the globe.
    const n=Math.floor((epoch-departure)/STEP),start=departure+n*STEP;
    const a=sample(start),b=sample(start+STEP),f=(epoch-start)/STEP;
    const moon=a.moon.clone().lerp(b.moon,f);
    const sun=a.sun.clone().lerp(b.sun,f);
    const rot=a.q.clone().slerp(b.q,f);
    const earthFrame=globe.clone().multiply(new M().setFromMatrix4(new T.Matrix4().makeRotationFromQuaternion(rot)));
    const axis=a.moon.clone().cross(b.moon).normalize();
    axis.lerp(b.moon.clone().cross(sample(start+2*STEP).moon).normalize(),f).normalize();
    const light=mix(a.fraction,b.fraction,f);
    return {moon,sun,earthFrame,axis,light,distance:moon.length(),home:rot.invert(),departureFrame};
  }
  return at;
}

export function path(state,e){
  const {t}=state;
  const m=e.moon.clone().normalize(),side=e.axis.clone().cross(m).normalize();
  const pole=m.clone().cross(side).normalize();
  const departure=t<12?e.departureFrame(state,e.home):null;
  const direction=departure?.direction||m;
  const out=mix(BASE,34200,smooth(0,12,t));
  // Give the last few thousand kilometres enough screen time for the
  // disk to grow into the visibly curved horizon of a low lunar orbit.
  const distance=mix(out,e.distance-radius,1-(1-smooth(12,NEAR,t))**2);
  const fraction=t>=NEAR?1:(distance-BASE)/(e.distance-radius-BASE);
  const odometer=MEAN_KM*fraction;
  const position=direction.clone().multiplyScalar(distance);
  // Trace a partial circuit above the Moon. The geographic near side
  // always faces Earth (libration and obliquity simplified).
  const theta=PI*smooth(NEAR,FAR,t)+(siteAngle-PI)*smooth(FAR,RISE,t);
  const sin=Math.sin(theta),cos=Math.cos(theta);
  const normal=m.clone().multiplyScalar(-cos).addScaledVector(side,sin);
  const tangent=side.clone().multiplyScalar(cos).addScaledVector(m,sin);
  // The final eye is 1.65 m above an illustrative landing site.
  const height=.00165+(ALT-.00165)*(1-smooth(RISE,LAND,t))**2;
  if(t>=NEAR)position.copy(e.moon).addScaledVector(normal,MOON+height);
  const earth=position.clone().negate(),moon=e.moon.clone().sub(position);
  const sun=e.sun.clone().sub(position).normalize();
  const blackout=blocked(-moon.x,-moon.y,-moon.z,earth.x,earth.y,earth.z,MOON);
  const moonFrame=new M().set(-m.x,-m.y,-m.z,pole.x,pole.y,pole.z,-side.x,-side.y,-side.z);
  const r=moon.length();
  return {t,odometer,position,earth,moon,sun,blackout,height:r-MOON,earthFrame:e.earthFrame,moonFrame,
    distance:e.distance,light:e.light,m,side,pole,home:e.home,normal,tangent,departure};
}

// Continuously steer the observation camera from the station to the
// terminator and back. No instantaneous camera presets at milestones.
export function framing(v,entry,aspect){
  const {t,m,side,pole,normal,tangent}=v;
  const portrait=aspect<1;
  const plane=portrait?78:61;
  let aim;
  if(t<12){
    const {arc,home,transport}=v.departure;
    aim=home.clone().multiply(entry.quaternion).slerp(transport,smooth(.1,11.8,t)).premultiply(arc);
  }else if(t<NEAR){
    const edge=Math.asin(MOON/v.moon.length());
    const a=PI*smooth(15,25,t)-edge*smooth(28,35,t);
    const front=m.clone().multiplyScalar(-Math.cos(a)).addScaledVector(side,Math.sin(a));
    const vertical=m.clone().multiplyScalar(-Math.sin(a)).addScaledVector(side,-Math.cos(a));
    const roll=.5*PI*smooth(24,NEAR,t);
    aim=orientation(front,pole.clone().multiplyScalar(Math.cos(roll)).addScaledVector(vertical,Math.sin(roll)));
  }else{
    const dip=Math.acos(MOON/(v.height+MOON));
    const pitch=mix(dip,-.038,smooth(FAR+2,RISE,t))-.085*smooth(RISE,LAND,t);
    aim=orientation(tangent.clone().multiplyScalar(Math.cos(pitch)).addScaledVector(normal,-Math.sin(pitch)),normal);
  }
  const look=smooth(6,10,t)*(1-smooth(16,20,t))+smooth(20,24,t)*(1-smooth(31,35,t));
  if(look)aim.multiply(new Q().setFromAxisAngle(new V(1,0,0),-(portrait?.248:.161)*look));
  const wide=smooth(FAR+3,RISE,t)*(1-smooth(RISE,LAND,t));
  const fov=mix(entry.fov,plane,smooth(0,9,t))+(87-plane)*wide;
  // Leave a clear line from the lunar limb to the rising Earth. The
  // vehicle moves to camera left while the sight line moves right.
  const rise=smooth(48.5,53,t)*(1-smooth(55.9,58,t));
  if(rise)aim.multiply(new Q().setFromAxisAngle(up,Math.min(.164,.239*aspect)*rise));
  return {aim,fov};
}
