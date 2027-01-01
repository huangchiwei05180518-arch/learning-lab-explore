// Z01 • public ground, island metres. Keep the park approaches (not a
// building or a passport destination) in the same frame as the plaza.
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
export const approaches=[
  {id:'park-west',x:-14.205,z:-4.12,name:'公園西口',color:0x17786d},
  {id:'park-east',x:14.205,z:-4.12,name:'公園東口',color:0xad552d},
  {id:'park-fork',x:0,z:-22.22,name:'北側分流',color:0x17786d}
];
// These are local map captions and two-faced physical markers only.
// They must never add destinations to the lesson or passport indexes.
export function vergeAt(x,z){
  if(z< -16&&Math.abs(x)<11.6&&z> -23.2)return approaches[2];
  if(z<2.1&&z>=-19&&Math.abs(x)>11.6&&Math.abs(x)<=16.05)return approaches[Number(x>0)];
}
export function fieldBlocked(x,z){
  if(z> -3||z< -23||Math.abs(x)>19)return false;
  return gauges.some(([u,v])=>Math.hypot(x-u,z-v)<.255)||
    (z< -12&&z> -15&&grove.some(([u,v])=>Math.hypot(x-u,z-v)<.32))||
    approaches.some(p=>Math.abs(x-p.x)<.856&&Math.abs(z-p.z)<.324);
}
export function fieldRoof(x,z){
  if(z> -3||z< -23||Math.abs(x)>20)return 0;
  for(const [u,v,h]of grove)if(Math.hypot(u-x,v-z)<h*.255+.12)return h*1.06;
  return approaches.some(p=>Math.abs(x-p.x)<.904&&Math.abs(z-p.z)<.324)?2.08:0;
}
