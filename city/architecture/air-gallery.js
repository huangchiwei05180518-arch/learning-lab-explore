// Indoor airport exhibits load with the passenger interior. Each model
// shares the hall's pedestal, labels and one local sign sheet.
import {buildExhibitHall} from './teaching-cases.js';

const ink=0x163754,metal=0x7b9aa6,brass=0xedaf44,skin=0xf9ebcc,
  green=0x067568,blue=0x168bad,hot=0xdd582d;
const theme={dark:ink,trim:green,wall:skin,metal:brass,glass:0x6ccddd,ink:'#155467'};

function wing(s){
  const {box,tube,face}=s;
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
  const z=(e.front+e.link[2])/2;
  s.box(brass,e.x,2.429,z,1.321,.034,.104);
  for(const d of [-1,1])s.box(green,e.x+d*.592,.11,z,.036,.01,e.front-e.link[2]);
}
export function* aviationGallery(list,e){
  yield* buildExhibitHall(list,e,theme,specimen,threshold);
}
