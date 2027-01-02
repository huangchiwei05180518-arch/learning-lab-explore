// Near exterior shell, south canopy, outdoor postboxes & parcel locker,
// 7-station F-guide route, and lazy interior split loader (./post-inside.js).
import * as T from '../../vendor/three.module.js';
import {rise} from './z01-ground.js';
import {roomAsset} from './interior-plan.js';
import {studio} from './studio.js';
import {postOffice as site,postMailbox,postLocker,postMetrics} from './post-office-plan.js';

const stone=0xefe8d6,limestone=0xe3dac4,pilaster=0xd9ceb5,plinth=0x6f746f,
  green=0x165a44,deepGreen=0x0f4031,brass=0xc99649,ink=0x1e353d,
  postRed=0xc43c2b,postGreen=0x1c754d,oak=0xa97248,cream=0xfbf5e6,
  slate=0x384b52,steel=0x8c9da1;

const [cx,cz]=site.position;
const groundY=(lx,lz)=>rise(cx+lx,cz+lz);
const half=Math.PI/2;

function shellBody(s){
  const {box,pane,tube,soft,sign,part}=s;
  const base=groundY(0,0),sillY=groundY(0,4.0);
  const wallH=postMetrics.ceiling;

  // Sloped plinth & exterior foundation skirt matching the 1.9% north-south grade.
  // Keep top below interior terrazzo floor (base + 0.055) to prevent z-fighting.
  box(plinth,0,base-.13,0,5.24,.28,8.04,.019);
  // Seamless south threshold slab bridging waterWalk spur into the lobby.
  box(limestone,0,sillY+.025,4.02,1.68,.06,.56,.019);

  // Exterior masonry walls (0.20 m thick): West, East, North, South-West & South-East piers.
  // Modernist ribbon-window bays inspired by Tokyo Central Post Office (1931).
  for(const side of [-1,1]){
    const wx=side*2.50;
    // Lower spandrel + upper lintel + solid end piers
    box(stone,wx,base+.52,0,.20,1.04,8.00);
    box(stone,wx,base+3.14,0,.20,.92,8.00);
    // Vertical modernist pilasters along the 8 m flank (5 structural bays)
    for(const pz of [-3.90,-2.00,-.05,1.90,3.90]){
      box(pilaster,wx+side*.03,base+1.84,pz,.26,3.56,.34);
    }
    // 4 glazed clerestory/ribbon windows per flank with dark mullions
    for(const [a,b] of [[-3.73,-2.17],[-1.83,-.22],[.12,1.73],[2.07,3.73]]){
      const mz=(a+b)/2,len=b-a;
      pane(wx,base+1.86,mz,len,1.64,side*half,0x89bcc0);
      box(ink,wx,base+1.05,mz,.22,.06,len);
      box(ink,wx,base+2.68,mz,.22,.06,len);
      box(ink,wx,base+1.86,mz,.12,1.64,.05);
    }
  }

  // North back wall (solid lower + high daylight ribbon window)
  box(stone,0,base+1.18,-3.90,5.20,2.36,.20);
  box(stone,0,base+3.30,-3.90,5.20,.60,.20);
  for(const px of [-2.48,-.90,.90,2.48])box(pilaster,px,base+1.84,-3.93,.30,3.56,.26);
  for(const [a,b] of [[-2.33,-1.05],[-.75,.75],[1.05,2.33]]){
    pane((a+b)/2,base+2.68,-3.90,b-a,.66,Math.PI,0x89bcc0);
    box(ink,(a+b)/2,base+2.36,-3.90,b-a,.05,.22);
    box(ink,(a+b)/2,base+3.00,-3.90,b-a,.05,.22);
  }

  // South front facade (left pier [-2.60,-0.80], right pier [+0.80,+2.60], open central doorway [-0.80,+0.80])
  for(const side of [-1,1]){
    box(stone,side*1.70,base+1.82,3.90,1.80,3.60,.20);
    // Decorative vertical pilasters framing the entrance & corners
    box(pilaster,side*2.48,base+1.84,3.94,.28,3.56,.24);
    box(pilaster,side*.92,base+1.84,3.94,.24,3.56,.24);
    // Transom window glass above postboxes / locker
    pane(side*1.70,base+2.32,3.90,1.18,.68,0,0x89bcc0);
    box(ink,side*1.70,base+1.98,3.90,1.22,.05,.22);
    box(ink,side*1.70,base+2.66,3.90,1.22,.05,.22);
  }
  // Lintel beam above south doorway (clear door opening y <= sillY + 2.45)
  const lintelY=sillY+postMetrics.doorHeight;
  box(stone,0,lintelY+.62,3.90,1.60,1.24,.20);
  // Dark bronze doorway frame jambs & header (never blocks the 1.60 m clear width)
  for(const side of [-1,1])box(ink,side*.83,sillY+1.24,3.90,.06,2.48,.24);
  box(ink,0,lintelY+.04,3.90,1.72,.08,.24);
  // Open sliding glass door leaves parked cleanly inside the flanking piers
  for(const side of [-1,1]){
    pane(side*1.12,sillY+1.22,3.76,.62,2.38,0,0x9fd0d2);
    box(brass,side*1.12,sillY+1.16,3.76,.62,.04,.04);
  }

  // Deep modernist horizontal canopy over south porch (y=2.82..3.02, extends to z=+4.65)
  const canY=sillY+2.90;
  box(slate,0,canY+.08,4.30,5.32,.10,.76);
  box(green,0,canY-.01,4.30,5.28,.14,.72);
  box(brass,0,canY-.09,4.66,5.28,.035,.04);
  // Cantilever tie rods anchored to upper facade
  for(const side of [-1,1]){
    tube(ink,[side*1.95,canY+.06,4.55],[side*1.95,canY+.64,3.98],.024,.024,8);
    tube(ink,[side*.95,canY+.06,4.55],[side*.95,canY+.64,3.98],.024,.024,8);
  }

  // Primary south-facing fascia sign (yaw=0 -> normal +Z, readable from front approach, opaque backing)
  box(deepGreen,0,canY+.28,4.61,3.30,.46,.08);
  box(brass,0,canY+.04,4.63,3.34,.035,.08);
  box(brass,0,canY+.52,4.63,3.34,.035,.08);
  sign('島嶼郵局 · 社區郵務所',0,canY+.28,4.665,3.16,.38,0,'#14523e','#fff4d6');

  // Secondary inner doorway exit sign (yaw=Math.PI -> normal -Z, readable looking South from inside)
  box(deepGreen,0,lintelY+.22,3.77,1.56,.34,.04);
  box(brass,0,lintelY+.05,3.77,1.58,.024,.05);
  sign('出口 · 公園西口',0,lintelY+.22,3.745,1.46,.26,Math.PI,'#14523e','#fff4d6');

  // Roof deck & Wagner-inspired central clerestory skylight monitor (total top <= 4.82 m)
  part({roofPanel:true},()=>{
    box(slate,0,base+wallH+.08,0,5.38,.16,8.18);
    box(limestone,0,base+wallH+.18,0,5.20,.08,8.00);
    // Clerestory skylight frame
    for(const side of [-1,1]){
      box(ink,side*1.35,base+wallH+.58,-.20,.10,.76,4.80);
      pane(side*1.35,base+wallH+.58,-.20,4.60,.62,side*half,0xaadbe0);
    }
    for(const ez of [-2.60,2.20]){
      box(ink,0,base+wallH+.58,ez,2.70,.76,.10);
    }
    box(deepGreen,0,base+wallH+.98,-.20,2.90,.12,4.96);
    box(brass,0,base+wallH+1.04,-.20,2.80,.03,4.86);
  });

  // Simple unlettered proxy for distant street views; hidden automatically once post-inside.js mounts.
  part({fromStreet:true},()=>{
    box(cream,0,base+.04,0,4.76,.06,7.56,.019);
    box(oak,-1.85,base+.48,-.05,.90,.94,1.90);
    box(oak,1.85,base+.48,-.05,.90,.94,1.90);
    box(oak,1.98,base+.46,1.75,.64,.90,1.10);
  });
}

