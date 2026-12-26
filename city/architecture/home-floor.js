// A branch of the upper shopping balcony, between the stair gallery and
// the picture book shop. Nothing is built over the central mosaic or lantern.
import {homeDeck,homeShelves} from './department-plan.js';
import {studio} from './studio.js';
import {rampSign} from './finishes.js';

const pi=Math.PI,ivory=0xfff0d5,blue=0x245c97,gold=0xd59f53,oak=0x905039,
  cream=0xf0ce99,slate=0x293b43,wine=0xb53235,green=0x205756;

function teaSet({tube,box,ring}){
  // Three blue-and-white plates stand on the raised ledge.
  for(const i of [-1,0,1]){
    const x=i*.538,r=i?.216:.251;
    const disc=(col,z,scale)=>tube(col,[x,1.574,z],[x,1.574,z+.021],r*scale,r*scale,14);
    disc(ivory,-.188,1);disc(blue,-.165,.893);disc(ivory,-.142,.732);
    for(let j=0;j<6;j++){
      const a=j*pi/3;
      box(blue,x+.082*Math.cos(a),1.574+.082*Math.sin(a),-.114,.084,.031,.017,0,0,a);
    }
  }
  // Spout, loop handle, lidded pot, saucers and two pairs of cups.
  tube(ivory,[0,.916,.074],[0,1.155,.074],.193,.158,12);
  tube(blue,[0,1.153,.074],[0,1.196,.074],.167,.066,12);
  tube(gold,[0,1.192,.074],[0,1.241,.074],.041,.041,8);
  ring(blue,.192,1.057,.072,.115,.024);
  tube(ivory,[-.126,1.036,.084],[-.327,1.192,.084],.074,.036,9);
  for(const x of [-.762,-.461,.463,.746]){
    const z=Math.abs(x)>.6?.011:.141;
    tube(blue,[x,.899,z],[x,.925,z],.131,.135,9);
    tube(ivory,[x,.926,z],[x,1.04,z],.062,.099,9);
    tube(0x7c4a28,[x,1.04,z],[x,1.043,z],.081,.081,9);
    ring(blue,x+.102,.994,z,.036,.009);
  }
}
function cookware({tube,box}){
  for(const i of [-1,0,1]){
    const x=i*.59,c=[0x28806b,wine,0xf29c34][i+1],r=i?.198:.238,y=i===-1?1.037:i===0?1.187:1.113;
    tube(slate,[x,.909,0],[x,.949,0],r*.89,r,12);
    tube(c,[x,.948,0],[x,y,0],r,r,12);
    tube(slate,[x,y,0],[x,y+.023,0],r*1.02,r*1.02,12);
    tube(c,[x,y+.023,0],[x,y+.072,0],r,.079,12);
    box(slate,x,y+.101,0,.116,.058,.084);
    for(const d of [-1,1])box(slate,x+d*(r+.041),y-.044,0,.122,.041,.083);
  }
  box(gold,0,1.853,-.154,1.791,.024,.037);
  for(let i=-2;i<=2;i++){
    const x=i*.354,color=i%2?0xbba892:0xb76942;
    box(oak,x,1.717,-.094,.043,.311,.042);
    tube(slate,[x,1.499,-.152],[x,1.499,-.055],.141,.144,10);
    tube(color,[x,1.499,-.062],[x,1.499,-.043],.116,.116,10);
  }
}
function linen({box,tube}){
  const tones=[0xe48960,0xffdfa4,0x4b978f,0x2e5573];
  for(let i=0;i<3;i++){
    const x=(i-1)*.585;
    for(let j=0;j<=i+1;j++){
      const y=.956+j*.085;
      box(tones[(i+j)%4],x,y,.027,.493,.083,.398);
      box(ivory,x+.128,y,.229,.048,.073,.009);
    }
    for(let j=0;j<2;j++){
      const u=x+(j-.5)*.238,c=tones[(i*2+j)%4];
      tube(c,[u,1.54,-.18],[u,1.54,.132],.116,.116,9);
      tube(cream,[u,1.54,.132],[u,1.54,.141],.076,.076,9);
      tube(c,[u,1.54,.141],[u,1.54,.15],.039,.039,8);
      tube(gold,[u,1.54,-.032],[u,1.54,.019],.12,.12,9);
    }
  }
}

function counter(s,{x,width:w,tint,name,kind,bounds:[,,n,f]}){
  const {box,sign}=s;
  s.group(x,2.55,(n+f)/2,0,()=>{
    box(tint,0,.433,0,w,.866,f-n);
    box(cream,0,.879,0,w,.053,f-n);
    box(oak,0,1.527,-.232,w,1.319,.077);
    box(tint,0,1.552,-.186,w-.109,1.253,.024);
    box(gold,0,.121,.329,w,.065,.019);
    for(const a of [-1,1]){
      box(cream,a*w*.474,1.504,0,.071,1.34,.556);
      box(gold,a*w*.47,.536,.324,.022,.612,.024);
      box(0xd3a569,a*w*.248,.426,.33,w*.381,.513,.022);
      box(tint,a*w*.248,.426,.344,w*.344,.45,.02);
      box(gold,a*w*.248,.426,.361,.123,.123,.019,0,0,pi/4);
    }
    box(cream,0,2.195,0,w,.089,.632);
    box(0xffe9b1,0,2.13,.134,w-.207,.04,.077);
    box(tint,0,2.045,.237,w-.113,.244,.051);
    sign(name,0,2.041,.268,1.143,.221,0,'#'+tint.toString(16));
    if(kind!=='kitchen')box(cream,0,1.359,-.045,w-.112,.055,.449);
    ({porcelain:teaSet,kitchen:cookware,textiles:linen})[kind](s);
  });
}

export function homeFloor(list){
  const s=studio(list,0,0,0,36),{box,pane}=s;
  const [l,r,n,f]=homeDeck,x=(l+r)/2,w=r-l;
  // The counters bear on the solid strip. A translucent panel and narrow
  // cross beams span the walking aisle so light still reaches the arcade.
  box(0xb49068,x,2.469,30.18,w,.162,.96);
  box(0xb49068,x,2.469,(31.655+f)/2,w,.162,f-31.655);
  pane(x,2.549,31.162,w,1.009,0,0xa0d8c8,-pi/2);
  for(const z of [30.683,31.632]){
    box(green,x,2.475,z,w,.167,.061);
    box(gold,x,2.562,z,w,.014,.049);
  }
  for(let i=0;i<=12;i++){
    const u=l+.045+(w-.09)*i/12;
    box(green,u,2.47,31.157,.046,.157,1.052);
    box(gold,u,2.559,31.158,.031,.019,.986);
  }
  for(const item of homeShelves)counter(s,item);
  rampSign(s,'百 貨   家 居',-8.579,5.218,30.567,1.703,0,'#23565e');
  for(const x of [-9.324,-7.834])s.tube(gold,[x,5.399,30.567],[x,5.833,30.567],.023,.023,6);
  s.finish();
}
