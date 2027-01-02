// Twin thin shells span the existing landings. Both levels of detail
// follow this profile. Nothing is added to the walking surface below.
import {hallPosts} from '../passenger-service.js?v=city-passenger-service-1';
import {shell} from './shell.js';

const x0=88.665,span=3.595,north=54.191,south=62.193;
const shellWhite=0xfff4d9,navy=0x153e4d,teal=0x067a80,brass=0xe9a043;
export function vaultTop(x,z){
  const t=(x-x0)/span;
  const u=t-Math.floor(t);
  return 3.043+3.756*u*(1-u)+.073*(z-58.13);
}

export function passengerVault(s,near){
  const {face}=s,n=near?12:6;
  const point=(i,z,y=0)=>{
    const x=x0+span*i/n;
    return [x,vaultTop(x,z)+y,z];
  };
  for(let i=0;i<2*n;i++){
    const a=point(i,north),b=point(i,south),c=point(i+1,south),d=point(i+1,north);
    const l=point(i,north,-.106),m=point(i,south,-.106);
    const r=point(i+1,south,-.106),u=point(i+1,north,-.106);
    face(shellWhite,a,b,c,d);
    face(0xf4d9ad,u,r,m,l);
    face(teal,a,d,u,l);face(teal,m,r,c,b);
    if(near&&i%3===0&&i%n)s.tube(0xc0b29a,a,b,.014,.014,5);
    if(near){
      for(const z of [north+.064,56.61,58.752,60.548,south-.066]){
        const edge=z===north+.064||z===south-.066;
        const h=edge ? .198 : .136;
        const p=point(i,z,-.099),q=point(i+1,z,-.099);
        const v=point(i,z,-h),w=point(i+1,z,-h);
        const tint=edge?navy:0xc38d4f;
        face(tint,p,v,w,q);face(tint,q,w,v,p);
        if(edge)s.tube(brass,v,w,.028,.028,6);
      }
    }
  }
  for(const i of [0,n,n*2]){
    const x=x0+span*i/n;
    const h=vaultTop(x,58.192);
    s.box(navy,x,h-.088,58.192,.126,.175,8.039,-Math.atan(.073));
    if(near)s.box(brass,x,h-.077,58.192,.138,.038,8.044,-Math.atan(.073));
  }
}

export function harbourFront(b){
  b.batch((list,x,y,z)=>{
    const s=shell(list,x,y,z);
    passengerVault(s,false);
    s.box(navy,92.26,.467,54.58,6.834,.698,.154);
    s.pane(92.26,1.728,54.58,6.821,1.851,0,0x9bd8d8);
    for(const [u,v] of hallPosts){
      const h=vaultTop(u,v)-.092;
      s.box(teal,u,h*.5,v,.172,h,.174);
    }
    s.box(navy,95.718,2.657,60.3,.148,.416,2.201);
    s.finish();
  });
}
