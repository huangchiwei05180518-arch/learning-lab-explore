// All distances are in the hospital's frame. Keep a live view of the
// entrance while the independent room loads. Backing out is always allowed.
import {hospitalPlan as plan} from './hospital-plan.js';

const {entry,mid,inner,outer,gardenDoor}=plan;
const west=plan.services?.door;
// Reuse the existing airlock after reflecting its axis through the plan.
function doorFrame(x,z,t=z){
  if(west&&Math.abs(x-west.axis)<west.gap+.58)return [(x-west.axis)*entry/west.gap,z,t];
  if(gardenDoor&&z<gardenDoor.inner+1.6){
    const offset=outer+gardenDoor.outer;
    return [x*entry/gardenDoor.gap,offset-z,offset-t];
  }
  return [x,z,t];
}

// Keep the interlock visible even when one frame would normally span most
// of the vestibule. End the approach before the second door can open, then
// take short steps through the centre (guide 2.72, fastest walker 6.24).
export function passageFrame(site,place,guided){
  const normal=guided?.125:undefined;
  if(place.flying||place.room||place.mode!=='walk'||place.elevation)return normal;
  const [x,z]=doorFrame(...site.local(place.x,place.z)),distance=Math.abs(z-mid);
  if(Math.abs(x)>entry+.1||distance>.82)return normal;
  const approach=(distance-.215)/(guided?2.72:6.24);
  return Math.min(normal??.128,Math.max(.013,approach));
}

export function waitAtDoor(site,place,near,ready,tx,tz){
  if(ready||place.flying||place.room||place.mode!=='walk'||place.elevation)return false;
  const [u,v]=site.local(place.x,place.z);
  const [x,z,next]=doorFrame(u,v,tx===undefined?v:site.local(tx,tz)[1]);
  if(Math.abs(x)>entry+.1||z<inner-.1||(tx!==undefined&&next>=z))return false;
  return next<(near?mid+.096:outer+.424);
}

export function doorTravel(x,z,gate,ready){
  if(Math.abs(x)>entry+.37||gate==='inner'&&!ready)return 0;
  const outerDoor=gate==='outer';
  const distance=outerDoor?z-outer:inner-z;
  // Interlock at the centre of the vestibule. There is never a sight
  // line from the lane to the stations, in either direction of travel.
  const t=Math.min(1,Math.max(0,distance<0?
    ((outerDoor?z-mid:mid-z)-.022)/.387:
    (1.27-distance)/.886));
  return t*t*(3-2*t);
}

export function positionDoors(model,site,place,ready){
  const [x,z]=site.local(place.x,place.z);
  for(const mesh of model.children){
    const {gate,side,rear,urgent}=mesh.userData;
    if(!gate)continue;
    const gap=rear?gardenDoor.gap:urgent?west.gap:entry;
    const a=(x-(urgent?west.axis:0))*entry/gap,b=rear?outer+gardenDoor.outer-z:z;
    const amount=place.flying?0:doorTravel(a,b,gate,ready);
    // Two opaque tambours retract into the jambs. The sweep stays within
    // the opening, away from the van and the public path along the facade.
    mesh.scale.x=1-.998*amount;
    mesh.position.x=side*gap*.998*amount;
    mesh.updateMatrix();
  }
}
