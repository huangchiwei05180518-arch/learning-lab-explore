import {canopy,ribs,portico,reach as end,pieces as panels,pitch as step,bays as spans} from './arena-forms.js';
import {skateLane} from './skate-lane.js';
import {openRound} from './arena-round.js';
import {changing,changingEntrance,rinseBay,courtside,waterSwitch,footBath} from './arena-kit.js';
import {shell} from './shell.js';
import {overviewOf} from './building-view.js';
import {height,stair} from '../../packages/sports-hall/v2/layout.mjs';
import {sportsPlan} from './arena-zones.js';
import {lobbyView as home,sportsZone,sportsFrom,sportsFoot,stand} from '../sports-integration.mjs?v=city-bia-visible-4';
import {biaStation} from '../body-composition-data.mjs';
import {gym} from './sites.js';
import {inSight} from './fixtures.js';
import {roomAsset} from './interior-plan.js';
import {workshop,ink,oak,light,paper,wood,pi} from './campus-fit.js';

const h=height*gym.scale;
const outside=gym.pose(gym.entrances.sports);
const flame=0xc85430,blue=0x19485a,navy='#163e50';
const basketStop='到籃球場試投';
const court=[-5,9.56,Math.atan2(-5,9.56-12.3),.226];
export const lobbyBoard=Object.freeze({z:spans.at(-3),y:9.93,tilt:.385,width:8.65,h:3.216});
export const inspect=overviewOf(gym,{
  side:1,focus:[0,5.5,3.147],range:92.1,span:55.1,azimuth:.318,tilt:.345,
  whole:'轉動視角，看看起伏的屋頂怎麼跨過三個場地。',
  cut:'沿著三角形桁架找支點，泳道和球場中間都沒立柱。'
});
export const duty=[...sportsPlan.ports,['attendant',-7.35,1.291,24.824],['booking',-6.648,1.18,25.6],
  ['test-scale',biaStation.x,.21,biaStation.z],['coach',-28.51,1.57,9.742],
  ['pool-watch',33.976,1.84,-5.972],['scoreboard',0,7.746,-23.103],
  ['swim-south',24.5,.164,7.06],['swim-north',24.5,.164,-16.13],['locker',30.169,1.036,17.48]];
