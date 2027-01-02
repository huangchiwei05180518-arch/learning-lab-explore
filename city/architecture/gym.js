import {canopy,ribs,portico,edgeAt,pieces as panels,pitch as step,bays as spans} from './arena-forms.js';
import {skateLane} from './skate-lane.js';
import {openRound} from './arena-round.js';
import {changing,changingEntrance,rinseBay,courtside,waterSwitch,footBath,turnstile,gateSensor,gateExit,atGate,inFoyer,viewPoint} from './arena-kit.js';
import {shell} from './shell.js';
import {overviewOf} from './building-view.js';
import {court as lines,tank,shuttleCourt,wings} from '../../packages/sports-hall/v2/layout.mjs';
import {sportsPlan} from './arena-zones.js';
import {lobbyView as home,sportsZone,sportsFrom,sportsFoot,gateStage,stand,coachDesk,guardChair} from '../sports-integration.mjs?v=city-bia-visible-4';
import {biaStation} from '../body-composition-data.mjs';
import {gym,gymSpan} from './sites.js';
import {inSight} from './fixtures.js';
import {roomAsset} from './interior-plan.js';
import {workshop,ink,oak,light,paper,wood,pi} from './campus-fit.js';

const {middle,rear}=gymSpan,[west,east]=gym.footprint;
const outside=gym.pose(gym.entrances.sports);
const flame=0xc85430,blue=0x19485a,navy='#163e50';
const basketStop='到籃球場試投',gateStop='刷卡進場',standStop='到看台看球場',lockerStop='到更衣區';
const court=[-5,9.07,Math.atan2(-5,9.07-lines.ring),.226];
const [seatX,seatZ,seatY]=viewPoint(stand),[keysX,keysZ]=courtside.test;
export const lobbyBoard=Object.freeze({z:spans.at(-3),y:9.93,tilt:.385,width:8.65,h:3.216});
export const inspect=overviewOf(gym,{
  side:1,focus:[middle,5.5,6.4],range:78.4,span:46.9,azimuth:.318,tilt:.345,
  whole:'轉動視角，看看起伏的屋頂怎麼跨過三個場地。',
  cut:'沿著三角形桁架找支點，泳道和球場中間都沒立柱。'
});
export const duty=[...sportsPlan.ports,['attendant',-7.35,1.291,24.824],['booking',-6.648,1.18,25.6],
  ['test-scale',biaStation.x,.21,biaStation.z],['coach',coachDesk[0]+.02,1.57,coachDesk[1]+.07],
  ['pool-watch',guardChair[0],1.84,guardChair[1]],['scoreboard',0,7.746,rear+.497],
  ['swim-south',24.5,.164,tank.z2+.06],['swim-north',24.5,.164,tank.z1-.13],['locker',30.169,1.036,17.48]];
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
    ['進館看分區','先到左前方的服務臺領卡，再從中間的閘門刷卡進場。'],
    [gateStop,'擋板已縮進機身，往前走就進到場內。'],
    [standStop,'從第 2 排看球場，兩端籃框和對面的大記分板都沒有被擋住。']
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
    [gateStop,...turnstile.stop,0,-.12],
    ['到分析儀前',biaStation.spawnX,biaStation.spawnZ,pi/2,-.135],
    ['看羽球網',shuttleCourt.x-.4,shuttleCourt.z+3.13,.021,.024],
    [basketStop,...court],
    [standStop,seatX,seatZ,Math.atan2(seatX-courtside.board[0],seatZ),-.004,seatY*gym.scale],
    ['到記分臺',keysX,keysZ,-pi/2,.008],
    [lockerStop,...changing.locker,-pi/2,-.041],
    ['到泳池看屋頂',25.389,12.632,.034,.337],
    ['到池邊試游',24.5,tank.z2+1.51,0,-.323],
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
const stopIndex=name=>visit.stops.findIndex(([title])=>title===name);
const lockerIndex=stopIndex(lockerStop),inside=stopIndex(gateStop)+1,score=stopIndex(standStop)+1;
visit.entranceLabel=(p,i)=>{
  if(p.elevation===0&&i===lockerIndex)return '到 07 置物櫃';
  if(i===lockerIndex+1)return '經沖身道到泳池';
};
// The gate needs a card from the desk. Without one F goes back for it, and
// a game chosen in the foyer waits until the flaps are open. A swipe lasts
// while its owner is at the readers or inside.
let controls;
const last=visit.stops.length-1,deskLabel='到服務臺取號',desk=stopIndex(deskLabel);
const forCard=gym.route({id:'sports',clearance:.052,near:()=>true,
  observations:new Map([['回服務臺領卡','先領示範號碼牌，再回中間的閘門刷卡。']]),
  via:[[0,27.723]],stops:[['回服務臺領卡',-7.251,27.866,.021,-.153]]});
