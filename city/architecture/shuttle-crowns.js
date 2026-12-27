// One roof line per stop, in the same frame as the operator sockets.
// Keep the street view, the switch to detailed furniture and the flight
// envelope in agreement. All bracing stays above the passenger route.
import {shell} from './shell.js';
import {canopies,stops,dutyDesk} from './shuttle-plan.js';

const deep=0x173748,metal=0xc4d4d6,amber=0xffb236,glass=0x8ddae3;
const half=Math.PI/2;
function vault(s,w,d,near){
  // Half tube. Glazing, equal chords and the raised hoops meet on the
  // same points. Rails transfer the end loads to the two rear posts.
  const l=w/2-.06,r=d/2-.044,m=near?14:8;
  const {box,glassFace}=s;
  for(let n=0;n<m;n++){
    const a=(n+.5)*Math.PI/m-half;
    const span=2*r*Math.sin(half/m),height=r*Math.cos(half/m);
    const y=height*Math.cos(a),z=height*Math.sin(a);
    const edge=t=>[r*Math.sin(t),r*Math.cos(t)];
    const [z0,y0]=edge(a-half/m),[z1,y1]=edge(a+half/m);
    glassFace(glass,[-l,y0,z0],[l,y0,z0],[l,y1,z1],[-l,y1,z1]);
    for(const i of near?[-3,-2,-1,0,1,2,3]:[-3,0,3]){
      const end=Math.abs(i)===3;
      box(end?0xe66c25:deep,i*l/3,y,z,end?.122:.062,end?.111:.062,span+.021,a);
      if(end&&near)box(amber,i*(l+.063)/3,y,z,.017,.057,span+.012,a);
    }
    if(near&&n%3===1)box(metal,0,y0,z0,2*l,.03,.033,a);
  }
  box(deep,0,r,0,w-.125,.082,.272);
  for(const u of [-1,1]){
    box(deep,0,.003,u*r,w,.135,.126);
    box(amber,0,.029,u*(r+.065),w-.085,.053,.025);
  }
}

function slats(s,w,d,near){
  // Perpendicular sleepers separate rough-sawn courses and short ends.
  const {box}=s;
  const oak=[0xb36536,0xf1b05b,0xac5727,0xde873f,0xffcf87];
  for(let k=0;k<5;k++){
    const y=k*.173+.053;
    if(k%2){
      const m=near?7:4;
      for(let j=0;j<m;j++){
        const t=j/(m-1)-.5;
        box(oak[(j+k)%5],t*(w-.346),y,t*.085,.223,.17,d-.078+(j%3)*.065);
      }
    }else{
      const count=near?7:3;
      for(let j=0;j<count;j++){
        const t=j/(count-1)-.5;
        const drift=.078*Math.sin(j*4+k);
        box(oak[(k+j)%5],drift,y,t*(d-.195),w-.13+Math.cos(j-k)*.095,.174,.23);
      }
    }
  }
  box(deep,0,.878,0,w,.093,d+.01);
  for(const u of [-1,1]){
    box(0x275645,u*(w/2-.342),.417,0,.069,.932,d+.071);
    box(metal,u*(w/2-.342),.881,0,.083,.098,d+.044);
    if(near)for(const side of [-1,1])box(amber,u*(w/2-.342),.479,side*(d/2+.039),.037,.083,.013);
  }
}
function blade(s,w,d,near){
  // A single, rising plate over the narrow shop sidewalk. Two stainless
  // arms share the posts of the route map. The fascia is clear of the lamp.
  const slope=.224,z=d*.5-.044;
  const h=v=>.088+(v+z)*slope,t=-Math.atan(slope);
  const point=(x,v)=>[x,h(v),v];
  for(const u of [-1,1]){
    const a=u*w*.5;
    s.glassFace(glass,point(0,-z),point(a,-z),point(a,z),point(0,z));
    s.box(metal,0,h(z*u),z*u,w+.042,.119,.113);
    s.box(deep,u*(w/2-.044),h(0),0,.097,.128,2.04*z,t);
    s.box(0xcc3e36,0,h(z*u)-.007,(z+.063)*u,w,.07,.034);
    if(near)s.box(0xfff7ce,u*w*.25,h(-.218)-.037,-.218,w*.402,.034,.051,t);
  }
  s.box(metal,0,h(0),0,.043,.056,2.04*z,t);
}
export function stopRoof(s,i,near){
  const [x,y,z,w,d,r]=canopies[i];
  s.group(x,y,z,r,()=>[vault,slats,blade][i](s,w,d,near));
}
// Solid bus pictogram on both fascias. Occupy the same outline when
// lettering streams in. The shorter eastern roof has less end clearance.
export function busBadge({box,tube},i,near){
  const [,,,,d]=canopies[i],x=[1.604,-1.304,-1.218][i];
  const h=-.149,r=i===2?.279:.347;
  for(const u of [-1,1]){
    const z=v=>u*(d/2-.011+v);
    const dot=(c,a,b,v,end,t)=>tube(c,[x+a,h+b,z(v)],[x+a,h+b,z(end)],t,t,near?20:10);
    dot(deep,0,0,-.063,.039,r);
    dot(amber,0,0,.038,.049,r*.903);
    // Cab, windscreen, route light, contrasting lamps and wheels.
    box(deep,x,h+.042*r,z(.055),1.174*r,1.138*r,.019);
    box(0xe1f6ed,x,h+.12*r,z(.067),.947*r,.444*r,.011);
    box(0xffea97,x,h+.484*r,z(.067),.503*r,.104*r,.011);
    for(const side of [-1,1]){
      const a=x+side*.38*r;
      box(deep,a,h-.559*r,z(.054),.193*r,.228*r,.02);
      box(0xfff5bf,a,h-.325*r,z(.067),.184*r,.147*r,.012);
    }
  }
}

