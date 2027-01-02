import {height,stair,barriers} from '../../packages/sports-hall/v2/layout.mjs';
import {biaStation} from '../body-composition-data.mjs';
import {trainers,nets,stand,basin,poolWalls} from '../sports-integration.mjs?v=city-bia-visible-4';
import {sideline,scoreEnds,showers,bathHouse} from './arena-fittings.js';
import {courtside,rinseBay,screens,changing,dryApproach,hallTurns,poolTurns,showerTurns,returnTurns,rinsePoint} from './arena-kit.js';
import {shareCorners} from './compact-facets.js';
import {studio} from './studio.js';
import {ink,oak,paper,wood,pi} from './campus-fit.js';

const flame=0xc85430,blue=0x19485a,water=0x258f9c,cream='#fff4d9',navy='#163e50',orange='#b44522';

export function* arrange(list,devices,resources){
  resources.sportsFloor(list);yield;
  for(const draw of [lobby,fitness,courts,spectators,aquatics,sideline]){
    const s=studio(list,0,0,0,49);
    draw(s,resources);
    if(draw===lobby)devices(s);
    // Same exact-corner sharing as the arcade. Compact this part only,
    // before handing it to the streamer. Label atlases retain their UVs.
    const start=list.length;
    s.finish();
    for(let i=start;i<list.length;i++)shareCorners(list[i]);
    yield;
  }
}

function lobby(s,{attendant}){
  const {box,tube,sign,part}=s;
  box(blue,-7.787,.516,25.366,4.118,1.058,.759);
  box(oak,-7.787,1.065,25.366,4.239,.126,.89);
  box(flame,-7.787,.209,25.764,4.118,.301,.067);
  sign('服務臺',-7.736,.696,25.769,2.276,.511,0,navy);
  box(ink,-6.623,1.268,25.484,.724,.279,.276);
  sign('取號',-6.628,1.289,25.642,.625,.218,0,orange);
  part({channel:'gymPass',active:true},()=>{
    box(paper,-6.622,1.579,25.548,.437,.365,.031);
    sign('07',-6.622,1.581,25.575,.407,.33,0,'#ffecca',navy);
  });
  attendant(s,-8.027,.022,24.824,.175,{coat:blue,trim:flame,headset:true});
  for(const d of [-1,1]){
    // Exit blades face visitors coming back from the court.
    const x=d*3.986;
    for(const k of [-1,1])tube(ink,[x+k*1.147,3.907,20.794],[x+k*1.147,4.485,20.794],.024);
    box(ink,x,3.629,20.785,2.73,.624,.105);
    sign('出口',x,3.629,20.725,2.66,.591,pi,navy);
  }
  // The two lanes at the foot of the stairs stay open to the playing
  // floor. The orange stripe follows the edge of the actual rising treads.
  const run=stair.z2-stair.z1;
  for(const d of [-1,1]){
    const edge=d<0?stair.x1:stair.x2;
    box(flame,edge+d*.016,height/2+.02,stair.z2-run/2,.08,.181,Math.hypot(run,height),Math.atan2(height,run));
    // Slats follow the real flight. Stay inside the walking clearance.
    for(let i=0;i<18;i++){
      const t=(i+.5)/18,z=stair.z1+run*t,h=height*(1-t);
      box(i%3?wood:oak,edge+d*.023,h/2,z,.044,h,.206);
      if(i%3===1)box(ink,edge-d*.04,h+.49,z,.062,.946,.068);
    }
    box(blue,edge+d*.036,.131,stair.z1+run*.478,.063,.228,run*.954);
    box(0x7e9584,d*10.636,.037,27.506,16.933,.018,.178);
    if(d>0)box(orangeTint,3.166,.04,24.28,.194,.024,6.273);
  }
  // Seen from the court, the closed end points to the two side aisles.
  const span=stair.x2-stair.x1;
  box(blue,0,2.149,stair.z1-.032,span,4.255,.051);
  for(let i=-7;i<=7;i++)box(0x356370,i*.257,2.13,stair.z1-.066,.037,4.176,.021);
  box(oak,0,2.095,stair.z1-.087,2.96,.722,.056);
  sign('←   大廳   →',0,2.095,stair.z1-.121,2.82,.612,pi,navy);
}
const orangeTint=0xe1803c;

