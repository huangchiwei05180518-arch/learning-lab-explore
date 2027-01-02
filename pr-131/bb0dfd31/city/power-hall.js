// Original fictional teaching exhibit. No real service routes or scale.
import {inGarden,rainAddress} from './architecture/rain-plan.js';
import {gridEquipment,facultyDesk} from './architecture/power-collection.js';
import {teachingNear,teachingInterior,sideEntry} from './architecture/teaching-wing.js';
import {gridHall as site} from './architecture/sites.js';
import {galleryRoom,galleryAccess,galleryPlan} from './architecture/gallery-plan.js';
import {fixture} from './architecture/fixtures.js';
import {stages} from './power/embed/power-model.mjs';

const p=galleryPlan(site);
export const powerPlan=p;
export const powerHall=Object.freeze({
  ...galleryRoom(site),name:'電力教學站',
  summary:'從市政街進站，沿燈形標記看電力展示。'+(site.extension?'從後門經休息廊到綠坡展廊，再循原路回街。':'')+'本站為虛構教學設施。'
});
const west=site.extension?.sideDoor;
export const rainGate=west&&{...rainAddress,entry:site.pose(west.entry)};
const [x,z]=site.world(p.x,p.observationZ);
export const powerAnchor=Object.freeze({id:'power-lab',x,z,radius:.78*site.scale});
export const powerBenches=stages.map(({id,label})=>{
  const [x,z,yaw]=gridEquipment[id];
  const bench=fixture(id,[x,0,z,yaw],[-.954,.954,-.491,.521],{
    views:[[0,1.715,0,-.121]],ports:{[id]:[0,1.146,.315]}
  });
  return {...bench,label};
});
export const briefing=fixture('faculty',[facultyDesk[0],0,...facultyDesk.slice(1)],[-.583,.593,-.491,.562],{
  views:[[0,1.588,0,-.146]],ports:{orientation:[0,1.197,.312],assignment:[.314,1.19,.2]}
});
export function powerIndex(x,z){
  const [u,v]=site.local(x,z);
  return powerBenches.findIndex(b=>b.within(u,v,[-.973,.973,.492,2.011]));
}
export const powerNearby=(x,z)=>site.within(x,z,site.approach)||teachingNear(site.extension,...site.local(x,z));
export const powerInteriorAt=(x,z)=>site.within(x,z,site.enclosure)||teachingInterior(site.extension,...site.local(x,z));
export function powerStage(x,z){
  const [u,v]=site.local(x,z);
  if(teachingInterior(site.extension,u,v))return 'gallery';
  if(sideEntry(site.extension,u,v))return 'sideDoor';
  if(inGarden(site.extension?.garden,u,v))return 'roofGarden';
  if(site.within(x,z,site.enclosure)){
    const atMark=Math.hypot(x-powerAnchor.x,z-powerAnchor.z)<=powerAnchor.radius;
    return atMark||powerIndex(x,z)>=0?'observation':'hall';
  }
  return powerNearby(x,z)?'approach':'';
}
const benches=[...powerBenches,briefing];
export const powerWalkDecision=galleryAccess(site,(u,v)=>benches.some(b=>b.within(u,v,b.footprint,.112)));
