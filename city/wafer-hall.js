import {waferLab as site} from './architecture/sites.js';
import {galleryPlan,galleryRoom,galleryAccess} from './architecture/gallery-plan.js';
import {waferEquipmentBlocked,waferStationAt,waferStationById} from './architecture/wafer-plan.js';

export const waferPlan=galleryPlan(site);
export const waferHall=Object.freeze({
  ...galleryRoom(site),name:'晶圓學習館',
  summary:'沿青綠步道跨過正門。依地板的 1 到 8 操作小型教學產線，最後沿原門回街道。不是實際廠區。'
});
const {ax,az}=waferStationById.get('expose'),[x,z]=site.world(ax,az);
export const waferAnchor=Object.freeze({id:'wafer-lab',x,z});
export const waferNearby=(x,z)=>site.within(x,z,site.approach);
export const waferInteriorAt=(x,z)=>site.within(x,z,site.enclosure);
export function waferStage(x,z){
  if(waferInteriorAt(x,z))return waferStationAt(x,z)==='expose'?'observation':'hall';
  return waferNearby(x,z)?'approach':'';
}
export const waferWalkDecision=galleryAccess(site,waferEquipmentBlocked);