export function* build(list){
  // Opaque seams and transparent roof lights are both removed in cutaway.
  // The truss model and wall glazing remain visible underneath.
  const panels=[],skin=shell(panels);
  canopy(skin,true);skin.finish();
  for(const mesh of panels){mesh.userData.roofPanel=true;list.push(mesh);}
  yield;
  yield* workshop(list,gym,duty,roof,facade,concourse,skateLane);
}
const visit=gym.route({
  id:'sports',clearance:.052,
  observations:new Map([...sportsPlan.observations,
    ['進館看分區','觀賽請沿服務臺旁的綠線入席，中央樓梯通往二樓跑道。'],
    ['上樓進跑道','沿內圈開始跑，看看跑道怎麼繞過挑高球場。']
  ]),
  // A visitor who steps out of the tour can rejoin it from either bank
  // of seats. Each row leads straight back to the central flight.
  via:[...sportsPlan.via,[-stand.lane,stand.turn],[-stand.lane,0],
    ...Array.from({length:stand.rows},(_,i)=>
      [-stand.front-i*stand.depth-.48,0,(i+1)*stand.rise*gym.scale])],
  near:()=>true,
  stops:[
    ['進館看分區',...home],
    ['到服務臺取號',-7.251,27.866,.021,-.153],
    ['到分析儀前',biaStation.spawnX,biaStation.spawnZ,pi/2,-.135],
    ['看羽球網',-23.455,-8.885,.021,.024],
    [basketStop,...court],
    ['上樓進跑道',0,18.66,-1.483,-.138,h],
    ['沿跑道過彎',13.428,18.828,.176,.036,h],
    ['下樓到更衣區',...changing.locker,-pi/2,-.041],
    ['到泳池看屋頂',25.389,12.632,.034,.337],
    ['到池邊試游',24.5,8.514,0,-.323],
    ...sportsPlan.stops,
    ['循大廳回正門',...gym.entrances.sports]
  ]
});
// Only the game being joined or left may be entered. All other practice
// areas stay clear of through-traffic, independently of which bays are in use.
visit.guideLane=(from,to)=>{
  const ends=[from,to].filter(([,,h])=>!h).map(([x,z])=>gym.local(x,z));
  const reserved=sportsPlan.mounted.filter(({frame,spec})=>
    !ends.some(([u,v])=>frame.within(u,v,spec.reach,.05)));
  if(!reserved.length)return;
  return (x,z,height)=>{
    if(height)return true;
    const [u,v]=gym.local(x,z);
    return !reserved.some(({frame,spec})=>frame.within(u,v,spec.reach,.05));
  };
};
visit.beginRound=equipment=>openRound(equipment,visit);
visit.start=outside.slice(0,2);
// Reuse the demonstration's own approach. Moving the bay or inserting
// a new stop ahead of it must move the playing entrance as well.
export function courtStop(key){
  if(key==='basket')return visit.stops.findIndex(([label])=>label===basketStop);
  const bay=sportsPlan.mounted.find(b=>b.frame.id===key);
  return bay?visit.stops.findIndex(([label])=>label===bay.spec.caption):-1;
}
visit.near=p=>!!sportsZone(p.x,p.z,p.elevation)&&p.elevation>=0;
const lockerIndex=visit.stops.findIndex(([title])=>title==='下樓到更衣區');
visit.entranceLabel=(p,i)=>{
  if(p.elevation===0&&i===lockerIndex)return '到 07 置物櫃';
  if(i===lockerIndex+1)return '經沖身道到泳池';
};
visit.freeStep=(p,i,guided=true)=>{
  // A walk-in has already crossed the doorway. Keep following the usual
  // 13 stops when F is active, but reset the entrance when back outside.
  if(!sportsFoot(p.x,p.z))return 0;
  const a=sportsFrom(p.x,p.z,p.elevation);
  if(a.level===0&&(changingEntrance(a.x,a.z)||a.x>changing.entry[0]&&a.z>changing.deck[1])){
    // Returning from the deck, even after a guided arrival, takes the
    // dry aisle to the door. An early turn must not skip the locker.
    if(i>lockerIndex+1)return visit.stops.length-1;
    if(guided&&i>=lockerIndex)return i;
    const [,fold,shield,left,right]=changing.walls;
    const pastLocker=a.x>=changing.locker[0]-.5||
      (a.x>fold[1]&&a.z>=shield[2])||
      (a.x>left[1]&&a.x<right[0]&&a.z<=left[3]);
    return i===lockerIndex+1||pastLocker?lockerIndex+1:lockerIndex;
  }
  if(guided&&i)return i;
  if(a.level===2)return 6;
  const bay=sportsPlan.mounted.find(({frame})=>frame.reach(frame.id,a.x,a.z));
  if(bay)return visit.stops.findIndex(([label])=>label===bay.spec.caption)+1;
  if(a.x>18&&a.z<=14)return a.z>=7&&a.z<9.8||a.z< -16?10:9;
  if((a.x< -18&&a.z>=-2)||fixtureAt(p)?.[0]==='gymPass')return 2;
  return 1;
};
export const walks=[visit];
export function fixtureAt(p){
  if(!visit.near(p)||p.elevation!==0)return null;
  const a=gym.locate(p);
  if(Math.abs(a.x)<2.74&&a.z>=27.05&&a.z<=29.47)return ['startRound','開館巡查'];
  if(a.z>rinseBay.front&&a.z<rinseBay.back){
    const i=Math.floor((a.x-rinseBay.start)/rinseBay.width);
    if(i>=0&&i<rinseBay.count)return [waterSwitch(i),'打開淋浴','關閉淋浴'];
  }
  if(a.x>courtside.test[0]-1&&a.x<courtside.desk[0]&&Math.abs(a.z)<2.16&&inSight(a,[13.1,0]))return ['scoreHome','主隊試記兩分','記分歸零'];
  if(a.x>footBath[1]+.36&&a.x<29.12&&a.z>16&&a.z<19.8&&inSight(a,[30.19,17.477]))return ['locker','打開置物櫃','關上櫃門'];
  if(a.x< -20&&a.x> -26.05&&a.z< -7&&a.z> -11.69&&inSight(a,[-23,-12]))return ['netLine','標出網子高度','收起高度線'];
  if(a.z>26&&a.z<=28.6&&a.x>=-10&&a.x< -5&&inSight(a,[-7.36,25.7]))return ['gymPass','領示範號碼牌','交還號碼牌'];
  if(a.z>=10.61&&a.z<13.16&&a.x>=22.43&&a.x<=27.089&&inSight(a,[25.4,-7]))return ['span','標出屋梁','收起標記'];
  return sportsPlan.at(a);
}

