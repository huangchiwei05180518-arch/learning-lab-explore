// Indoor airport exhibits load with the passenger interior. Each model
// shares the hall's pedestal, labels and one local sign sheet.
import {buildExhibitHall} from './teaching-cases.js';

const ink=0x163754,metal=0x7b9aa6,brass=0xedaf44,skin=0xf9ebcc,
  green=0x067568,blue=0x168bad,hot=0xdd582d;
const theme={dark:ink,trim:green,wall:skin,metal:brass,glass:0x6ccddd,ink:'#155467'};

// A ceiling mobile above the entry and a small side model on the rib
// stand show how the section belongs to an aircraft. Both are built from
// the same profile. Local -Z points toward the cockpit.
function airliner(s,point,scale,profile=false){
  const tube=(c,a,b,r,R=r,n=10)=>s.tube(c,point(...a),point(...b),scale*r,scale*R,n);
  const panel=(c,...args)=>{
    const ps=args.map(v=>point(...v));
    s.face(c,...ps);s.face(c,...ps.reverse());
  };
  const stations=[
    [-1.298,-.012,.032],[-1.251,-.008,.081],[-1.188,.012,.109],
    [-1.054,.034,.145],[-.886,.04,.158],[.65,.04,.151],
    [1.021,.097,.091],[1.247,.128,.041],[1.32,.136,.008]
  ];
  for(let i=1;i<stations.length;i++){
    const [a,y,r]=stations[i-1],[b,h,t]=stations[i];
    tube(skin,[0,y,a],[0,h,b],r,t,12);
  }
  for(const d of [-1,1]){
    const mirror=(c,...ps)=>panel(c,...ps.map(([x,y,z])=>[x*d,y,z]));
    mirror(ink,[0,.086,-1.257],[0,.147,-1.166],[.121,.132,-1.046],[.105,.06,-1.201]);
    mirror(blue,[0,-.131,-.721],[.099,-.095,-.705],[.095,-.092,.598],[0,-.128,.889]);
    mirror(green,[.152,.012,-1.019],[.162,.012,-.81],[.156,.003,.671],[.106,.061,.954]);
    for(let i=0;i<9;i++){
      const z=-.789+i*.153;
      mirror(ink,[.162,.096,z],[.162,.042,z],[.161,.042,z+.074],[.155,.096,z+.074]);
    }
    const span=profile ? .531 : 1.438;
    mirror(brass,[.082,.018,-.351],[span,.139,.413],[span,.139,.592],[.094,.021,.303]);
    mirror(green,[.092,.022,-.361],[span,.144,.41],[span,.141,.464],[.096,.021,-.239]);
    mirror(hot,[span,.139,.413],[span+.049,.276,.52],[span+.04,.236,.581],[span,.139,.592]);
    mirror(brass,[.034,.117,.797],[.526,.191,1.127],[.519,.171,1.223],[.044,.101,1.153]);
    const x=span*.425;
    tube(metal,[x,-.109,.002],[x,.059,.092],.039);
    tube(green,[x,-.11,-.289],[x,-.11,-.009],.108,.119,12);
    tube(metal,[x,-.11,-.009],[x,-.11,.168],.119,.068,12);
    tube(brass,[x,-.11,-.296],[x,-.11,-.255],.112,.112,12);
    tube(ink,[x,-.11,-.303],[x,-.11,-.298],.091,.093,12);
    tube(skin,[x,-.11,-.315],[x,-.11,-.301],.016,.029,6);
  }
  panel(green,[0,.169,.671],[0,.429,1.068],[0,.428,1.236],[0,.136,1.172]);
  panel(brass,[0,.429,1.068],[0,.478,1.128],[0,.481,1.242],[0,.428,1.236]);
}
function mobile(s,e){
  const first=e.items[0],length=first.end-first.at;
  // Stay inside the first built segment even with one very small object.
  const k=Math.min(.796,length/3.467),cx=e.x-.251,cz=first.end-k*1.314;
  const point=(x,y,z)=>[cx+k*(.966*x+.259*z),2.563+k*(y+.099*x),cz+k*(-.259*x+.966*z)];
  airliner(s,point,k);
  for(const v of [[0,.159,-.551],[0,.163,.546]]){
    const a=point(...v);
    s.tube(ink,a,[a[0],3.328,a[2]],.009,.009,5);
  }
  const a=point(0,0,-.551),b=point(0,0,.546);
  s.tube(metal,[a[0],3.328,a[2]],[b[0],3.328,b[2]],.021,.021,6);
  for(const [x,,z] of [a,b]){
    s.tube(metal,[x,3.326,z],[x,3.884,z],.012,.012,6);
    s.box(metal,e.x,3.887,z,.935,.025,.047);
  }
}