function fitness(s,{attendant,bodyAnalyzer}){
  const {box,sign,tube,group}=s;
  bodyAnalyzer(s);
  // Face this display across the approach aisle. The original electrodes
  // and activation point stay at the same height and in the same position.
  group(biaStation.x,0,biaStation.z,pi/2,()=>{
    box(blue,0,2.547,-.592,2.543,.421,.107);
    box(ink,0,2.044,-.584,.057,.763,.062);
    sign('身體組成分析儀',0,2.553,-.52,2.488,.394,0,navy);
    for(const d of [-1,1]){
      tube(0xb8d6d7,[d*.547,.93,.059],[d*.547,.93,.278],.054,.054,12);
      box(0x93bfc1,d*.234,.275,.347,.191,.021,.393);
    }
  });
  for(const [x,z] of trainers){
    group(x,0,z,-pi/2,()=>{
      box(blue,0,.11,0,1.172,.211,2.27);
      box(0x33434c,0,.213,0,.917,.049,2.133);
      for(const side of [-1,1]){
        const u=side*.494;
        box(0x7b999b,u,.267,0,.091,.087,2.073);
        tube(blue,[u,.176,-.54],[u,1.234,-.878],.055,.057,7);
        tube(ink,[u,1.13,-.82],[u,1.024,-.184],.043,.043,7);
        box(orangeTint,side*.094,.239,.874,.103,.008,.049);
      }
      box(ink,0,1.253,-.814,1.145,.371,.15,-.341);
      box(0x3a9088,0,1.256,-.729,.62,.224,.027,-.341);
    });
  }
  attendant(s,-28.53,.051,9.671,pi/2,{coat:flame,headset:true,hands:[[-.108,1.236,.392],[.121,1.263,.378]]});
  box(0x325854,-28.142,1.253,9.675,.043,.212,.32,0,0,.22);
  portal(s,-18,11.5,true,orangeTint,'健身房');
  portal(s,-18,-9.5,true,orangeTint,'羽球場');
}

