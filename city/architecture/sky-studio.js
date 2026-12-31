// Open observing platform with a split roof and an unobstructed transit line.
import {gateClock,shutters,carrierFrame} from './sky-housing.js';
import {skyDeck as site} from './sites.js';
import {telescope,log,orrery,bench,meter,column,ends,posts,along,onDeck,axis,pier,ring,gap} from './sky-plan.js';
import {twinkleSeal} from '../challenge-labels.js?v=1';
import {inSight} from './fixtures.js';
import {studio} from './studio.js';
import {paving} from '../ground-finish.js';
import {attendant} from './people.js';
import {workPoints} from './transport-studio.js';
import {overviewOf} from './building-view.js';

const half=Math.PI/2,tau=2*Math.PI;
const pearl=0xece8d7,salt=0xf9f4df,iron=0x294052,teal=0x0a636a,brass=0xe7aa4d,ink=0x1d3441,
  wood=0xaa6341,dark=0x12242d,silver=0x8da4a5,plank=0xca8859,edge=0x467176;
const cream='#fff8dc',navy='#123441';
const [n,s]=ends;
const center=[0,site.floor+.04,0];
export const duty=[...telescope.ports,...log.ports,...orrery.ports,
  ['meridian-north',n[0],1,n[1]],['meridian-south',s[0],1,s[1]],
  ['meridian-center',...center],['meridian-zenith',0,site.arc+.97,0]];
// Keep a slow frame from crossing the observation desk or swinging
// past a meridian sight. Free walking and the sky clock are unchanged.
export const frameLimit=(_place,guided)=>guided ? .1 : undefined;
export const inspect=overviewOf(site,{
  focus:[-.08,1.516,0],range:11.03,span:5.96,azimuth:-1.939,tilt:.401,plan:true,
  whole:'銅色半圓兩端落在北方和南方，東側圓頂留出一道觀星縫。',
  cut:'上方是北。金色子午線穿過方位盤中央，望遠鏡在東邊，西側是步道。'
});
const study=['studySky','操作望遠鏡'];
const touch=globalThis.matchMedia?.('(pointer:coarse)');
export function fixtureAt(place){
  const p=site.locate(place);
  if(!onDeck(p.x,p.z))return null;
  if(orrery.reach(orrery.id,p.x,p.z)&&inSight(p,orrery.position,.869))return [orrery.id,touch?.matches?'太陽系模型':'操作太陽系模型'];
  if(log.reach(log.id,p.x,p.z)&&inSight(p,log.position))return [log.id,'切到紅光','切回白光'];
  if(Math.abs(p.x)<.63&&Math.abs(p.z)<3.21){
    if(inSight(p,n,.826))return ['studyNorth','沿線看北天'];
    if(inSight(p,s,.826))return ['studySouth','沿線看南天'];
  }
  const [x,z]=telescope.local(p.x,p.z);
  if(x< -1.29&&Math.abs(z)<1.17&&inSight(p,telescope.position,.59))return study;
  if(Math.hypot(x,z)<3.56&&inSight(p,telescope.position,.596))return [telescope.id,'標出光軸','收起光軸'];
  if(p.x< -1.02&&inSight(p,[0,0],.63))return study;
  return null;
}
const [front,side,eye]=telescope.views;
const near=({x,z,elevation=0})=>elevation===0&&onDeck(x,z);
export const walks=[site.route({
  id:'observatory',near,
  via:[[-5.89,0],[-3.48,.019],[-2.612,-.073],[-1.257,1.302],[-1.012,-.963],
    [0,0],[.347,-2.531],[1.791,-2.74],[3.252,-1.816],[3.292,1.511],[2.796,2.388],[.531,2.41]],
  stops:[
    ['到觀測桌',...log.views[0]],
    ['站上子午線朝北',0,1.457,-site.heading,-.257],
    ['沿線回望正南',0,-1.398,Math.PI-site.heading,-.257],
    ['找望遠鏡的物鏡',...front],
    ['從側面看光軸',...side],
    ['到目鏡看星空',...eye],
    ['走回觀月步道',...site.entrances.observatory]
  ]
})];

