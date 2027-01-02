// Short classroom models. They do not issue commands to the flight or
// change the island weather. Distances are km unless the field says m.
import {signalTime} from './lunar-course.js';
import {horizonTest} from './station-physics.js';

const G=9.8;
const GM=398600.435507; // Earth GM in km³/s², JPL DE440
export function coast({cutoff,up}){
  const peak=cutoff+up*up/(2*G*1000);
  return {peak,answer:peak<100?0:peak<400?1:2};
}
export function cloud({wind,wait}){
  // A 400 m patch starts 1 km west of the launch point.
  const offset=wind*wait-1000;
  return {offset,answer:offset< -200?0:offset<=200?1:2};
}
export function tracking({height,speed}){
  const circular=Math.sqrt(GM/(6371+height));
  // The two instruments report to the same 0.01 km/s resolution.
  return {circular,answer:Math.sign(Math.round(speed*100)-Math.round(circular*100))+1};
}
export function echo({distance,limit}){
  const one=signalTime(distance)/1000;
  return {one,round:2*one,answer:+(2*one<=limit)};
}
export function sight({height,goal}){
  const {distance,degrees}=horizonTest({height,minute:0});
  return {distance,degrees,answer:+(goal<=distance)};
}
export function liftoff({thrust,mass}){
  // kN/t = m/s². The platform supports the vehicle until lift-off.
  const weight=mass*G,free=(thrust-weight)/mass;
  const zero=Math.abs(free)<1e-10;
  return {weight,accel:zero?0:Math.max(0,free),answer:zero?1:(free>0?2:0)};
}
export function supports({wind,lean}){
  // Crosswind (1.2 kg/m³, Cd=1, A=50 m²) and the load both act at
  // a fixed 9 m height. Compare moments about the downwind foot.
  const push=.5*1.2*50*wind**2/1000;
  const offset=9*Math.tan(lean*Math.PI/180);
  const arm=offset+9*push/100;
  return {push,offset,arm,answer:+(arm>=3)};
}