// Place both jambs on solid walls, outside the free span of the actual
// collision plan. Return the opening centre for the continuous floor line.
function portal(s,x,z,alongZ,tint,name,back=name,lintel,inset=0){
  const cross=alongZ?'x':'z',axis=alongZ?'z':'x';
  const cut=alongZ?x:z,aim=alongZ?z:x;
  const walls=barriers.filter(b=>b[cross+'1']<cut&&cut<b[cross+'2']);
  const from=Math.max(...walls.map(b=>b[axis+'2']).filter(v=>v<aim));
  const to=Math.min(...walls.map(b=>b[axis+'1']).filter(v=>v>aim));
  const width=to-from,mid=(from+to)/2;
  if(!Number.isFinite(width)||width<2)throw new RangeError('Missing sports opening '+name);
  const center=alongZ?[x,mid]:[mid,z];
  const {box,sign}=s;
  s.group(center[0],0,center[1],alongZ?pi/2:0,()=>{
    box(ink,0,3.891,0,width+.57,.732,.764);
    // Hang both faces below the changing-room lid. At the pool approach
    // the name also needs to clear the top row of controls on short screens.
    const {y,height:letter}=lintel||{y:3.91,height:.581};
    if(lintel){
      box(ink,0,y,inset,width,letter+.128,inset?.12:.764);
      const drop=3.55-y;
      for(const side of [-1,1])box(wood,(width/2-.36)*side,y+drop*.5,inset,.107,drop,.207);
    }
    box(tint,0,.036,0,width,.018,.69);
    for(const d of [-1,1]){
      const edge=d*(width/2+.112);
      box(ink,edge,1.802,0,.222,3.604,.76);
      box(tint,edge,1.738,0,.086,3.476,.788);
      box(wood,edge,.171,0,.184,.342,.812);
      box(paper,0,3.55,d*.383,width-.08,.025,.02);
      const face=inset?inset+d*.072:d*.395;
      sign(d===1?name:back,0,y,face,2.805,letter,d===1?0:pi,navy);
      for(const end of [-1,1])box(tint,end*(width/2-.21),y,face,.518,.043,.031);
    }
  });
  return center;
}
function floorLine(s,color,route){
  for(let i=1;i<route.length;i++){
    const [x,z]=route[i-1],[u,v]=route[i];
    s.box(color,(x+u)/2,.029,(z+v)/2,Math.hypot(x-u,z-v)+.055,.009,.118,0,Math.atan2(z-v,u-x));
  }
}
// The teal route stays on the service-desk side of the central stair.
// Continue along the outside of the painted court to the seating aisle.
function spectators(s){
  const {box,tube,sign,group}=s;
  const {front,depth,rise,tread,rows,aisle,end,seatDepth}=stand;
  const teal=0x007379,gold=0xffbd4d,dark=0x123949,green='#00565b';
  const {lane,turn,rail}=stand;
  floorLine(s,teal,[[-3.99,27.3],[-3.99,turn+.72],[-4.71,turn],
    [-lane+.74,turn],[-lane,turn-.74],[-lane,0],[-front+.48,0]]);
  // The sign over the desk lane has an exit face in the other direction.
  sign('←  觀眾席',-3.986,3.629,20.845,2.66,.591,0,green);
  for(const x of [-5.32,-2.41])tube(ink,[x,3.23,24.11],[x,3.91,20.83],.038);
  box(dark,-3.865,2.94,24.11,3.31,.71,.104);
  sign('↖  1F 觀眾席',-3.865,2.94,24.172,3.25,.665,0,green);
  sign('大廳  ↑',-3.865,2.94,24.048,3.25,.665,pi,green);
  box(gold,-3.865,2.555,24.11,3.31,.06,.112);
  for(const [x,z,a] of [[-3.99,23,0],[-6.97,turn,pi/2],[-lane,13,0],[-lane,6,0]]){
    group(x,0,z,a,()=>{
      for(const d of [-1,1])box(teal,d*.142,.04,0,.093,.012,.433,0,d*.716);
    });
  }
  // Both banks face the court. In this frame negative Z is uphill.
  group(-front,0,0,pi/2,()=>{
    const width=end-aisle,centre=(aisle+end)/2,back=rows*depth;
    const top=rows*rise;
    // Each of the nine risers has a contrasting nose. The three full
    // landings are level with the cross aisles, not a ramp through seats.
    for(let i=0;i<rows;i++){
      const y=(i+1)*rise,z=-i*depth;
      for(let j=2;j>=0;j--){
        const h=y-j*rise/3,run=j?tread:depth-(i===rows-1?0:2*tread);
        const edge=z+j*tread;
        box(blue,0,h/2-.021,edge-run/2,aisle*2,h-.042,run);
        box(0xd9b48a,0,h-.022,edge-run/2,aisle*2,.044,run);
        box(gold,0,h-.025,edge+.006,aisle*2,.043,.017);
      }
      for(const side of [-1,1]){
        const bank=side*centre;
        box(dark,bank,y/2-.039,z-depth/2,width,y-.078,depth);
        box(oak,bank,y-.039,z-depth/2,width,.078,depth);
        box(0x326076,bank,y-.216,z+.009,width,.228,.025);
        const seat=z-depth+seatDepth/2;
        box(ink,bank,y+.255,seat,width-.18,.105,.15);
        for(let n=0;n<courtside.count;n++){
          const x=side*(aisle+width*(n+.5)/courtside.count);
          const pick=side<0&&i+1===courtside.row&&n+1===courtside.seat;
          const color=pick?0xe96534:n===0||n===courtside.count-1?gold:[0x19888c,0x147188,0x28607a][i];
          box(blue,x,y+.174,seat,.097,.348,.184);
          box(color,x,y+.388,seat,.566,.101,.46);
          s.soft(color,x,y+.63,seat-.183,.562,.466,.087,.071,-.128);
          // The number plate is upright on the reclined shell so the
          // entire printed face clears the lower edge of its backing.
          box(paper,x,y+.758,seat-.151,.162,.099,.028);
          sign(String(n+1).padStart(2,'0'),x,y+.758,seat-.135,.151,.089,0,cream,navy);
        }
        // The side rail rises with the steps, leaving the row ends at
        // the central stair open and closing the outer drop.
        const edge=side*(end-.044);
        for(const u of [.074,depth-.074])
          box(ink,edge,y+.5,z-u,.065,1,.065);
        for(const h of [.46,.98])
          box(h>.5?gold:ink,edge,y+h,z-depth/2,.073,.074,depth);
        box(blue,side*(aisle+.082),y+.351,seat,.15,.704,.408);
        sign((i+1)+' 排',side*(aisle-.001),y+.451,seat,.361,.224,-side*pi/2,navy);
      }
    }
    // Back rail and a visible end to the stair. The overhead running
    // deck keeps its original floor, lane markings and full clearance.
    box(dark,0,top+.482,-back+.045,end*2,.971,.098);
    box(oak,0,top+.987,-back+.045,end*2,.073,.118);
    sign('觀眾席',0,top+.537,-back+.102,2.213,.533,0,green);
    const fascia=front-10.8;
    box(dark,0,4.042,fascia-.082,end*2,.607,.164);
    box(gold,0,3.724,fascia-.082,end*2,.052,.17);
    for(const d of [-1,1]){
      const bank=d*centre;
      sign(d<0?'A  區':'B  區',bank,4.043,fascia+.009,2.06,.542,0,navy);
      for(const j of [-1,1])box(teal,bank+j*1.411,4.04,fascia+.008,.113,.52,.02,0,0,-.28);
    }
    sign('觀眾席',0,4.043,fascia+.01,3.04,.559,0,green);
  });
  // Separate spectators from the playing surface. The low rail ends
  // with the seating so the two cross aisles stay open in both directions.
  box(dark,-rail,.133,0,.106,.234,2*end);
  box(teal,-rail,.27,0,.117,.054,2*end);
  for(let i=-5;i<=5;i++){
    const z=(end-.078)*i/5;
    box(ink,-rail,.449,z,.069,.548,.073);
    if(Math.abs(i)===5)box(gold,-rail,.435,z,.109,.413,.106);
  }
  box(ink,-rail,.696,0,.071,.052,2*end);
  box(oak,-rail,.758,0,.109,.081,2*end);
  // Keep the bottom of the blade above the line of sight to the near
  // hoop, including the standing eye at the outer end of the last row.
  const x=-front-.762,z=end+.51,y=3.56;
  for(const d of [-1,1])tube(ink,[x+d*1.21,y+.345,z],[x+d*1.21,4.31,z],.029);
  box(dark,x,y,z,3.063,.711,.124);
  sign('↑  觀眾席',x,y,z+.068,3.011,.647,0,green);
  sign('↑  回大廳',x,y,z-.068,3.011,.647,pi,green);
  box(gold,x,y-.381,z,3.063,.05,.126);
}

