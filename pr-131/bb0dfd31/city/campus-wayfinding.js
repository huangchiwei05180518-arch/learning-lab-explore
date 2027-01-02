// Mark only the existing walk between the fictional station and the original
// physics hall. These meshes never participate in movement or rail eligibility.
import {metroLine as line} from './architecture/sites.js';
const route=[line.world(line.platformX,line.campusZ),line.world(15.55,line.campusZ),line.world(...line.entrances['metro-campus']),[-8,10.82],[-8,.68],[-8,-2.65]];
const legs=route.slice(1).map(([x,z],i)=>{
  const [a,b]=route[i],len=Math.hypot(x-a,z-b),u=(x-a)/len,v=(z-b)/len;
  return {a,b,len,u,v};
});
function distance(x,z,{a,b,len,u,v}){
  const t=Math.max(0,Math.min(len,(x-a)*u+(z-b)*v));
  return Math.hypot(x-a-t*u,z-b-t*v);
}
export function campusWayAt(x,z){
  if(distance(x,z,legs[0])<=.72)return 'platform';
  if(distance(x,z,legs[1])<=.58)return 'gate';
  if(distance(x,z,legs[2])<=.68)return 'plaza';
  if(z<.1&&distance(x,z,legs[4])<=.85)return 'hall';
  if(distance(x,z,legs[3])<=.83)return 'entrance';
  return '';
}
const notes=Object.freeze({
  platform:'往實驗樓：沿出口上樓，走向藍色校門。',
  gate:'往實驗樓：上樓過校門後左轉。沿橘箭頭可回捷運入口。',
  plaza:'找 B02：在博物館前背向館門找書架。藍箭頭去實驗樓；橘箭頭回校園站。',
  entrance:'沿藍箭頭進物理實驗樓；橘箭頭回校園站。',
  hall:'回捷運校園站：從原門出去，沿橘箭頭走。'
});
export const campusWayNote=stage=>notes[stage]??'';
export const campusWayColors=Object.freeze({physics:0x2361a5,station:0xb95b25});
// The marks are separated at surface joints. Heights are the surveyed tops
// of the existing station paving, blue-gate path, or plaza blocks.
const paints=[
  [],
  [[15.56,11.74,.115]],
  [[20.17,10.82,.112],[17.85,10.82,.112],[15.84,10.82,.112],[14.35,10.82,.085],[12.55,10.82,.07],[8.55,10.82,.085],[5.15,10.82,.07],[3.02,10.82,.07],[-2.8,10.82,.07],[-4.85,10.82,.07],[-7.33,10.82,.085]],
  [[-8,7.7,.085],[-8,6,.085],[-8,3.1,.085],[-8,1.49,.085]]
];
export function drawCampusWay(surface){
  const [a,b]=route[2];
  const pad=[[14.51,.109,10.04],[14.51,.109,11.598],[a-.991,.109,b-.78],[a-.991,.109,b+.779]];
  surface([...pad[0],...pad[1],...pad[2],...pad[2],...pad[1],...pad[3]],0xe8ddc6);
  for(const [direction,color] of [[1,campusWayColors.physics],[-1,campusWayColors.station]]){
    const vertices=[];
    paints.forEach((points,i)=>{
      const {u,v}=legs[i],lane=direction*.117;
      for(const [px,pz,top] of points){
        const [x,z]=i<2?line.world(px,pz):[px,pz];
        const point=(along,across)=>[x+u*along-v*(lane+across),top+.021,z+v*along+u*(lane+across)];
        const tail=point(-.36*direction,-.033),upper=point(-.36*direction,.033);
        const a=point(.03*direction,-.033),b=point(.03*direction,.033);
        // The tail and triangular head share one edge region in the same plane.
        vertices.push(...tail,...upper,...a,...upper,...b,...a,
          ...point(.38*direction,0),...point(.025*direction,-.081),...point(.025*direction,.081));
      }
    });
    surface(vertices,color);
  }
}
