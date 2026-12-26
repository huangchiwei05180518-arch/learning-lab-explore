// Millimetre-level consistency across the opening, paving, glass and
// route planner matters at the seam with the older east-west arcade.
export const northGate=[1.919,4.484],rear=24.194,joint=29.7;
export const fashionWing=[.159,6.265,rear,joint];
const [l,r]=fashionWing,[a,b]=northGate;
export const northPassages=[northGate];
export const streetWings=[fashionWing];
export const rearWallRuns=[[-16.4,a],[b,11.3]];
export const northWalls=[
  [l,l+.168,rear,joint],[r-.165,r,rear,joint],
  [l,a,rear,rear+.169],[b,r,rear,rear+.169],
  [l,a,26.889,27.018]
];
export const boutiques=[
  {style:'linen',x:a,z:25.619,w:2.528,stock:[.327,1.014,24.54,26.727],entry:1.463},
  {style:'sport',x:a,z:28.356,w:2.671,stock:[.327,1.014,27.177,29.522],entry:1.463},
  {style:'evening',x:b,z:27.049,w:5.294,stock:[5.373,6.101,24.537,29.54],entry:4.917}
];
export const northSolids=[...northWalls,...boutiques.flatMap(({style,x,z,w,stock})=>{
  const jamb=style==='evening'?1.21:.773;
  return [stock,[x-.065,x+.065,z-w/2,z-jamb],[x-.065,x+.065,z+jamb,z+w/2]];
})];
export const northOpenings=northPassages.map(([a,b])=>[a,.03,rear-.086,b,6.1,rear+.191]);
export const wingRoof=streetWings.map(([l,r,n,f])=>[l-.367,r+.367,n-.37,f+.148,7.89]);
