// An independent car on the existing teaching line. Body parts are in
// coach coordinates. No duplicate simulation, network timetable or texture.
import {metroLine as line} from './sites.js';
import {metroStations,metroFloor} from '../metro.js';
import {exhibitRig} from './transport-studio.js';

const pi=Math.PI,half=pi/2;
const ivory=0xf2efe5,steel=0x6a878e,bright=0xd1e2dd,deck=0x44666a,
  teal=0x107471,ink=0x182f39,light=0xfff4bb,accent=0xe6a341,metal=0x9eadb0;

function coachShell(s){
  const {box,soft,tube,pane}=s;
  box(ink,0,.294,0,3.074,.129,6.891);
  box(deck,0,metroFloor-.012,0,2.964,.025,6.85);
  soft(ivory,0,2.752,0,3.067,.341,6.839,.168);
  soft(steel,0,2.925,0,2.004,.12,3.33,.053);
  for(let i=-6;i<=6;i++)box(ink,0,2.986,i*.212,1.634,.022,.06);
  for(const side of [-1,1]){
    const x=side*1.493;
    box(ivory,x,2.436,0,.146,.478,6.663);
    box(teal,x,2.638,0,.166,.144,6.651);
    box(metal,x,2.257,0,.166,.051,6.548);
    box(ink,x,2.191,0,.138,.058,6.549);
    for(const end of [-1,1]){
      const z=end*2.181;
      box(ivory,x,.691,z,.132,.76,2.237);
      box(teal,x,.719,z,.15,.471,2.236);
      box(accent,x,.486,z,.165,.066,2.236);
      box(ink,x,1.079,z,.135,.064,2.231);
      for(const k of [-1,1]){
        const at=z+k*.995;
        box(ivory,x,1.621,at,.138,1.225,.201);
        box(ink,x,1.631,at-k*.116,.14,1.164,.055);
      }
      box(steel,x,1.622,z,.081,1.121,.064);
      pane(x,1.626,z,1.81,1.083,half,0x699eaa);
      tube(steel,[side*.871,.337,z-.287],[side*.871,.337,z+.287],.066);
      for(const k of [-1,1])tube(ink,[side*.77,.331,z+k*.292],[side*.97,.331,z+k*.292],.113);
    }
    box(bright,side*1.398,.374,0,.221,.028,2.138);
    box(accent,side*1.297,.392,0,.067,.008,2.133);
    box(steel,side*.843,2.562,0,.237,.086,6.429);
    box(light,side*.843,2.513,0,.181,.024,6.367);
    box(0xb2c6be,side*.561,.364,0,.016,.006,6.46);
  }
  for(const end of [-1,1]){
    s.group(0,0,3.329*end,end<0?pi:0,()=>{
      soft(teal,0,.681,0,3.083,.869,.368,.187);
      soft(ink,0,.479,.19,2.649,.202,.103,.091);
      box(steel,0,.401,.293,.658,.167,.207);
      soft(ivory,0,2.519,0,3.032,.578,.354,.214);
      box(ink,0,2.218,.024,2.86,.083,.233);
      box(ink,0,1.104,.031,2.871,.071,.271);
      for(const side of [-1,1]){
        tube(ivory,[side*1.388,.934,.043],[side*1.388,2.452,-.061],.149,.14);
        soft(ink,side*1.02,.821,.207,.651,.223,.089,.105);
        soft(light,side*1.045,.817,.259,.454,.133,.045,.063);
        tube(ink,[side*.911,1.121,.172],[side*.35,1.428,.164],.016);
        tube(ink,[side*.615,1.117,.17],[side*.215,1.595,.166],.018);
      }
      pane(0,1.656,.021,2.572,1.112,0,0x6dabad,-.067);
      box(ink,0,1.61,0,.073,1.174,.08);
      box(steel,0,.735,-.176,2.732,.714,.213);
      box(0x243e48,0,1.111,-.169,2.675,.068,.349);
      soft(ink,0,2.324,-.198,2.456,.361,.099,.07);
      for(const station of metroStations){
        s.part({destination:station.id},()=>{
          s.sign('往  '+station.name,0,2.47,.187,1.861,.294,0,'#112e36','#ffdf79');
          s.sign('往  '+station.name,0,2.318,-.253,2.25,.293,pi,'#143847','#ffe990');
        });
      }
      s.sign('M1     市中心站     ●━━━━●     校園站     M2',0,.855,-.298,2.346,.227,pi,'#f3eee5','#16464a');
    });
  }
}

