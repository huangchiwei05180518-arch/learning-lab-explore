// A shade screen for the teaching hospital and its open patient bay.
// The existing glazed walls, two side crosses, desk, bed and controls stay put.
import {transferBay} from './clinic-bay.js';
import {bed} from '../../hospital-lobby.js?v=city-hospital-lobby-1';

const porcelain=0xfffcf2,ice=0xd8f3ec,marine=0x0e5260,sea=0x088984,steel=0x547883,
  amber=0xf5b65e,azure=0x54c8be,ink=0x203d50;

// Each folded fin meets the next at a crease. The two leaves shade different
// angles of the light monitor and frame the white load-bearing mullions.
function shades({box,face,tube,lit}){
  const tints=[0x007479,0x0ba49e,0x52c1a4,0x9dd486,0xdbe77c];
  for(const d of [-1,1]){
    for(let i=0;i<12;i++){
      const u=.192+i*.147, foot=3.313+.028*u*u, top=4.308+.247*u;
      const point=(t,y,z)=>[d*(u+t),y,z];
      const a=point(0,foot,1.689),b=point(.12,foot,1.689);
      const c=point(.12,top,1.545),e=point(0,top,1.545);
      const f=point(.057,foot+.046,1.916),g=point(.057,top-.066,1.818);
      const color=tints[Math.floor(i/3)];
      for(const [paint,quad] of [[color,[a,f,g,e]],[tints[1+Math.floor(i/3)],[f,b,c,g]]]){
        face(paint,...quad);
        face(paint,...quad.reverse());
      }
    }
    tube(marine,[0,4.319,1.606],[d*1.97,4.806,1.606],.06,.06,6);
    tube(ice,[0,4.32,1.721],[d*1.97,4.806,1.721],.042,.042,6);
    tube(marine,[0,3.317,1.751],[d*1.956,3.403,1.751],.069,.069,6);
    tube(marine,[d*1.934,4.726,1.568],[d*1.934,4.731,1.11],.045,.045,6);
    box(marine,d*1.936,4.1,1.59,.079,1.406,.098);
    // Fold the soffit down towards the two waiting areas. Neither edge
    // enters the door or covers the check-in counter through the windows.
    for(let i=0;i<8;i++){
      const x=d*(1.707+i*.388), bottom=2.389+.441*Math.sin(i*.368);
      const y=3.091+i*.039;
      box(tints[1+Math.floor(i/3)],x,(bottom+y)*.5,1.29,.109,y-bottom,.443,0,d*.514);
      box(porcelain,x,bottom,1.29,.12,.055,.457,0,d*.514);
    }
  }
  // The central vertical carries the visor. Let the arms project from
  // its sides instead of laying a pair of coplanar faces on top of it.
  box(marine,0,3.773,2.048,.421,1.213,.263);
  box(porcelain,0,3.769,2.238,.331,1.116,.114);
  for(const d of [-1,1]){
    box(marine,d*.419,3.769,2.04,.417,.426,.273);
    box(porcelain,d*.366,3.769,2.238,.401,.323,.114);
  }
  lit(()=>{
    box(ice,0,3.769,2.298,.257,1.037,.005);
    for(const d of [-1,1])box(ice,d*.322,3.769,2.298,.387,.254,.005);
  });
}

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

export function carePavilion(s){
  shades(s);
  mainStreet(s);
  bedside(s);
  transferBay(s,vanDetails);
}

// White cab, raked windshield, high transfer roof and steady light bar.
// No active siren or blinking lights, no markings that require text.
function vanDetails({box,tube,soft}){
  const orange=0xfa5729,signal=0xffe36c;
  box(ink,0,1.823,.74,.976,.068,.344);
  box(porcelain,0,1.936,.796,.185,.189,.208);
  box(ink,0,.718,1.286,.587,.264,.041);
  for(let i=0;i<4;i++)box(steel,0,.63+.058*i,1.312,.541,.017,.016);
  box(orange,0,1.086,1.227,.493,.08,.031,-.537);
  for(const d of [-1,1]){
    box(ice,d*.468,1.364,1.022,.072,.783,.084,-.537);
    box(0x42869c,d*.213,1.366,1.052,.414,.651,.018,-.537);
    tube(ink,[d*.381,1.085,1.231],[d*.024,1.157,1.193],.016,.009,6);
    box(porcelain,d*.481,1.292,.37,.073,.537,.088);
    box(orange,d*.466,1.938,.791,.016,.183,.188);
    box(signal,d*.264,1.979,.908,.302,.045,.022);
    soft(0xffefb7,d*.396,.813,1.307,.173,.119,.033,.03);
    box(amber,d*.409,.704,1.307,.144,.054,.041);
    for(let i=0;i<3;i++)box(i%2?orange:signal,d*(.127+i*.15),.525,1.343,.085,.122,.009,0,0,d*.438);
    box(ink,d*.518,.942,.563,.031,.066,.158);
    box(ink,d*.52,1.27,-.619,.022,.473,1.21);
    box(0x42869c,d*.533,1.283,-.619,.009,.383,1.119);
    box(orange,d*.523,1.646,-.456,.023,.132,1.665);
    for(const y of [1.633,1.853])box(orange,d*.342,y,-1.312,.203,.09,.024);
    for(const a of [-.843,.853]){
      tube(steel,[d*.53,.378,a],[d*.539,.378,a],.136,.136,12);
      tube(ice,[d*.539,.378,a],[d*.544,.378,a],.077,.077,10);
    }
  }
  box(0x007578,0,1.925,.38,.075,.243,.026);
  for(const d of [-1,1])box(0x007578,d*.077,1.925,.38,.079,.075,.026);
}
