import * as T from '../../../vendor/three.module.js';
import {hall,barriers,tank,court,shuttleCourt} from './layout.mjs';
import {netRows} from './activity.mjs';


export function sportsMeshes(TPhysics,{island=false}={}){
const {worldSports,sportsSite}=TPhysics;
const meshes=[],mats=new Map();
function mat(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.76,side:T.DoubleSide}));return mats.get(c)}
const add=(g,c,x,y,z)=>{const m=new T.Mesh(g,mat(c));m.position.set(x,y,z);meshes.push(m);return m;};
function box(x,y,z,w,h,d,c){return add(new T.BoxGeometry(w,h,d),c,x,y,z);}
function ring(x,z,y,rad,c){const m=add(new T.RingGeometry(rad-.04,rad,40),c,x,y,z);m.rotation.x=-Math.PI/2;return m;}
function lineX(x1,x2,z,y=.031,c='#e9e9cb',w=.065){box((x1+x2)/2,y,z,x2-x1,.018,w,c)}
function lineZ(x,z1,z2,y=.031,c='#e9e9cb',w=.065){box(x,y,(z1+z2)/2,w,.018,z2-z1,c)}
function rect(x1,x2,z1,z2,y,c){lineX(x1,x2,z1,y,c);lineX(x1,x2,z2,y,c);lineZ(x1,z1,z2,y,c);lineZ(x2,z1,z2,y,c)}
const L=hall.x1,R=hall.x2,N=hall.z1,S=hall.z2+.6,{x1:bl,x2:br,z1:bn,z2:bs}=tank;
const slabs=[[L,bl,N,S],[br,R,N,S],[bl,br,N,bn],[bl,br,bs,S]];
// Leave a true opening in the deck and substrate; the water was hidden under both floors in v2.
for(const [a,b,c,d] of slabs)
 box((a+b)/2,-.28,(c+d)/2,b-a,.53,d-c,'#d5ddc8');
// Continuous ground plinth reaches the outdoor grade; leave the pool basin open.
for(const [a,b,c,d] of slabs)
 box((a+b)/2,-.572,(c+d)/2,b-a,.059,d-c,'#a3aa98').name='foundation';
box(.6,-.011,22.5,34,.02,13.8,'#c2caa9');
box(0,-.005,0,21.5,.02,31.1,'#c79463');
box((L-16.84)/2,-.006,(N+.16)/2,-16.84-L,.018,.16-N,'#669680');
box((L-16.84)/2,-.006,15.1,-16.84-L,.018,28.5,'#78848c');
box(26.1,-.005,21.7,15.5,.02,14.7,'#c1ccc2');
for(const [a,b,c,d] of [[18.36,bl,N,13.65],[br,R,N,13.65],[bl,br,N,bn],[bl,br,bs,13.65]]){
 box((a+b)/2,-.006,(c+d)/2,b-a,.018,d-c,'#bad1c8');
 for(let x=Math.ceil(a);x<b;x+=1)lineZ(x,c,d,.02,'#8ab0a5',.019);
 for(let z=Math.ceil(c);z<d;z+=1)lineX(a,b,z,.02,'#8ab0a5',.019);
}
// The island supplies its own cross-span shell, machine mounts and site.
const W=R-L,M=(L+R)/2,D=hall.z2-N,C=(hall.z2+N)/2;
if(!island){
for(const x of [L+.1,R-.1])box(x,4.3,C,.3,8.6,D,'#849e8f');
box(M,4.4,N+.05,W,8.8,.4,'#aec5b6');
for(const [a,b] of [[L,-3.35],[3.35,R]])box((a+b)/2,3,hall.z2+.02,b-a,6,.5,'#e3d5bd');
box(M,6.8,hall.z2+.02,W,1.6,.55,'#a54a3e');
box(0,-.015,31.25,11,.035,3.2,'#d2c4aa').name='workshop-entrance-apron';
box(0,5.20,30.27,8.5,.28,1.35,'#47695f');
}
for(const b of barriers){if(b===tank)continue;
 box((b.x1+b.x2)/2,1.83,(b.z1+b.z2)/2,b.x2-b.x1,3.66,b.z2-b.z1,b.x1>16?'#719e95':'#809988');}
