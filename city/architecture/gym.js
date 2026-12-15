import {overviewOf} from './building-view.js';
import {height,stair} from '../../packages/sports-hall/v2/layout.mjs';
import {sportsFloor,bodyAnalyzer} from '../sports-world.mjs';
import {sportsZone,sportsFrom,trainers,nets} from '../sports-integration.mjs?v=city-bia-visible-4';
import {biaStation} from '../body-composition-data.mjs';
import {gym} from './sites.js';
import {inSight} from './fixtures.js';
import {attendant} from './people.js';
import {workshop,ink,oak,light,paper,wood,pi} from './campus-fit.js';

const h=height*gym.scale,landing=[0,27.723],top=[0,19.755,h];
const outside=gym.pose(gym.entrances.sports);
const flame=0xc85430,blue=0x19485a,water=0x258f9c,cream='#fff4d9',navy='#163e50',orange='#b44522';
const court=[-5,9.56,Math.atan2(-5,9.56-12.3),.226];
const home=[0,28.726,0,.318];
export const inspect=overviewOf(gym,{
  side:1,focus:[0,5.5,3.147],range:92.1,span:55.1,azimuth:.318,tilt:.345,
  whole:'轉動視角，看看起伏的屋頂怎麼跨過三個場地。',
  cut:'沿著三角形桁架找支點，泳道和球場中間都沒立柱。'
});
export const duty=[['attendant',-7.35,1.291,24.824],['booking',-6.648,1.18,25.6],
  ['test-scale',biaStation.x,.21,biaStation.z],['coach',-28.51,1.57,9.742],
  ['pool-watch',33.976,1.84,-5.972],['scoreboard',0,7.746,-23.103],
  ['swim-south',24.5,.164,7.06],['swim-north',24.5,.164,-16.13],['locker',30.169,1.036,17.48]];
export function* build(list){
  sportsFloor(list);yield;
  yield* workshop(list,gym,duty,roof,facade,lobby,fitness,courts,aquatics);
}
const visit=gym.route({
  id:'sports',clearance:.052,
  via:[[0,31.06],landing,[-4.538,27.618],[-4.314,20.052],[-12.64,27.677],[-16.664,26.55],[-16.613,16.66],
    [-16.534,11.553],[-16.515,-9.237],[-19.43,-9.582],[-19.69,11.62],[-19.37,17.68],
    [-25.51,11.77],[-34.756,10.772],[-34.872,-9.668],[-33.954,-20.49],[-25.072,-20.956],[-19.685,-19.523],
    [-13.05,17.63],[-13.39,-9.808],[0,17.555],[5.813,15.78],[4.96,25.301],
    top,[13.618,19.187,h],[13.509,-18.174,h],[-13.494,-18.38,h],[-13.565,19.244,h],
    [15.419,25.479],[16.82,21.248],[23.889,21.174],[24.56,14.508],[24.55,11.6],
    [20.426,9.301],[20.429,-18.764],[24.418,-18.731],[34.672,-18.233],[34.971,10.352],[25,24.93]],
  near:()=>true,
  stops:[
    ['進館看分區',...home],
    ['到服務臺取號',-7.251,27.866,.021,-.153],
    ['到分析儀前',biaStation.spawnX,biaStation.spawnZ,pi/2,-.135],
    ['看羽球網',-23.455,-8.885,.021,.024],
    ['到籃球場試投',...court],
    ['上樓俯看球場',0,18.66,-.098,-.198,h],
    ['沿跑道過彎',13.428,18.828,.176,.036,h],
    ['下樓到更衣區',26.858,17.566,-pi/2,-.041],
    ['到泳池看屋頂',25.389,12.632,.034,.337],
    ['到池邊試游',24.5,8.514,0,-.323],
    ['循大廳回正門',...gym.entrances.sports]
  ]
});
visit.start=outside.slice(0,2);
visit.near=p=>!!sportsZone(p.x,p.z,p.elevation)&&p.elevation>=0;
visit.freeStep=(p,i)=>{
  if(i)return i;
  const a=sportsFrom(p.x,p.z,p.elevation);
  if(a.level===2)return 6;
  if(a.x>18&&a.z<=14)return a.z>=7&&a.z<9.8||a.z< -16?10:9;
  if(a.x< -18&&a.z>=-2)return 2;
  return i;
};
export const walks=[visit];
export function fixtureAt(p){
  if(!visit.near(p)||p.elevation!==0)return null;
  const a=gym.locate(p);
  if(a.x>25.183&&a.x<29.12&&a.z>16&&a.z<19.8&&inSight(a,[30.19,17.477]))return ['locker','打開置物櫃','關上櫃門'];
  if(a.x< -20&&a.x> -26.05&&a.z< -7&&a.z> -11.69&&inSight(a,[-23,-12]))return ['netLine','標出網子高度','收起高度線'];
  if(a.z>26&&a.z<=28.6&&a.x>=-10&&a.x< -5&&inSight(a,[-7.36,25.7]))return ['gymPass','領示範號碼牌','交還號碼牌'];
  if(a.z>=10.61&&a.z<13.16&&a.x>=22.43&&a.x<=27.089&&inSight(a,[25.4,-7]))return ['span','標出屋梁','收起標記'];
  return null;
}

