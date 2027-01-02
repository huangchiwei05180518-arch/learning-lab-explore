// Visitor deck and contact points. Coordinates are local to the space
// centre. The street, flight renderer and detached model share this plan.
import {spaceCentre as site} from './sites.js';
import {portWalks,gallerySide,galleryLimit} from './space-wing-plan.js';
import {fixture,inSight} from './fixtures.js';
const [west,east,back,front]=site.hall,[mx,mz]=site.mast,[x,z]=site.pad;
const pi=Math.PI,f=site.floor;
export const opening=1.57;
export const consoles=fixture('missionBoard',[-5.97,f,-3.26,0],[-2.858,2.858,-.94,.643],{
  ports:{'port-operations':[0,1.49,.18],'port-track':[0,2.2,-1.735]},
  actions:{missionBoard:[-3.16,3.16,.68,3.17]},
  views:[[0,2.451,0,.037]]
});
export const suits=fixture('crewSeal',[-7.57,f,4.53,pi],[-1.459,1.459,-.44,.69],{
  ports:{'port-headset':[.706,1.66,.081],'port-suit':[-.72,1.141,.233]},
  actions:{crewSeal:[-1.79,1.79,.69,3.066]},views:[[0,2.57,0,-.169]]
});
export const capsule=fixture('crewWindow',[-3.887,f,3.931,pi],[-1.364,1.364,-1.102,1.119],{
  ports:{'port-window':[0,1.693,-.631],'port-seat':[0,.831,.128]},
  actions:{crewWindow:[-1.584,1.584,1.147,3.05]},views:[[0,2.507,0,-.139]]
});
export const legs=fixture('recovery',[site.leg[0],f,site.leg[1],pi-.321],
  [-1.417,1.417,-1.414,1.414],{
    ports:{'port-legs':[0,.64,1.136]},actions:{recovery:[-2.051,2.051,1.431,3.942]},
    views:[[0,3.341,0,-.061]]
  });
export const tower=fixture('studyFlight',[mx,f,mz,-pi/2],[-.842,.842,-.844,.846],{
  ports:{'port-board':[0,1.18,.834],'port-lift':[0,site.bridge-f,0]},
  actions:{studyFlight:[-1.59,1.59,.94,3.31]},views:[[0,2.39,0,.066]]
});
export const devices=[
  [consoles,'比對兩個高度','重看任務航線'],
  [suits,'檢查通話','結束通話'],
  [capsule,'試看舷窗','收起地平線'],
  [legs,'展開回收腳','收起回收腳'],
  [tower,'搭電梯登艙']
];
export const duty=[...devices.flatMap(([d])=>d.ports),
  ['port-pad',x,site.padFloor,z],['port-hatch',x,site.bridge+1.004,z-.902],
  ['port-camera',x,site.bridge+1.014,z],['port-bridge',mx,site.bridge,mz+1.84]];
export function stationAt(p){
  for(const [unit,...labels] of devices){
    if(unit.reach(unit.id,p.x,p.z)&&inSight(p,unit.position,.481))return [unit.id,...labels];
  }
}
export function portDecision(u,v){
  if(!site.within(u,v,site.footprint,.51))return null;
  const [a,b]=site.local(u,v);
  const inside=galleryLimit(site.gallery,a,b);
  if(inside!==null)return inside;
  if(Math.hypot(x-a,z-b)<2.127)return false;
  if(devices.some(([unit])=>unit.within(a,b,unit.footprint,.19)))return false;
  if(a>=west-.215&&a<=east+.215&&(Math.abs(b-back)<.257||Math.abs(b-front)<.257))return false;
  if(Math.abs(b)>opening-.197&&Math.abs(b)<front+.24&&
    (Math.abs(a-west)<.26||Math.abs(a-east)<.26))return false;
  return true;
}
export const portDoor=site.pose(site.entrances.spaceport);
// The same path also serves as the direct boarding shortcut. All legs pass
// through both physical doors. Do not teleport from a plaza button to orbit.
export const stops=[
  ['進任務控制室',...consoles.views[0]],
  ['到太空衣架',...suits.views[0]],
  ['看返回艙剖面',...capsule.views[0]],
  ['走到發射場',.012,-.31,-1.478,.715],
  ['看回收腳',...legs.views[0]],
  ['到登艙電梯',...tower.views[0]],
  ['回太空中心門口',...site.entrances.spaceport]
];
export const walks=portWalks(site,{
  id:site.id,near:p=>!p.elevation&&!gallerySide(site.gallery,p)&&p.x>=site.lane[0]&&p.x<=site.approach[1]&&Math.abs(p.z)<=6.037,
  via:[[-13.21,0],[-10.93,0],[-9.364,-.014],[-8.811,2.16],[-7.381,-1.49],[-5.764,0],
    [-6.04,2.437],[-2.701,0],[-.85,0],[.217,0],[-.279,1.717],[-.482,4.867],
    [2.972,.13],[3.984,-2.019],[3.686,-4.359],[6.4,-2.94],[8.85,-3.741],
    [9.14,2.197],[4.022,2.168],[3.983,5.35],[-10.97,-5.72],[-10.97,5.66]],
  stops,lessonStops:[5]
});