// Fixed working model at 2000-01-01 12:00 UTC. Coordinates are the
// plan projection of the visitor's enlarged view, in metres. A raised
// mounting pin and a circular groove show the distance on the dial.
export const dial=[
  [-.044,.152,.024,0xcdbaa5],[-.206,.009,.036,0xffb15e],
  [-.051,-.279,.042,0x41bfde],[.338,.003,.034,0xde6841],
  [.374,-.274,.078,0xf3bd84],[.413,-.423,.055,0xffcd73],
  [.550,.523,.046,0x77dfd5],[.465,.691,.045,0x4e8eee]
];
function solarTable({group,tube,box,soft,oval,sign,face}){
  group(...orrery.mount(),()=>{
    // A flush stone pad ends at the public approach, below its brass rails.
    const toe=Math.abs(orrery.position[1])-site.walkway.half;
    box(paving,0,-.066,(toe-1.065)/2,2.28,.115,toe+1.065);
    for(const x of [-1.026,1.026])box(teal,x,-.003,(toe-1.065)/2,.041,.011,toe+1.065);
    const post=(c,y,h,r,R=r)=>tube(c,[0,y,0],[0,h,0],r,R,40);
    post(iron,-.24,.072,.837);
    post(pearl,.072,.16,.79,.674);
    post(teal,.16,.678,.54,.442);
    post(wood,.673,.794,.525,.85);
    post(iron,.788,.927,.874);
    post(brass,.927,.958,.893);
    post(ink,.958,.979,.865);
    post(brass,.978,1.076,.111,.077);
    post(iron,1.076,1.334,.031);
    oval(0xffad2b,0,1.352,0,.113,.113,.113);
    const point=(a,r)=>[Math.cos(a)*r,.983,Math.sin(a)*r];
    for(const [x,z,r,c] of dial){
      const t=Math.hypot(x,z),h=1.104+r*1.75;
      for(let i=0;i<36;i++){
        const a=tau*i/36,b=a+tau/36;
        face(edge,point(a,t),point(b,t),point(b,t+.009),point(a,t+.009));
      }
      tube(brass,[0,h-.081-t*.059,0],[x,h-.081-t*.059,z],.008,.008,6);
      tube(brass,[x,.98,z],[x,h,z],.009,.009,6);
      oval(c,x,h,z,r,r,r);
      if(r===.055){
        // A continuous gap between the gold band and the ball.
        const ring=(a,d)=>[x+.894*Math.cos(a)*d,h-.448*Math.cos(a)*d,z+Math.sin(a)*d];
        for(let j=0;j<24;j++){
          const a=tau*j/24,b=tau*(j+1)/24;
          const strip=[ring(a,.072),ring(b,.072),ring(b,.118),ring(a,.118)];
          face(brass,...strip);face(pearl,...strip.reverse());
        }
      }
    }
    for(let i=0;i<24;i++){
      const a=tau*i/24;
      box(brass,.869*Math.sin(a),.879,.869*Math.cos(a),.014,i%3?.036:.084,.017,0,a);
      if(i%3===0)tube(brass,[0,.271,0],[.56*Math.sin(a),.723,.56*Math.cos(a)],.036,.018);
    }
    soft(brass,0,.82,.882,1.06,.359,.064,.034);
    sign('太陽系模型',0,.888,.924,1.011,.177,0,navy,cream);
    sign('2000.01.01  12 UTC',0,.733,.924,1.011,.132,0,navy,cream);
  });
}

