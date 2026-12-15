// Walkway markings on pre-existing dry land. Plan: kc321-port-shore/port-layout.json
// eb3ad8189775e41e14b087571b3ff58888546599e8fb45d0510eed76b184c7d0.
// These surfaces never modify walk/rail collision or water; the final point
// meets the existing public pier ramp and has no connection to water or freight.
import {landscape,terrainHeight} from './terrain.js?v=city-seabed-2';
import {metroLine as line} from './architecture/sites.js';
const [entryX]=line.entrances['metro-centre'],bend=line.centreZ+1.92;
const apron=[[entryX,line.centreZ+.24],[entryX,bend],[10.45,bend],[10.45,51.5]];
const points=[...apron.map(p=>line.world(...p)),[34,51.5],[45,55.4],[59,60.3],[95.7,60.3],[97,60.3]].map(p=>Object.freeze(p));
export const shoreRoute=Object.freeze({
  points:Object.freeze(points), widths:Object.freeze([.42,.42,.42,1.05,1.05,1.05,1.05,.70]), city:points[0],port:[97,60.3]
});
export const shoreColors=Object.freeze({bed:0x4d6970,port:0x26b6a5,return:0xffcf7e});
const segments=points.slice(1).map(([x,z],i)=>{
  const [a,b]=points[i],len=Math.hypot(x-a,z-b),u=(x-a)/len,v=(z-b)/len;
  return {a,b,x,z,len,u,v,width:shoreRoute.widths[i]};
});
function dist2(x,z,{a,b,len,u,v}){
  const s=Math.max(0,Math.min(len,(x-a)*u+(z-b)*v));
  return (x-a-s*u)**2+(z-b-s*v)**2;
}
export function shoreRouteStage(x,z){
  if(!segments.some(s=>dist2(x,z,s)<=s.width*s.width))return '';
  if(x>=93.8)return 'shore';
  const [u,v]=line.local(x,z);
  return u<18&&v<line.centreZ+1.45?'city':'trail';
}
// The existing terrain mesh is triangulated on the same 3.3u grid, so sample
// mesh triangles, not a curve that may dip below the rendered ground in gaps.
export function shoreMarkHeight(x,z){
  let y=-1.35;
  if(x>=landscape.west){
    const step=3.3,i=landscape.west+Math.floor((x-landscape.west)/step)*step;
    const j=landscape.north+Math.floor((z-landscape.north)/step)*step;
    const u=(x-i)/step,v=(z-j)/step;
    const a=terrainHeight(i,j),b=terrainHeight(i+step,j),c=terrainHeight(i,j+step),d=terrainHeight(i+step,j+step);
    y=u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v);
  }
  // Only the old civic sidewalk and western part of the existing station apron
  // touch this finite route. Their actual surface heights are fixed below.
  if(x<=14.75&&z>=42.905&&z<=44.195)y=Math.max(y,.0875);
  if(x<=14.75&&z>=38.71&&z<=43.29)y=Math.max(y,.0545);
  const [u,v]=line.local(x,z);
  if((u>=5.538&&u<=11.21&&v>line.centreZ+1.28&&v<line.centreZ+2.576)||
    (u>5.745&&u<8.12&&Math.abs(v-line.centreZ)<1.25))y=Math.max(y,.115);
  return y;
}
export function drawShoreRoute(surface){
  const floor=[],inbound=[],outbound=[];
  const add=(arr,pts,h)=>{for(const [x,z] of pts)arr.push(x,shoreMarkHeight(x,z)+h,z);};
  function ribbon(arr,s,lo,hi,h){
    const n=Math.ceil(s.len/.27);
    const pose=(t,off)=>[s.a+s.u*t-s.v*off,s.b+s.v*t+s.u*off];
    for(let j=0;j<n;j++){
      const t=s.len*j/n,v=s.len*(j+1)/n;
      const a=pose(t,lo),b=pose(t,hi),c=pose(v,lo),d=pose(v,hi);
      add(arr,[a,b,c,b,d,c],h);
    }
  }
  function disk(x,z,r){
    const n=14;
    for(let i=0;i<n;i++){
      const a=2*Math.PI*i/n,b=2*Math.PI*(i+1)/n;
      add(floor,[[x,z],[x+r*Math.cos(a),z+r*Math.sin(a)],[x+r*Math.cos(b),z+r*Math.sin(b)]],.027);
    }
  }
  function arrow(arr,s,t,offset,sign){
    const narrow=s.width<.6, len=narrow?.23:.41, head=narrow?.115:.195;
    const pose=(a,b)=>[s.a+s.u*a-s.v*b,s.b+s.v*a+s.u*b];
    add(arr,[pose(t+sign*len,offset),pose(t-sign*len,offset-head),pose(t-sign*len,offset+head)],.047);
  }
  segments.forEach((s,i)=>{
    ribbon(floor,s,-s.width,s.width,.027);
    const offset=s.width<.6?.19:.45, stroke=s.width<.6?.042:.062;
    ribbon(inbound,s,-offset-stroke,-offset+stroke,.038);
    ribbon(outbound,s,offset-stroke,offset+stroke,.038);
    if(i>0)disk(s.a,s.b,Math.min(s.width,segments[i-1].width));
    const cadence=s.width<.6?2.0:5.1;
    for(let t=Math.min(1.08,s.len*.30);t<s.len-.35;t+=cadence){
      if(t<.26)continue;
      arrow(inbound,s,t,-offset,1);arrow(outbound,s,Math.min(t+.55,s.len-.31),offset,-1);
    }
  });
  for(const [v,c] of [[floor,shoreColors.bed],[inbound,shoreColors.port],[outbound,shoreColors.return]])surface(v,c);
}