function courts(s){
  const {box,sign,part,tube}=s;
  for(const x of nets){
    for(const d of [-1,1]){
      box(blue,x+d*2.8,.117,-12,.312,.218,.368);
      tube(blue,[x+d*2.8,.125,-12],[x+d*2.8,1.558,-12],.06,.049,8);
    }
  }
  part({channel:'netLine',active:true},()=>{
    box(0xffc140,-23,1.592,-11.946,5.721,.027,.033);
    for(let j=-8;j<=8;j++){
      const t=j/16;
      box(flame,-23+t*5.6,1.54-.075*Math.cos(pi*t),-11.953,.329,.043,.038,0,0,t*.134);
    }
    for(const side of [-1,1])sign('比較中央與兩端',-23,2.041,-12+side*.012,2.212,.341,side===1?0:pi,navy);
  });
  for(const d of [-1,1]){
    const z=d*14.1;
    box(0x206080,0,1.036,z,.319,2.043,.351);
    tube(blue,[0,3.766,z],[0,3.53,12.91*d],.072);
    tube(blue,[0,2.433,z],[0,3.28,12.903*d],.082);
    for(const f of [-1,1]){
      box(flame,0,3.11+f*.199,12.781*d,.658,.032,.017);
      box(flame,f*.317,3.11,12.781*d,.029,.419,.017);
    }
    box(flame,0,2.867,12.706*d,.159,.083,.216);
    const inner=15.616*d;
    for(let i=-4;i<=4;i++)box(0xf1b366,i*2.451,5.662,inner,.662,.072,.105);
    box(flame,0,4.414,inner,21.481,.165,.14);
  }
  const points=[[-12.9,-17.1],[12.9,-17.1],[12.9,17.41],[-12.9,17.41]];
  for(const [x,z] of points){
    box(0x7e3727,x,4.631,z,1.817,.024,.619);
    for(const a of [-1,1])box(paper,x+a*.184,4.657,z,.05,.026,.442,0,Math.sign(x)*a*.783);
  }
  scoreEnds(s);
}

