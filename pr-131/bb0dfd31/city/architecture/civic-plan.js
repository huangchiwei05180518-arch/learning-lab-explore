// Geometry shared by walking, the street model and the future driving rig.
import {civic} from './sites.js';

// Keep the number and name together over the doorway. The walk camera
// and the inset reserve the entire row, including the yellow plaque.
const rowWidth=2.62,numberWidth=.8,nameWidth=rowWidth-numberWidth-.072;
const rowY=2.969,rowZ=3.661,rowHeight=.597;
export const civicLintel=[0,rowY,rowZ,rowWidth,rowHeight];
export const civicNumber=[(numberWidth-rowWidth)/2,rowY,rowZ,numberWidth,.451];
export const civicNameplate=[(rowWidth-nameWidth)/2,rowY,rowZ-.002,nameWidth,rowHeight];
// Below the arch reveal, with 2.1 m clear under the suspended panel.
export const civicHallPlate=[0,2.238,2.919,1.18,.274];
export const civicVehicle={x:-43.112,z:34.556,yaw:0};
// Keep only numeric tyre footprints. A hub reference here would retain
// the entire vehicle after the player leaves the district.
const steeringTyres=[];
export function trackServiceTyres(hubs,scale){
  steeringTyres.length=0;
  for(const {steers,knuckle,radius} of hubs){
    const a=knuckle.rotation.y;
    if(!steers||!a)continue;
    const {x,z}=knuckle.position;
    steeringTyres.push({x:x*scale,z:z*scale,c:Math.cos(a),s:Math.sin(a),
      half:.15*scale,radius:radius*scale+1e-6});
  }
}
export function serviceCarAt(x,z,pad=.12){
  const {x:a,z:b,yaw}=civicVehicle;
  const dx=x-a,dz=z-b,c=Math.cos(yaw),s=Math.sin(yaw);
  const u=dx*c-dz*s,v=dx*s+dz*c;
  if(Math.abs(v)>=1.824+pad)return false;
  if(Math.abs(u)<.92+pad)return true;
  // Only turned wheels can protrude beyond the mirrors. Rotate into
  // each front wheel's own frame, leaving the parked passage untouched.
  for(const t of steeringTyres){
    const x=u-t.x,z=v-t.z;
    if(Math.abs(x*t.c-z*t.s)<t.half+pad&&Math.abs(x*t.s+z*t.c)<t.radius+pad)return true;
  }
  return false;
}
export const servicePost=[-44.544,-44.398,32.51,36.567];
// Public verandah along the glazed wall. The east end folds back to
// leave the neighbouring lookout panel in full view.
export const verandah=[[-41.187,37.853],[-39.427,37.853],[-36.913,37.853],[-35.151,37.238]];
// A screened rear entrance reaches its own room, never the public hall.
// These are illustrative island dimensions. No operational facility layout.
export const separateRoom=[-44.419,-42.506,28.431,31.837];
export const postX=(servicePost[0]+servicePost[1])/2;
export function civicOutsideBlocked(x,z){
  if(civic.shifted)[x,z]=civic.local(x,z);
  const [l,r,n,f]=separateRoom;
  if(x>l-.13&&x<r+.13&&z>n-.13&&z<f+.13)return true;
  if(verandah.some(([a,b])=>Math.abs(x-a)<.306&&Math.abs(z-b)<.306))return true;
  return serviceCarAt(x,z)||(Math.abs(x-postX)<.192&&servicePost.slice(2).some(v=>Math.abs(z-v)<.192));
}

// Local coordinates relative to the blue entrance. The public information
// desk, both original seats, permit-free access and door remain in place.
export const queueMachine=[-2.473,1.80,.702,.516];
export const crossingTable=[1.907,-1.877,1.845,.891];
export const reception=[-1.238,-1.274,2.542,.554];
export const attendantFoot=[reception[0]-.487,reception[1]-.666,.539,.582];
export const shelf=[-.467,-2.42,.881,.296];
export const waiting=[[2.37,-.31,.61,1.23],[2.37,1.07,.61,.82]];
export const column=.24;
export const dutyRoom={north:civic.footprint[2]-civic.origin[1],door:[-.029,.959],exit:[-5.194,-3.789]};
export const comms=[1.481,-4.898,2.457,.662];
export const locker=[-1.747,-5.643,2.091,.464];
export const equipmentBench=[-1.694,-3.146,2.136,.549];
export const extraFurniture=[queueMachine,crossingTable,attendantFoot,shelf,[-2.53,-2.25,.43,.43],
  comms,locker,equipmentBench,[comms[0]+.387,comms[1]-.657,.626,.509]];
const [ox,oz]=civic.origin;
export const civicRoutePoint=([x,z,...rest])=>[x+ox,z+oz,...rest];
export const dutyAnchors=[
  ['queue',queueMachine[0],1.352,queueMachine[1]],
  ['property',reception[0]+.71,1.27,reception[1]],
  ['crossing',crossingTable[0],1.071,crossingTable[1]],
  ['call',comms[0]-.219,1.251,comms[1]],
  ['dispatch',comms[0],2.225,dutyRoom.north+.271],
  ['vest',locker[0],1.38,locker[1]],
  ['kit',equipmentBench[0],1.181,equipmentBench[1]],
  ['departure',-3.425,.17,(dutyRoom.exit[0]+dutyRoom.exit[1])/2]
].map(([key,x,y,z])=>[key,x+ox,y,z+oz]);

// Share the original stopping points with the reading lens. Keep the
// side-door reading angle separate from the walking heading.
export const civicViews={
  crossing:civicRoutePoint([crossingTable[0]-.018,crossingTable[1]+1.805,-.014,-.138]),
  dispatch:civicRoutePoint([comms[0]-.317,comms[1]+1.538,-.196,.033]),
  exit:civicRoutePoint([-3.653,-3.426,2.851,-.182]),
  bay:[civicVehicle.x+1.349,civicVehicle.z+4.322,.341,-.127]
};

// Continue from a parked community service car, following the rear axle
// round the curb into the public lane. t -1..0 straight, 0..1 bend, then east.
export const carHome=Object.freeze({...civicVehicle});
export function civicDeparture(t){
  // Start turning before the mirror reaches the corner of the shuttle canopy.
  const axle=1.305*.819,r=3.122,start=37.219;
  if(t<=0)return {...carHome,z:carHome.z+(start+axle-carHome.z)*(t+1)};
  const theta=Math.PI*.5*Math.min(t,1);
  return {x:carHome.x+r*(1-Math.cos(theta))+axle*Math.sin(theta)+Math.max(0,t-1)*3.214,
    z:start+r*Math.sin(theta)+axle*Math.cos(theta),yaw:theta};
}
