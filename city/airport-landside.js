// Public display only. All dimensions are in the island's fictional airfield.
import {airfield as site,parkedAt} from './architecture/sites.js';
import {fixture} from './architecture/fixtures.js';
import {aviationWing,aviationAccess} from './architecture/air-plan.js';
import {airPlan,partitions,laneEdges,checkPlane} from './architecture/air-zones.js';

const half=Math.PI/2;
const [l,r,n,f]=site.terminal,[a,b]=site.door;
export const landsidePlan=Object.freeze({
  cx:(a+b)/2,left:l-.1,right:r+.1,front:n-.1,doorZ:site.front,doorHalf:(b-a)/2,rear:site.envelope[3]
});
const p=landsidePlan;
const e=site.gallery;
export const airportWalls=[
  [l,a,n,63.37],[b,r,n,63.37],[l,-41.47,63.37,p.rear],
  [-33.42,r,63.37,p.rear],
  ...(e?[[l,e.a,p.rear,f],[e.b,r,p.rear,f],...e.cheeks,...e.walls]:[[l,r,p.rear,f]])
];
export const airSeats=[-1,1].map(side=>[p.cx+side*2.6,65.422]);
// The rain garden belongs to the western seating bay. Its solid rim,
// planted edge, skylight and water all follow this point in the site plan.
export const rainBasin=Object.freeze({x:airSeats[0][0]+1.347,z:airSeats[0][1],rx:.384,rz:.466});
export const airCounter=fixture('airDesk',[-40.647,.097,68.258,half],[-1.29,1.29,-.902,.443],{
  // Centre the ticket and the full suspended sign in a portrait camera.
  views:[[0,2.257,0,.043]],actions:{airDesk:[-1.189,1.431,.433,2.403]},
  ports:{reception:[0,1.304,.222],call:[.633,1.192,.214]}
});
export const airBelt=fixture('airBelt',[-34.143,.097,68.264,-half],[-1.292,1.292,-.73,.421],{
  views:[[.061,1.921,-.043,-.052]],actions:{airBelt:[-1.284,1.324,.4,2.113]},
  ports:{weigh:[-.637,.71,.02],transfer:[.897,.731,.012]}
});
export const airBoard=fixture('airBoard',[p.cx,.097,69.208,Math.PI],[-1.022,1.022,-.107,.091],{
  views:[[0,2.982,0,.201]],actions:{airBoard:[-1.061,1.061,.29,3.331]},
  ports:{dispatch:[0,2.169,.102]}
});
// The full-size cabin cross section is on the pedestrian plaza. Its open
// ends and level aisle are independent of the aircraft across the apron.
export const section=fixture('cabin',[-24.823,.09,60.077,Math.PI],[-2.419,2.419,-2.733,2.733],{
  views:[[.011,4.348,0,.275],[-.117,.813,-.917,.223],[-.037,-2.186,-.09,-.057]],
  actions:{cabinBin:[-.729,.719,-1.865,1.907]},ports:{stow:[1.41,2.151,-.471]}
});
export const sectionRows=[-1.33,.089,1.499];
export const vehicles={
  car:{y:.053,x:-39.321,z:58.626,yaw:Math.PI,width:1.92,length:3.634},
  scooter:{y:.053,x:-41.325,z:58.943,yaw:Math.PI,width:1.01,length:2.25},
  plane:{x:-25.573,z:70.65,yaw:Math.PI,width:9.94,length:10.73},
  tug:{y:.053,x:-30.145,z:64.18,yaw:half,width:1.289,length:2.87},
  dolly:{y:.053,x:-32.134,z:64.18,yaw:half,width:1.045,length:1.386}
};
export const apron={x:-26.227,z:69.263,width:14.332,length:13.879,sock:[-30.977,75.818]};
export const airPoles=[[-34.097,56.186],[-32.744,60.75],[-32.106,69.904]];
export function landsideIndoor(x,z){
  if(site.within(x,z,site.envelope))return true;
  return !!e&&(site.within(x,z,e.link)||site.within(x,z,e.hall));
}
const desks=[airCounter,airBelt,airBoard];
export function landsideDecision(x,z){
  const onApron=site.within(x,z,site.footprint);
  if(site.shifted)[x,z]=site.local(x,z);
  if(aviationWing(e,x,z))return aviationAccess(e,x,z);
  if(!onApron)return null;
  if(x>p.left&&x<p.right&&z>p.front&&z<f+.1){
    if(z<=63.37)return Math.abs(x-p.cx)<p.doorHalf-.089;
    if(x<=site.envelope[0]||x>=site.envelope[1]||z>=p.rear)return false;
    const {x:bx,z:bz,rx,rz}=rainBasin;
    if(((x-bx)/(rx+.111))**2+((z-bz)/(rz+.111))**2<=1)return false;
    if(z>=69.184){
      if(partitions.some(([l,r,n,f])=>x>=l-.117&&x<=r+.117&&z>=n-.117&&z<=f+.117))return false;
      if(Math.abs(z-checkPlane)<.279&&laneEdges.some(u=>Math.abs(x-u)<.183))return false;
    }
    if(airPlan.blocked(x,z))return false;
    return !airSeats.some(([u,v])=>Math.abs(x-u)<1.038&&Math.abs(z-v)<.518)
      &&!desks.some(d=>d.within(x,z,d.footprint,.11));
  }
  if(section.within(x,z,section.footprint,.099)){
    const [u,v]=section.local(x,z);
    if(Math.abs(u)>2.113)return false;
    if(Math.abs(u)>.635&&sectionRows.some(row=>Math.abs(v-row)<.543))return false;
  }
  for(const car of Object.values(vehicles))if(parkedAt(car,x,z))return false;
  if(Math.hypot(x-apron.sock[0],z-apron.sock[1])<.291)return false;
  return !airPoles.some(([u,v])=>Math.abs(x-u)<.191&&Math.abs(z-v)<.191);
}
