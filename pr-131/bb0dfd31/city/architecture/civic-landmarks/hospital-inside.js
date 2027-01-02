import {bed,clinicPoints} from '../../hospital-lobby.js?v=city-hospital-lobby-1';
import {terminalBatches,terminalSheet} from '../terminal-batches.js';
import {studio} from '../studio.js';
import {reception,waiting} from '../clinic-hall.js';
import {anatomy,examRoom,teachingRoom} from '../clinic-equipment.js';
import {floor} from '../finishes.js';
import {hospitalPlan as plan} from './hospital-plan.js';
import {clinicalInterior} from './care-equipment.js';
import {education} from '../health-gallery.js';
import {units} from './hospital-units.js';
export {fixtureAt} from '../clinic.js';

const porcelain=0xfffcf2,ice=0xd8f3ec,marine=0x0e5260,sea=0x088984,steel=0x547883,
  amber=0xf5b65e,azure=0x54c8be,ink=0x203d50;

function mainStreet({box,tube,lit}){
  // Suspended twin light tracks carry the colour of the lane indoors.
  for(const d of [-1,1]){
    const x=d*1.497;
    box(marine,x,3.168,-2.834,.108,.172,7.148);
    box(ice,x,3.086,-2.834,.179,.063,7.131);
    for(const z of [-.121,-1.869,-3.63,-5.471]){
      tube(steel,[x,3.244,z],[x,4.784,z],.022,.022,6);
      box(d<0?azure:amber,x,3.046,z,.124,.032,1.443);
      lit(()=>box(0xffefc8,x,3.021,z,.091,.019,1.381));
    }
    box(sea,d*2.979,3.166,-3.01,2.93,.122,.112);
    tube(steel,[d*4.435,3.154,-3.01],[d*4.435,3.935,-3.01],.019,.019,6);
  }
}

function bedside({box,soft,tube,ring,group}){
  group(...bed.mount(),()=>{
    // The IV hanger and line are completely inside the bed footprint.
    const x=1.021,z=-.563;
    box(steel,x,.704,-.536,.107,.086,.121);
    tube(steel,[x,.713,z],[x,2.312,z],.022,.016,7);
    tube(marine,[x-.177,2.312,z],[x+.197,2.312,z],.019,.019,7);
    for(const a of [-1,1]){
      const u=x+(a<0?-.128:.165);
      ring(steel,u,2.278,z,.043,.011);
      soft(porcelain,u,2.052,z,.179,.365,.095,.045);
      soft(a<0?azure:0x94c9ee,u,2.004,z+.051,.156,.192,.03,.025);
      box(marine,u,1.871,z,.058,.069,.069);
      tube(ice,[u,1.851,z],[u,1.74,z],.022,.015,6);
      tube(steel,[u,1.74,z],[x,1.355,z],.009,.009,5);
    }
    soft(ice,x,1.41,z+.005,.283,.273,.153,.033);
    box(ink,x,1.429,z+.089,.218,.145,.019);
    for(let j=-1;j<2;j++)box(j?sea:amber,x+j*.062,1.326,z+.089,.036,.035,.022);

    // Track and pleated curtain gathered to the foot end of the bay.
    box(steel,0,2.721,.517,2.83,.056,.051);
    for(const a of [-1,1])tube(steel,[a*1.342,2.737,.517],[a*1.342,3.795,.517],.013,.013,5);
    for(let i=0;i<5;i++){
      const u=1.302+.026*i;
      tube(steel,[u,2.714,.517],[u,2.607,.517],.009,.009,5);
      box(i%2?0x8fd4d5:0x56a7b1,u,1.43,.517,.035,2.38,.071,0,i%2?.44:-.44);
      for(const y of [2.423,2.317])box(ice,u,y,.517,.037,.046,.078,0,i%2?.44:-.44);
    }
    // Jointed exam light, above head height and clear of the monitor.
    tube(steel,[-1.249,3.778,.043],[-1.249,2.913,.043],.041);
    tube(porcelain,[-1.249,2.936,.043],[-.672,2.667,.317],.054);
    tube(steel,[-.672,2.667,.317],[-.36,2.643,.207],.048);
    const lamp=(x,y,z)=>[x-.36,2.639+.824*y+.566*z,.207-.566*y+.824*z];
    tube(sea,lamp(0,.034,0),lamp(0,-.1,0),.192,.353,16);
    tube(ice,lamp(0,-.099,0),lamp(0,-.143,0),.329,.301,16);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3, x=.198*Math.cos(a), z=.198*Math.sin(a);
      tube(0xffdc8b,lamp(x,-.142,z),lamp(x,-.173,z),.086,.067,8);
    }
    tube(marine,lamp(0,-.142,0),lamp(0,-.276,0),.035,.034,8);
  });
}