function wing(s){
  const {box,tube,face}=s;
  airliner(s,(x,y,z)=>[z*.676,1.255+y*.676,-.305+x*.676],.676,true);
  for(const x of [-.488,.491])box(metal,x,1.064,-.328,.025,.322,.032);
  box(ink,0,.054,0,2.427,.103,1.071);
  for(const x of [-.592,.661])tube(metal,[x,.089,0],[x,.578,0],.061);
  // A rounded leading edge and tapered trailing edge, partly opened
  // to expose two spars and three ribs along the span.
  const chord=[[-1.198,.655],[-1.132,.777],[-.964,.907],[-.718,.976],
    [-.334,1.002],[.136,.938],[.535,.822],[1.194,.613],
    [.576,.589],[-.047,.524],[-.683,.492],[-1.074,.532]];
  const pt=(i,z)=>[...chord[i],z];
  const profile=(i,z)=>[chord[i][0]*.85,.682+(chord[i][1]-.682)*.581,z];
  for(let i=0;i<chord.length;i++){
    const j=(i+1)%chord.length;
    const r=i===0||i===11?green:i===6||i===7?brass:skin;
    face(r,pt(i,-.518),pt(i,-.064),pt(j,-.064),pt(j,-.518));
    face(metal,pt(i,-.518),pt(j,-.518),[-.371,.722,-.518]);
    for(const z of [-.062,.215,.495]){
      face(ink,pt(i,z),profile(i,z),profile(j,z),pt(j,z));
      face(metal,pt(i,z),pt(j,z),profile(j,z),profile(i,z));
      tube(green,pt(i,z),pt(j,z),.017,.017,5);
    }
  }
  for(const [x,y,h] of [[-.671,.732,.343],[.494,.69,.177]]){
    box(brass,x,y,0,.056,h,1.045);
    for(const d of [-1,1])box(brass,x,y+.5*d*h,0,.122,.026,1.053);
  }
}
function fan(s){
  const {box,tube,face}=s;
  const axis=(color,u,v,r,q=r)=>tube(color,[u,.649,0],[v,.649,0],r,q,22);
  box(ink,0,.038,0,2.298,.074,1.152);
  for(const x of [-.716,.531])box(metal,x,.206,0,.151,.344,.21);
  axis(ink,-.979,1.102,.079);
  axis(brass,-.949,-.777,.058,.15);
  axis(metal,-.514,-.041,.211,.304);
  axis(hot,-.041,.287,.292,.244);
  axis(ink,.287,.804,.244,.198);
  axis(metal,.81,1.013,.191,.102);
  for(let i=0;i<6;i++){
    const x=-.518+i*.073;
    axis(ink,x,x+.027,.233+i*.017);
  }
  for(let i=0;i<4;i++){
    const x=.315+i*.111;
    axis(brass,x,x+.059,.295-i*.014);
  }
  const point=(x,a,r)=>[x,.649+r*Math.cos(a),r*Math.sin(a)];
  const duct=[[-1.041,.521],[-.966,.566],[-.253,.564],[.33,.517],[.966,.415]];
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,b=a+Math.PI/8;
    const blade=[point(-.835,a,.117),point(-.701,a+.226,.492),
      point(-.649,b+.197,.492),point(-.725,b,.117)];
    face(skin,...blade);face(metal,...blade.reverse());
    // Leave the viewer's half open.
    if(i<8)continue;
    for(let j=1;j<duct.length;j++){
      const [p,r]=duct[j-1],[q,h]=duct[j];
      const side=[point(p,a,r),point(p,b,r),point(q,b,h),point(q,a,h)];
      face(green,...side);face(ink,...side.reverse());
      if(i===8||i===15){
        const t=i===8?a:b;
        tube(brass,point(p,t,r),point(q,t,h),.021,.021,6);
      }
    }
  }
  for(const d of [-1,1]){
    const y=.649+d*.421;
    tube(blue,[-.601,y,.021],[.586,y-d*.039,.026],.028);
    tube(blue,[.546,y-d*.038,.026],[.789,y-d*.067,.023],.083,.013,8);
  }
}
function specimen(s,work){
  if(work.model==='rib')wing(s);
  else if(work.model==='bypass')fan(s);
  else throw Error('Missing air exhibit model '+work.id);
}
function threshold(s,e){
  mobile(s,e);
  const z=(e.front+e.link[2])/2;
  s.box(brass,e.x,2.429,z,1.321,.034,.104);
  for(const d of [-1,1])s.box(green,e.x+d*.592,.11,z,.036,.01,e.front-e.link[2]);
}
export function* aviationGallery(list,e){
  yield* buildExhibitHall(list,e,theme,specimen,threshold);
}
