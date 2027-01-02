import {buildExhibitHall} from './teaching-cases.js';
import {bridge} from './drill-forms.js';

const steel=0x243c4e,alarm=0xcf3725,brass=0xf8ad44,red=0xba3929,
  plaster=0xefe6ce,alloy=0xb8cacc,blue=0x328b9a,light=0xffe396;
const palette={dark:steel,trim:alarm,wall:plaster,metal:brass,ink:'#81312b',glass:0xa3d8d6};

function model(s,work){
  const {tube,box,ring,oval}=s;
  if(work.model==='riser'){
    box(steel,0,.032,0,1.966,.064,1);
    for(const x of [-.873,.834])box(alloy,x,.77,-.249,.061,1.421,.075);
    for(let i=0;i<3;i++){
      const y=.485*i;
      box(plaster,0,y+.491,-.167,1.942,.057,.615);
      box(blue,.598,y+.267,-.411,.429,.369,.048);
      tube(alarm,[-.623,y+.253,.263],[-.139,y+.253,.263],.051);
      tube(brass,[-.176,y+.253,.221],[-.176,y+.253,.433],.081);
      tube(steel,[-.176,y+.253,.432],[-.176,y+.253,.445],.056);
      ring(blue,-.403,y+.263,.335,.062,.014);
      box(red,.231,y+.216,-.054,.239,.345,.272);
      box(steel,.231,y+.216,.093,.149,.146,.039);
    }
    tube(alarm,[-.623,.064,.263],[-.623,1.503,.263],.072);
    for(const h of [.094,.566,1.059,1.458])tube(brass,[-.623,h,.263],[-.623,h+.056,.263],.095);
  }else if(work.model==='detector'){
    // Cut through the front of a room to show air collecting overhead.
    box(steel,0,.717,-.51,2.263,1.384,.098);
    for(const x of [-1.065,1.065])box(plaster,x,.683,-.21,.123,1.351,.603);
    box(alloy,0,.043,0,2.28,.086,1.097);
    box(plaster,0,1.362,0,2.279,.118,1.117);
    for(const [x,h,r] of [[-.711,.39,.107],[-.664,.651,.143],[-.566,.947,.172],
      [-.397,1.167,.163],[-.108,1.144,.154],[.151,1.171,.12],[.339,1.185,.081]])
      oval(0x9caeb5,x,h,.027,r*1.258,r,r);
    box(blue,-.689,.148,.003,.446,.128,.384);
    for(const [r,h] of [[.304,1.293],[.264,1.222],[.206,1.155]])
      tube(h===1.222?steel:plaster,[.571,h,.093],[.571,h-.071,.093],r,r,16);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      box(plaster,.571+.247*Math.sin(a),1.19,.093+.247*Math.cos(a),.06,.09,.06,0,a);
    }
    oval(alarm,.571,1.139,.307,.044,.032,.033);
  }else if(work.model==='outrigger'){
    box(steel,0,.044,0,2.366,.088,1.285);
    box(alarm,0,.454,0,1.861,.354,.527);
    box(plaster,-.776,.729,0,.353,.22,.549);
    box(blue,-.777,.728,.288,.291,.143,.043);
    for(const a of [-1,1]){
      for(const b of [-1,1]){
        const x=.531*a,z=.547*b;
        tube(steel,[x,.302,.221*b],[x,.302,.338*b],.165,.165,12);
        box(alloy,.855*a,.361,z*.734,.099,.088,.381);
        box(brass,.855*a,.238,z,.127,.313,.116);
        box(steel,.855*a,.09,z,.226,.057,.185);
      }
      const z=.157*a;
      for(const h of [.659,.822])tube(brass,[.456,h,z],[-1.123,h+.531,z],.027);
      for(let i=0;i<7;i++){
        const x=.4-i*.247,h=.677+i*.083;
        tube(alloy,[x,h,z],[x,h+.167,z],.022);
      }
    }
    tube(steel,[.406,.626,0],[.406,.833,0],.235,.22,12);
  }else throw Error('Unknown fire exhibit '+work.id);
}
// The desk is in the classroom across from the first case, at full walking scale.
// Four roofs are one diagram. The open alley and the street share an axis.
function classroom(s,{x,z,width:w,depth:d,roofs,room}){
  const {box,sign}=s;
  s.group(x,0,z,Math.PI/2,()=>{
    box(steel,0,.521,0,w-.127,.784,d-.116);
    box(0xad6c47,0,.968,0,w,.11,d);
    box(0x455965,0,1.039,0,w-.043,.034,d-.028);
    for(const [u,h] of roofs){
      box(0xf1ca9b,u,1.056+h/2,-.058,.351,h,.336);
      box(red,u,1.074+h,-.058,.412,.051,.388);
      box(0x79523b,u-.083,1.157,.117,.082,.202,.024);
      box(0x467782,u+.077,1.209,.117,.079,.081,.024);
      if(h>.35)box(0x467782,u,1.338,.117,.23,.071,.024);
    }
    box(steel,0,2.12,-.243,w,.39,.078);
    sign(room,0,2.12,-.199,w-.099,.34,0,'#79392a');
    for(const u of [-1,1])box(steel,u*(w/2-.04),1.47,-.243,.048,.922,.047);
    sign('街屋縮尺模型',0,.686,d/2-.053,1.895,.256,0,'#224454');
    s.part({channel:'streetExit',active:true},()=>{
      box(0x96ffb4,-.091,1.062,.011,.128,.01,.552);
      sign('出口 ↓',-.091,.964,d/2+.005,.687,.216,0,'#046444');
      for(const a of [-1,1])box(0xfff6bc,-.091+.034*a,1.072,.164,.035,.012,.127,0,.663*a);
    });
  });
}
function approach(s,e){
  bridge(s,e);
  classroom(s,e.lesson);
  const mid=(e.front-e.landing)/2;
  s.box(light,e.x,2.891,mid,1.013,.049,.186);
  const [w,h]=e.bridgeBoard;
  s.box(steel,e.x,2.676,-e.landing-.029,w+.058,h+.064,.053);
  s.sign('訓練塔',e.x,2.676,-e.landing+.005,w,h,0,'#81312b');
}
export function* drillGallery(list,e){
  yield* buildExhibitHall(list,e,palette,model,approach,Math.PI);
}
