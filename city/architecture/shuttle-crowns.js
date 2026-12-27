// One roof line per stop, in the same frame as the operator sockets.
// Keep the street view, the switch to detailed furniture and the flight
// envelope in agreement. All bracing stays above the passenger route.
import {shell} from './shell.js';
import {canopies} from './shuttle-plan.js';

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
export function stopProfile(b,i){
  b.batch((list,x,y,z)=>{
    const s=shell(list,x,y,z);
    stopRoof(s,i,false);
    s.finish();
  });
}
