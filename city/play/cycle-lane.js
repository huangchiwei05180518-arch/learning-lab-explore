import {studio} from '../architecture/studio.js';
import {rack} from '../architecture/cycle-plan.js';
import {height,smooth} from './gears.js';

const sun=0xffcd64,teal=0x61e2ce,navy=0x284958,paper=0xfff7de,red=0xf16a3f;
// Reusable practice mats. A rider follows the painted lanes on existing
// pavement, then a temporary strip that widens toward the turning circle.
export function surface(loop,m){
  const dist=Math.min(m,loop.length-m);
  const start=.072-.028*smooth(m/4);
  return start+.04*smooth((m-loop.bend+8)/2)*smooth((loop.out+8-m)/2)+
    .026*smooth((4-dist)/2);
}
// Small plug-in boundary flags. Keep the corridor behind the wheel clear
// of poles and signs in both directions of travel.
function flag(s,x,z,side,ink){
  const h=height(x,z);
  s.box(navy,x,h+.047,z,.39,.18,.53);
  s.tube(navy,[x,h,z],[x,h+2.23,z],.023);
  for(let n=0;n<6;n++){
    const u=n/6,v=(n+1)/6;
    const p=(t,right)=>[x+.12*Math.sin(t*Math.PI),h+.67+t*1.61,z+side*(.034+(right?.55*(1-t*t)+.088:0))];
    const a=p(u,true),b=p(v,true),c=p(v,false),d=p(u,false);
    const color=[ink,ink,paper,ink,ink,sun][n];
    s.face(color,a,b,c,d);s.face(color,d,c,b,a);
  }
}
export function lessonRoute(loop){
  const list=[],s=studio(list);
  const near=loop.bend-7.7,far=loop.out+7.7;
  const point=(d,l,h)=>{
    const {x,y,z}=loop.sample(d,l);
    return [x,y+surface(loop,d)+h,z];
  };
  function band(a,b,left,right,h,c){
    s.face(c,point(a,left,h),point(a,right,h),point(b,right,h),point(b,left,h));
  }
  const n=Math.ceil((far-near)/.29);
  for(let i=0;i<n;i++){
    const a=near+(far-near)*i/n,b=near+(far-near)*(i+1)/n;
    const c=i>n*.5?teal:sun;
    band(a,b,-.58,.58,-.012,0x476776);
    band(a,b,-.046,.046,.002,c);
    for(const d of [-.58,.53])band(a,b,d,d+.05,.002,i%6<3?paper:c);
  }
  for(let m=near+.59;m<far;m+=2.8){
    s.face(paper,point(m+.36,0,.008),point(m-.28,-.22,.008),point(m-.28,.22,.008));
  }
  for(let i=0;i<5;i++){
    const m=loop.warn+.51+i*.62;
    band(m,m+.16,-.35,.35,.014,i%2?paper:sun);
  }
  for(let i=0;i<12;i++){
    const m=loop.length-1.63+i*.128;
    band(m,m+.128,-.416,.416,.004,i===0||i===11?paper:0x158b79);
  }
  for(const m of [loop.warn+2.3,loop.bend-2,loop.bend+.1,loop.bend+2.2,loop.out-2.2,loop.out,loop.out+3.1]){
    const {x,y,z}=loop.sample(m,-.86);
    const c=m>loop.bend+3.7?teal:red;
    s.box(navy,x,y+.041,z,.256,.078,.256);
    s.tube(c,[x,y+.071,z],[x,y+.406,z],.103,.027,7);
    s.tube(paper,[x,y+.21,z],[x,y+.275,z],.077,.061,7);
  }
  // Keep all tall props well away from the follow camera, especially
  // around the outside of the U turn.
  const {x,lane:z}=rack;
  flag(s,x-8,z+2.43,1,sun);flag(s,x-8,z-2.43,-1,teal);
  flag(s,x-14.6,z+2,1,red);flag(s,x-14.6,z-2,-1,teal);
  s.finish();
  return list;
}