function instrument(s){
  const {tube,box,soft,oval,part,sign}=s;
  const optic=(c,a,b,r,R=r,h=0,v=0,n=24)=>tube(c,axis(a,h,v),axis(b,h,v),r,R,n);
  const post=(c,h,b,r,R=r)=>tube(c,[0,h,0],[0,b,0],r,R,32);
  post(teal,.094,.186,.541);post(silver,.186,.247,.46,.419);
  post(pearl,.242,1.14,.393,.259);post(brass,1.138,1.19,.303);
  post(ink,1.185,1.327,.349);post(edge,1.32,1.395,.375);
  for(let i=0;i<10;i++){
    const a=tau*i/10,u=.479*Math.cos(a),v=.479*Math.sin(a);
    tube(iron,[u,.181,v],[u,.232,v],.028,.028,6);
  }
  soft(iron,0,.852,.334,.325,.366,.082,.059);
  box(0x80d6c2,0,.92,.382,.216,.087,.019);
  for(const u of [-1,0,1])oval(u?brass:pearl,u*.082,.798,.376,.022,.022,.017);
  for(const side of [-1,1]){
    const h=pier.height,v=.364*side;
    soft(teal,-.026,1.668,v,.425,.719,.138,.145);
    tube(iron,[0,h,.276*side],[0,h,.473*side],.241,.241,24);
    tube(brass,[0,h,.471*side],[0,h,.492*side],.193,.193,24);
    tube(pearl,[0,h,.487*side],[0,h,.507*side],.156,.156,24);
    tube(iron,[0,h,.505*side],[0,h,.523*side],.067,.067,20);
    for(let j=0;j<=8;j++){
      const a=j*.322;
      tube(iron,[.122*Math.cos(a),h+.122*Math.sin(a),.51*side],
        [.152*Math.cos(a),h+.152*Math.sin(a),.51*side],.005);
    }
    tube(iron,[.04,1.453,.458*side],[.198,.519,.31*side],.023);
  }
  // The optical path is built around the same axis as the finder and eyepiece.
  optic(pearl,-.875,1.203,.239,.285);
  optic(silver,-.958,-.874,.188,.239);
  for(const d of [-.618,.43,.94]){
    const r=d>.25?.295:.265;
    optic(iron,d,d+.104,r);optic(brass,d+.013,d+.031,r+.01);
  }
  optic(teal,1.069,pier.length,.326);
  optic(brass,1.486,1.511,.335);
  optic(dark,1.545,1.568,.29);
  optic(0x317985,1.565,1.575,.234);
  optic(0x2a4959,1.574,1.577,.199);
  optic(0x9adad9,1.577,1.581,.042,.042,.101,-.095);
  optic(teal,-1.097,-.956,.167,.197);
  optic(silver,-1.198,-1.092,.095);
  optic(ink,-1.363,-1.189,.127,.107);
  optic(dark,-1.4,-1.357,.139);
  optic(0x56a3ad,-1.404,-1.4,.083);
  for(let i=0;i<4;i++)optic(iron,-1.328+i*.034,-1.313+i*.034,.129);
  for(const side of [-1,1]){
    tube(iron,axis(-1.03,0,side*.141),axis(-1.03,0,side*.275),.027);
    tube(brass,axis(-1.03,0,side*.238),axis(-1.03,0,side*.297),.068,.068,18);
  }
  for(const d of [-.8,-.5])tube(ink,axis(d,.19,.14),axis(d,.334,.168),.039);
  optic(teal,-.996,-.358,.059,.072,.33,.171,16);
  optic(brass,-.429,-.391,.081,.082,.33,.171,16);
  optic(ink,-1.062,-.984,.043,.053,.33,.171,12);
  part({channel:'skyAxis',active:true},()=>{
    for(let i=0;i<10;i++){
      const d=-1.42+i*.326;
      optic(0xffce45,d,d+.231,.018,.018,.027,.565,8);
    }
    // Keep both labels inside the portrait sightline, with a brass
    // leader pointing to the corresponding end of the tube.
    tube(brass,[-.548,1.417,.52],[-1.069,1.197,.46],.012,.012,5);
    tube(brass,[.692,2.608,.52],[1.219,2.917,.46],.012,.012,5);
    sign('目鏡',-.35,1.417,.52,.421,.19,0,navy,cream);
    sign('物鏡',.499,2.608,.52,.421,.19,0,navy,cream);
    sign('物鏡',1.607,2.363,.065,.475,.207,half,navy,cream);
  });
}