function outdoorPorch(s){
  const {box,soft,tube,sign,part}=s;
  const py=groundY(-1.68,4.23),ly=groundY(1.74,4.23);

  // West of door: Twin Red (限時) & Green (平信) island pillar postboxes
  box(plinth,-1.68,py+.06,4.23,.98,.12,.42);
  for(const [dx,col,label] of [[-.22,postRed,'限時'],[.22,postGreen,'平信']]){
    const x=-1.68+dx;
    box(ink,x,py+.22,4.23,.14,.28,.14);
    soft(col,x,py+.82,4.23,.34,.92,.32,.04);
    box(col,x,py+1.30,4.23,.38,.08,.36);
    // Mail slot facing South (+Z)
    box(ink,x,py+1.04,4.395,.22,.055,.025);
    box(brass,x,py+1.08,4.40,.24,.02,.03);
    sign(label,x,py+.86,4.398,.26,.14,0,col===postRed?'#9a2b1d':'#135a3b','#fff5d8');
  }
  sign('投遞郵筒',-1.68,py+1.68,4.02,.96,.20,0,'#165a44','#fff4d6');

  // East of door: 24H Self-Service Parcel Locker (自助取件櫃)
  box(plinth,1.74,ly+.05,4.23,1.08,.10,.42);
  box(green,1.74,ly+.96,4.22,1.04,1.78,.36);
  box(brass,1.74,ly+1.87,4.22,1.08,.05,.40);
  // 2x3 locker compartments + central keypad screen
  for(let col=0;col<3;col++){
    const u=1.40+col*.34;
    for(let row=0;row<3;row++){
      const v=ly+.36+row*.46;
      if(col===1&&row===1){
        // Touchscreen & barcode scanner bay
        box(ink,u,v,4.405,.28,.38,.025);
        box(0x63d6c4,u,v+.05,4.42,.22,.20,.015);
      }else if(col===2&&row===1){
        // Interactive compartment #04 (closed vs open)
        part({channel:'mailDrop',active:false},()=>{
          box(cream,u,v,4.405,.28,.38,.025);
          box(brass,u-.09,v,4.42,.03,.12,.015);
        });
        part({channel:'mailDrop',active:true},()=>{
          // Open locker interior with waiting parcel box + hinged door swung open
          box(ink,u,v,4.36,.26,.36,.08);
          box(0xc79563,u,v-.05,4.38,.20,.18,.18);
          box(cream,u+.16,v,4.51,.03,.38,.26,0,.35);
        });
      }else{
        box(cream,u,v,4.405,.28,.38,.025);
        box(steel,u-.09,v,4.42,.025,.10,.015);
      }
    }
  }
  sign('24H 自助取件櫃',1.74,ly+1.70,4.41,.94,.16,0,'#0f4031','#fff4d6');

  // Visual letter entering the green postbox & status LED when Station 1 is triggered
  for(const active of [false,true]){
    part({channel:'mailDrop',active},()=>{
      if(active){
        box(0x3ce08c,1.74,ly+1.52,4.42,.24,.06,.02);
        box(cream,-1.46,py+1.04,4.47,.16,.02,.14,.18);
        sign('已投信 · 4號櫃已開',1.74,ly+2.06,4.02,1.16,.18,0,'#135a3b','#b8ffda');
      }else{
        box(0xffc966,1.74,ly+1.52,4.42,.24,.06,.02);
        sign('待投信 · 掃碼取件',1.74,ly+2.06,4.02,1.16,.18,0,'#1f3c46','#fff4d6');
      }
    });
  }
}

