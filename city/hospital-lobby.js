import {teachingAccess,teachingInterior} from './architecture/teaching-wing.js';
import {admissions,scan,cot,body} from './architecture/health-collection.js';
import {hospitalPlan as plan} from './architecture/civic-landmarks/hospital-plan.js';
import {units} from './architecture/civic-landmarks/hospital-units.js';
import {transferBlocked,trolleyBlocked} from './architecture/civic-landmarks/clinic-bay.js';
import {clinic as site} from './architecture/sites.js';
import {fixture} from './architecture/fixtures.js';
import {contains} from './architecture/mall-plan.js';

const [l,r,n,f]=site.enclosure,[,b]=site.door,half=Math.PI/2;
export const hospitalLobby=Object.freeze({
  x:site.position[0],z:site.position[1],entry:site.pose(site.entrances.hospital),
  left:l,right:r,back:n,front:f,opening:b,wall:plan.wall,height:3.746,
  route:(plan.services?'在正門選「門診與急診」，可去西翼看診領藥或練習交班。':'')+'沿青綠線穿過兩道自動門，就能看人體展示。'+(site.gallery?'從診間中間的後門走過花園，進身體展廊。':'')+'看完循金黃箭頭走原門回街道。',
  fallback:'平面備援，可操作人體模型。'+(plan.services?'門診依序掛號、候診、看診、領藥。急診另有入口，依檢傷優先序交接。步行任務需要 3D。':'不提供 3D 步行。')
});

export const clinicWalls=plan.walls;
export const clinicDesk=fixture('admission',admissions,[-1.21,1.168,-.847,.396],{
  views:[[-.051,1.823,0,-.04]],actions:{checkIn:[-1.493,1.233,.161,1.981]},
  ports:{reception:[.45,1.198,.314],dispatch:[-.664,1.134,.122],call:[.037,2.267,-.42]}
});
export const torso=fixture('anatomy',body,[-.823,.823,-.472,.601],{
  views:[[0,2.085,0,-.154],[1.735,.209,1.47,-.116]],
  actions:{studyBody:[-1.86,1.975,-.568,2.281]},
  ports:{anatomy:[0,1.387,.141]}
});
export const bed=fixture('patient',cot,[-1.576,1.431,-.714,.611],{
  views:[[.302,1.976,.159,-.192],[-.582,1.932,.044,-.105]],
  actions:{tracing:[-1.612,.484,.586,2.281]},
  ports:{monitor:[-1.045,1.686,.057],transfer:[.303,.791,.464]}
});
export const imaging=fixture('film',scan,[-1.291,1.293,-.128,.492],{
  views:[[-.057,1.988,-.013,.005]],actions:{film:[-1.434,1.424,.411,2.333]},
  ports:{lightbox:[0,1.606,.147]}
});
export const wash=fixture('basin',[4.727,.108,-3.98,-half],[-.889,.874,-.167,.546],{
  views:[[.037,1.547,.012,-.104]],actions:{soap:[-1.018,1.116,.441,1.61]},
  ports:{sink:[0,1.119,.271]}
});
export const clinicSeats=fixture('waiting',[4.174,.108,-1.639,-half],[-1.101,1.153,-.422,.419],{
  views:[[-.113,2.147,.033,-.242]],ports:{wait:[0,.448,.151]}
});
export const chair=fixture('chair',[2.626,.108,.139,Math.PI],[-.529,.528,-.461,.681],{
  views:[[-.059,1.781,-.077,-.386]],actions:{wheelchair:[-.883,.888,.675,2.144]},
  ports:{chair:[0,.482,.113]}
});
const equipment=[clinicDesk,torso,bed,imaging,wash,clinicSeats,chair];
export const clinicPoints=[
  ...plan.hall.fixtures.map(key=>equipment.find(f=>f.id===key)),
  ...units.map(unit=>unit.device)
];
export const porticoPiers=plan.portico;
export function hospitalBlocked(x,z){
  const [u,v]=site.local(x,z);
  if(site.gallery&&teachingAccess(site.gallery,-u,-v)===false)return true;
  const care=plan.services;
  if(care&&contains(u,v,care.street,.15)){
    for(const {mount:[a,,b,yaw],shape} of care.rooms){
      const dir=yaw?-1:1;
      if(contains(dir*(u-a),dir*(v-b),shape,.117))return true;
    }
  }else if(!site.within(x,z,site.base??site.footprint,.15))return false;
  return transferBlocked(u,v)||trolleyBlocked(u,v)||clinicWalls.some(w=>contains(u,v,w,.116))
    ||clinicPoints.some(d=>d.within(u,v,d.footprint,.117))
    ||porticoPiers.some(([x,z])=>Math.hypot(u-x,v-z)<.234);
}
export function hospitalAreaAt(x,z){
  const point=site.local(x,z),unit=plan.space(...point);
  if(unit?.kind==='clinical'){
    return plan.services.rooms.find(r=>contains(...point,r.bounds))?.name||'西翼走道';
  }
  if(unit)return '衛教大廳';
  const e=site.gallery;
  if(!e)return '';
  const [u,v]=site.local(x,z);
  if(teachingInterior(e,-u,-v))return e.flags;
  // Include the thickness of both doorways in the garden label. The
  // open-air crossing stays outdoors for movement and lighting.
  const rearDoor=Math.abs(u)<e.gap&&v<=n&&v>=-e.rear;
  const frontDoor=Math.abs(u)<e.gate&&v<=-e.front&&v>=-e.front-e.lip;
  return rearDoor||frontDoor||contains(-u,-v,e.terrace)?'花園':'';
}
export function hospitalInteriorAt(x,z){
  const [u,v]=site.local(x,z);
  return !!plan.space(u,v)||teachingInterior(site.gallery,-u,-v);
}