function logbook(s){
  const {box,tube,sign,soft,group,part}=s;
  group(...log.mount(),()=>{
    attendant(s,.184,0,-.649,-.134,{coat:teal,bun:true,
      hands:[[-.202,1.059,.572],[.21,1.034,.538]]});
    for(const u of [-1.031,1.031])soft(iron,u,.466,-.013,.103,.87,.689,.036);
    box(teal,0,.643,-.313,2.178,.438,.07);
    soft(wood,0,.913,0,2.399,.122,.752,.043);
    soft(ink,-.537,1.389,-.128,1.212,.736,.075,.044);
    sign('觀測紀錄',-.529,1.566,-.081,1.077,.255,0,navy,cream);
    sign('UTC　方位　仰角',-.529,1.271,-.081,1.069,.182,0,navy,'#8ed1cb');
    box(0xe9d9ad,-.351,.999,.096,.653,.033,.383);
    for(let i=0;i<5;i++)box(silver,-.31,1.018,-.022+.052*i,.389,.005,.006);
    box(brass,.07,1.034,.043,.025,.029,.345,0,-.208);
    tube(iron,[.735,.981,-.195],[.735,1.552,-.195],.047);
    tube(iron,[.731,1.552,-.196],[.485,1.678,.143],.038);
    tube(teal,[.485,1.688,.143],[.485,1.532,.143],.067,.196);
    for(const active of [false,true])part({channel:log.id,active},()=>{
      const tint=active?0xff4632:0xffedb5;
      tube(tint,[.485,1.533,.143],[.485,1.503,.143],.166);
      box(active?0xd4543b:0xf6eac2,.519,.992,.054,.599,.021,.463);
      for(let i=0;i<3;i++)box(ink,.528,1.005,.023+.061*i,.362,.007,.012);
      sign(active?'紅光':'白光',.972,1.122,.152,.303,.152,0,active?'#792627':navy,cream);
    });
  });
}