// The partition itself is part of the shared workshop. Put a narrow
// water-coloured ceramic band on its two faces, using the very same
// openings as the collision test. No decal, texture or separate draw call.
function wetTrim(s){
  const stripe=({x1,x2,z1,z2},stall=false)=>{
    const dx=x2-x1,dz=z2-z1,w=Math.max(dx,dz)-.04;
    const depth=Math.min(dx,dz)/2+.007;
    const sections=Math.ceil(w/.68);
    for(const side of [-1,1]){
      s.group((x1+x2)/2,0,(z1+z2)/2,(dz>dx?pi/2:0)+(side<0?pi:0),()=>{
        const wave=x=>1.59+.059*Math.sin(x*2.2);
        const row=(color,a,b,lo,hi)=>{
          s.face(color,[a,wave(a)+lo,depth],[b,wave(b)+lo,depth],
            [b,wave(b)+hi,depth],[a,wave(a)+hi,depth]);
        };
        for(let i=0;i<sections;i++){
          const u=w*(i/sections-.5),v=u+w/sections;
          row(i%3?water:0x207d85,u,v,-.119,-.018);
          row(i%4===0?0x8ad8d1:paper,u+.003,v-.003,-.018,.056);
          row(stall?water:blue,u,v,.056,.087);
        }
      });
    }
  };
  for(const wall of poolWalls)stripe(wall);
  for(const [x1,x2,z1,z2] of screens)stripe({x1,x2,z1:z1+.1,z2:z2-.08},true);
}

