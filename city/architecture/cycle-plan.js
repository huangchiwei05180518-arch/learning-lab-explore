import {harbour} from './sites.js';

// The rack is alongside the yellow lane. Keep the whole 2.10 m walking
// ribbon and the entrance between the portico columns clear.
const [x,z]=harbour.origin;
export const wheel=2.1;
export const rack={x:x-9.32,z:z+1.87,lane:z};
export const rackWalk=harbour.route({
  id:'cycle-rack',near:()=>true,via:[[x-3.7,z]],
  stops:[['走到腳踏車架',rack.x+2.89,z,Math.atan2(2.89,z-rack.z),-.235]]
});
export function cycleAccess(p){
  if(p.mode!=='walk'||p.flying||p.elevation||p.room)return '';
  const [a,b]=harbour.local(p.x,p.z),d=a-rack.x;
  if(d>=-1.49&&d<=3.13&&b>z-.97&&b<rack.z+1.32)return 'rack';
  return d>3.13&&a<x-.09&&Math.abs(b-z)<.98?'pier':'';
}
export function rackBlocked(x,z){
  const [a,b]=harbour.local(x,z);
  return Math.abs(a-rack.x)<1.08&&b>rack.z-.48&&b<rack.z+1.11;
}
