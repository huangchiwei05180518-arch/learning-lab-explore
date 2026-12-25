import {height,stair} from '../../packages/sports-hall/v2/layout.mjs';
import {biaStation} from '../body-composition-data.mjs';
import {trainers,nets} from '../sports-integration.mjs?v=city-bia-visible-4';
import {studio} from './studio.js';
import {ink,oak,paper,wood,pi} from './campus-fit.js';

const flame=0xc85430,blue=0x19485a,water=0x258f9c,cream='#fff4d9',navy='#163e50',orange='#b44522';

export function* arrange(list,devices,resources){
  resources.sportsFloor(list);yield;
  for(const draw of [lobby,fitness,courts,aquatics]){
    const s=studio(list,0,0,0,49);
    draw(s,resources);
    if(draw===lobby)devices(s);
    s.finish();yield;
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
  for(const x of [-3.546,3.546]){
    for(const d of [-1,1])tube(ink,[x+d*1.24,5.12,22.049],[x+d*1.24,11.118,22.049],.019);
    box(ink,x,4.797,22.049,3.291,.701,.148);
    sign(x<0?'←  健身房':'更衣區  →',x,4.796,22.136,3.238,.667,0,navy,cream);
    sign('出口',x,4.796,21.954,2.858,.667,pi,navy);
  }
  // The two lanes at the foot of the stairs stay open to the playing
  // floor. The orange stripe follows the edge of the actual rising treads.
  for(const d of [-1,1]){
    const run=stair.z2-stair.z1;
    box(flame,2.016*d,height/2+.02,stair.z2-run/2,.08,.181,Math.hypot(run,height),Math.atan2(height,run));
    box(0x7e9584,d*10.636,.037,27.506,16.933,.018,.178);
    box(orangeTint,d*3.166,.04,24.28,.194,.024,6.273);
  }
  for(const x of [-1.511,1.511])tube(ink,[x,7.383,21.127],[x,11.81,21.127],.029);
  box(ink,0,7.054,21.078,4.224,.86,.105);
  sign('2F   環形跑道',0,7.054,21.136,4.153,.79,0,orange);
  sign('↑   籃球場',4.041,3.573,20.812,3.109,.639,0,navy);
  sign('↑   羽球場',-3.998,3.573,20.811,3.101,.639,0,navy);
  for(const x of [-4,4])for(const d of [-1,1])box(ink,x+d*1.14,4.024,20.79,.055,.532,.083);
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
  for(const [name,z] of [['健身房',11.47],['羽球場',-9.362]]){
    sign(name,-17.56,3.894,z,3.048,.633,pi/2,navy);
    box(ink,-17.749,3.891,z,.27,.732,5.78);
  }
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
    sign('比較中央與兩端',-23,2.041,-12,2.212,.341,0,navy);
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
  for(const [line,y] of [['主場       客場',8.199],['00    00',7.246]]){
    box(ink,0,y,-23.139,7.256,1.006,.37);
    sign(line,0,y,-22.927,6.796,.936,0,navy,y>8?cream:'#ffab4e');
  }
}

function aquatics(s,{attendant}){
  const {box,group,tube,sign,part}=s;
  for(let i=0;i<7;i++){
    const z=15.91+i*.584;
    box(blue,31.161,1.035,z,1.598,2.07,.589);
    for(let j=0;j<2;j++){
      const draw=()=>{
        box((i+j)%3?0x3a868e:0x21727d,0,0,.264,.563,.973,.086);
        box(ink,.187,-.036,.313,.069,.194,.03);
        for(let k=-1;k<=1;k++)box(blue,0,.316+k*.048,.311,.228,.016,.026);
      };
      group(30.346,.537+j,z,-pi/2,()=>{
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
  for(const x of [27.63,28.726,29.79]){
    tube(water,[x,.313,28.557],[x,2.054,28.557],.034);
    tube(blue,[x,2.054,28.557],[x,2.053,28.119],.033);
    tube(0x8bb7c3,[x,2.011,28.119],[x,2.06,28.119],.149,.101,12);
  }
  for(const side of [-1,1]){
    sign('泳池',24.455,3.851,14+side*.157,2.367,.531,side===1?0:pi,navy);
    sign('回大廳',18+side*.169,3.949,20.94,3.131,.592,side===1?pi/2:-pi/2,navy);
  }
  box(ink,24.455,3.85,14,5.869,.634,.249);
  box(ink,18,3.946,20.94,.256,.676,5.224);
  for(const side of [-1,1]){
    for(const x of [23.1,25.3,27.5,29.7,31.9]){
      const z=side===1?6.358:-15.358;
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
