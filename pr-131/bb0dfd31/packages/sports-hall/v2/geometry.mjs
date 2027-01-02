import * as T from '../../../vendor/three.module.js';
import {height,stair,outer,barriers,trackPosts} from './layout.mjs';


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
// Leave a true opening in the deck and substrate; the water was hidden under both floors in v2.
for(const [a,b,c,d] of [[-37,22,-24,30],[33,37,-24,30],[22,33,-24,-16],[22,33,7,30]])
 box((a+b)/2,-.28,(c+d)/2,b-a,.53,d-c,'#d5ddc8');
// Continuous ground plinth reaches the outdoor grade; leave the pool basin open.
for(const [a,b,c,d] of [[-37,22,-24,30],[33,37,-24,30],[22,33,-24,-16],[22,33,7,30]])
 box((a+b)/2,-.572,(c+d)/2,b-a,.059,d-c,'#a3aa98').name='foundation';
box(0,-.011,24.9,34,.02,9,'#c2caa9');
box(0,-.005,0,21.5,.02,31.1,'#c79463');
box(-27,-.006,-12,16,.018,18,'#669680');
box(-27,-.006,9.5,16,.018,20,'#78848c');
box(27,-.005,19.9,17.8,.02,11,'#c1ccc2');
for(const [a,b,c,d] of [[18.4,22,-23,13.6],[33,36.75,-23,13.6],[22,33,-23,-16],[22,33,7,13.6]]){
 box((a+b)/2,-.006,(c+d)/2,b-a,.018,d-c,'#bad1c8');
 for(let x=Math.ceil(a);x<b;x+=1)lineZ(x,c,d,.02,'#8ab0a5',.019);
 for(let z=Math.ceil(c);z<d;z+=1)lineX(a,b,z,.02,'#8ab0a5',.019);
}
// The island keeps the workshop floor plan, court and running deck. Its
// cross-span shell, machine mounts and placement belong to the street.
if(!island){
for(const x of [-36.9,36.9])box(x,4.3,3,.3,8.6,53,'#849e8f');
box(0,4.4,-23.55,74,8.8,.4,'#aec5b6');
box(-20.2,3,29.42,33.72,6,.5,'#e3d5bd');box(20.2,3,29.42,33.72,6,.5,'#e3d5bd');
// Frame the open entrance and break up the two long exterior walls with window bays.
box(0,6.8,29.42,74,1.6,.55,'#a54a3e');
for(const x of [-31,-23,-15,-7,7,15,23,31]){
 box(x,3.77,29.70,6.7,3.50,.12,'#385b53');
 box(x,3.77,29.78,6.34,3.17,.075,'#77938a');
 box(x,4.14,29.83,6.30,.14,.08,'#4c6c63');
 box(x,3.77,29.83,.13,3.13,.08,'#4c6c63');
 box(x,1.92,29.81,6.82,.18,.20,'#b9a889');
}
box(0,-.015,31.25,11,.035,3.2,'#d2c4aa').name='workshop-entrance-apron';
box(0,5.20,30.27,8.5,.28,1.35,'#47695f');
for(const x of [-3.72,3.72])box(x,2.49,29.83,.27,4.98,.4,'#46685d');
box(0,4.72,29.45,7,.24,.68,'#ac5b4b');
for(const x of [-31,-21,21,31])for(const z of [-21,28.9])box(x,4.8,z,.45,9.6,.45,'#4c6b60');
for(const z of [-21,-11,0,11,22,28])box(0,10.2,z,74,.19,.33,'#526b62');
}
for(const b of barriers){if(b.x1===22&&b.x2===33)continue;const full=b.x1>16||b.x2< -16;
 box((b.x1+b.x2)/2,1.83,(b.z1+b.z2)/2,b.x2-b.x1,full?3.66:3.1,b.z2-b.z1,b.x1>16?'#719e95':'#809988');}
