/* Original scene geometry for a fictional educational line. Units are scene coordinates. */
import {metroLine as line} from './architecture/sites.js';
import {platforms,metroFoot,archPosts} from './architecture/metro-plan.js';
export {metroFoot};
export const {platformX,trackX}=line,fenceX=line.track[0],metroFloor=.36;
export const metroStations=platforms.map(({id,z,campus})=>{
  const [x,worldZ]=line.world(platformX,z);
  return {id,name:campus?'校園站':'市中心站',x,z:worldZ,entry:line.pose(line.entrances[id]),
    kind:'urban',districtGroup:'城市捷運',radius:10.6*line.scale,
    observations:[],fallbackPoster:'city/metro-route.svg',metro:true,summary:'這是教學用的假想路線，不是臺中捷運。'};
});
const duration=3.8, approach=2.4, doorTime=.336;
export function boardingAt(x,z){
  const [u,v]=line.local(x,z);
  if(u<18||u>=fenceX)return null;
  const i=platforms.findIndex(s=>Math.abs(v-s.z)<=1.7);
  return i>=0&&metroFoot(x,z)===true?metroStations[i]:null;
}
export function createMetro(){
  return twoStopRail({platforms,boardingAt,line,trackX,platformX});
}
// Each controller owns only numbers. The station and metro use the same
// approach, boarding, door timing, departure and alighting sequence.
export function twoStopRail({platforms,boardingAt,line,trackX,platformX,exitTurn=Math.PI/2}){
  const platformFor=id=>platforms.find(p=>p.id===id),other=id=>platforms.find(p=>p.id!==id);
  let railZ=platforms[0].z, phase='', from='', to='', startZ=railZ, endZ=railZ, time=0;
  // The lesson starts on the street with the train at the opposite station,
  // so the learner observes an actual approach before first boarding.
  function resetForLesson(){
    railZ=platforms[1].z;
    phase='';from='';to='';startZ=railZ;endZ=railZ;time=0;
  }
  const busy=()=>['boarded','riding','arrived'].includes(phase);
  const moving=()=>phase==='riding'||phase==='waiting';
  function read(x,z){
    const platform=boardingAt(x,z);
    if(busy())return {phase,at:phase==='arrived'?to:from,to, z:railZ, aboard:true,action:phase==='boarded'?'發車':phase==='arrived'?'下車':''};
    if(!platform)return null;
    const local=platform.id,here=railZ===platformFor(local).z;
    if(phase==='waiting'&&to===local)return {phase:'waiting',at:local,z:railZ,action:''};
    if(phase==='waiting')return {phase:'elsewhere',at:local,z:railZ,action:''};
    return {phase:here?'ready':'platform',at:local,to:other(local).id,z:railZ,action:here?'上車':'候車'};
  }
  function act(x,z){
    const status=read(x,z);
    if(!status?.action)return false;
    if(status.phase==='platform'){
      phase='waiting';to=status.at;time=0;startZ=railZ;endZ=platformFor(to).z;return null;
    }
    if(status.phase==='ready'){
      phase='boarded';from=status.at;to=other(from).id;
      const [a,b]=line.world(trackX,railZ);
      return {x:a,z:b,yaw:line.heading+(railZ>platformFor(to).z?0:Math.PI),pitch:-.124};
    }
    if(status.phase==='boarded'){
      phase='riding';time=0;startZ=railZ;endZ=platformFor(to).z;return null;
    }
    if(status.phase==='arrived'){
      const [a,b]=line.world(platformX,platformFor(to).z);
      phase='';return {x:a,z:b,yaw:line.heading+exitTurn,pitch:-.078};
    }
    return false;
  }
  function step(dt){
    if(!moving())return false;
    const trip=phase==='riding', max=trip?duration:approach;
    time=Math.min(max,time+dt);
    // Preserve the trip time and hold the train still during both door strokes.
    const p=Math.max(0,Math.min(1,(time-doorTime)/(max-2*doorTime)));
    railZ=startZ+(endZ-startZ)*p*p*(3-2*p);
    if(time===max){railZ=endZ;phase=trip?'arrived':'';}
    return true;
  }
  return {read,act,step,busy,moving,resetForLesson,get z(){return railZ;},
    get position(){return line.world(trackX,railZ);},
    get destination(){return phase?to:other(platforms.find(s=>s.z===railZ)?.id)?.id;},
    get open(){
      if(!moving())return 1;
      const left=(phase==='riding'?duration:approach)-time;
      const u=Math.max(0,1-Math.min(time,left)/doorTime);
      return u*u*(3-2*u);
    }
  };
}
export function buildMetroGround(b){
  const {box}=b, grey=0x52686e;
  box(0x89968c,trackX,-.085,32,4.4,.17,34);
  for(let z=16.6;z<=47.7;z+=1.05)box(0x514d49,trackX,.065,z,2.65,.13,.22);
  for(const x of [trackX-.87,trackX+.87])box(0x485c60,x,.138,32, .11,.16,31.7);
  for(const x of [20.24,24.74])for(let z=17;z<=47;z+=1.05){
    // Leave platform-side apertures at the fixed train doors.
    if(x<21&&platforms.some(s=>Math.abs(z-s.z)<1.48))continue;
    box(grey,x,.6,z,.095,1.2,.095);box(grey,x,.93,z,.08,.07,1.1);
  }
}
// Small street silhouette remains legible while the station loads.
export function buildMetroStation(b,{z,campus,edge,accent,columns}){
  const [l,r,n,f]=edge,c=(l+r)/2;
  b.box(0xe4dbc5,c,.052,z,r-l,.126,f-n);
  b.box(0xffc446,19.93,.123,z,.23,.016,4.16);
  b.box(0x237275,18.65,.13,z,.98,.03,1.55);
  b.box(accent,c,3.011,z,r-l+.33,.211,f-n+.19);
  b.box(0xc0ded8,c,3.244,z,r-l-.9,.273,1.72);
  for(const [x,v] of columns)b.box(0x43575d,x,1.503,v,.17,2.999,.17);
  if(!campus)return;
  b.box(0xd7cda7,15.56,.043,16.55,1.46,.08,9);
  b.box(accent,15.55,2.32,12.5,2.4,.28,.33);
  for(const x of archPosts)b.box(0x596e72,x,1.18,12.5,.16,2.32,.2);
}
export function buildMetroCar(b){
  const {box}=b, dark=0x1e3b46, white=0xe4e9dc, teal=0x188186, yellow=0xfae3a1;
  box(dark,trackX,.215,0,3.12,.29,7.1);
  box(white,trackX,2.47,0,3.13,.22,7.1);
  for(const x of [trackX-1.49,trackX+1.49]){
    if(x<trackX){
      for(const z of [-2.49,2.49])box(teal,x,.66,z,.14,.46,2.12);
      box(yellow,x,.375,0,.16,.035,2.73);
    }else box(teal,x,.66,0,.14,.46,7.1);
    box(white,x,2.33,0,.15,.16,7.1);
    for(const z of [-3.4,-1.37,1.37,3.4])box(white,x,1.55,z,.15,1.39,.25);
  }
  for(const z of [-3.47,3.47]){
    box(teal,trackX,1.09,z,3,.98,.16);
    box(white,trackX,2.22,z,3,.58,.16);
    for(const d of [-1.1,1.1])box(yellow,trackX+d,1.08,z*1.03,.38,.2,.08);
  }
  for(const z of [-2.5,2.5])box(dark,trackX-1.1,.72,z,.51,.44,1.18);
}
