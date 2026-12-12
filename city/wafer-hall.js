// Fictional public learning hall. No production dimensions, process recipe, or company identity.
import {buildWaferEquipment,waferEquipmentBlocked,waferStationAt} from './wafer-equipment.js?v=city-wafer-line-1-probe-compact-1';
export const waferPlan=Object.freeze({
  x:-8,left:-11.85,right:-4.15,front:45.40,back:50.66,
  doorHalf:1.13,wall:.18,centerZ:48.03,
  approachFrom:43.95,approachHalf:1.49,observationZ:47.45
});
const p=waferPlan;
export const waferHall=Object.freeze({
  id:'wafer-hall',name:'晶圓學習館',kind:'urban',districtGroup:'教學展館',
  x:p.x,z:p.centerZ,entry:[p.x,44.02,Math.PI,-.045],observations:[],
  fallbackPoster:'city/wafer-hall.svg',
  summary:'沿青綠步道跨過正門。依地板的 1 到 8 操作小型教學產線，最後沿原門回街道。不是實際廠區。'
});
export const waferAnchor=Object.freeze({id:'wafer-lab',x:p.x,z:p.observationZ});
const inRange=(n,a,b)=>n>=a&&n<=b;
export function waferNearby(x,z){
  return (inRange(z,p.approachFrom,p.front)&&Math.abs(x-p.x)<=p.approachHalf)
    || (inRange(z,p.front,p.back)&&inRange(x,p.left,p.right));
}
export function waferInteriorAt(x,z){
  return inRange(z,p.front+.13,p.back-.24)&&inRange(x,p.left+p.wall,p.right-p.wall);
}
export function waferStage(x,z){
  if(waferInteriorAt(x,z))return waferStationAt(x,z)==='expose'?'observation':'hall';
  return waferNearby(x,z)?'approach':'';
}
export function waferWalkDecision(x,z){
  if(z<p.approachFrom||z>p.back+.08||x<p.left-.08||x>p.right+.08)return null;
  const centered=Math.abs(x-p.x);
  if(z<p.front-.085)return centered<=p.approachHalf?true:null;
  if(z<=p.front+.13)return centered<p.doorHalf-.075;
  if(x<=p.left+p.wall+.06||x>=p.right-p.wall-.06)return false;
  if(z>=p.back-.235||waferEquipmentBlocked(x,z))return false;
  return true;
}
export function buildWaferHall(b,glass){
  const light=0xe9f1e9, wall=0xbfcdd0, base=0xbabec6, frame=0x263c49, teal=0x218980, amber=0xb87332;
  const panel=(c,l,r,y,h,z,d)=>b.box(c,(l+r)/2,y,z,r-l,h,d);
  panel(0xb1c1b8,p.x-p.approachHalf,p.x+p.approachHalf,.012,.026,(p.approachFrom+p.front)/2,p.front-p.approachFrom+.10);
  panel(base,p.left,p.right,.011,.028,p.centerZ,p.back-p.front);
  // Two flush strips guide both directions without adding a new interaction.
  for(const [s,c] of [[-1,teal],[1,amber]]){
    const x=p.x+s*.66;
    b.box(c,x,.032,45.42,.095,.012,2.48);
    b.box(c,x,.033,46.72,.095,.012,.31);
  }
  // Segmented facade leaves a genuinely empty opening between x±doorHalf.
  for(const [l,r] of [[p.left,p.x-p.doorHalf],[p.x+p.doorHalf,p.right]]){
    panel(light,l,r,1.45,2.90,p.front,p.wall);
    panel(frame,l+.18,r-.18,1.60,1.12,p.front-.10,.045);
    glass(0x8dcabd,(l+r)/2,1.6,p.front-.127,r-l-.40,.91,.027);
    panel(teal,l+.18,r-.18,.58,.08,p.front-.132,.04);
  }
  for(const x of [p.x-p.doorHalf-.048,p.x+p.doorHalf+.048])b.box(frame,x,1.20,p.front-.035,.095,2.40,.22);
  panel(teal,p.left,p.right,2.70,.44,p.front-.065,.28);
  // Draw a neutral wafer-shaped emblem over the entrance instead of a company brand.
  b.rod(0xeef4e8,p.x,2.71,p.front-.223,.275,.04,.275,Math.PI/2);
  b.box(frame,p.x,2.71,p.front-.250,.125,.018,.024);
  for(const x of [p.left+p.wall/2,p.right-p.wall/2])
    b.box(wall,x,1.45,p.centerZ,p.wall,2.90,p.back-p.front);
  panel(frame,p.left,p.right,1.43,2.86,p.back-.08,.16);
  panel(wall,p.left-.068,p.right+.068,2.99,.16,p.centerZ,p.back-p.front+.13);
  for(const z of [46.08,47.40,48.83,50.20])panel(0xffffff,p.left+.37,p.right-.37,2.84,.078,z,.24);
  b.box(teal,p.x,.037,waferAnchor.z,.41,.014,.36);
  buildWaferEquipment(b);
}
