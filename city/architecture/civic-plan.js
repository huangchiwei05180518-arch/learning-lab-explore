// Geometry shared by walking, the street model and the future driving rig.
import {civic} from './sites.js';

export const civicVehicle={x:-43.112,z:34.556,yaw:0};
export function serviceCarAt(x,z,pad=.12){
  const {x:a,z:b,yaw}=civicVehicle;
  const dx=x-a,dz=z-b,c=Math.cos(yaw),s=Math.sin(yaw);
  return Math.abs(dx*c-dz*s)<.92+pad&&Math.abs(dx*s+dz*c)<1.824+pad;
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

// Continue from a parked community service car, following the rear axle
// round the curb into the public lane. t -1..0 straight, 0..1 bend, then east.
export const carHome=Object.freeze({...civicVehicle});
export function civicDeparture(t){
  const axle=1.305*.819,r=3.122,start=37.826;
  if(t<=0)return {...carHome,z:carHome.z+(start+axle-carHome.z)*(t+1)};
  const theta=Math.PI*.5*Math.min(t,1);
  return {x:carHome.x+r*(1-Math.cos(theta))+axle*Math.sin(theta)+Math.max(0,t-1)*3.214,
    z:start+r*Math.sin(theta)+axle*Math.cos(theta),yaw:theta};
}