function roomFinish(s){
  const [l,r,n]=plan.hall.bounds;
  floor(s,'clinic-floor',[l,r,n,.763],.108,'#edf2e7','#c5d1cf',
    clinicPoints.map(pt=>[...pt.position,1.68,1.07]),.84,27);
  const {box,tube,soft,sign}=s;
  sign('出口  ↑',0,2.758,plan.inner-.114,1.411,.348,Math.PI,'#125d5a');
  for(const d of [-1,1]){
    for(let i=0;i<=9;i++)box(i%3?0xc5996b:0xebc27e,d*(4.97-i*.311),3.828,-2.783,.074,.109,7.147);
    for(const z of [-5.277,-2.412,-.641]){
      tube(steel,[d*3.316,3.342,z],[d*3.316,3.89,z],.017);
      soft(steel,d*3.316,3.311,z,2.094,.096,.183,.04);
      box(0xffefbc,d*3.316,3.258,z,1.993,.049,.164);
    }
    // A warmer finish to the ends of the two clinical screens.
    box(0xbc865a,d*1.106,1.966,n+plan.hall.screen,.196,3.74,.064);
  }
  // Keep the centre of the waiting hall free for through traffic. Give an
  // arriving visitor one junction to read from the door, in either direction.
  if(plan.site.gallery){
    const z=-3.65;
    box(marine,0,2.616,z,2.598,.426,.106);
    for(const side of [-1,1]){
      tube(steel,[side*.964,2.818,z],[side*.964,3.917,z],.018);
      box(side<0?sea:amber,side*1.233,2.615,z+.058,.066,.377,.018);
      box(side<0?sea:amber,side*.318,.122,n/2,.081,.009,-n);
    }
    sign('← 報到    候診 →',0,2.618,z+.061,2.304,.359,0,'#10565f');
    sign('正門  ↑',0,2.618,z-.061,1.788,.353,Math.PI,'#10565f');
  }
  mainStreet(s);
  bedside(s);
}

// Twin lamp heads are inclined towards the table. The top and bottom
// of each reflector stay in view from the narrow end of the aisle.
function theatre(s){
  const {box,tube,soft}=s;
  tube(steel,[0,3.794,-.171],[0,2.579,-.171],.057);
  for(const d of [-1,1]){
    const x=d*.333;
    tube(steel,[0,2.636,-.171],[x,2.549,-.171],.037);
    tube(ice,[x,2.549,-.171],[x,2.318,-.171],.031);
    const socket=(u,v,h)=>[x+u,2.255+v*.575-h*.819,-.114+v*.819+h*.575];
    tube(steel,socket(0,0,-.119),socket(0,0,-.034),.156,.253,18);
    tube(0x208699,socket(0,0,-.034),socket(0,0,.041),.253,.291,18);
    tube(ice,socket(0,0,.041),socket(0,0,.063),.257,.252,18);
    for(let i=0;i<7;i++){
      const angle=i*2*Math.PI/7,u=.176*Math.cos(angle),v=.176*Math.sin(angle);
      tube(steel,socket(u,v,.062),socket(u,v,.075),.067,.065,9);
      tube(0xffe8a6,socket(u,v,.075),socket(u,v,.096),.055,.037,9);
    }
    tube(marine,socket(0,0,.063),socket(0,0,.189),.039,.033,8);
  }
  // Articulated equipment boom, shadowless lights and a three-part pad.
  for(const x of [-.706,0,.706]){
    const w=x?.583:.784;
    soft(x?0x43b6aa:0x2a968e,x,.818,0,w,.104,.782,.043);
    for(const d of [-1,1])box(steel,x,.697,d*.423,w,.064,.034);
  }
  box(marine,.571,1.577,-.408,.122,.366,.18);
  box(steel,.244,1.61,-.379,.682,.078,.096);
  soft(porcelain,.028,1.51,-.279,.812,.55,.152,.044);
  box(ink,-.017,1.536,-.196,.643,.388,.024);
  // Static illustration only, no patient information or flashing effects.
  for(const [offset,color] of [[1.596,0x5ae4bc],[1.441,0x7acafa]]){
    const point=(u,v)=>[u-.294,offset+v,-.178];
    const path=color===0x5ae4bc?
      [[0,0],[.101,0],[.131,.024],[.157,0],[.224,0],[.239,-.029],[.267,.094],[.292,-.068],[.314,.003],[.394,0],[.44,.031],[.481,0],[.559,0]]:
      Array.from({length:19},(_,i)=>[i*.031,.031*Math.sin(i*.68)]);
    for(let i=1;i<path.length;i++)tube(color,point(...path[i-1]),point(...path[i]),.007,.007,5);
  }
  for(const [j,c] of [sea,amber,steel].entries())
    tube(c,[.361,1.623-j*.112,-.212],[.361,1.623-j*.112,-.168],.034,.033,9);
  for(let i=0;i<4;i++)box(steel,-.257+i*.112,1.292,-.197,.074,.033,.033);
}