rect(-court.side,court.side,-court.end,court.end,.027);
lineX(-court.side,court.side,0);ring(0,0,.032,court.circle,'#ece5ca');
function cord(a,b,thick,color){
 const va=new T.Vector3(...a),vb=new T.Vector3(...b),dir=vb.clone().sub(va),m=box(...va.clone().lerp(vb,.5).toArray(),thick,dir.length(),thick,color);
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());
}
function basketNet(z){
 const n=12,tiers=netRows;
 const pt=(row,index)=>{const [y,r,turn]=tiers[row],a=(index+turn)*Math.PI*2/n;return [Math.cos(a)*r,y,z+Math.sin(a)*r]};
 for(let i=0;i<n;i++){
  cord(pt(0,i),pt(0,i+1),.035,'#d26a3c');
  cord(pt(3,i),pt(3,i+1),.019,'#e8eadf');
  for(let row=0;row<3;row++){cord(pt(row,i),pt(row+1,i),.018,'#f1efdf');cord(pt(row,i),pt(row+1,i+(row%2===0?-1:1)),.018,'#f1efdf');}
 }
}
for(const s of [-1,1]){
 const min=s===1?court.foul:-court.end,max=s===1?court.end:-court.foul;
 rect(-court.key,court.key,min,max,.032,'#f4e9d0');
 // Three-point line: straight beside the corners, then one arc to the ring.
 const turn=Math.sqrt(court.arc**2-court.corner**2),from=Math.atan2(turn,court.corner);
 for(const x of [-1,1])lineZ(x*court.corner,...[court.end*s,(court.ring-turn)*s].sort((a,b)=>a-b),.033,'#f4e9d0');
 for(let i=0;i<30;i++){
  const at=j=>{const a=from+(Math.PI-2*from)*j/30;return [Math.cos(a)*court.arc,.033,(court.ring-Math.sin(a)*court.arc)*s];};
  cord(at(i),at(i+1),.06,'#f4e9d0');
 }
 // A 1.80 x 1.05 m board, 1.20 m inside the end line.
 const face=court.ring+.36;
 box(0,2.03,14.1*s,.16,4.05,.16,'#3f6356');
 box(0,3.25,(face+.055)*s,1.712,1,.11,'#efefe4');
 ring(0,court.ring*s,court.ringY,court.rim,'#d2693b');basketNet(court.ring*s);
}
{
 const {x,z,side,end,single,short,long,post,middle}=shuttleCourt,c='#dcead6';
 rect(x-side,x+side,z-end,z+end,.031,c);
 for(const a of [-single,single])lineZ(x+a,z-end,z+end,.031,c);
 for(const d of [-1,1]){
  lineX(x-side,x+side,z+d*short,.031,c);lineX(x-side,x+side,z+d*long,.031,c);
  lineZ(x,...[z+d*short,z+d*end].sort((a,b)=>a-b),.031,c);
 }
 const first=x-side,w=2*side,netTop=t=>post-(post-middle)*Math.sin(Math.PI*t);
 for(const a of [first,first+w])box(a,post/2,z,.07,post,.07,'#3d5850');
 for(let i=0;i<28;i++){
  const a=i/28,b=(i+1)/28,xa=first+w*a,xb=first+w*b;
  cord([xa,netTop(a),z],[xb,netTop(b),z],.055,'#f5efdb');
  cord([xa,netTop(a)-.72,z],[xb,netTop(b)-.72,z],.032,'#e5dec4');
 }
 for(let i=0;i<=28;i++){
  const t=i/28,xx=first+w*t,hi=netTop(t);
  cord([xx,hi-.72,z],[xx,hi,z],.026,'#dae1cf');
 }
 for(let j=1;j<7;j++)box(x,middle-j*.103,z,w-.07,.024,.027,'#d0dbc8');
}
// Contrasting recessed water, cream coping and blue inner sidewalls.
const px=(bl+br)/2,pz=(bn+bs)/2,pw=br-bl,pd=bs-bn;
box(px,-.18,pz,pw-.09,.15,pd-.09,'#247db6');
for(const [x,z,w,d] of [[bl,pz,.31,pd+.26],[br,pz,.31,pd+.26],[px,bn,pw-.06,.31],[px,bs,pw-.06,.31]]){
 box(x,-.20,z,w,.40,d,'#428db4');box(x,.039,z,w,.12,d,'#e9e8d2');
}
rect(bl+.16,br-.16,bn+.16,bs-.16,-.087,'#b2e2e4');
for(let i=0;i<23;i++){const z=bn+.5+i*1.02,x=bl+.55+((i*17)%7)*1.42;
 lineX(x,x+.56,z,-.097,'#7bb5d0',.017);lineX(x+.12,x+.88,z+.12,-.096,'#60a9cd',.014);
}
// Ladders in the middle of the second lane, at both touch walls.
const ladder=bl+pw*.3;
for(const [z,dir] of [[bs-.1,1],[bn+.1,-1]]){for(const x of [ladder-.35,ladder+.35]){box(x,.29,z,.06,.73,.06,'#e2eee6');box(x,.63,z+dir*.22,.06,.06,.44,'#e2eee6');}box(ladder,-.045,z,.74,.08,.21,'#dce7df');}
for(let k=1;k<5;k++){
 const x=bl+pw*k/5;
 lineZ(x,bn+.28,bs-.28,-.067,'#e0ede3',.034);
 for(let i=0;i<31;i++){const z=bn+.5+i*(pd-1)/30,nearEnd=i<4||i>26;box(x,-.054,z,.17,.116,.47,nearEnd?'#d47052':i%2?'#f0efe0':'#327aa8');}
}
if(island){
 for(const mesh of meshes)mesh.updateMatrix();
 return meshes;
}
box(M,10.55,C,W+.2,.4,D+1,'#a54a3e').name='roof';
const shift=worldSports(0,0,0);
const transform=new T.Matrix4().makeTranslation(...shift).multiply(new T.Matrix4().makeScale(-sportsSite.sx,sportsSite.sy,-sportsSite.sz));
for(const mesh of meshes){mesh.updateMatrix();mesh.matrix.premultiply(transform);mesh.matrixAutoUpdate=false;}
return meshes;
}