function aquatics(s,{attendant}){
  const {box,group,tube,sign,part}=s;
  const [l,r,n,f]=rinseBay.cabinet;
  for(let i=0;i<7;i++){
    const z=n+.34+i*(f-n-.696)/6;
    box(blue,r-.799,1.035,z,1.598,2.07,.589);
    for(let j=0;j<2;j++){
      const draw=()=>{
        const selected=i===3&&j===1;
        box(selected?0xe9a342:(i+j)%3?0x3a868e:0x21727d,0,0,.264,.563,.973,.086);
        if(selected)sign('07',-.033,.096,.317,.269,.198,0,'#ffecca',navy);
        box(ink,.187,-.036,.313,.069,.194,.03);
        for(let k=-1;k<=1;k++)box(blue,0,.316+k*.048,.311,.228,.016,.026);
      };
      group(l+.306,.537+j,z,-pi/2,()=>{
        if(i!==3||!j){draw();return;}
        part({channel:'locker',active:false},draw);
        part({channel:'locker',active:true},()=>{
          group(-.278,0,.27,-1.32,()=>group(.279,0,-.269,0,draw));
          box(0x203d4a,0,0,.032,.549,.965,.082);
          for(let k=0;k<2;k++)box(k?paper:0xebae53,0,-.374+k*.118,.132,.376,.104,.167);
        });
      });
    }
  }
  box(wood,29.764,.483,17.741,.529,.085,3.493);
  for(const a of [16.29,19.23])box(ink,29.746,.226,a,.438,.479,.094);
  sign('置物櫃',30.371,2.381,17.514,2.017,.391,-pi/2,navy);
  box(ink,30.52,2.371,17.514,.268,.481,2.142);
  wetTrim(s);
  showers(s);
  bathHouse(s);
  const entry=portal(s,...changing.entry,true,water,'回大廳','更衣區',changing.lintel,changing.inset);
  const wet=portal(s,...changing.deck,false,water,'泳池','更衣區',changing.lintel);
  floorLine(s,water,[[4.54,dryApproach[0][1]],...dryApproach.slice(1),
    entry,...hallTurns,...poolTurns,wet,[wet[0],8.35]]);
  // Short, distinct branches to the numbered locker and the shower aisle.
  floorLine(s,0xbd652f,[poolTurns[0],showerTurns[0],changing.locker]);
  floorLine(s,0x2874a1,[...showerTurns,...returnTurns,poolTurns[0]]);
  floorLine(s,0x2874a1,[showerTurns.at(-1),rinsePoint]);
  // Continue the T marks up each touch wall. The contrasting gutter
  // remains visible above the water from the swimmer's eye height.
  const span=basin.x2-basin.x1,lane=span/5,mid=(basin.x1+basin.x2)/2;
  for(const side of [-1,1]){
    const rim=side===1?basin.z2:basin.z1;
    // Paint only the inward face and the top of the existing coping.
    function mark(x,w,color,top,base){
      const a=x+side*w/2,b=x-side*w/2;
      const z=rim-side*(.163+base),rear=rim+side*.115,y=.103+base;
      s.face(color,[a,.099,z],[a,-.091,z],[b,-.091,z],[b,.099,z]);
      s.face(top,[a,y,z],[b,y,z],[b,y,rear],[a,y,rear]);
    }
    mark(mid,span-.31,blue,paper,0);
    for(let i=0;i<5;i++){
      const x=basin.x1+lane*(i+.5),z=rim-side*.642;
      mark(x,.144,0x123d63,water,.005);
      box(0x123d63,x,-.093,z,.893,.011,.063);
      box(0x123d63,x,-.093,z-side*.431,.067,.011,.861);
    }
  }
  // Pennants cross the lanes above the water, never through the visitor.
  for(const z of [-11.73,3.039]){
    tube(ink,[18,2.69,z],[36.86,2.69,z],.016,.016,5);
    for(let n=0;n<17;n++){
      const x=22.37+n*.641,a=[x-.241,2.688,z],b=[x,2.313,z],c=[x+.241,2.688,z];
      s.face(n%2?paper:flame,a,b,c);s.face(n%2?paper:flame,c,b,a);
    }
  }
  for(const a of [-1,1])for(const b of [-1,1])box(blue,33.918+a*.388,.616,-5.918+b*.484,.081,1.19,.091);
  box(wood,33.919,1.244,-5.919,.977,.146,1.108);
  attendant(s,33.901,1.316,-5.907,-pi/2,{coat:flame,trim:paper,bun:true});
  s.ring(orangeTint,33.362,1.026,-5.93,.313,.059,0,-pi/2,0);
  sign('01    02    03    04    05',27.513,2.683,-23.22,10.852,.871,0,navy,cream);
}