// A narrow transfer corridor can fill the whole field of view between
// the two west doors. Continue each unit's colour onto its own partition.
// The inlaid pulse is a fixed pattern, recessed behind the jamb guard.
function corridor({box,tube,group},room){
  const [,,back,front]=room.bounds;
  const {x,z,half}=room.door;
  for(const [a,b] of [[back,z-half],[z+half,front]]){
    const width=b-a-.06;
    if(width<.16)continue;
    group(x+plan.wall/2,0,(a+b)/2,Math.PI/2,()=>{
      box(0xeaf3e9,0,1.811,.007,width,1.276,.012);
      box(room.accent,0,1.745,.018,width,.284,.014);
      box(marine,0,1.587,.017,width,.026,.018);
      box(room.kind==='ward'?amber:azure,0,1.906,.018,width,.017,.018);
      const n=Math.max(1,Math.ceil(width/.662)),span=width/n;
      for(let i=0;i<n;i++){
        const u=(i+.5)*span-width/2;
        if(i)for(const y of [1.378,2.187])box(0xb9d0cd,u-span/2,y,.014,.009,.403,.008);
        const pulse=[[-.5,0],[-.227,0],[-.157,.03],[-.062,-.039],[.027,.092],[.133,-.06],[.198,0],[.5,0]];
        let prior;
        for(const [dx,dy] of pulse){
          const point=[u+dx*span,1.75+dy,.029];
          if(prior)tube(porcelain,prior,point,.006,.006,5);
          prior=point;
        }
      }
    });
  }
}

// Optional rooms use the same local device as their view and collision.
// Ward rails and the surgical light stay within its footprint.
function extension(s,{room,device}){
  const {group,box}=s,[a,b,c,d]=room.bounds;
  const ward=room.kind==='ward';
  corridor(s,room);
  floor(s,room.id,room.bounds,.108,ward?'#f4eee0':'#c5e3de','#afc9c4',[],.52);
  box(room.accent,room.door.x,.105,room.door.z,.26,.013,room.door.half*2);
  group(...device.mount(),()=>careBed(s,ward));
  box(ice,(a+b)/2,3.8,(c+d)/2,.873,.092,d-c-.558);
}

function careBed(s,ward){
  const {box,tube,soft}=s;
  for(const x of [-.736,.736]){
    for(const z of [-.315,.315]){
      tube(ink,[x,.133,z-.037],[x,.133,z+.034],.112,.112,10);
      box(steel,x,.293,z,.069,.254,.069);
    }
    box(steel,x,.451,0,.163,.114,.797);
  }
  soft(steel,0,.564,0,2.06,.152,.861,.056);
  soft(ward?porcelain:sea,0,.701,0,2.021,.161,.821,.062);
  if(ward){
    soft(ice,-.755,.864,0,.458,.183,.68,.092,0,0,-.227);
    soft(azure,.314,.808,0,1.278,.109,.864,.054);
    for(const x of [-1.031,1.031])soft(porcelain,x,.816,0,.053,.655,.869,.023);
    for(const z of [-.417,.417]){
      box(steel,.318,.959,z,1.097,.047,.035);
      for(const x of [-.174,.814])box(steel,x,.78,z,.039,.354,.039);
    }
    box(marine,-.331,1.684,-.414,1.37,.17,.041);
    for(const x of [-.612,-.479,-.346])box(amber,x,1.684,-.378,.082,.082,.024);
    // Bedhead service rail, call pendant and wall-mounted task light.
    soft(ice,.093,1.576,-.368,.169,.238,.058,.023);
    tube(amber,[.093,1.607,-.344],[.093,1.607,-.314],.049,.046,10);
    tube(steel,[.093,1.462,-.366],[.024,1.216,-.326],.011,.011,5);
    box(porcelain,-.275,1.989,-.388,1.395,.096,.161);
    box(0xffe5ab,-.275,1.931,-.374,1.271,.034,.125);
  }else theatre(s);
}

export function* build(list){
  yield* terminalBatches(list,fitOut(list));
}

function* fitOut(list){
  for(const draw of [roomFinish,reception,waiting,anatomy,examRoom,teachingRoom]){
    // Keep space for the full anatomy model, even if opened on the
    // far side of the lobby. Fine film and tracing artwork stays 1:1.
    const s=studio(list,0,0,0,54);
    draw(s);s.finish(terminalSheet);
    yield;
  }
  yield* education(list,plan.site.gallery);
  if(plan.services)yield* clinicalInterior(list,plan.services,careBed);
  for(const unit of units){
    const s=studio(list);
    extension(s,unit);s.finish(terminalSheet);
    yield;
  }
}
