/* Original scene geometry for a fictional educational line. Units are scene coordinates. */
import {metroLine as line} from './architecture/sites.js';
import {platforms,metroFoot,subwayY} from './architecture/metro-plan.js';
export {metroFoot};
export const {platformX,trackX}=line,fenceX=line.track[0],metroFloor=.36;
export const metroStations=platforms.map(({id,z,campus})=>{
  const [x,worldZ]=line.world(platformX,z);
  return {id,name:campus?'校園站':'市中心站',x,z:worldZ,entry:line.pose(line.entrances[id]),
    kind:'urban',districtGroup:'地下捷運・B1 月台',radius:6.51*line.scale,
    observations:[],fallbackPoster:'city/metro-route.svg?v=island-transit-1',metro:true,summary:'島上地下捷運往返市中心站與校園站。從市中心站地面出口，可沿人行道走到商圈公車站。這是教學用的假想路線，不是臺中捷運。'};
});
const duration=3.8, approach=2.4, doorTime=.336;
export function boardingAt(x,z,y){
  if(y!==subwayY)return null;
  const [u,v]=line.local(x,z);
  if(u<18||u>=fenceX)return null;
  const i=platforms.findIndex(s=>Math.abs(v-s.z)<=1.7);
  return i>=0&&metroFoot(x,z)===true?metroStations[i]:null;
}
export function createMetro(){
  return railService({platforms,boardingAt,line,trackX,platformX});
}
// Each controller owns only numbers. The station and metro use the same
// approach, boarding, door timing, departure and alighting sequence.
export function railService({platforms,boardingAt,line,trackX,platformX,exitTurn=Math.PI/2}){
  const platformFor=id=>platforms.find(p=>p.id===id);
  const other=id=>platformFor(platformFor(id)?.next)||platforms.find(p=>p.id!==id);
  let railZ=platforms[0].z, phase='', from='', to='', startZ=railZ, endZ=railZ, time=0;
  // The lesson starts on the street with the train at the opposite station,
  // so the learner observes an actual approach before first boarding.
  function resetForLesson(){
    railZ=platforms[1].z;
    phase='';from='';to='';startZ=railZ;endZ=railZ;time=0;
  }
  const busy=()=>['boarded','riding','arrived'].includes(phase);
  const moving=()=>phase==='riding'||phase==='waiting';
  const angle=()=>line.angle?.(railZ)||0;
  const heading=()=>line.heading+angle()+(railZ>platformFor(to).z?0:Math.PI);
  const alternative=()=>phase==='boarded'?platformFor(from)?.choices?.find(id=>id!==to):null;
  const travelTime=()=>phase==='riding'?Math.max(duration,Math.abs(endZ-startZ)*.119):Math.max(approach,Math.abs(endZ-startZ)*.075);
  function read(x,z,y){
    const platform=boardingAt(x,z,y);
    if(busy())return {phase,alternate:alternative(),at:phase==='arrived'?to:from,to, z:railZ, aboard:true,action:phase==='boarded'?'發車':phase==='arrived'?'下車':''};
    if(!platform)return null;
    const local=platform.id,here=railZ===platformFor(local).z;
    if(phase==='waiting'&&to===local)return {phase:'waiting',at:local,z:railZ,action:''};
    if(phase==='waiting')return {phase:'elsewhere',at:local,z:railZ,action:''};
    return {phase:here?'ready':'platform',at:local,to:other(local).id,z:railZ,action:here?'上車':'候車'};
  }
  function act(x,z,y){
    const status=read(x,z,y);
    if(!status?.action)return false;
    if(status.phase==='platform'){
      phase='waiting';to=status.at;time=0;startZ=railZ;endZ=platformFor(to).z;return null;
    }
    if(status.phase==='ready'){
      phase='boarded';from=status.at;to=other(from).id;
      const [a,b]=line.world(trackX,railZ);
      return {x:a,z:b,yaw:heading(),pitch:-.124};
    }
    if(status.phase==='boarded'){
      phase='riding';time=0;startZ=railZ;endZ=platformFor(to).z;return null;
    }
    if(status.phase==='arrived'){
      const [a,b]=line.world(platformX,platformFor(to).z);
      phase='';return {x:a,z:b,yaw:line.heading+angle()+exitTurn,pitch:-.078};
    }
    return false;
  }
  function step(dt){
    if(!moving())return false;
    const trip=phase==='riding',max=travelTime();
    time=Math.min(max,time+dt);
    // Preserve the trip time and hold the train still during both door strokes.
    const p=Math.max(0,Math.min(1,(time-doorTime)/(max-2*doorTime)));
    railZ=startZ+(endZ-startZ)*p*p*(3-2*p);
    if(time===max){railZ=endZ;phase=trip?'arrived':'';}
    return true;
  }
  return {read,act,step,busy,moving,resetForLesson,get z(){return railZ;},
    get angle(){return angle();},
    changeDirection(){
      const id=alternative();
      if(!id)return null;
      to=id;
      return {yaw:heading(),pitch:-.124};
    },
    get position(){return line.world(trackX,railZ);},
    get destination(){return phase?to:other(platforms.find(s=>s.z===railZ)?.id)?.id;},
    get open(){
      if(!moving())return 1;
      const left=travelTime()-time;
      const u=Math.max(0,1-Math.min(time,left)/doorTime);
      return u*u*(3-2*u);
    }
  };
}
export function buildMetroGround(b){
  const {box}=b, grey=0x52686e;
  const h=.115-subwayY;
  // Level street landing around the south side. The route to the pier
  // never crosses a stairwell, and remains public without boarding.
  box(0xd9d5bd,8.37,h-.092,line.centreZ+1.932,5.652,.174,1.285);
  for(const {stair:s,accent} of platforms){
    const {top,end,half,steps,axis}=s, span=end-top,tread=span/steps;
    const slab=(t,c,y,w,h,d,col)=>{
      const [x,z]=s.point(t,c);
      box(col,x,y,z,axis?w:d,h,axis?d:w);
    };
    for(let i=0;i<steps;i++){
      const j=steps-1-i, floor=.115-subwayY*j/steps;
      slab(top+(i+.5)*tread,0,floor-.148,half*2,.296,tread+.003,i%2?0xc6c6b9:0xd4d1bd);
      slab(top+(i+.1)*tread,0,floor+.008,half*2,.018,.048,i%6?0xf7edce:0xe3a239);
    }
    const surface=.115-subwayY;
    for(const side of [-1,1]){
      const c=side*(half+.082);
      slab(top+span/2,c,surface/2+.469,.17,surface+1,span+.05,0xb5c6bf);
      slab(top+span/2,c,surface+.995,.238,.095,span+.1,accent);
    }
    slab(end+.056,0,surface+.277,half*2+.34,1.37,.145,0xb5c6bf);
    slab(end+.056,0,surface+.995,half*2+.42,.095,.19,accent);
    slab(top-s.run*.56,0,surface-.123,half*2+.37,.245,s.run*1.12,0xd9d5bd);
  }
  box(0x89968c,trackX,-.085,32,4.4,.17,34);
  for(let z=16.6;z<=47.7;z+=1.05)box(0x514d49,trackX,.065,z,2.65,.13,.22);
  for(const x of [trackX-.87,trackX+.87])box(0x485c60,x,.138,32, .11,.16,31.7);
  for(const x of [20.24,24.74])for(let z=17;z<=47;z+=1.05){
    // Leave platform-side apertures at the fixed train doors.
    if(x<21&&platforms.some(s=>Math.abs(z-s.z)<1.48))continue;
    box(grey,x,.6,z,.095,1.2,.095);box(grey,x,.93,z,.08,.07,1.1);
  }
}
// A street entrance and actual steps remain visible while details load.
// All vertical dimensions are relative to the track frame, including grade.
export function buildMetroStation(b,{stair:s,accent}){
  const L=s.end-s.top,[x,z]=s.point(s.top+L*.5);
  if(s.axis){
    for(let i=-2;i<=2;i++)
      b.box(i%2?0x2b7397:0x27618b,x+i*.404,3.286-.041*i*i-subwayY,z,.433,.158,L+.234,0,0,-i*.177);
    b.box(accent,x,2.523-subwayY,s.top,2.052,.598,.161);
  }else{
    for(const side of [-1,1]){
      b.box(side<0?0xae3027:0xe54d35,s.top+L*.5,3.183-subwayY,z+side*.634,L+.36,.246,1.317,.162*side);
    }
    b.box(accent,s.top,2.532-subwayY,z,.194,.593,2.589);
  }
  for(const side of [-1,1]){
    const [a,c]=s.point(s.top,side*(s.half+.094));
    b.box(0x405a61,a,1.45-subwayY,c,.16,2.99,.16);
  }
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
