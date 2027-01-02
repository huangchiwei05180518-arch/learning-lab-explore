// The high transfer aisle stays open from the west entrance to the pad.
// Both ranges share the same setbacks, top profile and door clearances.
import {gallerySilhouette} from './space-wing-forms.js';
import {shell} from './shell.js';
const night=0x112d46,steel=0x54727c,orange=0xf26c29,snow=0xfffcf2,metal=0xc1d0cc,
  gulf=0x22516a,gold=0xffbf56,foam=0xd2ffed;
const half=Math.PI*.5;
export function transferFrame(s,site,near){
  const {box,tube,part,pane}=s;
  const [w,e,n,b]=site.hall,c=(w+e)/2,L=e-w;
  for(const side of [-1,1]){
    const u=side<0?w:e;
    for(const z of [-1,1]){
      // The rails are outside the clear opening, behind the side glazing.
      box(night,u,3.551,z*1.896,.231,7.102,.654);
      box(orange,u+side*.157,3.552,z*1.63,.111,7.102,.145);
      box(snow,u+side*.122,3.542,z*2.012,.212,7.087,.363);
      box(gulf,u+side*.124,.372,z*1.879,.239,.6,.495);
      if(near){
        box(steel,u-side*.127,3.631,z*1.783,.059,6.858,.101);
        for(let i=0;i<5;i++)
          box(metal,u+side*.237,3.846+i*.649,z*2.012,.024,.046,.353);
        for(let i=0;i<3;i++)
          box(gold,u+side*.245,.203+i*.176,z*1.897,.019,.066,.376,side*.26);
      }
    }
    // The lower part of each shutter is raised above the lintel. The
    // daylight strip between it and the sign remains transparent.
    pane(u,4.036,0,3.163,1.283,side*half,0x83c5cf);
    box(night,u,5.897,0,.194,2.439,3.167);
    for(let j=0;j<6;j++){
      box(j%2?0xcbd8d7:0xe5ece4,u+side*(.129+j*.013),4.91+j*.379,0,.173,.349,3.154);
      if(near)box(steel,u-side*.118,4.874+j*.39,0,.042,.079,3.115);
    }
    box(orange,u,4.688,0,.502,.145,3.353);
    box(night,u,3.092,0,.249,.718,3.19);
    box(orange,u,2.749,0,.267,.068,3.209);
    for(let i=-1;i<=1;i++)box(steel,u,4.06,i*.866,.094,1.288,.076);
    // Island mark in relief. A tilted orbital path passes behind an
    // ochre crescent with a small satellite at its high point.
    const a=u+side*.294,h=5.891;
    tube(gulf,[a-side*.104,h,0],[a,h,0],1.053,1.053,near?36:18);
    tube(night,[a,h,0],[a+side*.043,h,0],.985,.985,near?36:18);
    const point=t=>[a+side*.095,h+.643*Math.sin(t)+.346*Math.cos(t),1.261*Math.cos(t)];
    const steps=near?36:16;
    for(let j=0;j<steps;j++){
      const t=2*Math.PI/steps;
      tube(snow,point(j*t),point((j+1)*t),.034,.034,5);
    }
    const disc=(y,z,r,depth,col)=>tube(col,[a+side*.027,y,z],[a+side*depth,y,z],r,r,near?26:14);
    disc(h-.068,0,.54,.158,gold);
    disc(h+.082,.181,.471,.177,night);
    const [,y,z]=point(1.08);
    disc(y,z,.141,.203,orange);
    if(!near)for(const d of [-1,1]){
      box(0x4a8d9b,u,1.615,d*3.65,.134,3.068,2.89);
      box(snow,u,3.142,d*3.65,.213,.653,2.91);
    }
  }
  for(const side of [-1,1]){
    const v=side*2.148;
    if(!near){
      const gallery=side<0&&site.gallery;
      if(gallery){
        const x=-gallery.x,gap=gallery.gap;
        for(const [l,r] of [[w,x-gap],[x+gap,e]])
          box(0x4b8690,(l+r)/2,1.722,n,r-l,3.314,.103);
        box(night,x,2.952,n,2*gap,.854,.103);
      }else box(0x4b8690,c,1.722,side*b,L,3.314,.103);
    }
    box(snow,c,3.565,v,L,.515,.164);
    pane(c,4.371,v,L,1.132,side>0?0:Math.PI,0x65abbe);
    box(0xe1e8e2,c,6.032,v,L,2.226,.15);
    box(orange,c,4.937,v,L,.12,.265);
    box(gulf,c,6.991,v,L,.236,.214);
    const k=near?16:8;
    for(let i=1;i<k;i++){
      const x=w+L*i/k;
      box(i%2?snow:metal,x,6.014,v+side*.103,.086,2.148,.135);
      if(!near||i%2===0)box(steel,x,4.393,v,.096,1.162,.159);
    }
    if(near)for(const i of [1,3,5,7]){
      const x=w+L*i/8;
      tube(steel,[x,3.806,v],[x+L/8,4.885,v],.044,.044,6);
    }
  }
  part({roofPanel:true},()=>{
    box(gulf,c,7.121,0,L+.825,.232,4.751);
    box(snow,c,7.281,0,L+.836,.143,4.79);
    for(const d of [-1,1]){
      box(steel,c,3.412,d*3.772,L+.673,.19,3.363);
      box(snow,c,3.573,d*3.772,L+.807,.146,3.407);
      box(orange,c,3.511,d*5.465,L+.784,.066,.067);
      if(near)for(let i=0;i<=12;i++)
        box(metal,w-.22+(L+.44)*i/12,3.671,d*3.83,.042,.05,3.094);
      if(near)box(metal,c,7.396,d*1.869,L+.548,.116,.095);
    }
  });
}
export function transferProfile(b,site){
  b.batch((list,x,y,z)=>{
    const s=shell(list,x,y,z);
    transferFrame(s,site,false);
    gallerySilhouette(s,site.gallery);
    s.finish();
  });
}
