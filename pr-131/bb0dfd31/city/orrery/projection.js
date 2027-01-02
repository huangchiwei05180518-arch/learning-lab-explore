// A common orthographic camera for the guide lines, the globe meshes and
// their hit targets. In a scale view a kilometre means the same thing on
// every body, ring, orbit and the ruler, even while focusing.
import {AU,combine,cross,dot,unit,mul,dimensions} from './orbits.js';
import {Matrix4,Quaternion} from '../../vendor/three.module.js';
const z=[0,0,1];
const turn=(u,v,a)=>combine(u,Math.cos(a),v,Math.sin(a));
export function frame(body,angle,height){
  // For the edge-on measurement the spin axis and orbital normal must
  // BOTH be in the image plane. Looking down the orbital normal wouldn't
  // let the reader measure an actual obliquity with a protractor.
  const north=body?body.normal:z;
  const east=body?unit(combine(body.pole,1,north,-dot(body.pole,north))):[1,0,0];
  const south=cross(east,north);
  const right=turn(east,south,-angle),ahead=cross(right,north);
  const up=turn(north,ahead,-height);
  const eye=cross(right,up);
  return {right,up,eye,project:v=>[dot(v,right),dot(v,up),dot(v,eye)]};
}
function blend(start,end,t){
  if(t===0)return start;
  if(t===1)return end;
  const axes=({right:r,up:u,eye:v})=>new Quaternion().setFromRotationMatrix(new Matrix4().set(
    ...r,0,...u,0,...v,0,0,0,0,1));
  const q=axes(start).slerp(axes(end),t);
  const m=new Matrix4().makeRotationFromQuaternion(q).elements;
  const right=[m[0],m[4],m[8]],up=[m[1],m[5],m[9]],eye=[m[2],m[6],m[10]];
  return {project:v=>[dot(v,right),dot(v,up),dot(v,eye)]};
}
export const extent=body=>body.id==='saturn'?1165.45/500:1;
// Project the two orthogonal vectors of an ellipse through a tilted
// camera. The eigenvalues of M Mᵀ give the projected squared radii. The
// visitor can turn the model edge-on without rebuilding a polyline.
export function ellipse(p,world){
  const {ex,ey,x,y,semi}=p.orbit;
  const e=Math.hypot(ex,ey),c=e?ex/e:1,s=e?ey/e:0;
  const center=combine(x,-semi*ex,y,-semi*ey);
  const [u,v]=world.point(center,p.scale);
  const [a,b]=world.project(combine(x,c,y,s));
  const [d,f]=world.project(combine(x,-s,y,c));
  const q=1-e*e,xx=a*a+q*d*d,yy=b*b+q*f*f,xy=-a*b-q*d*f;
  const half=(xx+yy)/2,diff=Math.hypot((xx-yy)/2,xy);
  const k=semi*world.ppu*p.scale;
  return [u,v,k*Math.sqrt(half+diff),k*Math.sqrt(Math.max(0,half-diff)),Math.atan2(2*xy,xx-yy)/2];
}
export function ruler(ppu){
  const max=88/ppu*AU;
  const power=10**Math.floor(Math.log10(max));
  const km=power*(max>=5*power?5:max>=2*power?2:1);
  return {km,pixels:ppu*km/AU};
}
export function projection(planets,view,box,focus){
  const {index,trueScale,inner,angle,height,detailAngle,detailHeight}=view;
  const main=planets[index],flat=frame(null,angle,height);
  const zoomed=frame(main,detailAngle,detailHeight);
  const camera=blend(flat,zoomed,focus);
  const {x,y,w,h}=box;
  const r=Math.min(w,h)*.419;
  const max=trueScale?(inner?1.84:30.75):(inner?.59:1.141);
  const unity=r/max;
  const target=dimensions(main,trueScale);
  const near=r*(index===6?1.004:.775)/(target.radius*extent(main));
  const ppu=unity*Math.pow(near/unity,focus);
  const center=mul(main.pos,target.scale*(1-(1-focus)*unity/ppu));
  const transform=(v,k)=>camera.project(combine(v,k,center,-1));
  const point=(v,k)=>{
    const [a,b,c]=transform(v,k);
    return [x+w/2+a*ppu,y+h/2-b*ppu,c/max];
  };
  const places=planets.map((p,i)=>{
    const {scale,radius}=dimensions(p,trueScale);
    const [x,y,d]=point(p.pos,scale);
    const basis=p.basis.map(camera.project);
    return {...p,x,y,scale,radius:radius*ppu,basis,d:Math.max(-6,Math.min(6,5*d)),i};
  });
  const bodies=places.filter(p=>{
    if(focus===1)return p.i===index;
    if(inner&&p.i>4)return false;
    const slack=p.radius*extent(p)+5;
    return p.x+slack>=x&&p.x-slack<=x+w&&p.y+slack>=y&&p.y-slack<=y+h;
  });
  return {bodies,selected:places[index],point,ppu,unity,project:camera.project};
}