// The court is requested only on entry or an explicit cutaway. Looking
// through a window or walking down the adjacent street never requests it.
const hall=roomAsset('./gym-interior.js'),floor=roomAsset('../sports-world.mjs'),staff=roomAsset('./people.js');
export const interior={
  name:'體育館場地',cutaway:true,
  contains:p=>sportsFoot(p.x,p.z),
  async load(){
    const [room,workshop,people,devices]=await Promise.all([hall(),floor(),staff(),sportsPlan.renderer()]);
    return {build:list=>room.arrange(list,devices,{...workshop,...people}),fixtureAt};
  }
};

const aRoof=Array.from({length:panels+1},(_,i)=>-end+i*step);
const ridge=gym.ceiling;
function roof(s){
  const {box,tube,part}=s;
  // Keep the triangulated trusses visible in cutaway. Every pair of
  // chords samples its own section, including the two highlighted spans.
  function chord(i,z,highlight=false){
    const l=aRoof[i],r=aRoof[i+1],y=ridge(l,z),v=ridge(r,z);
    const rad=Math.atan2(v-y,step),m=(l+r)/2,k=(v+y)/2,w=Math.hypot(step,v-y);
    if(highlight){
      box(0xffce3c,m,k-1.281,z,w+.075,.235,.352,0,0,rad);
      return;
    }
    box(blue,m,k-.613,z,w+.032,.155,.239,0,0,rad);
    box(0x31575b,m,k-1.293,z,w+.061,.101,.159,0,0,rad);
    const a=[l,y-1.29,z],b=[l,y-.62,z],c=[r,v-1.29,z],d=[r,v-.62,z];
    tube(0x4c7777,a,b,.053,.053,5,true);
    tube(0x3a6467,i%2?a:b,i%2?d:c,.045,.045,5,true);
  }
  for(const z of spans){
    for(let i=0;i<panels;i++)chord(i,z);
    for(const x of [-36.91,-18,18,36.91]){
      const y=ridge(x,z)-.485;
      // Lift the uprights clear of the existing gym and locker-room doors.
      const open=x===18&&z>19&&z<23||x===-18&&((z>9&&z<14)||(z> -12&&z< -7));
      const base=open?3.738:0;
      box(ink,x,(base+y)/2,z,.298,y-base,.311);
    }
  }
  for(const x of [-29,-13.32,0,13.32,28.69]){
    for(const z of [-19,-12,-5,2,9,16,22.24,27.34]){
      const y=ridge(x,z)-1.612;
      box(ink,x,y,z,.483,.152,3.03);
      box(light,x,y-.104,z,.412,.087,2.998);
    }
  }
  part({channel:'span',active:true},()=>{
    for(const z of [-10.5,3.5]){
      for(let i=20;i<panels;i++)chord(i,z,true);
      for(const x of [18,36.854]){
        const y=ridge(x,z)-1.21;
        box(0xffce3c,x,y/2,z,.352,y,.366);
      }
    }
    s.sign('跨過泳道',26.336,4.235,3.68,3.591,.734,0,navy,'#ffdc73');
  });
}

