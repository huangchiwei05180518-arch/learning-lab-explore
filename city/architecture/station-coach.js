import {exhibitRig,skin,leafWindow} from './transport-studio.js';
import {islandPlatforms,railFrame} from '../station-line.js';

const half=Math.PI/2,sides=[-1,1],end=3.588;
const amber=0xe58425,apricot=0xffb648,linen=0xffedc7,brass=0xe3bb73,
  blue=0x183a52,ink=0x152a39,steel=0x759298,silver=0xb8c7c5,glass=0x57a9c4,
  timber=0xb27541,seat=0x176877,trim=0x69b6b6,lamp=0xfff6cc;

// Close a section in horizontal bands. Leave the join with the main
// body open, so no opaque wall can cross the view from the aisle.
function cowl(s,frames,paint,cap){
  skin(s,frames,paint,false);
  const face=frames.at(-1);
  for(const [i,tint] of cap.entries()){
    const j=face.length-1-i;
    s.face(tint,face[(j+1)%face.length],face[i+1],face[i+2],face[j]);
  }
}

// A broad, low observation window runs around both ends. The upper
// frame sits further back than the sill so the end looks down the line.
function observation(s,crest){
  const {box:b,tube:t,glassFace:g}=s;
  const stations=[[0,1.18,.148,1.062],[.63,1.136,.133,.934],
    [1.127,.971,.164,.858],[1.342,.798,.194,.773],[1.441,.506,.249,.712]];
  function frame(z,r,base,y){
    return [[-r*.898,base,z],[r*.898,base,z],[r,base+.152,z],
      [r,y-.196,z],[r*.992,y-.128,z],[r*.971,y-.066,z],[r*.95,y,z],
      [-r*.95,y,z],[-r*.971,y-.066,z],[-r*.992,y-.128,z],[-r,y-.196,z],[-r,base+.152,z]];
  }
  cowl(s,stations.map(a=>frame(...a)),(j,i)=>
    i===6?blue:i===4||i===8?linen:i===3||i===9?apricot:i<2||i===11?ink:amber,[ink,amber,apricot,linen,amber]);
  const brow=[[0,1.155,2.198,2.799],[.434,1.072,2.174,2.74],[.742,.804,2.144,2.581],[.857,.643,2.126,2.446]];
  const hood=brow.map(([z,w,a,h])=>[[-w,a,z],[w,a,z],[w*.919,a+.123,z],
    [w*.611,h,z],[-w*.611,h,z],[-w*.919,a+.123,z]]);
  cowl(s,hood,(_,i)=>[ink,amber,apricot,linen,apricot,amber][i],[amber,apricot]);
  const sill=[[1.138,1.037,0],[1.091,.946,.623],[.922,.857,1.104],[.733,.833,1.281]];
  const trimline=[[1.114,2.218,0],[1.05,2.19,.434],[.785,2.16,.739],[.638,2.131,.851]];
  for(const d of sides){
    const point=([x,y,z])=>[x*d,y,z];
    const lower=sill.map(point),upper=trimline.map(point);
    for(let i=0;i<lower.length-1;i++){
      g(glass,lower[i],lower[i+1],upper[i+1],upper[i]);
      t(blue,lower[i],lower[i+1],.045);
      t(blue,upper[i],upper[i+1],.044);
      if(i!==1)t(ink,lower[i+1],upper[i+1],i===2?.043:.024);
    }
    // Recessed twin lamps sit below the glazing, inside the swept body.
    s.group(d*.698,.603,1.382,d*.45,()=>{
      s.soft(ink,0,0,0,.421,.194,.067,.092);
      for(const i of sides){
        t(silver,[i*.09,0,.035],[i*.09,0,.064],.071,.07,10);
        t(i>0?lamp:apricot,[i*.09,0,.063],[i*.09,0,.072],.051,.051,10);
      }
    });
    t(brass,[.858*d,.381,1.229],[.462*d,.396,1.428],.021);
    t(blue,[.445*d,.876,1.278],[.226*d,1.329,1.116],.014);
    t(blue,[.411*d,1.221,1.151],[.145*d,1.294,1.141],.012);
    t(lamp,[.485*d,2.331,.831],[.463*d,2.334,.881],.043);
  }
  g(glass,[-.733,.833,1.281],[.733,.833,1.281],[.638,2.131,.851],[-.638,2.131,.851]);
  b(blue,0,.816,1.229,1.547,.105,.128);
  b(blue,0,2.151,.805,1.347,.121,.141);
  // Service console and observation rail, both below the passenger's eye.
  b(ink,0,.531,.16,1.417,.781,.578);
  b(timber,0,.941,.127,1.658,.073,.703);
  t(brass,[-1.124,1.018,.066],[1.124,1.018,.066],.033);
  crest(s,0,.438,1.447,.415);
  b(ink,0,.239,1.394,.286,.151,.134);
}

