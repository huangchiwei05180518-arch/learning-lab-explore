// An optional pre-opening shift, scoped to one visit. The public tour,
// basketball simulation and programme slots continue to own their stops.
import {gym} from './sites.js';
import {stand,sportsFoot} from '../sports-integration.mjs?v=city-bia-visible-4';
import {courtside,viewPoint,rinsePoint,rinseBay,waterSwitch,dryApproach,hallTurns,poolTurns,showerTurns,returnTurns,turnstile,concourse} from './arena-kit.js';

const END=8;
const side=['主隊','客隊'],digits=['scoreHome','scoreAway'];
const [sx,sz,sy]=viewPoint(stand),[tx,tz]=courtside.test;
// Both directions pass the turnstiles once. Everything after them stays on
// the apron outside the court lines.
const gate=turnstile.stop,inner=turnstile.inner,hub=[0,concourse],apron=15.7,corner=[-stand.lane,apron];
const east=dryApproach.at(-1);
const aisle=[corner,[-stand.lane,0],...Array.from({length:courtside.row},(_,i)=>
  [-stand.front-i*stand.depth-.48,0,(i+1)*stand.rise*gym.scale])];
const variables=['gymPass','gymGate','locker',...Array.from({length:rinseBay.count},(_,i)=>waterSwitch(i)),...digits];
export function openRound(equipment,visit){
  const saved=variables.map(key=>equipment.active(key));
  equipment.clearSwitches(...variables);
  function original(label){
    const [,x,z,yaw,pitch]=visit.stops.find(([name])=>name===label);
    return [...gym.local(x,z),yaw-gym.heading,pitch];
  }
  const desk=original('到服務臺取號'),locker=original('到更衣區');
  function leg(name,to,via=[]){
    return gym.route({id:'sports',clearance:.052,near:()=>true,ordered:true,
      via,stops:[[name,...to]]});
  }
  // The seats come before the scorer's table, so the visitor knows from
  // where the board has to be legible before changing anything on it.
  const lane=[courtside.lane,apron],table=[lane[0],tz];
  const dry=dryApproach.slice(1),pool=[24.5,11.4];
  const legs=[
    leg('到服務臺領班牌',desk),
    leg('刷卡進場',[...gate,0,-.12]),
    leg('到更衣區試櫃',locker,[inner,...dry,...hallTurns,showerTurns[0]]),
    leg('進中間淋浴間',[...rinsePoint,Math.PI,-.291],showerTurns),
    leg('到池邊看水道',[...pool,0,-.2],[showerTurns.at(-1),...returnTurns,...poolTurns]),
    leg('到 A 區第 2 排',[sx,sz,Math.atan2(sx-courtside.board[0],sz),-.004,sy*gym.scale],
      [...poolTurns.slice().reverse(),...hallTurns.slice().reverse(),east,[east[0],apron],...aisle]),
    leg('沿場邊到記分臺',[tx,tz,-Math.PI/2,.008],[...aisle.slice().reverse(),lane,table]),
    leg('回服務臺交班',desk,[table,lane,hub,inner,gate]),
    leg('出正門回街上',gym.entrances.sports,[[0,27.87]])
  ];
  const shortcuts=[...visit.via,...legs.flatMap(leg=>leg.via)];
  let index=0,team=-1,wrong=false,active=true;
  // When someone stops F to look around, rejoin at the next corner
  // instead of walking back to the first bend. Off the marked line, the
  // usual collision-aware pathfinder may also use the public tour aisles.
  const routes=legs.map(leg=>({...leg,via:leg.via.slice()}));
  function route(p){
    const path=routes[index],via=legs[index].via;
    if(!index)return path;
    const [,x,z]=legs[index-1].stops[0];
    const [,u,v]=path.stops[0];
    const road=[[x,z],...via,[u,v]];
    for(let i=0;i<road.length-1;i++){
      const [a,b]=road[i],[c,d]=road[i+1],dx=c-a,dz=d-b;
      const t=Math.max(0,Math.min(1,((p.x-a)*dx+(p.z-b)*dz)/(dx*dx+dz*dz||1)));
      if(Math.hypot(p.x-a-t*dx,p.z-b-t*dz)<.41){
        path.ordered=true;path.via=via.slice(i);return path;
      }
    }
    path.ordered=false;path.via=shortcuts;return path;
  }
  const on=key=>equipment.active(key),set=(key,v=true)=>equipment.setSwitch(key,v);
  const target=()=>legs[index].stops[0];
  function here(p){
    const [,x,z,,,h=0]=target();
    if(index===3&&gym.local(p.x,p.z)[1]<=rinseBay.front)return false;
    return Math.abs(p.elevation-h)<.04&&Math.hypot(x-p.x,z-p.z)<(index===5?.58:1.02);
  }
  function prompt(p){
    const ready=here(p);
    const [note,action,alt]=[
      ['開館前，先到服務臺領 07。','領 07 班牌'],
      ['把 07 靠近讀卡面，試閘門。','刷 07 進場'],
      on('locker')?['毛巾在櫃內。關好門再去試水。','關上 07 櫃']:['閘門正常。試開同號的置物櫃。','試開 07 櫃'],
      on('shower')?['水流向排水溝。離開前先關水。','關閉淋浴']:['櫃門關好。到中間隔間試水。','打開淋浴'],
      ['五條泳道都要看得到池底。','確認水面淨空'],
      [wrong?'再看一次。開館前的大板上有得分嗎？':'從 2 排 07 位看大板，兩隊是幾分？','都是 00','已有 02'],
      ['選一隊加分。桌上和牆上的數字要一起變。',side[0]+' ＋2',side[1]+' ＋2'],
      ['大板正常。還牌並清分。','交班並清分'],
      ['已交班。'+side[team]+' 02 已歸零，07 已還。']
    ][index];
    const next=['先領 07 班牌。','拿到 07。到中間閘門刷卡。','閘門開了。沿藍線去試 07 櫃。','櫃門關好。進中間隔間試水。','水已停。經沖身道到池邊。','泳道淨空。回走廊，到 A 區看大板。','看得清楚。下看台，繞場邊到記分臺。','大板跟著變了。回服務臺還牌。'];
    return {note:ready||index===END?note:next[index],
      action:ready?action:'',alt:ready?alt:'',done:index===END};
  }
  function use(p,other=false){
    if(!active||!here(p)||index===END)return;
    if(index===0)set('gymPass');
    if(index===1)set('gymGate');
    if(index===2||index===3){
      const key=index===2?'locker':'shower';
      set(key,!on(key));if(on(key))return;
    }
    if(index===5&&other){wrong=true;return;}
    if(index===6){
      team=Number(other);
      set(digits[team]);
    }
    if(index===7)equipment.clearSwitches(...variables);
    index++;
  }
  return {
    get tour(){return legs[index];},route,prompt,use,
    contains:p=>p.mode==='walk'&&!p.flying&&sportsFoot(p.x,p.z),
    fixture(p){const {action}=prompt(p);return action?['roundUse',action]:null;},
    leave(){
      if(index<END)variables.forEach((key,i)=>set(key,saved[i]));
      active=false;
    }
  };
}
