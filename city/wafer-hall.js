import {teachingNear,teachingInterior} from './architecture/teaching-wing.js';
import {waferLab as site} from './architecture/sites.js';
import {galleryPlan,galleryRoom,galleryAccess} from './architecture/gallery-plan.js';
import {waferEquipmentBlocked,waferStationAt,waferStationById,gownRack} from './architecture/wafer-plan.js';

export const waferPlan=galleryPlan(site);
export const waferHall=Object.freeze({
  ...galleryRoom(site),name:'晶圓學習館',
  summary:'到門邊換無塵衣，循青綠線進館操作八座機台，終測後挑戰良率。'+(site.extension?'從後門穿過休息廊，到潔淨展廊看晶圓怎麼運送。':'')+'本館是教學模型。'
});
const {ax,az}=waferStationById.get('expose'),[x,z]=site.world(ax,az);
export const waferAnchor=Object.freeze({id:'wafer-lab',x,z});
export const waferNearby=(x,z)=>site.within(x,z,site.approach)||teachingNear(site.extension,...site.local(x,z));
export const waferInteriorAt=(x,z)=>site.within(x,z,site.enclosure)||teachingInterior(site.extension,...site.local(x,z));
export function waferStage(x,z){
  if(waferInteriorAt(x,z))return waferStationAt(x,z)==='expose'?'observation':'hall';
  return waferNearby(x,z)?'approach':'';
}
const aisle=galleryAccess(site,waferEquipmentBlocked);
export const waferWalkDecision=(x,z)=>gownRack.within(...site.local(x,z),gownRack.footprint,.092)?false:aisle(x,z);
