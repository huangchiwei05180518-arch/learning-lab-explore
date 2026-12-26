import {harbour} from './sites.js';
import {shell} from './shell.js';
import {rack} from './cycle-plan.js';
import {shoreMarkHeight} from '../shore-route.js?v=city-shore-route-1';

// The same sparse trunks and skyline from the path, saddle and ferry.
// Detailed verge growth belongs to the near harbour and leaves with it.
const palms=[];
for(const side of [-1,1]){
  for(const [i,u] of [4.9,11.1,18.4,24.3,31.4].entries()){
    palms.push([rack.x-u,rack.lane+side*(6.52+1.45*Math.sin(2*u)),side*8.02+i*3.92]);
  }
}
for(let i=0;i<3;i++)palms.push([rack.x-34-.4*i,rack.lane+(i-1)*4.8,i]);

export function vergeBlocked(x,z){
  const [a,b]=harbour.local(x,z);
  if(a<rack.x-36||a>rack.x-3||Math.abs(b-rack.lane)>8.65)return false;
  return palms.some(([u,v])=>(a-u-.107)**2+(b-v-.087)**2<.257**2);
}
function crown(s,x,z,seed,near){
  const h=shoreMarkHeight(...harbour.world(x,z)),top=h+3.65+Math.sin(seed)*.65;
  const high=[x+.32,top-.89,z+.2],tip=[x+.24,top,z+.26];
  s.tube(0x92735c,[x,h-.24,z],high,.137,.081,6);
  s.tube(0xc18d61,high,tip,.081,.064,6);
  for(let i=0;i<(near?11:7);i++){
    const a=seed+i*2.4,dx=Math.sin(a),dz=Math.cos(a),r=1.49+.37*Math.cos(3*i+seed);
    const p=(t,w)=>[tip[0]+r*t*dx-w*dz,top+t*(1.17-1.68*t+.65*Math.cos(i)),tip[2]+r*t*dz+w*dx];
    const ink=[0x236957,0x43875f,0x75a759,0x629748][i%4];
    const ridge=p(.48,0),end=p(1,0);
    for(const side of [-1,1]){
      const mid=p(.49,side*.248);mid[1]-=.124;
      if(near){
        const second=p(.76,side*.183);second[1]-=.159;
        s.face(ink,tip,mid,ridge);s.face(ink,tip,ridge,mid);
        s.face(ink,end,ridge,mid,second);s.face(ink,end,second,mid,ridge);
      }else{
        s.face(ink,tip,end,mid);s.face(ink,tip,mid,end);
      }
    }
  }
  if(!near)return;
  for(let i=0;i<22;i++){
    const a=seed+2.4*i,r=.32+.89*i/22,c=Math.cos(a),v=Math.sin(a),u=x+r*c,w=z+r*v;
    const b=shoreMarkHeight(...harbour.world(u,w))-.053;
    const p=[u-.164*v,b,w+.164*c],q=[u+.164*v,b,w-.164*c];
    const t=[u+.36*c,b+.34+.225*Math.sin(a*3),w+.36*v];
    const leaf=[0x3f7657,0x7ca459,0x839953,0x569278][i%4];
    s.face(leaf,p,q,t);s.face(leaf,p,t,q);
    if(i%4===2)s.tube(i%3?0xeab95c:0xe88a58,t,[t[0]+.04,t[1]+.134,t[2]],.063,.019,5);
  }
}
export function portVerge(list,near=false){
  const s=shell(list);
  for(const [x,z,seed] of palms)crown(s,x,z,seed,near);
  s.finish();
}