function windows(s,side,start,finish){
  // Glazing extends above eye level and turns inward over each seat.
  const at=side*1.141;
  const lo=Math.min(start,finish),hi=Math.max(start,finish),mid=(lo+hi)/2,width=hi-lo;
  s.pane(mid,1.597,at,width,1.188,0,glass);
  s.glassFace(0x7fc4db,[lo,2.188,at],[hi,2.188,at],
    [hi,2.688,.617*side],[lo,2.688,.617*side]);
  for(const x of [lo,hi]){
    s.box(blue,x,1.577,at,.072,1.254,.095);
    s.tube(blue,[x,2.168,at],[x,2.706,.605*side],.051,.047,8);
  }
}
function coachwork(s){
  const {box:b,tube:t}=s;
  b(ink,0,.113,0,end*2,.064,2.268);
  b(0xcbb38a,0,.148,0,end*2,.009,2.218);
  b(0x254861,0,.156,0,end*2,.008,.868);
  s.soft(linen,0,2.737,0,1.344,.187,2*end+.012,.088,0,half);
  for(const side of sides){
    b(apricot,0,2.68,side*.643,end*2,.176,.106);
    b(lamp,0,2.63,side*.402,end*2-.078,.051,.077);
    b(brass,0,.164,side*.403,2*end,.012,.033);
    t(ink,[-end,2.177,side*1.151],[end,2.177,side*1.151],.044,.044,8);
    t(silver,[-end,2.23,side*1.071],[end,2.23,side*1.071],.03,.03,8);
    for(const d of sides){
      const a=(end+.786)/2*d,w=end-.785;
      b(amber,a,.584,side*1.126,w,.947,.108);
      b(blue,a,.379,side*1.146,w,.457,.108);
      b(linen,a,.667,side*1.17,w,.082,.079);
      b(apricot,a,.768,side*1.171,w,.044,.077);
      b(ink,a,1.008,side*1.134,w,.091,.119);
      b(timber,a,.954,side*1.052,w,.094,.132);
      windows(s,side,.802*d,2.207*d);windows(s,side,2.207*d,end*d);
      // A narrow rack beneath the glass, with two edges and open slats.
      for(const z of [.87,1.109])t(brass,[.883*d,2.094,z*side],[3.502*d,2.094,z*side],.022);
      for(let j=0;j<8;j++){
        const x=(.893+j*.37)*d;
        b(timber,x,2.095,.991*side,.057,.037,.233);
      }
      s.sign('環島觀景',a,.429,side*1.204,1.25,.236,side>0?0:Math.PI,'#16384d','#ffe9b9');
      b(ink,.796*d,1.175,side*1.144,.087,2.078,.121);
    }
  }
  for(let i=-5;i<=5;i++)b(i%2?timber:brass,i*.608,2.621,0,.033,.031,1.274);
  // The off-platform wall has one continuous picture window.
  b(amber,0,.561,-1.126,1.578,.911,.108);
  b(blue,0,.379,-1.146,1.585,.457,.108);
  b(linen,0,.667,-1.17,1.585,.082,.079);
  b(apricot,0,.768,-1.171,1.585,.044,.077);
  b(ink,0,1.008,-1.134,1.58,.091,.119);
  windows(s,-1,-.796,.796);
  b(timber,0,.956,-1.021,1.534,.092,.182);
  // Low step and pocket doors on the platform side.
  b(apricot,0,.16,1.038,1.589,.021,.286);
  for(let i=-6;i<=6;i++)b(ink,.114*i,.173,1.036,.023,.006,.195);
  b(blue,0,2.36,1.116,1.813,.444,.163);
  b(amber,0,2.622,.858,1.674,.101,.692,.537);
  for(const d of sides){
    const x=d*.827;
    s.face(amber,[x,2.444,1.167],[x,2.798,.577],[x,2.165,1.128]);
    s.face(amber,[x,2.165,1.128],[x,2.798,.577],[x,2.444,1.167]);
  }
  for(const d of sides)s.part({isleDoor:d},()=>{
    const x=.384*d;
    b(amber,x,.574,1.197,.765,.936,.073);
    b(ink,x,2.092,1.197,.765,.176,.077);
    for(const u of sides)b(amber,x+.339*u,1.538,1.197,.089,1.028,.077);
    b(ink,x-d*.369,1.199,1.193,.03,2.027,.107);
    b(linen,x,.661,1.197,.761,.073,.094);
  });
}
function seats(s){
  const {box:b,soft,tube:t}=s;
  for(const side of sides)for(const d of sides){
    const z=side*.766;
    for(const sign of sides){
      const x=d*(2.21+sign*.77),face=-sign*d;
      b(ink,x,.328,z,.268,.341,.288);
      soft(seat,x,.528,z,.607,.153,.55,.068,0,half);
      soft(blue,x-face*.29,.864,z,.608,.877,.132,.062,.104,face*half);
      soft(seat,x-face*.229,.957,z,.548,.736,.113,.052,.104,face*half);
      soft(trim,x-face*.282,1.281,z,.579,.234,.147,.067,.067,face*half);
      soft(linen,x-face*.275,1.31,z,.324,.196,.192,.039,.067,face*half);
      b(brass,x,.707,z-side*.301,.496,.073,.049);
    }
    // A small table shared by the two facing seats. All furniture stays
    // outside the central aisle and the moving doorway.
    const a=2.21*d;
    t(steel,[a,.148,z],[a,.766,z],.039);
    soft(timber,a,.759,z,.499,.631,.073,.058,half);
    b(linen,a,.802,z,.324,.008,.449);
    t(brass,[1.012*d,.15,.515*side],[1.012*d,1.27,.515*side],.038);
  }
}
function bogies(s){
  const {box:b,tube:t}=s;
  for(const d of sides){
    b(ink,2.987*d,.171,0,1.381,.25,1.571);
    for(const a of [2.595,3.353]){
      t(ink,[a*d,.151,-.901],[a*d,.151,.901],.113);
      for(const k of sides){
        t(steel,[a*d,.155,.758*k],[a*d,.155,.861*k],.176,.176,12);
        t(ink,[a*d,.155,.868*k],[a*d,.155,.923*k],.081,.081,10);
      }
    }
    for(const k of sides)b(steel,2.971*d,.158,.905*k,1.094,.076,.069);
  }
}