const atReaders=p=>atGate(...gym.local(p.x,p.z));
const waiting=p=>!sportsFoot(p.x,p.z)||inFoyer(...gym.local(p.x,p.z));
visit.admit=(p,equipment)=>{
  controls=equipment;
  if(equipment.active('gymGate')&&waiting(p)&&!atReaders(p))equipment.clearSwitches('gymGate');
  return gateStage(p,equipment)==='card'?forCard:visit;
};
visit.detour=(p,i,equipment)=>i<inside||i===last||!waiting(p)||equipment.active('gymGate')?i:
  equipment.active('gymPass')?inside-1:desk;
visit.freeStep=(p,i,guided=true)=>{
  // A walk-in has already crossed the doorway. Keep following the usual
  // stops when F is active, but reset the entrance when back outside.
  if(!sportsFoot(p.x,p.z))return 0;
  const a=sportsFrom(p.x,p.z,p.elevation);
  const held=controls?.active('gymPass');
  if(controls&&a.level===0&&i!==last&&inFoyer(a.x,a.z)){
    if(controls.active('gymGate')){if(atReaders(p))return Math.max(i,inside);}
    else if(i>=inside)return held?inside-1:desk;
  }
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
  if(a.level===1)return score;
  const bay=sportsPlan.mounted.find(({frame})=>frame.reach(frame.id,a.x,a.z));
  if(bay)return visit.stops.findIndex(([label])=>label===bay.spec.caption)+1;
  if(a.x>wings.east&&a.z<=14)return a.z>=tank.z2&&a.z<tank.z2+1.6||a.z<tank.z1?lockerIndex+3:lockerIndex+2;
  // Inside the turnstiles the desk is behind the visitor.
  if(!inFoyer(a.x,a.z))return inside;
  return held||fixtureAt(p)?.[0]==='gymPass'?inside-1:desk;
};
export const walks=[visit];
export function fixtureAt(p,values){
  if(!visit.near(p)||p.elevation!==0)return null;
  const a=gym.locate(p);
  if(atGate(a.x,a.z)){
    const foyer=inFoyer(a.x,a.z);
    // No card, nothing to swipe. The cue sends the visitor to the desk.
    if(values&&!values.get('gymGate')&&!(foyer&&values.get('gymPass')))return null;
    return ['gymGate','刷卡進場',foyer?'取消進場':'刷卡離場'];
  }
  if(Math.abs(a.x)<2.74&&a.z>=27.05&&a.z<=29.47)return ['startRound','開館巡查'];
  if(a.z>rinseBay.front&&a.z<rinseBay.back){
    const i=Math.floor((a.x-rinseBay.start)/rinseBay.width);
    if(i>=0&&i<rinseBay.count)return [waterSwitch(i),'打開淋浴','關閉淋浴'];
  }
  if(a.x>courtside.test[0]-1&&a.x<courtside.desk[0]&&Math.abs(a.z)<2.16&&inSight(a,[13.1,0]))return ['scoreHome','主隊試記兩分','記分歸零'];
  if(a.x>footBath[1]+.36&&a.x<29.12&&a.z>16&&a.z<19.8&&inSight(a,[30.19,17.477]))return ['locker','打開置物櫃','關上櫃門'];
  if(Math.abs(a.x-shuttleCourt.x)<3.05&&a.z>shuttleCourt.z+.3&&a.z<shuttleCourt.z+5&&inSight(a,[shuttleCourt.x,shuttleCourt.z]))return ['netLine','標出網子高度','收起高度線'];
  if(a.z>26&&a.z<=28.6&&a.x>=-10&&a.x< -5&&inSight(a,[-7.36,25.7]))return ['gymPass','領示範號碼牌','交還號碼牌'];
  if(a.z>=11.7&&a.z<13.16&&a.x>=22.43&&a.x<=27.089&&inSight(a,[25.4,-7]))return ['span','標出屋梁','收起標記'];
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

const aRoof=Array.from({length:panels+1},(_,i)=>edgeAt(i));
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
    for(const x of [west+.09,wings.west,wings.east,east-.09]){
      const y=ridge(x,z)-.485;
      // Lift the uprights clear of the existing gym and locker-room doors.
      const open=x===wings.east&&z>19&&z<23||x===wings.west&&((z>9&&z<14)||(z> -12&&z< -7));
      const base=open?3.738:0;
      box(ink,x,(base+y)/2,z,.298,y-base,.311);
    }
  }
  for(const x of [-21.5,-13.32,0,13.32,26.1]){
    for(const z of [-13.4,-7,0,7,14,20.6,27.34]){
      const y=ridge(x,z)-1.612;
      box(ink,x,y,z,.483,.152,3.03);
      box(light,x,y-.104,z,.412,.087,2.998);
    }
  }
  part({channel:'span',active:true},()=>{
    for(const z of [-10.5,3.5]){
      for(let i=20;i<panels;i++)chord(i,z,true);
      for(const x of [wings.east,east-.146]){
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
    const z=dir>0?29.395:rear+.136;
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
    const end=side>0?east-.056:west+.056,centre=(rear+29.4)/2,depth=29.4-rear;
    box(0x61818b,end,.467,centre,.303,.946,depth);
    const cuts=[rear+.111,...spans.slice(1,-1),29.417];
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
    for(const h of [.955,3.393])box(ink,end,h,centre,.318,.123,depth-.07);
    for(const dir of [-1,1]){
      const z=dir>0?29.397:rear+.113,u=dir>0?3.307:0;
      const w=Math.abs(side>0?east:west)-.031-u,m=side*(w/2+u);
      box(0xd5b582,m,.507,z,w,1.02,.284);
      pane(m,2.672,z,w,3.315);
      box(blue,m,4.443,z,w,.236,.371);
      const mullions=Math.round(w/3.2);
      for(let i=0;i<=mullions;i++){
        const x=side*(u+i*w/mullions);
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


// The same cabinets, rails and flaps stand in the street view and the full
// room, so nothing at the entrance moves when the hall finishes loading.
export function gates(s,live=false){
  const {box,tube,part}=s,z=turnstile.z;
  for(const [l,r,n,f] of turnstile.posts){
    const x=(l+r)/2,w=r-l,d=f-n;
    box(blue,x,.5,z,w,1,d);
    box(0xcfdcd9,x,1.02,z,w+.03,.05,d+.03);
  }
  for(const [l,r,n,f] of turnstile.rails){
    const x=(l+r)/2,y=(n+f)/2,w=r-l,d=f-n;
    box(0x7fb0b8,x,.56,y,Math.max(.03,w-.08),.86,Math.max(.03,d-.08));
    box(oak,x,1.03,y,w,.08,d);
    box(blue,x,.06,y,w,.12,d);
  }
  if(!live)return;
  for(const x of turnstile.lanes){
    // A pair of tall flaps meets in the middle of each lane. The open frame
    // on top stays in sight of whoever is stopped, and shows the hall behind.
    part({motion:'proximity',lock:'gymGate',area:[...gym.bounds(gateSensor(x)),0],exit:gym.bounds(gateExit(x))},()=>{
      for(const d of [-1,1]){
        box(flame,x+d*.27,.62,z,.48,.56,.035);
        box(paper,x+d*.27,.79,z,.4,.05,.045);
        box(flame,x+d*.27,1.46,z,.48,.1,.05);
        for(const u of [.055,.485])box(flame,x+d*u,1.16,z,.05,.52,.035);
      }
    });
    // Reader on the right-hand cabinet, for both directions of travel.
    for(const d of [-1,1]){
      const u=x+d*.65,v=z+d*.42;
      box(ink,u,1.09,v,.2,.1,.3,d*.34);
      for(const active of [false,true])part({channel:'gymGate',active},()=>{
        box(active?0x49e08a:0xffb13d,u,1.15,v,.15,.02,.2,d*.34);
        tube(active?0x49e08a:0xffb13d,[u,1.05,z],[u,1.09,z],.05,.05,8);
      });
    }
  }
}

// Low-detail view through the real glazing. Keep the floors, the partitions,
// the turnstiles and the desk in place until the full room replaces them in
// a single frame. No sheet in front of the windows.
function concourse(s){
  const {box,tube}=s,orange='#b44522',cream='#fff4d9';
  // Hang the directory beneath the truss beyond the turnstiles, high
  // enough to be read over people queueing at the gates.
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
    ctx.fillText('↑ 刷卡進場',w*3/4,28,214);
    ctx.fillText('↖  羽球場',w/4,87,214);
    ctx.fillText('籃球場  ↗',w*3/4,87,214);
    ctx.fillText('←  健身房',w/4,145,214);
    ctx.fillText('更衣區  →',w*3/4,145,214);
    ctx.fillRect(w/2-1,64,2,103);
  },ink,tilt);
  s.part({fromStreet:true},()=>{
    box(0xd5ddc8,middle,-.287,(rear+30)/2,east-west,.544,30-rear);
    box(0xc2caa9,.6,-.011,22.5,34,.02,13.8);
    box(0xc79463,0,-.005,0,21.5,.02,31.1);
    box(0x669680,(west-16.84)/2,-.006,rear/2,-16.84-west,.018,-rear);
    box(0x78848c,(west-16.84)/2,-.006,15.1,-16.84-west,.018,28.5);
    box(0x389fb0,(tank.x1+tank.x2)/2,-.006,(tank.z1+tank.z2)/2,tank.x2-tank.x1,.018,tank.z2-tank.z1);
    for(const [side,x] of [[-1,wings.west],[1,wings.east]])for(const z of side<0?[1,21.5]:[4.5,26])
      box(side<0?0x809988:0x719e95,x,1.83,z,.68,3.66,z>20?(side<0?15:6):side<0?16:13);
    gates(s);
    box(blue,-7.787,.51,25.366,4.118,1.06,.759);
    box(oak,-7.787,1.065,25.366,4.239,.126,.89);
  });
}
