// The public hangars keep their existing rooms and collection IDs. The
// civilian exercise yard starts beyond the LONGER garden, even after an
// extension. All coordinates below use the same metre grid as the two halls.
const pi=Math.PI;
export const spans=([l,r,n,s],x,z,d=0)=>x>=l-d&&x<=r+d&&z>=n-d&&z<=s+d;
export const centre=([l,r,n,s])=>[(l+r)/2,(n+s)/2];
function room(id,title,bounds,entries,h,eave=.28){
  const [l,r,n,s]=bounds,walls=[],w=.16;
  for(const [side,a,b,c] of [['west',n,s,l],['east',n,s,r-w],['north',l,r,n],['south',l,r,s-w]]){
    const gap=entries[side],extents=gap?[[a,gap[0]],[gap[1],b]]:[[a,b]];
    for(const [u,v]of extents)walls.push(side==='west'||side==='east'?[c,c+w,u,v]:[u,v,c,c+w]);
  }
  const roof=[l-eave,r+eave,n-eave,s+eave];
  return {id,title,bounds,entries,walls,w,h,roof};
}

export function planPost(rooms,origin,neighbours=[]){
  const west=-12.75,east=14.75;
  let top=origin+Math.max(13.42,...rooms.map(r=>r.back+3.32));
  // Workshop collections also grow south. The rear fence yields only to
  // neighbouring rows that actually reach the yard. Leave a public path
  // between the last planting and the fence. The front sentry stays put.
  const gap=1.68;
  for(const [l,r,n,s] of neighbours.slice().sort((a,b)=>a[2]-b[2])){
    if(l<east+gap&&r>west-gap&&n<top+22.7+gap)top=Math.max(top,s+gap);
  }
  const plot=(l,r,n,s)=>[l,r,top+n,top+s];
  const bounds=plot(west,east,0,22.7);
  const spine=top+5.69;
  const side=[spine-1.07,spine+1.07];
  const booth=room('post-gate','營門哨所',[4.16,6.94,61.79,65.136],{west:[62.64,64.27]},3.57,.17);
  const dorm=room('post-bunks','營舍',plot(-11.67,-3.14,.98,10.4),{east:side},4.81);
  const ops=room('post-office','指揮所',plot(5.14,13.67,.98,10.4),
    {west:side,south:[8.09,10.33]},4.81);
  const buildings=[booth,dorm,ops];
  const shade=plot(5.74,13.27,13.33,21.06);
  const yard=plot(-2.92,4.92,1.03,10.36);
  const lanes=plot(-11.66,4.58,11.67,21.65);
  const rails=[plot(-12.75,-12.57,0,22.7),plot(14.57,14.75,0,22.7),
    plot(-12.75,14.75,22.5,22.7),plot(-12.75,-1.31,0,.16),plot(3.31,14.75,0,.16)];
  const posts=[];
  for(const x of [shade[0]+.32,shade[1]-.32]){
    for(const z of [shade[2]+.32,shade[3]-.32])posts.push([x-.095,x+.095,z-.095,z+.095]);
  }
  const beds=[];
  for(const x of [-9.29,-6.98,-4.67]){
    for(const z of [1.57,7.59])beds.push(plot(x-.612,x+.612,z,z+2.22));
  }
  const cabinets=[plot(-11.33,-10.5,3.45,7.93),plot(11.21,12.09,3.46,7.92)];
  const radio=plot(7.27,11.76,1.34,2.47);
  const desk=[5.864,6.635,62.345,64.56];
  const kit=plot(-2.44,-1.54,7.22,9.73);
  const display=plot(7.24,11.18,18.14,19.07);
  const signal=plot(11.52,12.59,18.41,19.48);
  const seat=plot(5.67,6.39,7.81,9.93);
  const trees=[[-11.86,11.56],[-11.86,21.54],[13.72,11.65],[13.72,21.51]]
    .map(([x,z])=>plot(x-.32,x+.32,z-.32,z+.32));
  const mast=plot(3.73,4.42,1.2,1.89);
  const crew=[
    {rect:plot(12.124,12.996,5.862,6.644),yaw:-pi/2},
    {rect:plot(9.842,10.622,19.096,19.941),yaw:pi},
    {rect:plot(-3.65,-2.86,15.82,16.6),yaw:pi/2}
  ];
  const poles=[-.22,2.22].map(x=>plot(x-.069,x+.069,22.325,22.522));
  const pointers=[-1.69,3.63].map(x=>plot(x-.055,x+.055,.35,.45));
  const railsAndGear=[...dorm.walls,...ops.walls,...rails,...posts,...beds,...cabinets,
    radio,kit,display,signal,seat,...trees,mast,...pointers,...poles,...crew.map(v=>v.rect)];
  const tables=[
    ['到哨所報到','核對報到證',4.63,centre(desk)[1],-pi/2,-.18,desk],
    ['進營舍領裝備','打開裝備櫃',-8.51,spine,pi/2,-.10,cabinets[0]],
    ['到操場集合','檢查防護用品',.274,centre(kit)[1],pi/2,0,kit],
    ['去訓練場出操','跟著腳印出操',1,top+13.55,pi,-.148,plot(.15,1.85,15.17,18.97)],
    ['到警戒棚值勤','讀值勤燈號',9.21,top+15.66,pi,-.067,display],
    ['去指揮所交班','核對歸還單',9.21,spine,-pi/2,-.11,cabinets[1]]
  ];
  const via=[[1,60.76],[1,63.47],[3.48,63.47],[4.66,63.47],[1,66.24],[1,71.66],[1,77.07],
    [1,79.28],[1,top+.65],[1,spine],[1,top+11.21],[1,top+13.55],[9.21,top+11.2],[9.21,top+9.14],
    [-2.48,spine],[-3.95,spine],[4.58,spine],[5.9,spine],[9.21,spine],[9.21,top+15.66]];
  function inside(x,z){
    return buildings.find(r=>spans(r.bounds,x,z,-r.w))?.id||'';
  }
  function area(x,z){
    if(!spans(bounds,x,z))return '';
    return inside(x,z)||(spans(shade,x,z)?'post-watch':spans(lanes,x,z)?'post-track':
      spans(yard,x,z)?'post-yard':'post-walk');
  }
  function walk(x,z){
    if(spans(booth.bounds,x,z,.14))
      return !spans(desk,x,z,.133)&&!booth.walls.some(w=>spans(w,x,z,.132));
    if(!spans(bounds,x,z,.15)){
      // The connector grows as the two collection rooms gain bays.
      if(z>=origin+13.38&&z<top&&Math.abs(x-1)<2.32)return true;
      return null;
    }
    if(railsAndGear.some(b=>spans(b,x,z,.136)))return false;
    return spans(bounds,x,z)?true:null;
  }
  function roof(x,z){
    const shell=buildings.find(r=>spans(r.roof,x,z,.153));
    if(shell)return shell.h;
    if(z>top+22.1&&z<=bounds[3]+.15&&Math.abs(x-1)<1.52)return 1.982;
    if(pointers.some(b=>Math.abs(centre(b)[0]-x)<1&&Math.abs(centre(b)[1]-z)<.39))return 2.11;
    if(spans(mast,x,z,.18))return 5.54;
    if(spans(signal,x,z,.14))return 5.25;
    if(spans(shade,x,z,.15))return 3.74;
    if(trees.some(b=>spans(b,x,z,.86)))return 3.7;
    if(spans(kit,x,z,.12))return 2.31;
    if(crew.some(v=>spans(v.rect,x,z,.15)))return 2.02;
    return 0;
  }
  return {top,bounds,booth,dorm,ops,buildings,shade,yard,lanes,rails,posts,beds,cabinets,radio,desk,kit,seat,
    display,signal,mast,trees,pointers,poles,crew,spine,tables,via,inside,area,walk,roof};
}
