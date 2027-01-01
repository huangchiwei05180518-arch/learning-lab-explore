// Only the visitor's route and a tiny log survive unloading the district.
// The rainfall model, controls and garden meshes belong to lazy modules.
import {gridHall as site} from './architecture/sites.js';
import {inGarden,rainAddress} from './architecture/rain-plan.js';
import {teachingInterior} from './architecture/teaching-wing.js';

export function createRainVisit(){
  const e=site.extension,a=e?.garden;
  if(!a)return {route(){},fixture(){},log:{}};
  const landing=e.items.find(t=>t.landing).view;
  const log={at:-1,sample:{},past:null};
  // A manual retreat should make F available to the original tour. E can
  // continue the same experiment without re-running the rain or the valve.
  let headingOut=false;
  const walk=site.route({id:rainAddress.id,clearance:.064,
    near:p=>inGarden(a,p.x,p.z)||teachingInterior(e,p.x,p.z),
    via:[...a.via,[e.x,a.z],[e.x,e.aisle],[e.x,e.front-.67],[e.x,e.front+.47],...a.benches.map(t=>t.slice(2,4))],
    stops:[...a.benches.map(([title,,...v])=>[title,...v]),['走回綠坡展廊',...landing]],
    observations:new Map(a.benches.map(([title,label])=>[title,label+'。'])),
    freeStep:()=>Math.max(log.at,0)
  });
  function local(p){
    if(p.room||p.flying||p.elevation||p.mode!=='walk')return;
    return site.locate(p);
  }
  function route(place){
    if(log.at<0)return;
    const p=local(place);
    if(!p){headingOut=false;return;}
    const garden=inGarden(a,p.x,p.z),inside=teachingInterior(e,p.x,p.z);
    if(garden||!inside)headingOut=false;
    if(log.at===3&&Math.hypot(p.x-landing[0],p.z-landing[1])<.45)log.at=-1;
    else if(garden||inside&&(headingOut||log.at===3))return walk;
  }
  function fixture(place){
    const p=local(place);
    if(!p||log.at===3)return;
    if(inGarden(a,p.x,p.z)){
      const [,label,x,z,yaw]=a.benches[Math.max(log.at,0)];
      if(Math.hypot(p.x-x,p.z-z)<.984&&Math.cos(p.yaw-yaw)>.51)
        return ['studyRain',label];
      if(log.at<0)return ['startRain','上屋頂試雨'];
    }else if(teachingInterior(e,p.x,p.z)&&!headingOut&&Math.abs(p.z-a.z)<4.16){
      if(log.at>=0)return ['startRain','繼續試雨'];
      return ['startRain',log.past?'再試一場雨':'上屋頂試雨'];
    }
  }
  function begin(leaving=false){
    headingOut=leaving;
    if(log.at<0){
      log.at=0;
      if(log.sample.signed)log.sample={};
    }
  }
  return {log,fixture,route,begin};
}
