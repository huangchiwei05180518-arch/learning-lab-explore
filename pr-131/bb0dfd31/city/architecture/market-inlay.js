// A continuous inlay on the produce aisle's curved ceiling. The picture is
// cut along the actual ribs, leaving every clerestory and skylight open.
// No decals, extra textures or display bays.
import {arch} from './garden-forms.js';
import {marketSite} from './sites.js';

const tau=2*Math.PI;
function slice(points,y,sign){
  if(!points.length)return [];
  const out=[];
  let a=points.at(-1);
  for(const b of points){
    const start=(a[1]-y)*sign>=0,finish=(b[1]-y)*sign>=0;
    if(start!==finish)out.push([a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]),y]);
    if(finish)out.push(b);
    a=b;
  }
  return out;
}
function panel(s,west){
  const at=i=>west?i:20-i;
  function paint(col,layer,points){
    const depth=.335+layer*.0031;
    const shape=points.map(([z,v])=>[z,4.5+v/.254]);
    // Paint on the chord between the neighbouring beams, not a smooth
    // cylinder floating away from the low polygon roof.
    for(let band=2;band<7;band++){
      const strip=slice(slice(shape,band,1),band+1,-1);
      if(strip.length<3)continue;
      const a=arch(at(band),0,depth),b=arch(at(band+1),0,depth);
      const p=strip.map(([z,v])=>[a[0]+(b[0]-a[0])*(v-band),a[1]+(b[1]-a[1])*(v-band),z]);
      if(west)p.reverse();
      for(let j=1;j<p.length-1;j++)s.face(col,p[0],p[j],p[j+1]);
    }
  }
  function oval(color,layer,z,v,a,b,angle=0,n=15){
    const c=Math.cos(angle),d=Math.sin(angle);
    const points=Array.from({length:n},(_,i)=>{
      const x=a*Math.cos(tau*i/n),y=b*Math.sin(tau*i/n);
      return [z+c*x-d*y,v+d*x+c*y];
    });
    paint(color,layer,points);
  }
  function leaf(z,v,angle,size){
    const p=(a,b)=>[z+size*(Math.cos(angle)*a-Math.sin(angle)*b),v+size*(Math.sin(angle)*a+Math.cos(angle)*b)];
    paint(0x97ce53,1,[p(0,0),p(1,0),p(.64,.264),p(.26,.204)]);
    paint(0x349868,1,[p(0,0),p(.26,-.192),p(.61,-.249),p(1,0)]);
    paint(0xe8ed87,2,[p(0,0),p(.46,-.029),p(.89,0),p(.46,.023)]);
  }
  function fruit(z,flavour){
    const red=flavour==='red',kiwi=flavour==='kiwi',lemon=flavour==='lemon';
    const rind=kiwi?0x966943:red?0xf04f31:lemon?0xc4d839:0xfe7928;
    const r=kiwi?.463:.526;
    oval(rind,1,z,0,r,r,0,24);
    oval(kiwi?0xbde451:0xfff3ac,2,z,0,r-.051,r-.051,0,24);
    const inc=tau/(kiwi?14:9);
    const p=(t,rad)=>[z+rad*Math.cos(t),rad*Math.sin(t)];
    if(kiwi){
      oval(0xfffaad,3,z,0,.113,.149,-.37,16);
      for(let i=0;i<14;i++){
        const t=i*inc;
        paint(0xe4f06b,3,[p(t-.153,.109),p(t+.161,.109),p(t+.168,.23),p(t,.401),p(t-.165,.227)].reverse());
        oval(0x263c43,4,...p(t,.24),.036,.024,t,6);
      }
    }else{
      for(let i=0;i<9;i++){
        const t=i*inc+.119,c=red?i%2?0xf45447:0xff8371:lemon?i%2?0xeeda26:0xf6ee40:i%2?0xff9d19:0xffb934;
        paint(c,3,[p(t-.166,.057),p(t-.285,.388),p(t-.21,.422),p(t,.436),
          p(t+.21,.422),p(t+.285,.388),p(t+.166,.057)]);
        oval(0xffed98,4,...p(t+.056,.347),.037,.016,t,6);
      }
    }
    for(const d of [-1,1]){
      leaf(z+d*.478,.194,d>0?.747:2.471,.49);
      leaf(z+d*.531,.063,d>0?.267:2.82,.526);
      leaf(z+d*.485,-.128,d>0?-.635:3.902,.448);
      for(let i=0;i<3;i++)oval(i===2?0xed715c:0xffca3e,1,z+d*(.7+i*.109),-.506+i*.069,.042,.043,0,7);
    }
  }
  return fruit;
}
export function harvest(s){
  const {plot:[,,back,front]}=marketSite;
  const west=panel(s,true),east=panel(s,false);
  west(back+1.145,'kiwi');
  west(front-1.107,'lemon');
  east(back+1.11,'red');
  east(front-1.119,'orange');
}
