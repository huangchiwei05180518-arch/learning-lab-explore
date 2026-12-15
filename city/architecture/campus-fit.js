// Shared daylight, joinery, furniture and printed surfaces for the two wings.
// Front panels look north. A pane is in an actual opening in the wall.
import {studio} from './studio.js';
import {workPoints} from './transport-studio.js';
import {inSight} from './fixtures.js';
export const ink=0x223f45,wood=0xbe794a,oak=0xedbd80,paper=0xfff2d7,light=0xffedac;
export const pi=Math.PI;

export function* workshop(list,site,duty,...rooms){
  for(const draw of rooms){
    const s=studio(list,0,0,0,49);
    draw(s);s.finish();yield;
  }
  const garden=studio(list);
  for(const [i,[x,z,h]] of site.trees.entries())shadeTree(garden,x,z,h,i);
  garden.finish();
  workPoints(list,site.id+'-duty',duty);
}

export function interact(site,controls,place){
  if(place.elevation!==0||!site.within(place.x,place.z))return null;
  const p=site.locate(place);
  // A borrowed book changes what the desk does, not where it is.
  const near=controls.filter(([d])=>d.reach(d.id,p.x,p.z)&&inSight(p,d.position,.52));
  near.sort(([a],[b])=>Math.cos(p.yaw-b.heading)-Math.cos(p.yaw-a.heading));
  return near[0]?.slice(1);
}

export function paintText(c,text,x,y,h,fill,maxWidth,align='center'){
  c.font='700 '+h+'px "Noto Sans CJK TC","PingFang TC","Microsoft JhengHei",sans-serif';
  c.fillStyle=fill;c.textAlign=align;c.textBaseline='middle';
  c.fillText(text,x,y,maxWidth);
}
export function tile(c,w,h,base){
  c.fillStyle=base;c.fillRect(-3,-3,w+6,h+6);
}

// A strip of high or low glazing between solid sill and lintel, in the
// caller's local frame. Keep mullions thin enough for a standing sightline.
export function lights(s,x,z,width,h,base,top,count,color,edge=ink){
  const {box,pane}=s;
  if(base>0)box(color,x,base/2,z,width,base,.24);
  if(top<h)box(color,x,(h+top)/2,z,width,h-top,.24);
  const step=width/count;
  pane(x,(base+top)/2,z,width,top-base,0,0x9cced2);
  for(let i=0;i<=count;i++)box(edge,x-width/2+i*step,(base+top)/2,z,.069,top-base,.14);
  for(const y of [base,top-.383,top])box(edge,x,y,z,width,.056,.156);
  box(wood,x,base-.042,z,width+.069,.086,.35);
}
export function deck(s,site,base){
  const {box}=s,[a,b,,d]=site.footprint,[l,r]=site.door;
  box(base,0,.007,d/2,b-a,.124,d);
  box(ink,0,.071,d-.163,b-a,.006,.125);
  box(0xc1986d,(l+r)/2,.048,-.174,r-l,.094,.38);
  for(const x of [l,r]){
    box(ink,x,1.45,0,.124,2.9,.28);
    box(oak,x,1.215,-.149,.06,2.419,.062);
  }
  box(ink,(l+r)/2,2.673,0,r-l,.103,.297);
  for(let i=0;i<6;i++)box(0x436260,(l+r)/2,.076,.14+i*.076,r-l-.244,.011,.064);
  for(let x=a+.244;x<b;x+=.592)box(0x9f7958,x,.071,d/2,.014,.003,d-.26);
}
export function table(s,x,z,w,d,h=.88){
  const {box}=s;
  box(0xc4a57c,x,.074,z,w+.093,.009,d+.108);
  for(const a of [-1,1]){
    const u=x+a*(w/2-.094);
    for(const f of [-1,1])box(ink,u,h*.51,z+f*(d/2-.094),.054,h-.093,.054);
    box(ink,u,.188,z,.056,.064,d-.16);
  }
  box(wood,x,h-.052,z,w,.079,d);
  box(oak,x,h,z,w+.03,.043,d+.032);
}
export function chair({box,tube},x,z,color=0x2a7067){
  for(const a of [-1,1])for(const b of [-1,1]){
    tube(ink,[x+a*.21,.077,z+b*.201],[x+a*.171,.514,z+b*.167],.021,.019,6);
  }
  box(color,x,.501,z,.456,.077,.436);
  for(const a of [-1,1])box(ink,x+a*.163,.694,z-.172,.043,.331,.038,-.089);
  box(color,x,.853,z-.196,.467,.214,.052,-.086);
}
export function spots({box,tube},x,z,y,height){
  tube(ink,[x,y,z],[x,height,z],.014,.014,6);
  tube(wood,[x,y-.103,z],[x,y+.037,z],.234,.113,12);
  tube(light,[x,y-.114,z],[x,y-.11,z],.195,.195,12);
}
export function book({box},x,y,z,color,w=.258,h=.038,d=.331){
  box(color,x,y,z,w,h,d);
  box(paper,x,y,z-.003,w-.008,h*.63,d+.004);
  box(color,x-w*.493,y,z,.013,h,d);
}
export function pot(s,x,y,z,scale=1){
  s.group(x,y,z,0,()=>{
    s.tube(0xb35337,[0,0,0],[0,.31,0],.153,.222);
    s.tube(0x543d30,[0,.291,0],[0,.315,0],.194);
    for(let i=0;i<6;i++){
      const a=i*2.4;
      s.oval(i%2?0x3e8361:0x609459,.116*Math.sin(a),.477+i*.036,.116*Math.cos(a),.072,.244,.056,.65,a,0);
    }
  },scale);
}

// Compact shade trees. The trunk position and height match the distant
// crown, the pedestrian exclusion and the flight envelope.
function shadeTree({tube,oval},x,z,h,i){
  const bark=0x75442b;
  tube(0xc2ae86,[x,.018,z],[x,.127,z],.426,.412,12);
  tube(0x66563e,[x,.126,z],[x,.143,z],.366,.366,12);
  const fork=[x,h*.483,z];
  tube(bark,[x,.133,z],fork,h*.036,h*.023,7);
  for(let n=0;n<4;n++){
    const a=n*2.4+i*1.3,u=x+h*.145*Math.cos(a),v=z+h*.145*Math.sin(a);
    const y=h*(.694+.073*(n%2));
    tube(bark,[x,h*(.401+n*.021),z],[u,y,v],h*.019,h*.009,6);
    oval([0x35634f,0x598353,0x427457,0x739448][n],u,y,v,h*.169,h*.165,h*.184,.16,a,-.233);
  }
  oval(i%2?0x698d4a:0x618c62,x,h*.812,z,h*.186,h*.176,h*.183,0,i);
}
