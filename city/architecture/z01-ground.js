// Z01 • public ground, island metres. Keep the park approaches (not a
// building or a passport destination) in the same frame as the plaza.
import {lots} from './reserves.js';
import {postOffice,postWalk,postOfficeBlocked,postOfficeRoof} from './post-office-plan.js';
export {postOffice,postWalk,postOfficeBlocked,postOfficeRoof};
const clip=v=>Math.min(1,Math.max(0,v));
export const rise=(x,z)=>{
  if(z< -16&&z>=-45&&x>=-41&&x<=16){
    // Keep the hospital garden level. Drain the north bank into the
    // planted strip, tapering to the existing sports and natural terrain.
    const east=clip((x+19)/5);
    const north=Math.max(0,-19-z)*(1-east)+Math.max(0,-16.5-z)*east;
    return north*.019*clip(Math.min((x+41)/7,(16-x)/5));
  }
  // No change to the station platform, apron or public kerb. The
  // service land beyond them falls gently toward the south basin.
  if(z>71&&z<=96&&x>=-65&&x<=-43.5)return -.006*(z-71);
  return 0;
};
// Vertex breaks for the visible triangles. Do not span the station deck,
// hospital or the underground metro openings with a second flat floor.
export const earth=[
  [[-41,-34,-19,-14,11,16],[-45,-32,-24,-19,-16.5,-16]],
  [[-41,-17],[-16,-14.85]],
  [[-61.25,-51.5,-46,-43.5],[45,52,71]],
  [[-65,-61.25,-51.5,-43.5],[71,96]]
];
export const westGround=(x,z)=>z>=45&&z<=96&&x<=-43.5&&x>=(z>=71?-65:-61.25);
export const northGround=(x,z)=>z< -11&&z>=-45&&x>=-41&&x<=16;
// Same order and coordinates as the original trees in world.js.
export const grove=[-18,-15,-11,-7,-4,0,4,7,11,15,18].map((x,i)=>[x,-13.1-i%2*.6,3.4+(i%3)*.65,i%2]);
export const fork=[0,-18.5];
export const northWalk=[
  [-15.45,7.6],[-15.45,-7.9],[-14.8,-10.25],[-14.8,-11],[-13.72,-13.7],[-12.8,-17.5],
  [-.2,-18.5],fork,[.2,-18.5],[13.8,-17.5],[13.72,-13.7],[14.8,-11],[14.8,-10.25],[15.45,-7.9],[15.45,7.6]
];
export const gauges=[-1,1].flatMap(side=>[-6.7,-10.32,-15.73].map(z=>
  [side*(z< -14?12.23:z< -9?13.55:14.23),z]));
// The loading box and walkable apron share the approved parcel. W is
// [west,north,east,south]. A block uses [left,right,nearZ,farZ].
const [west,north,east,south]=lots.W;
export const tower={
  id:'water-tower',name:'北側水塔',color:0x136a90,
  bounds:[west,east,north,south],x:west+2,z:south-3.56,r:1.44,top:6.7,
  axis:east-1.55,entrance:south,service:south-2.24,desk:south-3.76,outlet:.88
};
const {axis,entrance,service,desk}=tower;
export const bollards=[axis-1.03,axis+1.03];
export const waterWalk=[
  northWalk[5],[-17.35,-18.5],[-19.82,-19.47],[-21.46,-19.54],[-21.46,-23.45],
  [-22.35,-24.27],[axis+1.09,-24.27],[axis,-25.38],[axis,entrance+.82],[axis,entrance],[axis,service]
];
// Mark the back of the apron with a planted service strip. A person can
// walk behind the instrument, without crossing its low edging.
export const waterBed={x:axis,z:north+.473,w:2.61,d:.816,h:3.14};
const junction={id:'water-path',name:'水塔步道',x:-13.27,z:-20.06,color:tower.color,
  note:'沿藍邊往西繞過醫院，走到水塔。'};
