// Staffed entrance. The desk, one line of turnstiles and two rails close the
// foyer, so every way into the hall passes a card reader. Lanes are 1.09 m
// clear between their cabinets.
const pitch=1.3,line=25.2,body=.13,reach=.65;
export const turnstile={
  z:line,lanes:[-pitch,0,pitch],stop:[0,26.62],inner:[0,23.5],
  posts:[-1.5,-.5,.5,1.5].map(i=>[i*pitch-body,i*pitch+body,line-reach,line+reach]),
  rails:[[-16.2,-10.1,line-.07,line+.07],[-5.4,-1.5*pitch-body,line-.07,line+.07],
    [1.5*pitch+body,3.82,line-.07,line+.07],[3.68,3.82,line,29.2]]
};
// Each pair of flaps retracts for a swiped card at its own reader. From the
// hall it always opens, so nobody can be shut in.
const flap=line+.24,front=line+reach+.2;
export const gateSensor=x=>[x-pitch/2,x+pitch/2,line-1.75,line+1.75];
export const gateExit=x=>[x-pitch/2,x+pitch/2,line-1.75,flap-.01];
export const atGate=(x,z)=>Math.abs(x)<1.5*pitch&&z>line-1.75&&z<27.05;
export const inFoyer=(x,z)=>z>=line&&x<=turnstile.rails.at(-1)[1];
// Stop a body at the mouth of the lane, where the shut flaps are in sight.
// A visitor on the way out who turns round inside it meets the flaps.
export const entersHall=(z,to)=>[front,flap,line].some(h=>z>=h&&to<h);
// Local equipment positions shared by the 1F renderer, walking bounds and shift.
export const courtside = {
  // desk, rear board and flanking low team benches
  desk:[12.64,13.78,-2.13,2.13], board:[17.32,17.64,-4.10,4.10],
  bench:[12.89,13.95,3.34,9.44],
  test:[9.84,0], lane:11.659, row:2, seat:7, count:10
};
export const rinseBay = {
  // Shower partitions run perpendicular to the former glazed exterior.
  start:25.45, width:2.42, count:3, front:25.15, back:28.68,
  // Cabinets and approach use the same positions as the current public locker.
  cabinet:[30.04,32.01,15.57,19.77], bench:[29.46,30.03,15.97,19.53],
  screen:[31.95,32.13,14.35,20.02], returnWall:[25.45,32.71,28.68,29.1]
};
export function viewPoint(s){
  const x=-s.front-(courtside.row-1)*s.depth;
  const z=s.aisle+(s.end-s.aisle)*(courtside.seat-.5)/courtside.count;
  return [x-.48,z,courtside.row*s.rise];
}
export const rinsePoint=[rinseBay.start+rinseBay.width*1.5,rinseBay.front+.51];

// All public approaches share the same folded, step-free passage. The two
// ends of the shower aisle turn around the tiled screen, not through a bay.
// Local coordinates are reused for the walls, walking sweeps, trim and tour.
export const changing={
  top:3.58, lintel:{y:2.71,height:.482}, inset:.69,
  entry:[18,21], deck:[24.5,14], locker:[26.858,17.566],
  // The last two faces close the clerestory below the fixed service ceiling.
  walls:[
    [20.87,21.05,14.26,22.98], [22.82,22.98,22.26,29.29],
    [24.6,31.3,22.28,22.46],
    [23.74,23.92,14.18,19.57], [25.82,26,14.18,19.57],
    [21.94,23.92,14.12,14.34], [25.82,27.1,14.12,14.34],
    [33.52,33.8,14.08,29.38], [17.8,33.8,29.17,29.39]
  ]
};
const [elbow,fold,shield,left,right]=changing.walls;
const middle=(a,b)=>(a+b)*.5;
const first=middle(18.36,elbow[0]),second=middle(elbow[1],fold[0]);
// Keep the walking line centred against the far end of the cabinet as
// well as the two rinse piers. Leave room to turn with a held touch key.
const cross=middle(Math.max(left[3],rinseBay.screen[3]),shield[2]);
const neck=middle(fold[1],shield[0]),bend=middle(shield[1],changing.walls.at(-2)[0]);
const point=middle(left[1],right[0]),service=middle(shield[3],rinseBay.front);
// From the turnstiles, behind the practice bays and clear of the end line.
export const concourse=19.6;
export const dryApproach=[turnstile.inner,[0,concourse],[16.44,concourse],[16.44,changing.entry[1]]];
export const hallTurns=[
  [first,changing.entry[1]],[first,24.31],[second,24.31],[second,cross]
];
export const poolTurns=[[point,cross],[point,left[3]-1],[point,15.01]];
export const cabinetTurn=[changing.locker[0],cross];
export const showerTurns=[cabinetTurn,[bend,cross],[bend,service],[rinsePoint[0],service]];
export const returnTurns=[[neck,service],[neck,cross]];
// Side cubicles need their own approach to the shared aisle. Cutting across
// to the centre cubicle would clip the privacy partitions.
export const showerExits=Array.from({length:rinseBay.count},(_,i)=>
  [rinseBay.start+rinseBay.width*(i+.5),service]
).filter(([x])=>Math.abs(x-rinsePoint[0])>.01);
export const footBath=[left[1],right[0],15.62,17.64];

export const rinseSensor=[footBath[0],footBath[1],footBath[2]-.83,footBath[3]+.83];
export const waterSwitch=i=>i===Math.floor(rinseBay.count/2)?'shower':'shower'+i;
export const teamSeats=[-1,1].map(side=>{
  const [l,r,n,f]=courtside.bench;
  return [l,r,side>0?n:-f,side>0?f:-n];
});
export const screens=Array.from({length:rinseBay.count+1},(_,i)=>{
  const x=rinseBay.start+rinseBay.width*i;
  return [x-.06,x+.06,rinseBay.front,rinseBay.back];
});
export const courtGear=[courtside.desk,courtside.board,...teamSeats];
export const changingGear=[rinseBay.cabinet,rinseBay.bench,rinseBay.screen,rinseBay.returnWall,...screens,...changing.walls];
export const rinseArea=[rinseBay.start,rinseBay.start+rinseBay.count*rinseBay.width,rinseBay.front,rinseBay.back];
export const changingEntrance=(x,z)=>x>changing.entry[0]-2.09&&x<=changing.entry[0]&&Math.abs(z-changing.entry[1])<1.48;
export function courtsideName(x,z){
  if(changingEntrance(x,z))return '更衣入口';
  if(atGate(x,z))return '刷卡閘門';
  if(x>rinseSensor[0]&&x<rinseSensor[1]&&z>rinseSensor[2]&&z<rinseSensor[3])return '感應沖身';
  if(x>=rinseArea[0]&&x<=rinseArea[1]&&z>=rinseArea[2]&&z<=rinseArea[3])return '淋浴間';
  if(x<9||x>courtside.board[0])return '';
  if(Math.abs(z)<=courtside.desk[3]+.27)return '記分臺';
  if(Math.abs(z)>=courtside.bench[2]&&Math.abs(z)<=courtside.bench[3])return '球員席';
  return '';
}