function terrace({box,tube,soft,group,art,sign,face}){
  const disc=(color,from,to,r)=>tube(color,[0,from,0],[0,to,0],r,r,72);
  // One level surface, with a bronze ring inset and radial stone joints.
  disc(iron,-.09,.066,site.radius);
  disc(0xd8cfb2,.066,site.floor,site.radius-.019);
  disc(teal,.096,.099,3.504);
  disc(0xebdec3,.099,.102,3.33);
  disc(0x1f5662,.102,.106,2.147);
  disc(0xf0e5c6,.106,.11,1.905);
  for(let i=0;i<72;i++){
    group(0,0,0,-site.heading-i*tau/72,()=>{
      const big=i%9===0,minor=i%3!==0;
      const len=big?.239:minor?.072:.14;
      box(big?brass:pearl,0,.116,-2.11+len/2,big?.067:.018,.008,len);
      if(!minor)box(0xada98e,0,.109,-2.748,.014,.009,1.164);
      if(i%6===0)box(0xb5aa8d,0,.099,-3.921,.012,.008,.817);
    });
  }
  // All four pieces share the same compass frame as the star projection.
  for(let i=0;i<4;i++){
    const main=i%2===0;
    group(0,0,0,-site.heading-i*half,()=>{
      if(main){
        box(iron,0,.124,-site.arc/2,.244,.016,site.arc);
        box(brass,0,.139,-site.arc/2,.109,.014,site.arc);
      }else box(edge,0,.121,-1.489,.041,.014,2.87);
      const tip=[0,.157,-1.843],foot=[0,.157,-1.19];
      face(main?brass:teal,tip,[-.203,.157,-.785],foot);
      face(main?0xb4792a:iron,tip,foot,[.203,.157,-.785]);
      if(main){
        for(let j=0;j<7;j++)for(const d of [-1,1])
          box(brass,d*.137,.138,-.48-j*.147,.078,.011,.019);
      }
      const letter='北東南西'[i];
      art('sky-cardinal-'+letter,0,.16,-2.544,.809,.731,0,112,104,(c,w,h)=>{
        c.fillStyle=main?'#164252':'#577372';c.fillRect(0,0,w,h);
        c.textAlign='center';c.textBaseline='middle';
        c.font='bold 67px system-ui';c.fillStyle=main?'#ffde91':cream;
        c.fillText(letter,w/2,h*.44);
        c.font='bold 20px system-ui';c.fillText('NESW'[i]+'  '+i*90+'°',w/2,h*.856);
      },ink,-half);
    });
  }
  disc(iron,.13,.158,.498);disc(brass,.158,.164,.436);disc(ink,.164,.17,.352);
  // A two-tone rose is readable from either end of the line.
  // The north tip is gold. The south tip matches the limestone.
  group(0,0,0,-site.heading,()=>{
    for(let i=0;i<8;i++)group(0,0,0,-i*Math.PI/4,()=>{
      const tip=[0,.177,-(i%2?.166:.329)],base=[0,.195,0];
      face(i===0?0xffd678:i%2?teal:pearl,tip,[-.055,.175,-.066],base);
      face(i===0?0xc67429:i%2?edge:silver,tip,base,[.055,.175,-.066]);
    });
    disc(brass,.177,.198,.047);
  });
  // Edge rails leave a full walking lane open on both the east and west.
  const arc=(a,y)=>[ring*Math.cos(a),y,ring*Math.sin(a)];
  for(const side of [-1,1]){
    const angle=i=>side*(gap+(Math.PI-gap*2)*i/22);
    for(let j=0;j<22;j++){
      const a=angle(j),b=angle(j+1);
      tube(teal,arc(a,1.038),arc(b,1.038),.043,.043,8);
      for(const h of [.318,.683])tube(silver,arc(a,h),arc(b,h),.015,.015,6);
      if(j%2===0)tube(iron,arc(a,.087),arc(a,1.067),.042);
    }
    tube(iron,arc(angle(22),.087),arc(angle(22),1.067),.042);
  }
  group(...bench.mount(),()=>{
    for(const p of [-.53,.53]){
      box(teal,p,.296,0,.103,.39,.426);
      box(teal,p,.701,-.195,.067,.55,.066,-.135);
    }
    for(let j=0;j<4;j++)box(j%2?plank:wood,0,.525,.209-.136*j,1.596,.065,.12);
    for(let j=0;j<2;j++)box(plank,0,.78+j*.152,-.235-.018*j,1.596,.137,.064,-.113);
  });
  for(const [x,z] of posts){
    tube(iron,[x,.01,z],[x,.928,z],.103);
    tube(brass,[x,.928,z],[x,1.037,z],.105);
    tube(teal,[x,1.037,z],[x,1.076,z],.123);
  }
  const [entry,solar]=site.westSigns;
  const {x:u,z:v}=entry,{x:a,z:b}=solar;
  const base=.106,top=entry.y+entry.height/2+.065;
  box(teal,u,(base+top)/2,v,.123,top-base,.145);
  soft(iron,u,entry.y,v,entry.width,entry.height,.151,.071,0,-half);
  sign('觀月台',u-.082,entry.y,v,1.427,.533,-half,navy,cream);
  sign('中央廣場',u+.082,entry.y,v,1.405,.488,half,navy,cream);
  const {x:px,y,z,width:w,height:h,depth:d}=meter;
  soft(brass,px,y,z,w,h,d,.05,0,-half);
  soft(teal,px-d/2,y,z,w-.063,h-.065,.027,.04,0,-half);
  sign(twinkleSeal.name,px-d/2-.019,y+.087,z,w-.119,.396,-half,'#0a636a',cream);
  // Five brass bars give the readout a silhouette even before its text resolves.
  for(let i=-2;i<=2;i++)
    box(brass,px-d/2-.023,y-.213,z+i*.155,.026,[.053,.106,.179,.068,.122][i+2],.091);
  tube(teal,[a,1.063,b],[a,solar.y+.05,b],.06);
  soft(iron,a,solar.y,b,solar.width,solar.height,.131,.058,0,-half);
  sign('← 太陽系模型',a-.072,solar.y,b,1.867,.407,-half,navy,'#ffdc8d');
  // The connecting street and the deck share a bevel-free landing.
  const x=site.entrances.observatory[0];
  box(0xe4d6b8,(x-3.73)/2,.005,0,-x-3.73,.155,2.25);
  for(const side of [-1,1]){
    box(edge,(x-3.81)/2,.088,side*.991,-x-3.81,.016,.044);
    for(let i=0;i<3;i++)box(teal,-6.968+.577*i,.093,side*.121,.465,.012,.065,0,-side*.514);
  }
}

