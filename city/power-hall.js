// Original fictional teaching exhibit. No real service routes or scale.
import {gridHall as site} from './architecture/sites.js';
import {galleryRoom,galleryAccess,galleryPlan} from './architecture/gallery-plan.js';
import {fixture} from './architecture/fixtures.js';
import {stages} from './power/embed/power-model.mjs';

const p=galleryPlan(site),half=Math.PI/2;
export const powerPlan=p;
export const powerHall=Object.freeze({
  ...galleryRoom(site),name:'電力教學站',
  summary:'從市政街穿門進站，走到燈形標記前看電力展示，再走原門回街。這是虛構教學站，不是實際電力設施。'
});
const [x,z]=site.world(p.x,p.observationZ);
export const powerAnchor=Object.freeze({id:'power-lab',x,z,radius:.78*site.scale});
export const powerBenches=[
  [8.166,46.694,-half],[8.166,49.118,-half],[5.25,49.917,Math.PI],
  [2.33,49.118,half],[2.33,46.694,half]
].map(([x,z,yaw],i)=>{
  const {id,label}=stages[i];
  const bench=fixture(id,[x,0,z,yaw],[-.954,.954,-.491,.521],{
    views:[[0,1.715,0,-.121]],ports:{[id]:[0,1.146,.315]}
  });
  return {...bench,label};
});
export const briefing=fixture('faculty',[6.937,0,50.017,Math.PI],[-.583,.593,-.491,.562],{
  views:[[0,1.588,0,-.146]],ports:{orientation:[0,1.197,.312],assignment:[.314,1.19,.2]}
});
export function powerIndex(x,z){
  const [u,v]=site.local(x,z);
  return powerBenches.findIndex(b=>b.within(u,v,[-.973,.973,.492,2.011]));
}
export const powerNearby=(x,z)=>site.within(x,z,site.approach);
export const powerInteriorAt=(x,z)=>site.within(x,z,site.enclosure);
export function powerStage(x,z){
  if(powerInteriorAt(x,z)){
    const atMark=Math.hypot(x-powerAnchor.x,z-powerAnchor.z)<=powerAnchor.radius;
    return atMark||powerIndex(x,z)>=0?'observation':'hall';
  }
  return powerNearby(x,z)?'approach':'';
}
const benches=[...powerBenches,briefing];
export const powerWalkDecision=galleryAccess(site,(u,v)=>benches.some(b=>b.within(u,v,b.footprint,.112)));
