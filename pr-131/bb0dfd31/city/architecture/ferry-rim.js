// The jetty faces the side of this double-ended ferry. Even the street
// view has two equal landing aprons, a cut-back cabin and two pilot houses.
import {shell} from './shell.js';
import {seaLevel} from '../terrain.js?v=city-seabed-2';

export const breadth=[[0,2.055],[2.613,2.055],[3.381,2.014],[4.168,1.817],
  [4.756,1.497],[5.06,1.2],[5.168,1.018]];
const ink=0x162b39,paint=0xf56c24,cream=0xffefc7,teak=0xbc7945;

export function ferryHull(s,near){
  const side=near?breadth:breadth.filter((_,i)=>!(i%2));
  // Each closed section proceeds from the keel up the port edge
  // (+X with the lit end sailing forward), then back across the top and down to the keel.
  const frames=[...side.slice(1).reverse().map(([z,b])=>[-z,b]),...side].map(([z,b])=>{
    const knuckle=Math.max(0,Math.abs(z)-3.45)*Math.sign(z);
    const edge=near?[
      [b*.685,-.557,z-knuckle*.317],[b*.907,-.111,z-knuckle*.176],
      [b*.982,.164,z-knuckle*.065],[b,.727,z],[b*1.019,.767,z],
      [b*1.019,.895,z],[b,.924,z],[b,1.055,z]
    ]:[[b*.9,-.414,z-knuckle*.14],[b,.807,z],[b,1.055,z]];
    return [...edge,...edge.slice().reverse().map(([x,y,z])=>[-x,y,z])];
  });
  const colors=near?[0xb84021,0x8f2d1a,0x183245,0x293e4a,ink,0x354451,paint,teak]:[ink,paint,teak];
  for(let n=1;n<frames.length;n++){
    const a=frames[n-1],b=frames[n];
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      s.face(colors[Math.min(i,a.length-2-i)]??ink,a[i],a[j],b[j],b[i]);
    }
  }
  for(const [p,d] of [[frames[0],-1],[frames.at(-1),1]]){
    for(let i=0;i<colors.length-1;i++){
      const face=[p[i],p[i+1],p.at(-i-2),p.at(-i-1)];
      s.face(colors[i],...(d>0?face:face.reverse()));
    }
  }
}

export function ferryProfile(b,pose){
  b.batch((list,x,y,z)=>{
    const s=shell(list,x,y,z);
    s.group(pose.x,seaLevel,pose.z,pose.yaw,()=>{
      ferryHull(s,false);
      s.box(paint,0,1.353,0,3.419,.604,6.539);
      s.pane(0,1.989,3.26,3.32,.68);
      s.pane(0,1.989,-3.26,3.32,.68);
      s.box(cream,0,2.366,0,3.54,.151,6.632);
      s.box(paint,0,2.468,0,3.802,.135,7.071);
      for(const a of [-1,1]){
        s.pane(a*1.686,1.99,0,6.488,.684,Math.PI/2);
        for(const v of [-3.22,0,3.22])s.box(ink,a*1.686,1.984,v,.092,.692,.087);
        s.box(paint,0,2.889,a*1.454,2.139,.748,1.816);
        for(const v of [-1,1]){
          s.pane(v*1.073,3.595,a*1.454,1.813,.68,Math.PI/2);
          s.pane(0,3.595,a*1.454+v*.902,2.15,.68);
          s.box(ink,v*1.071,3.596,a*2.359,.081,.668,.076);
        }
        s.box(cream,0,3.993,a*1.454,2.589,.157,2.214);
        s.box(paint,a*.672,3.473,0,.521,1.89,.536);
        s.box(ink,a*.672,4.493,0,.564,.187,.572);
        s.box(ink,0,4.616,a*1.576,.078,1.154,.077);
        s.box(cream,0,4.842,a*1.576,.853,.061,.078);
      }
    });
    s.finish();
  });
}