rect(-9.5,9.5,-13.5,13.5,.027);
lineX(-9.5,9.5,0);ring(0,0,.032,1.85,'#ece5ca');
function cord(a,b,thick,color){
 const va=new T.Vector3(...a),vb=new T.Vector3(...b),dir=vb.clone().sub(va),m=box(...va.clone().lerp(vb,.5).toArray(),thick,dir.length(),thick,color);
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());
}
function basketNet(z){
 const n=12,tiers=[[2.90,.33,0],[2.74,.28,.5],[2.57,.24,0],[2.36,.21,.5]];
 const pt=(row,index)=>{const [y,r,turn]=tiers[row],a=(index+turn)*Math.PI*2/n;return [Math.cos(a)*r,y,z+Math.sin(a)*r]};
 for(let i=0;i<n;i++){
  cord(pt(0,i),pt(0,i+1),.035,'#d26a3c');
  cord(pt(3,i),pt(3,i+1),.019,'#e8eadf');
  for(let row=0;row<3;row++){cord(pt(row,i),pt(row+1,i),.018,'#f1efdf');cord(pt(row,i),pt(row+1,i+(row%2===0?-1:1)),.018,'#f1efdf');}
 }
}
for(const s of [-1,1]){
 const min=s===1?8.7:-13.5,max=s===1?13.5:-8.7;
 rect(-2.5,2.5,min,max,.032,'#f4e9d0');
 box(0,2.03,14.1*s,.16,4.05,.16,'#3f6356');
 box(0,3.25,12.85*s,1.85,1,.11,'#efefe4');
 ring(0,12.3*s,2.9,.34,'#d2693b');basketNet(12.3*s);
}
for(const x of [-31,-23]){
 rect(x-2.8,x+2.8,-18.5,-5.4,.031,'#dcead6');lineX(x-2.8,x+2.8,-12,.031,'#dcead6');
 const z=-12, first=x-2.8,last=x+2.8, netTop=t=>1.54-.075*Math.sin(Math.PI*t);
 box(first,.77,z,.12,1.55,.12,'#3d5850');box(last,.77,z,.12,1.55,.12,'#3d5850');
 for(let i=0;i<28;i++){
  const a=i/28,b=(i+1)/28,xa=first+5.6*a,xb=first+5.6*b;
  cord([xa,netTop(a),z],[xb,netTop(b),z],.055,'#f5efdb');
  cord([xa,netTop(a)-.74,z],[xb,netTop(b)-.74,z],.032,'#e5dec4');
 }
 for(let i=0;i<=28;i++){
  const t=i/28,xx=first+5.6*t,hi=netTop(t);
  cord([xx,hi-.74,z],[xx,hi,z],.026,'#dae1cf');
 }
 for(let j=1;j<7;j++)box(x,1.485-j*.105,z,5.53,.024,.027,'#d0dbc8');
}
if(!island)for(const x of [-31,-25,-20.5])for(const z of [3,9,15]){box(x,.23,z,2.3,.3,1.15,'#394f54');box(x,.77,z-.35,1.22,.88,.14,'#566a69');}
// Contrasting recessed water, cream coping and blue inner sidewalls.
box(27.5,-.18,-4.5,10.91,.15,22.91,'#247db6');
for(const [x,z,w,d] of [[22,-4.5,.31,23.26],[33,-4.5,.31,23.26],[27.5,-16,10.94,.31],[27.5,7,10.94,.31]]){
 box(x,-.20,z,w,.40,d,'#428db4');box(x,.039,z,w,.12,d,'#e9e8d2');
}
rect(22.16,32.84,-15.84,6.84,-.087,'#b2e2e4');
for(let i=0;i<22;i++){const z=-15.5+i*1.02,x=22.55+((i*17)%7)*1.42;
 lineX(x,x+.56,z,-.097,'#7bb5d0',.017);lineX(x+.12,x+.88,z+.12,-.096,'#60a9cd',.014);
}