const end=37.2,panels=28,step=end*2/panels;
const aRoof=Array.from({length:panels+1},(_,i)=>-end+i*step);
const ridge=x=>gym.ceiling(x);
const spans=[-23.159,-16.5,-10.5,-3.5,3.5,10.5,17.5,23.534,29.12];
function roof(s){
  const {box,tube,face,part}=s;
  // A curved top chord, lattice web and lower chord land on the outside
  // walls and the two partitions. There is no column in a swimming lane.
  s.part({roofPanel:true},()=>{
    for(let i=0;i<panels;i++){
      const l=aRoof[i],r=aRoof[i+1],y=ridge(l),v=ridge(r);
      const rad=Math.atan2(v-y,step),m=(l+r)/2,k=(v+y)/2,w=Math.hypot(step,v-y);
      box(i%4?0xdbe0d9:0xcfdedc,m,k,2.865,w+.067,.37,54.299,0,0,rad);
      box(0xb6cec8,l,y+.223,2.865,.082,.097,54.174);
      box(0xc08a52,m,k-.197,2.865,w+.019,.065,54.153,0,0,rad);
      if(i%2===0)box(oak,l,y-.302,2.865,.153,.223,54.156);
    }
  });
  for(let i=0;i<panels;i++){
    const l=aRoof[i],r=aRoof[i+1],y=ridge(l),v=ridge(r);
    const rad=Math.atan2(v-y,step),m=(l+r)/2,k=(v+y)/2,w=Math.hypot(step,v-y);
    for(const z of spans){
      box(blue,m,k-.372,z,w+.032,.149,.239,0,0,rad);
      box(0x31575b,m,k-.998,z,w+.061,.101,.159,0,0,rad);
      const a=[l,y-.994,z],b=[l,y-.376,z],c=[r,v-.994,z],d=[r,v-.376,z];
      tube(0x4c7777,a,b,.053,.053,5);
      tube(0x3a6467,i%2?a:b,i%2?d:c,.045,.045,5);
    }
    for(const dir of [-1,1]){
      const z=dir>0?29.395:-23.464;
      const a=[l,4.52,z],b=[r,4.52,z],c=[r,v-.252,z],d=[l,y-.252,z];
      // Clerestories are glazed on both long elevations. Above them
      // a solid spandrel follows the same sampled curve as the roof.
      const p=[l,5.953,z],q=[r,5.953,z];
      face(0x357579,p,q,c,d);face(0x6b8d91,q,p,d,c);
      s.pane(m,5.237,z,w,1.433);
      box(ink,l,(y+4.198)/2,z,.093,y-4.591,.206);
      box(ink,m,5.93,z,step+.013,.112,.164);
      box(0xeee1bf,m,k-.069,z+dir*.597,w+.057,.446,.166,0,0,rad);
      box(0x2d6266,m,k-.312,z+dir*.597,w+.057,.132,.201,0,0,rad);
    }
  }
  for(const z of spans)for(const x of [-36.91,-18,18,36.91]){
    const y=ridge(x)-.447;
    // The locker-room entrance is between two transoms on the east side.
    const open=x===18&&z>19&&z<23||x===-18&&((z>9&&z<14)||(z> -12&&z< -7));
    const base=open?3.738:0;
    box(ink,x,(base+y)/2,z,.298,y-base,.311);
  }
  for(const x of [-29,-13.32,0,13.32,28.69]){
    for(const z of [-19,-12,-5,2,9,16,22.24,27.34]){
      const y=ridge(x)-1.22;
      box(ink,x,y,z,.483,.152,3.03);
      box(light,x,y-.104,z,.412,.087,2.998);
    }
  }
  part({channel:'span',active:true},()=>{
    for(let i=20;i<panels;i++){
      const a=aRoof[i],b=aRoof[i+1],y=ridge(a),v=ridge(b);
      for(const z of [-10.5,3.5]){
        box(0xffce3c,(a+b)/2,(y+v)/2-.984,z,Math.hypot(step,v-y)+.075,.235,.352,0,0,Math.atan2(v-y,step));
      }
    }
    for(const x of [18,36.854])for(const z of [-10.5,3.5]){
      const y=ridge(x)-1.097;
      box(0xffce3c,x,y/2,z,.352,y,.366);
    }
    s.sign('跨過泳道',26.336,4.235,3.68,3.591,.734,0,navy,'#ffdc73');
  });
}