export function islandCoach(crest){
  const [x,z,yaw]=railFrame(islandPlatforms[0].z);
  const pose={x,z,yaw};
  const rig=exhibitRig('island-coach',pose,0,s=>{
    coachwork(s);bogies(s);seats(s);
    for(const side of sides)s.group(end*side,0,0,side*half,()=>observation(s,crest));
    for(const {id,name} of islandPlatforms)s.part({isleDestination:id},()=>{
      s.sign('往 '+name,0,2.359,1.206,1.76,.313,0,'#102c43','#ffda8b');
      s.sign('往 '+name,0,2.359,1.031,1.76,.313,Math.PI,'#102c43','#ffda8b');
      for(const side of sides){
        s.box(blue,3.562*side,2.387,0,.128,.406,1.455);
        s.sign(name,side*3.491,2.387,0,1.415,.329,-side*half,'#102c43','#ffda8b');
      }
    });
  });
  const {root,mount}=rig;
  for(const leaf of root.children){
    const d=leaf.userData.isleDoor;
    if(d)leafWindow(leaf,.384*d,1.54,1.195,.594,.997,0,glass);
  }
  rig.passenger=mount('passenger-eye',0,1.705,0);
  rig.door=mount('boarding',0,.15,1.207);
  for(const end of [-1,1])mount('cab-'+end,4.124*end,1.684,0).rotation.y=-end*half;
  rig.sync=ride=>{
    const [x,z,yaw]=railFrame(ride.z);
    rig.setPose({x,z,yaw});
    for(const mesh of root.children){
      const {isleDoor,isleDestination}=mesh.userData;
      if(isleDoor)mesh.position.x=.753*isleDoor*ride.open;
      if(isleDestination)mesh.visible=isleDestination===ride.destination;
    }
    root.updateMatrixWorld(true);
  };
  return root;
}
