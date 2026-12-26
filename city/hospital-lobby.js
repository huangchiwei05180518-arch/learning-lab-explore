// Original public health exhibit. The east and west wings open directly
// into the teaching lobby. All measurements here are fictitious game units.
import {admissions,scan,cot,body} from './architecture/health-collection.js';
import {teachingAccess,teachingInterior} from './architecture/teaching-wing.js';
import {clinic as site} from './architecture/sites.js';
import {fixture} from './architecture/fixtures.js';
import {contains} from './architecture/mall-plan.js';

const [l,r,n,f]=site.enclosure,[a,b]=site.door,half=Math.PI/2;
export const hospitalLobby=Object.freeze({
  x:site.position[0],z:site.position[1],entry:site.pose(site.entrances.hospital),
  left:l,right:r,back:n,front:f,opening:b,wall:.2,height:3.746,
  route:'從街道沿青綠線穿過正門，進衛教大廳看人體展示。'+(site.gallery?'從診間中間的後門走過花園，進身體展廊。':'')+'看完循金黃箭頭走原門回街道。',
  fallback:'這裡是衛教大廳的圖文備援，不提供 3D 步行。可直接操作原有人體模型。'
});

export const clinicWalls=[
  [l-.2,l,n-.2,f+.206],[r,r+.2,n-.2,f+.206],[l,site.gallery?-site.gallery.gap:r,n-.2,n],
  [l,a,f,f+.206],[b,r,f,f+.206],
  [-1.181,-1.031,n,-4.44],[1.031,1.181,n,-4.44],
  ...(site.gallery?[[site.gallery.gap,r,n-.2,n]]:[])
];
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
export const clinicPoints=[clinicDesk,torso,bed,imaging,wash,clinicSeats,chair];
export const porticoPiers=[-4.64,4.64].map(x=>[x,1.938]);
export function hospitalBlocked(x,z){
  const [u,v]=site.local(x,z);
  if(site.gallery&&teachingAccess(site.gallery,-u,-v)===false)return true;
  if(!site.within(x,z,site.base,.15))return false;
  return clinicWalls.some(w=>contains(u,v,w,.116))
    ||clinicPoints.some(d=>d.within(u,v,d.footprint,.117))
    ||porticoPiers.some(([x,z])=>Math.hypot(u-x,v-z)<.234);
}
export function hospitalAreaAt(x,z){
  if(site.within(x,z,site.enclosure))return '衛教大廳';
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
  if(site.within(x,z,site.enclosure))return true;
  const [u,v]=site.local(x,z);
  return teachingInterior(site.gallery,-u,-v);
}