function facade(s){
  const {box,pane,group,sign}=s;
  for(const side of [-1,1]){
    const top=ridge(side*37.2);
    group(side*36.892,0,2.995,side*pi/2,()=>{
      box(0x547f80,0,.474,0,53.0,.96,.29);
      box(blue,0,top-1.178,0,53.03,2.02,.31);
      pane(0,top/2-.629,0,52.871,top-3.014);
      for(let i=-7;i<=7;i++){
        const x=i*3.721;
        box(ink,x,(top-1.1)/2,0,.143,top-1.106,.375);
        box(0xe7ddc6,x,top*.438,.174,.167,top*.76,.43,0,-.236);
      }
      for(const y of [.938,3.277,top-2.227])box(ink,0,y,0,52.935,.114,.276);
    });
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
    box(blue,3.367*side,2.362,29.731,.285,4.757,.784);
    box(0xd57733,3.364*side,2.336,30.129,.23,4.643,.074);
    for(let i=0;i<6;i++)box(wood,(3.76+i*.434)*side,4.458,30.386,.115,.198,2.113);
    box(blue,3.455*side,3.875,30.172,.119,.134,2.181,.656);
  }
  box(ink,0,4.854,30.272,12.93,.504,2.557);
  box(flame,0,4.93,31.587,13.026,.328,.131);
  box(paper,0,4.699,31.59,13.029,.103,.128);
  // Set the sign inside the reveal rather than atop the roof.
  box(blue,0,4.08,30.387,6.363,.999,.343);
  sign('體　育　館',0,4.071,30.577,6.154,.965,0,navy);
  sign('出口　↑',0,3.812,29.175,3.147,.687,pi,navy);
  for(const x of [-14.72,15.44]){
    box(ink,x,4.618,29.805,4.74,.782,.082);
    sign(x<0?'01   健身房':'02   游泳池',x,4.617,29.861,4.609,.757,0,navy);
  }
}

function lobby(s){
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

function fitness(s){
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

function aquatics(s){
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
