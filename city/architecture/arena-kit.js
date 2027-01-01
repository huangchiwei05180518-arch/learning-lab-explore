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
  screen:[31.95,32.13,14.35,20.42], returnWall:[25.45,32.71,28.68,29.1],
  turning:[24.46,22.37]
};
export function viewPoint(s){
  const x=-s.front-(courtside.row-1)*s.depth;
  const z=s.aisle+(s.end-s.aisle)*(courtside.seat-.5)/courtside.count;
  return [x-.48,z,courtside.row*s.rise];
}
export const rinsePoint=[rinseBay.start+rinseBay.width*1.5,rinseBay.front+.51];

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
export const changingGear=[rinseBay.cabinet,rinseBay.bench,rinseBay.screen,rinseBay.returnWall,...screens];
export const rinseArea=[rinseBay.start,rinseBay.start+rinseBay.count*rinseBay.width,rinseBay.front,rinseBay.back];
export function courtsideName(x,z){
  if(x>=rinseArea[0]&&x<=rinseArea[1]&&z>=rinseArea[2]&&z<=rinseArea[3])return '淋浴間';
  if(x<9||x>courtside.board[0])return '';
  if(Math.abs(z)<=courtside.desk[3]+.27)return '記分臺';
  if(Math.abs(z)>=courtside.bench[2]&&Math.abs(z)<=courtside.bench[3])return '球員席';
  return '';
}
