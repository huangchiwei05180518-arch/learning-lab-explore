import {rainBasin,landsidePlan,airSeats} from '../airport-landside.js?v=city-airport-landside-1';
import {canopyPoint} from './air-rim.js';

const pi=Math.PI,tau=2*pi;
const {cx}=landsidePlan;
const {x,z,rx,rz}=rainBasin;
const blue=0x1f607d,milk=0xffefd6,wood=0xb5774e,flame=0xffbf55;
const leaf=[0x34735c,0x126857,0x2c9672,0x66a351,0x8cb954];
function shrub(s,u,y,v,r,seed){
  // Two sloping faces meet at a bright midrib above each planter.
  for(let j=0;j<9;j++){
    const a=j*2.399+seed,c=Math.cos(a),d=Math.sin(a);
    const reach=r*(.61+.07*(j%5)),h=r*(.786+.156*(j%3)),w=r*.195;
    const root=[u,y,v],tip=[u+reach*c,y+h*(j%2?.717:1.253),v+reach*d];
    const shoulder=(t,k)=>[u+.409*reach*c+t*w*d,y+h*k,v+.409*reach*d-t*w*c];
    const tint=leaf[(j+seed)%leaf.length];
    for(const t of [-1,1]){
      const a=shoulder(t,.695),b=shoulder(0,.874);
      s.face(tint,root,a,tip,b);
      s.face(tint,b,tip,a,root);
    }
  }
}
export function cloudGarden(s,hangingLight){
  const {tube,box}=s;
  // A V-shaped bearing stays inside each existing side wall. The central
  // bay on the east remains open to the full-size plane and baggage tug.
  for(const d of [-1,1]){
    const a=cx+d*4.202;
    for(const v of [63.417,65.281,69.269]){
      tube(milk,[a,.107,v],[a,3.343,v],.095,.072,8);
      tube(blue,[a,2.786,v],[a,3.859,v],.074,.054,8);
      for(const w of [-1,1]){
        const theta=(d<0?pi:0)+d*((v-66.24)*.241+w*.147);
        tube(milk,[a,2.678,v],canopyPoint(theta,.898,-.039),.066,.046,6);
      }
    }
    box(blue,a,3.841,66.35,.128,.197,6.429);
    box(wood,a,3.748,66.35,.173,.092,6.417);
    for(const [u,v] of [[a,64.227],[a,68.828]]){
      box(wood,u,.59,v,.259,.357,1.204);
      for(const j of [-1,0,1])shrub(s,u,.725,v+j*.408,.391,12+j);
    }
  }
  for(let i=0;i<8;i++){
    const a=i*pi/4+pi/8;
    const A=canopyPoint(a,.72,-.055),B=canopyPoint(a+pi/4,.72,-.055);
    const pivot=canopyPoint(a+pi/8,.72,-.447);
    tube(wood,A,pivot,.044,.027,6);
    tube(wood,pivot,B,.027,.044,6);
    hangingLight(s,pivot[0],pivot[1],pivot[2],.493);
  }
  // Two suspended ledges give each garden a distinct height. Use the
  // portal posts and the departure beam as the load points so that
  // the pedestrian aisle and the boarding window remain clear below.
  for(const d of [-1,1]){
    const xx=cx+3.473*d;
    for(const [y,z0,reach] of [[3.458,67.848,2.211],[4.129,67.248,1.614]]){
      box(blue,xx,y,z0,.599,.133,reach);
      box(wood,xx,y+.072,z0,.611,.067,reach+.069);
      for(const a of [-1,1]){
        const v=z0+a*(reach/2-.071);
        tube(blue,[xx,y,v],[cx+4.184*d,3.86,v],.033,.039,5);
      }
      for(let i=0;i<5;i++)shrub(s,xx,y+.092,z0+reach*(i-2)/5,.41+.081*(i%2),i+3);
    }
  }
  // Green gallery at the back of the departure board and a sunshade over
  // each seat row. No new solids in the passenger route.
  for(const [u,v] of airSeats){
    for(let i=0;i<8;i++){
      const X=u-.843+.241*i;
      box(wood,X,3.224,v,.104,.113,1.219);
    }
    for(const d of [-1,1]){
      const edge=u<cx?pi:0;
      tube(blue,[u+.534*d,3.232,v],canopyPoint(edge,.497,-.092),.019,.019,5);
      box(flame,u+.584*d,3.151,v,.056,.034,1.196);
    }
  }
  box(blue,cx,3.195,69.219,7.984,.252,.408);
  for(let i=0;i<22;i++)shrub(s,cx-3.695+i*.352,3.249,69.172,.361,i);
  // The pool stays in the street shell. Arrange the close planting
  // around the same ellipse only when the passenger hall loads.
  for(let i=0;i<24;i+=2){
    const a=tau*i/24,c=Math.cos(a),d=Math.sin(a);
    shrub(s,x+rx*.843*c,.387,z+rz*.843*d,.115,i);
    if(i%6===0)shrub(s,x+.79*c,3.654,z+.79*d,.338,i+3);
  }
}