for(const [z,dir] of [[6.9,1],[-15.9,-1]]){for(const x of [23.65,24.35]){box(x,.29,z,.06,.73,.06,'#e2eee6');box(x,.63,z+dir*.22,.06,.06,.44,'#e2eee6');}box(24,-.045,z,.74,.08,.21,'#dce7df');}
for(const x of [24.2,26.4,28.6,30.8]){
 lineZ(x,-15.72,6.72,-.067,'#e0ede3',.034);
 for(let i=0;i<30;i++){const z=-15.53+i*.75,nearEnd=i<4||i>25;box(x,-.054,z,.17,.116,.47,nearEnd?'#d47052':i%2?'#f0efe0':'#327aa8');}
}
if(!island)for(const z of [16.1,17.3,18.5]){box(32,.92,z,3.3,1.8,1,'#b89b78');box(30.2,.41,z,2.2,.54,.5,'#94b0a2');}
// Upper walkway leaves the playing volume open all the way to the roof beams.
const bar='#436c5b',track='#a65d45',deck='#c58669';
const {x1,x2,z1,z2}=outer;
for(const [x,z,w,d] of [[0,18.3,32,5.4],[0,-18.3,32,5.4],[-13.4,0,5.2,31.2],[13.4,0,5.2,31.2]])box(x,height-.16,z,w,.32,d,deck);
for(const [l,r,n,s] of [[-14.9,14.9,-19.7,19.7],[-12.4,12.4,-17.4,17.4]])rect(l,r,n,s,height+.026,'#f7e7c8');
lineX(-2.3,2.3,19.5,height+.036,'#f8d381',.16);
function railX(a,b,z){box((a+b)/2,height+.94,z,b-a,.10,.10,bar);box((a+b)/2,height+.48,z,b-a,.055,.055,bar);for(let x=a+.12;x<b;x+=1.45)box(x,height+.49,z,.074,.98,.074,bar)}
function railZ(a,b,x){box(x,height+.94,(a+b)/2,.10,.10,b-a,bar);box(x,height+.48,(a+b)/2,.055,.055,b-a,bar);for(let z=a+.12;z<b;z+=1.45)box(x,height+.49,z,.074,.98,.074,bar)}
railX(-10.8,10.8,15.6);railX(-10.8,10.8,-15.6);railZ(-15.6,15.6,10.8);railZ(-15.6,15.6,-10.8);
railX(-16,-1.95,21);railX(1.95,16,21);railX(-16,16,-21);railZ(-21,21,16);railZ(-21,21,-16);
// Four outer track corners are visibly load-bearing; the columns are in
// the ground collision model and never narrow the main stair/running line.
for(const p of trackPosts){
 const underside=height-.32;
 box(p.x,underside/2,p.z,p.width,underside,p.width,'#586f66').name='track-column';
 box(p.x,.095,p.z,p.width+.30,.19,p.width+.30,'#687e73');
 box(p.x,underside-.115,p.z,p.width+.38,.23,p.width+.38,'#647e70');
}
const count=23,run=stair.z2-stair.z1;
for(let i=0;i<count;i++){const h=(i+1)/count*height;box(0,h/2,stair.z2-(i+.5)/count*run,4,h,run/count+.02,'#a5ac89');lineX(-1.93,1.93,stair.z2-(i+.87)/count*run,h+.008,'#e3debc',.028);}
for(const x of [-1.96,1.96]){const midZ=(stair.z1+stair.z2)/2,p=box(x,height/2+.95,midZ,.085,.085,Math.hypot(height,run),bar);p.rotation.x=Math.atan2(height,run);}
if(island){
 for(const mesh of meshes)mesh.updateMatrix();
 return meshes;
}
// Roof is shared by the exterior and the interior. No freestanding sign in the running path.
box(0,10.55,3,74.2,.4,54,'#a54a3e').name='roof';
box(0,9.61,-23.6,74,1.88,.43,'#aec5b6');
for(const x of [-36.9,36.9])box(x,9.47,3,.3,1.95,53,'#849e8f');
const shift=worldSports(0,0,0);
const transform=new T.Matrix4().makeTranslation(...shift).multiply(new T.Matrix4().makeScale(-sportsSite.sx,sportsSite.sy,-sportsSite.sz));
for(const mesh of meshes){mesh.updateMatrix();mesh.matrix.premultiply(transform);mesh.matrixAutoUpdate=false;}
return meshes;
}
