/* Original scene geometry for a fictional educational line. Units are scene coordinates. */
export const platformX=18.6, trackX=22.5, fenceX=20.15, metroFloor=.36;
export const metroStations=[
  {id:'metro-centre',name:'市中心站',z:43,entry:[13,43,-Math.PI/2,0]},
  {id:'metro-campus',name:'校園站',z:21,entry:[15.5,12.2,Math.PI,0]}
].map(s=>({...s,x:platformX, kind:'urban',districtGroup:'城市捷運',radius:10.6,
  observations:[], fallbackPoster:'city/metro-route.svg',metro:true,summary:'虛構教學線，非實際臺中捷運。沿地面步道走上月台，在青綠色標記旁候車。'}));
const stations=new Map(metroStations.map(s=>[s.id,s]));
const duration=3.8, approach=2.4;
const other=id=>metroStations.find(s=>s.id!==id);
export function metroFoot(x,z){
  // Campus canopy posts (.17 wide); leave the straight approach at x=15.5 open.
  if(Math.abs(x-15.28)<=.19&&Math.abs(Math.abs(z-21)-.97)<=.19)return false;
  if(x>=fenceX&&x<=25&&z>=16.2&&z<=47.8)return false;
  if(x>=12.8&&x<fenceX&&Math.abs(z-43)<=1.55)return true;
  if(x>=15.2&&x<fenceX&&Math.abs(z-21)<=1.55)return true;
  if(x>=14.8&&x<=16.4&&z>=12&&z<=21)return true;
  return null;
}
export function boardingAt(x,z){
  return x>=18&&x<fenceX?metroStations.find(s=>Math.abs(z-s.z)<=1.7):null;
}
export function createMetro(){
  let railZ=43, phase='', from='', to='', startZ=43, endZ=43, time=0;
  // The lesson starts on the street with the train at the opposite station,
  // so the learner observes an actual approach before first boarding.
  function resetForLesson(){
    railZ=stations.get('metro-campus').z;
    phase='';from='';to='';startZ=railZ;endZ=railZ;time=0;
  }
  const busy=()=>['boarded','riding','arrived'].includes(phase);
  const moving=()=>phase==='riding'||phase==='waiting';
  function read(x,z){
    const platform=boardingAt(x,z);
    if(busy())return {phase,at:phase==='arrived'?to:from,to, z:railZ, aboard:true,action:phase==='boarded'?'發車':phase==='arrived'?'下車':''};
    if(!platform)return null;
    const local=platform.id;
    if(phase==='waiting'&&to===local)return {phase:'waiting',at:local,z:railZ,action:''};
    if(phase==='waiting')return {phase:'elsewhere',at:local,z:railZ,action:''};
    return {phase:railZ===platform.z?'ready':'platform',at:local,to:other(local).id,z:railZ,action:railZ===platform.z?'上車':'候車'};
  }
  function act(x,z){
    const status=read(x,z);
    if(!status?.action)return false;
    if(status.phase==='platform'){
      phase='waiting';to=status.at;time=0;startZ=railZ;endZ=stations.get(to).z;return null;
    }
    if(status.phase==='ready'){
      phase='boarded';from=status.at;to=other(from).id;
      return {x:trackX,z:railZ,yaw:-Math.PI/2,pitch:0};
    }
    if(status.phase==='boarded'){
      phase='riding';time=0;startZ=railZ;endZ=stations.get(to).z;return null;
    }
    if(status.phase==='arrived'){
      phase='';return {x:platformX,z:stations.get(to).z,yaw:Math.PI/2,pitch:0};
    }
    return false;
  }
  function step(dt){
    if(!moving())return false;
    const trip=phase==='riding', max=trip?duration:approach;
    time=Math.min(max,time+dt);const p=time/max,q=p*p*(3-2*p);
    railZ=startZ+(endZ-startZ)*q;
    if(p===1){railZ=endZ;phase=trip?'arrived':'';}
    return true;
  }
  return {read,act,step,busy,moving,resetForLesson,get z(){return railZ;}};
}
export function buildMetroGround(b){
  const {box}=b, grey=0x52686e;
  box(0x89968c,trackX,-.085,32,4.4,.17,34);
  for(let z=16.6;z<=47.7;z+=1.05)box(0x514d49,trackX,.065,z,2.65,.13,.22);
  for(const x of [trackX-.87,trackX+.87])box(0x485c60,x,.138,32, .11,.16,31.7);
  for(const x of [20.24,24.74])for(let z=17;z<=47;z+=1.05){
    // Leave platform-side apertures at the fixed train doors.
    if(x<21&&metroStations.some(s=>Math.abs(z-s.z)<1.48))continue;
    box(grey,x,.6,z,.095,1.2,.095);box(grey,x,.93,z,.08,.07,1.1);
  }
}
export function buildMetroStation(b,{z,id}){
  const {box}=b, grey=0x52686e, blue=0x125f63, cream=0xe8e4cc;
  {
    box(cream,17,.055,z,6.25,.12,2.84);
    box(0xe6b853,19.96,.129,z,.22,.028,2.72);
    box(blue,18.65,.13,z,.98,.03,1.55);
    box(id==='metro-campus'?0x29568d:blue,17.44,id==='metro-campus'?2.19:2.55,z,5.36,.22,id==='metro-campus'?2.20:3.28);
    for(const v of (id==='metro-campus'?[-.97,.97]:[-1.28,1.28])){const h=id==='metro-campus'?2.19:2.55;box(grey,15.28,h/2,z+v,.17,h,.17);}
    box(0xedf6df,15.31,1.84,z+1.23,.12,.54,1.4);
  }
  if(id!=='metro-campus')return;
  box(0xd7cda7,15.56,.043,16.55,1.46,.08,9);
  box(0x29568d,15.55,2.32,12.5,2.4,.28,.33);
  for(const x of [14.55,16.51])box(0x596e72,x,1.18,12.5,.16,2.32,.2);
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
