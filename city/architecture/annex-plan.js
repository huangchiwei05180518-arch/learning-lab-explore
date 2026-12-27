// Millimetre-level consistency across the opening, paving, glass and
// route planner matters at the seam with the older east-west arcade.
export const northGate=[1.919,4.484],rear=24.194,joint=29.7;
export const fashionWing=[.159,6.265,rear,joint];
export const diningWing=[fashionWing[1],10.613,rear,joint];
export const foodGate=[7.476,9.375];
const [l,r]=fashionWing,[a,b]=northGate;
const [west,east]=diningWing,[c,d]=foodGate;
export const table=[10.632,11.066,30.075,32.288];
export const stools=[30.669,31.721].map(z=>[9.891,10.378,z-.246,z+.246]);
export const kitchens=[
  {code:'jp',name:'日本壽司',x:c,z:28.34,side:1},
  {code:'it',name:'義大利披薩',x:d,z:28.34,side:-1},
  {code:'mx',name:'墨西哥玉米餅',x:c,z:25.684,side:1},
  {code:'in',name:'印度咖哩',x:d,z:25.684,side:-1}
];
export const northPassages=[northGate,foodGate];
export const streetWings=[fashionWing,diningWing];
// The uncovered paving at the T-junction belongs to the two north doors.
// Include the paving in residency only. It has no walls or flyover roof.
export const campusPaving=[l,east,rear-1.64,rear];
export const rearWallRuns=[[-16.4,a],[b,c],[d,11.3]];
export const northWalls=[
  [l,l+.168,rear,joint],[r-.165,r,rear,joint],
  [l,a,rear,rear+.169],[b,r,rear,rear+.169],
  [l,a,26.889,27.018],
  [west,west+.153,rear,joint],[east-.165,east,rear,joint],
  [west,c,rear,rear+.168],[d,east,rear,rear+.168]
];
export const boutiques=[
  {style:'linen',x:a,z:25.619,w:2.528,stock:[.327,1.014,24.54,26.727],entry:1.463},
  {style:'sport',x:a,z:28.356,w:2.671,stock:[.327,1.014,27.177,29.522],entry:1.463},
  {style:'evening',x:b,z:27.049,w:5.294,stock:[5.373,6.101,24.537,29.54],entry:4.917}
];
const counters=kitchens.map(({x,z,side})=>side===1?[west,x,z-1.316,z+1.316]:[x,east,z-1.316,z+1.316]);
export const northSolids=[...northWalls,...counters,table,...stools,...boutiques.flatMap(({style,x,z,w,stock})=>{
  const jamb=style==='evening'?1.21:.773;
  return [stock,[x-.065,x+.065,z-w/2,z-jamb],[x-.065,x+.065,z+jamb,z+w/2]];
})];
export const northOpenings=northPassages.map(([a,b])=>[a,.03,rear-.086,b,6.1,rear+.191]);
export const wingRoof=streetWings.map(([l,r,n,f])=>[l-.367,r+.367,n-.37,f+.148,7.89]);