const yard={...tower,x:axis-1.61,z:entrance+.5,note:'走過一對銅環短柱，找指針表。'};
export const approaches=[
  {id:'park-west',x:-14.205,z:-4.12,name:'公園西口',color:0x17786d},
  {id:'park-east',x:14.205,z:-4.12,name:'公園東口',color:0xad552d},
  {id:'park-fork',x:0,z:-22.22,name:'北側分流',color:0x17786d},junction,yard
];
const postYard={id:postOffice.id,name:postOffice.name,color:postOffice.color,
  x:postOffice.position[0],z:postOffice.position[1]+postOffice.front+1.45,
  note:'南門外有郵筒與自助取件櫃，進廳可抽號、秤重、買郵票與分揀交接。'};
function nearWaterWalk(x,z,margin){
  for(let i=1;i<waterWalk.length;i++){
    const [a,b]=waterWalk[i-1],[c,d]=waterWalk[i],dx=c-a,dz=d-b;
    const t=clip(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz));
    if(Math.hypot(x-a-t*dx,z-b-t*dz)<=margin)return true;
  }
  return false;
}
// These are local map captions and two-faced physical markers only.
// They must never add destinations to the lesson or passport indexes.
export function vergeAt(x,z){
  if(!nearWaterWalk(x,z,.85)&&
    ((x>=-19.4&&x<=-13.4&&z>=-29.4&&z<=-20.1)||(x>=-17.55&&x<=-15.25&&z>=-20.1&&z<=-19.2)))
    return postYard;
  if(x< -11.6&&z< -16.62){
    if(x>west-.5&&x<east+1.4&&z>=north-.45&&z<entrance+3.1)return yard;
    if(Math.abs(x-junction.x)<1.21&&Math.abs(z-junction.z)<1.49)return junction;
    if(x>axis-1.5&&x< -11.85&&z> -27.62&&
      waterWalk.slice(1).some(([u,v],i)=>{
        const [a,b]=waterWalk[i];
        return x>=Math.min(u,a)-.94&&x<=Math.max(u,a)+.94&&z>=Math.min(v,b)-.94&&z<=Math.max(v,b)+.94;
      }))return junction;
  }
  if(z< -16&&Math.abs(x)<11.6&&z> -23.2)return approaches[2];
  if(z<2.1&&z>=-19&&Math.abs(x)>11.6&&Math.abs(x)<=16.05)return approaches[Number(x>0)];
}
const byBed=(x,z)=>Math.abs(x-waterBed.x)<waterBed.w/2+.2&&Math.abs(z-waterBed.z)<waterBed.d/2+.2;
const atPost=(x,z)=>bollards.some(u=>(x-u)**2+(z-entrance)**2<.32**2);
const atDesk=(x,z)=>Math.abs(x-axis)<.88&&z>desk-.53&&z<desk+1.08;
export function towerBlocked(x,z){
  return (x-tower.x)**2+(z-tower.z)**2<1.49**2||
    atPost(x,z)||atDesk(x,z)||byBed(x,z);
}
export function fieldBlocked(x,z){
  if(postOfficeBlocked(x,z))return true;
  if(z< -26&&x<east+1)return towerBlocked(x,z)||
    (Math.abs(x-yard.x)<.856&&Math.abs(z-yard.z)<.324);
  if(z> -3||z< -23||Math.abs(x)>19)return false;
  return gauges.some(([u,v])=>Math.hypot(x-u,z-v)<.255)||
    (z< -12&&z> -15&&grove.some(([u,v])=>Math.hypot(x-u,z-v)<.32))||
    approaches.some(p=>Math.abs(x-p.x)<.856&&Math.abs(z-p.z)<.324);
}
export function fieldRoof(x,z){
  const postTop=postOfficeRoof(x,z);
  if(postTop)return postTop;
  if(x<east+1&&z< -26){
    if((x-tower.x)**2+(z-tower.z)**2<(tower.r+.23)**2)return tower.top;
    if(byBed(x,z))return waterBed.h;
    if(atDesk(x,z))return 2.08;
    if(atPost(x,z))return 1.99;
    if(Math.abs(x-yard.x)<.904&&Math.abs(z-yard.z)<.324)return 2.08+rise(yard.x,yard.z);
    return 0;
  }
  if(z> -3||z< -23||Math.abs(x)>20)return 0;
  for(const [u,v,h]of grove)if(Math.hypot(u-x,v-z)<h*.255+.12)return h*1.06;
  return approaches.some(p=>Math.abs(x-p.x)<.904&&Math.abs(z-p.z)<.324)?2.08:0;
}