// An open transit arc, with two pillars exactly on opposite bearings.
// A seamed metal ribbon reads as a continuous arch even in the long view.
function meridian({tube,box,soft,group,sign,part}){
  const r=site.arc,axisY=.977;
  const p=(a,d,side=0)=>[side,axisY+d*Math.sin(a),-d*Math.cos(a)];
  group(0,0,0,-site.heading,()=>{
    for(const i of [0,1]){
      const z=i?r:-r,k=i?-1:1;
      const pier=(color,y,h,r1,r2=r1)=>tube(color,[0,y,z],[0,h,z],r1,r2,24);
      pier(ink,.085,.242,.419);
      pier(brass,.242,.278,.384);
      pier(teal,.278,1.039,.337,.239);
      pier(brass,1.037,1.121,.296);
      soft(iron,0,.938,z+k*.262,1.132,.483,.085,.073);
      sign(i?'南  S  180°':'北  N  0°',0,.942,z+k*.313,1.031,.388,i*Math.PI,navy,'#ffdf91');
      tube(iron,[-.232,1.176,z],[.232,1.176,z],.171,.171,24);
      for(const dx of [-1,1])tube(brass,[dx*.231,1.176,z],[dx*.26,1.176,z],.113,.113,16);
    }
    part({roofPanel:true},()=>{
      const n=60,step=Math.PI/n;
      for(let i=0;i<n;i++){
        const a=step*(i+.5);
        box(i%5===0?0xc28035:0xc89255,...p(a,r),.161,.006+r*step,.154,a);
        for(const side of [-1,1])box(0xffcd74,...p(a,r-.047,side*.085),.029,.003+step*r,.046,a);
        if(i%2===0){
          const h=i%10===0?.192:.091;
          box(ink,...p(a,r-h/2-.049),.027,.036,h,a);
        }
      }
      tube(ink,[-.161,r+axisY,0],[.161,r+axisY,0],.189,.189,20);
      tube(brass,[-.173,r+axisY,0],[.174,r+axisY,0],.115,.115,20);
      sign('天頂',0,r+.798,.172,.616,.229,0,navy,cream);
      sign('天頂',0,r+.798,-.172,.616,.229,Math.PI,navy,cream);
    });
  });
}

function shelter({tube,face,part}){
  // A short curved shelter over the observation log, open on the inside.
  // It stops west of the calibrated north line.
  const arc=(a,r,h)=>[r*Math.cos(a),h+.241*Math.cos(3*a+.55),r*Math.sin(a)];
  for(const [u,v] of column){
    const a=Math.atan2(v,u),h=arc(a,1,2.834)[1];
    tube(teal,[u,.088,v],[u,h,v],.083,.057);
    for(const d of [-.103,.103])tube(brass,[u,h-.427,v],arc(a+d,Math.hypot(u,v),2.85),.029);
  }
  part({roofPanel:true},()=>{
    const t0=-2.755,step=.0495;
    for(let i=0;i<21;i++){
      const a=t0+i*step,b=a+step;
      const point=(t,k,h)=>arc(t,k?4.451:2.021,h+(k?.112:0));
      const panel=(color,p,q,r,s)=>{face(color,p,q,r,s);face(color,s,r,q,p);};
      panel(teal,point(a,0,2.934),point(a,1,2.934),point(b,1,2.934),point(b,0,2.934));
      panel(pearl,point(b,0,2.797),point(b,1,2.797),point(a,1,2.797),point(a,0,2.797));
      for(let j=0;j<2;j++)panel(j?teal:ink,point(a,j,2.796),point(a,j,2.935),point(b,j,2.935),point(b,j,2.796));
      tube(i%2?wood:plank,point(a,0,2.786),point(a,1,2.786),.037,.037,8);
      tube(brass,point(a,0,2.931),point(b,0,2.931),.027);
      if(i===0||i===20){
        const t=i?b:a;
        panel(ink,point(t,0,2.796),point(t,0,2.935),point(t,1,2.935),point(t,1,2.796));
      }
    }
  });
}

export function* build(list){
  const ground=studio(list,0,0,0,53);
  terrace(ground);meridian(ground);gateClock(ground,site);
  ground.part({roofPanel:true},()=>{
    carrierFrame(ground,site,true,-1);shutters(ground,site,true,-1);
  });
  ground.part({roofPanel:true,revealFor:telescope.id},()=>{
    carrierFrame(ground,site,true,1);shutters(ground,site,true,1);
  });
  ground.finish();yield;
  const room=studio(list,0,0,0,58);
  shelter(room);logbook(room);solarTable(room);room.finish();yield;
  const scope=studio(list,0,0,0,52);
  scope.group(...telescope.mount(),()=>instrument(scope));
  scope.finish();yield;
  workPoints(list,'sky-duty',duty);
}