// Deep timber reveals follow the sweep of the roof. The upper window
// looks through to actual trusses, daylight and the opposite stand.
function clerestory(s){
  const {box,tube,glassFace}=s;
  for(const dir of [-1,1]){
    const z=dir>0?29.395:-23.464;
    for(let i=0;i<panels;i++){
      const l=aRoof[i],r=aRoof[i+1],y=ridge(l,z),v=ridge(r,z);
      const m=(l+r)/2,k=(y+v)/2,rad=Math.atan2(v-y,step),w=Math.hypot(step,v-y);
      glassFace(0x439baf,[l,4.52,z],[r,4.52,z],[r,v-.448,z],[l,y-.448,z]);
      box(ink,l,(y+4.075)/2,z,.109,y-4.935,.233);
      box(blue,m,k-.809,z,w+.053,.767,.186,0,0,rad);
      // Only high sections need solar baffles. Leave the low band clear.
      const height=y-6.042;
      if(height>.5){
        for(const offset of [0,.38]){
          const x=l+offset;
          const top=ridge(x,z)-1.045;
          box(offset?0xc67d43:oak,x,(top+5.2)/2,z+dir*.156,.097,top-5.2,.315,0,dir*.33);
        }
      }
      tube(0xe9a559,[l,y-1.189,z+dir*.136],[r,v-1.189,z+dir*.136],.068,.068,6);
    }
  }
}

function facade(s){
  const {box,pane,sign,glassFace,tube}=s;
  ribs(s,true);clerestory(s);portico(s,true);
  for(const side of [-1,1]){
    const end=side*36.944;
    box(0x61818b,end,.467,2.971,.303,.946,53.013);
    const cuts=[-23.489,...spans.slice(1,-1),29.417];
    for(let i=1;i<cuts.length;i++){
      const l=cuts[i-1],r=cuts[i],y=ridge(end,l),v=ridge(end,r);
      const upper=(z,h)=>[end,h-.438,z];
      glassFace(0x579dab,[end,.94,l],[end,.94,r],upper(r,v),upper(l,y));
      const rad=-Math.atan2(v-y,r-l),width=Math.hypot(v-y,r-l);
      box(blue,end,(y+v)/2-.94,(l+r)/2,.31,1.073,width+.036,rad);
      box(oak,end+side*.153,(y+v)/2-1.478,(l+r)/2,.24,.151,width+.034,rad);
      for(const a of [l,(l+r)/2]){
        const h=ridge(end,a)-.446;
        box(ink,end,h/2,a,.345,h,.164);
        box(wood,end+.211*side,h/2+.323,a,.316,h-.73,.131,0,.261*side);
      }
      const start=[end+.136*side,.976,(l+r)/2];
      for(const z of [l,r])tube(paper,start,[end+.163*side,ridge(end,z)-1.418,z],.166,.093,6);
    }
    for(const h of [.955,3.393])box(ink,end,h,2.971,.318,.123,52.931);
    for(const dir of [-1,1]){
      const z=dir>0?29.397:-23.487,u=dir>0?3.307:0;
      const w=36.969-u,m=side*(w/2+u);
      box(0xd5b582,m,.507,z,w,1.02,.284);
      pane(m,2.672,z,w,3.315);
      box(blue,m,4.443,z,w,.236,.371);
      for(let i=0;i<12;i++){
        const x=side*(u+i*w/11);
        box(ink,x,2.687,z,.124,3.38,.269);
        if(i)box(0xb46538,x,2.555,z+dir*.21,.111,3.765,.361,0,side*.375);
      }
      for(const y of [1.069,3.353])box(ink,m,y,z,w,.111,.192);
      if(dir>0){
        box(flame,m,4.587,z+.241,w,.651,.319);
        box(0xeb9b55,m,4.827,z+.415,w,.071,.047);
      }
    }
  }
  sign('出口　↑',0,3.812,29.175,3.147,.687,pi,navy);
  for(const x of [-14.72,15.44]){
    box(ink,x,4.618,29.933,4.74,.782,.082);
    sign(x<0?'01   健身房':'02   游泳池',x,4.617,29.982,4.609,.757,0,navy);
  }
}


