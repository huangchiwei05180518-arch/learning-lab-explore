// A visitable planted roof above the trial cistern. All coordinates are in
// the power workshop frame. The west approach and all three exhibit IDs stay.
export function rainGarden(e,bay,aisle){
  const x=e.hall[1],z=bay.z,g=e.sideDoor.g;
  const turn=1.59,foot=2.88,crown=10.43,rise=1.68,end=13.38;
  const North=aisle-z-1.09;
  const box=(l,r,n,s)=>[x+l,x+r,z+n,z+s];
  const [width,depth]=bay.work.size;
  const mini=box(turn-width/2-.091,turn+width/2+.091,1.278,1.45+depth);
  const bed=box(foot,7.46,North,-4.46);
  const tray=box(foot,end,-4.46,-1.062);
  const rail=box(foot,end,1.062,1.475);
  const barrier=box(end-.194,end,-1.062,1.062);
  const ramp=box(foot,end,-1.062,1.062);
  const yard=box(0,end,North,1.475);
  const door={x,z,g,lo:z-g,hi:z+g};
  const benches=[
    ['上屋頂試雨','選一場雨',x+11.76,z,0,-.191],
    ['下坡轉分水閥','轉分水閥',x+turn,z-2.837,-Math.PI/2,-.142],
    ['查看雨水花園','核對街溝水量',x+turn,aisle,-Math.PI/2,-.226]
  ];
  const via=[[x-.69,z],[x+.35,z],[x+turn,z],[x+foot,z],[x+crown,z],[x-.61,aisle]];
  const guards=[tray,rail,barrier,bed,mini];
  const cover=(a,h,p=.119)=>[a[0]-p,a[1]+p,a[2]-p,a[3]+p,h];
  // The deck is continuous ground over a sealed storage tank. No occupied
  // level underneath it. The two side skirts and end rail enclose the slope.
  const roofs=[cover([x+foot,x+end,tray[2],rail[3]],5.36,.247),
    cover(bed,3.052),cover(mini,3.086)];
  return {x,z,g,door,foot,crown,rise,turn,end,aisle,benches,via,bed,ramp,mini,tray,rail,barrier,guards,roofs,yard};
}
export function gardenHeight(a,x){
  return a.rise*Math.min(1,Math.max(0,(x-a.x-a.foot)/(a.crown-a.foot)));
}
export const inBox=([l,r,n,s],x,z,p=0)=>x>=l-p&&x<=r+p&&z>=n-p&&z<=s+p;
export const inGarden=(a,x,z)=>!!a&&(inBox(a.yard,x,z)||inBox(a.mini,x,z,.26));