export function* build(list){
  const s=studio(list,0,0,0,46);
  shellBody(s);
  outdoorPorch(s);
  s.finish();
  yield;
  const duty=new T.Group();
  duty.name='post-office-duty';
  duty.userData.architecture='anchors';
  for(const [name,x,y,z] of [...postMailbox.ports,...postLocker.ports]){
    const node=new T.Group();
    node.name=name;
    node.position.set(x,y,z);
    duty.add(node);
  }
  list.push(duty);
}

// Outdoor Station 1 E-action (blocks.js routes indoor actions to post-inside.js once entered).
export function fixtureAt(place){
  if(place.elevation||place.flying||place.room)return null;
  const local=site.locate(place);
  if(Math.cos(local.yaw||0)<.25)return null;
  if(postMailbox.reach('mailDrop',local.x,local.z)||postLocker.reach('mailDrop',local.x,local.z)){
    return ['mailDrop','投信並開櫃取件','收回信件並關櫃'];
  }
  return null;
}

// Lazy interior definition: preloads only inside the south doorway funnel
// (|x| <= 0.95 m, within 1.15 m of the sill), keeping passers-by along waterWalk
// (+/-0.8 m) unloaded; releases once outside |x| > 1.25 m or > 1.65 m south of sill.
export const interior={
  name:'島嶼郵局室內',
  load:roomAsset('./post-inside.js'),
  entries:[{left:-.95,right:.95,sill:site.front,inward:-1,reach:1.15}],
  prepare(place,loaded){
    if(place.elevation||place.flying||place.room)return false;
    const {x,z}=site.locate(place);
    if(z<site.front)return x>=site.footprint[0]-.1&&x<=site.footprint[1]+.1&&z>=site.footprint[2]-.1;
    const reach=loaded?1.65:1.15,halfWidth=loaded?1.25:.95;
    return Math.abs(x)<=halfWidth&&z<=site.front+reach;
  },
  contains(place){
    if(place.elevation||place.flying||place.room)return false;
    const {x,z}=site.locate(place);
    return x>site.footprint[0]&&x<site.footprint[1]&&z>site.footprint[2]&&z<site.front-.04;
  }
};

// 7-station F-guide route across the entire postal shift (outdoor -> indoor -> exit).
const visit=site.route({
  id:'post-office',
  start:site.world(0,5.45),
  clearance:.04,
  near:({x,z})=>x>=-3.1&&x<=3.1&&z>=-4.2&&z<=6.6,
  via:site.via,
  stops:site.stops,
  observations:new Map([
    ['看郵筒與自助取件櫃','門外紅綠郵筒分收限時與平信，右側可試開 24H 自助取件櫃。'],
    ['進廳抽號並填單封箱','按 E 抽取 P07 號碼單並封好紙箱，留意左側叫號屏同步切換。'],
    ['到1號窗包裹秤重','把封好的包裹放上電子磅秤，檢視重量、郵資與列印條碼。'],
    ['到2號窗買郵票蓋戳','選購知識島郵票並手蓋紀念郵戳，確認窗檯顯示已蓋戳。'],
    ['到後場地區分揀格','穿過作業門來到分揀牆，依廣場、商業、港埠三區投入信件。'],
    ['到郵袋推車核對交接','封緊郵袋放上出班推車並核對交接單，完成這一班郵務作業。'],
    ['沿原路走出南門','抬頭看門楣出口標示，連續穿過南門回到北側水塔步道。']
  ])
});
export const walks=[visit];

// PR preview trial. This branch is closed without merging.