// Reduced route diagram for the approach. Its top-to-bottom order and
// highlighted stop match the full, interactive route panel at the curb.
function itinerary(s,p){
  const {box,group,tube}=s;
  group(...p.map.mount(),()=>{
    const cream=0xfff1cf,teal=0x107573;
    box(cream,0,1.453,.092,1.639,1.266,.027);
    box(deep,0,1.971,.108,1.627,.189,.02);
    box(teal,-.519,1.351,.12,.053,.779,.026);
    for(const j of stops.keys()){
      const y=1.701-j*.345,here=j===p.i;
      const tone=here?0xbf4b15:deep;
      tube(tone,[-.519,y,.126],[-.519,y,.146],.118,.118,10);
      tube(cream,[-.519,y,.146],[-.519,y,.158],.043,.043,8);
      if(here)box(amber,.16,y,.117,1.089,.243,.013);
      box(tone,.084,y,.131,.683,.059,.016);
    }
    box(teal,0,1.311,-.091,1.605,.377,.03);
    box(cream,0,1.327,-.115,1.22,.035,.018);
    for(const j of [-1,0,1])tube(j+1===p.i?amber:cream,[j*.591,1.327,-.119],[j*.591,1.327,-.132],.078,.078,8);
  });
  if(p.chair)group(...p.chair.mount(),()=>{
    box(0xc27d42,0,.472,0,.924,.085,.512);
    box(0xa05f33,0,.724,-.216,.924,.331,.069,-.12);
    for(const u of [-.291,.291])box(deep,u,.236,0,.094,.472,.139);
  });
  if(!p.i)group(...dutyDesk.mount(),()=>{
    box(0x146161,0,.547,.086,2.063,1.048,.512);
    box(0xca9864,0,1.074,.095,2.084,.076,.586);
    box(deep,-.719,1.24,.144,.362,.252,.248);
  });
}

export function stopProfile(b,i){
  b.batch((list,x,y,z)=>{
    const s=shell(list,x,y,z);
    stopRoof(s,i,false);
    const [a,h,c,w,d,r]=canopies[i];
    s.group(a,h,c,r,()=>{
      for(const u of [-1,1])s.box(deep,0,-.123,u*(d/2-.047),w-.071,.205,.09);
      busBadge(s,i,false);
    });
    itinerary(s,stops[i]);
    s.finish();
  });
}