function cabin(s){
  const {box,tube,ring,soft}=s;
  for(const side of [-1,1]){
    const x=side*1.142;
    tube(bright,[side*.67,2.407,-3.097],[side*.67,2.407,3.097],.034);
    for(const end of [-1,1]){
      const z=end*2.124;
      soft(0xc3d4cd,x,.611,z,1.97,.458,.52,.096,0,half);
      for(let j=-1;j<=1;j++){
        const shade=j===-end?accent:0x1c767a;
        soft(shade,x,.814,z+j*.617,.591,.153,.563,.071,0,side*half);
        soft(shade,side*1.357,1.081,z+j*.617,.588,.529,.11,.087,-.129,-side*half);
      }
      for(const v of [end*1.133,end*3.076]){
        tube(bright,[side*.789,.364,v],[side*.789,2.536,v],.036);
        tube(metal,[side*.789,1.286,v],[side*1.357,1.286,v],.034);
        tube(bright,[side*.67,2.401,v],[side*1.335,2.401,v],.032);
        tube(accent,[side*.79,1.452,v],[side*.79,1.947,v],.042);
      }
      for(const d of [1.327,1.979,2.637]){
        box(steel,side*.67,2.307,end*d,.041,.21,.036);
        ring(accent,side*.67,2.119,end*d,.104,.021,0,side*.53);
      }
    }
  }
}

function gates(s){
  // Only the platform-side pair slides. The opposite windows keep the
  // view of the moving landscape and the full-width central aisle.
  for(const side of [-1,1])for(const leaf of [-1,1]){
    const x=side*1.466,z=leaf*.535;
    s.part({door:side<0?leaf:0},()=>{
      const {box}=s;
      box(steel,x,.754,z,.073,.818,1.062);
      box(teal,x,.737,z,.092,.474,1.052);
      box(accent,x,.479,z,.095,.049,1.052);
      box(steel,x,2.136,z,.073,.176,1.061);
      for(const i of [-1,1])box(steel,x,1.607,z+i*.486,.073,.934,.093);
      box(ink,x,1.299,z-leaf*.5,.082,1.847,.033);
      box(accent,x,1.302,z,.044,.027,.946);
    });
  }
}

export function* trainModel(list){
  const pose={x:line.trackX,z:line.centreZ,yaw:0};
  const rig=exhibitRig('metro-coach',pose,0,s=>{
    coachShell(s);cabin(s);gates(s);
  });
  const {root,mount}=rig;
  rig.eye=mount('passenger-eye',0,metroFloor+1.76,0);
  rig.seat=mount('crew-seat',0,.826,-2.762);
  rig.cab=mount('cab-view',0,1.677,-2.827);
  rig.threshold=mount('platform-side',-1.533,metroFloor,0);
  rig.signal=mount('departure-board',0,2.324,-3.175);
  const doors=root.children.filter(part=>part.userData.door);
  const boards=root.children.filter(part=>part.userData.destination);
  rig.sync=rail=>{
    if(pose.z!==rail.z)rig.setPose({...pose,z:rail.z});
    for(const leaf of doors)leaf.position.z=leaf.userData.door*rail.open*1.024;
    for(const sign of boards)sign.visible=sign.userData.destination===rail.destination;
  };
  list.push(root);
  yield;
}