// Low-detail view through the real glazing. Keep a floor, a stair, the
// upper deck and the pool at their final heights until the full court
// replaces them in a single frame. No sheet in front of the windows.
function concourse(s){
  const {box,tube}=s,orange='#b44522',cream='#fff4d9';
  // Hang the directory beneath the truss beyond the stair. Close to
  // the door a higher board clears both sloping rails. Keep the same
  // texture and enlarge its frame to maintain the reading angle.
  const {z:boardZ,y,tilt,width,h}=lobbyBoard;
  const dz=Math.sin(tilt),dy=Math.cos(tilt),rise=h/2+.084;
  for(const d of [-1,1]){
    const x=d*3.454;
    tube(ink,[x,y+rise*dy,boardZ+rise*dz],[x,gym.ceiling(x,boardZ)-1.275,boardZ],.031);
    box(oak,d*(width/2+.132),y,boardZ,.123,rise*2,.218,tilt);
  }
  box(ink,0,y,boardZ,width+.18,rise*2,.165,tilt);
  s.art('gym-directory',0,y-.091*dz,boardZ+.091*dy,width,h,0,468,174,(ctx,w,h)=>{
    ctx.fillStyle=navy;ctx.fillRect(-3,-3,w+6,h+6);
    ctx.fillStyle=orange;ctx.fillRect(w/2,0,w/2,56);
    ctx.fillStyle='#006468';ctx.fillRect(0,0,w/2,56);
    ctx.fillStyle='#14534f';ctx.fillRect(0,118,w/2,56);
    ctx.fillStyle='#215b8b';ctx.fillRect(w/2,118,w/2,56);
    ctx.fillStyle=cream;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold 42px "Noto Sans CJK TC","PingFang TC","Microsoft JhengHei",sans-serif';
    ctx.fillText('↖ 觀眾席',w/4,28,214);
    ctx.fillText('↑ 2F 跑道',w*3/4,28,214);
    ctx.fillText('↖  羽球場',w/4,87,214);
    ctx.fillText('籃球場  ↗',w*3/4,87,214);
    ctx.fillText('←  健身房',w/4,145,214);
    ctx.fillText('更衣區  →',w*3/4,145,214);
    ctx.fillRect(w/2-1,64,2,103);
  },ink,tilt);
  s.part({fromStreet:true},()=>{
    box(0xd5ddc8,0,-.287,3,74,.544,54);
    box(0xc2caa9,0,-.011,24.9,34,.02,9);
    box(0xc79463,0,-.005,0,21.5,.02,31.1);
    box(0x669680,-27,-.006,-12,16,.018,18);
    box(0x78848c,-27,-.006,9.5,16,.018,20);
    box(0x389fb0,27.5,-.006,-4.5,11,.018,23);
    for(const side of [-1,1]){
      box(0xc66a44,0,height-.156,18.3*side,32,.31,5.4);
      box(0xc66a44,13.4*side,height-.156,0,5.2,.31,31.2);
      for(const z of [-20.04,20.04])box(ink,15.38*side,height/2,z,.86,height,.86);
      for(const z of [4.5,26])box(side<0?0x809988:0x719e95,18*side,1.83,z,.71,3.66,z>23?6:13);
    }
    // Match the original tread count and rails on both sides of the
    // loading boundary. The observer sees the same flight through the door.
    const count=23,run=stair.z2-stair.z1;
    for(let i=0;i<count;i++){
      const rise=height*(i+1)/count;
      box(0xa5ac89,0,rise/2,stair.z2-(i+.5)*run/count,4,rise,run/count+.02);
      box(0xe3debc,0,rise+.008,stair.z2-(i+.87)*run/count,3.86,.012,.028);
    }
    for(const x of [-1.96,1.96])box(0x436c5b,x,height/2+.95,(stair.z1+stair.z2)/2,
      .085,.085,Math.hypot(height,run),Math.atan2(height,run));
    box(blue,-7.787,.51,25.366,4.118,1.06,.759);
    box(oak,-7.787,1.065,25.366,4.239,.126,.89);
  });
}
