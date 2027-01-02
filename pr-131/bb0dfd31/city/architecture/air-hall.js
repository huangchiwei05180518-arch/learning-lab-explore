// Fictional island air terminal. A curved, timber-lined roof and transparent
// public waiting hall share one street entry and the original two-colour route.
import {airfield} from './sites.js';
import {landsidePlan as plan,airSeats,rainBasin,airPoles,vehicles,section} from '../airport-landside.js?v=city-airport-landside-1';
import {drawAviationWalk} from '../aviation-walk.js?v=city-aviation-walk-2';
import {paving,lawn} from '../ground-finish.js';
import {airCanopy,rearRoof,apronEdge,airportGardens} from './air-rim.js';
import {partitions} from './air-zones.js';

const half=Math.PI/2,pi=Math.PI;
const cream=0xfaf2dd,teal=0x16796f,ink=0x213952,steel=0x426074,grey=0x788c92,
  amber=0xe79d33,white=0xfff9df;
const dark='#173852',green='#115e5b';
const cx=plan.cx;
const zDoor=plan.doorZ;
export const firstStripeZ=57.066;

function approach({tube,box,soft,sign}){
  for(const [index,[x,z]] of airPoles.entries()){
    tube(steel,[x,.03,z],[x,3.431,z],.079,.043,8);
    tube(steel,[x,3.338,z],[x+.415,3.613,z],.039);
    soft(ink,x+.428,3.6,z,.583,.088,.269,.044);
    box(white,x+.421,3.547,z,.48,.018,.219);
    if(index===1){
      sign('←  展示客艙',x,2.793,z-.073,1.762,.349,pi,dark);
      sign('航廈  →',x,2.36,z-.073,1.586,.346,pi,green);
    }else if(index===2){
      sign('民航機展示',x+.472,2.69,z-.07,1.797,.336,pi,dark);
    }
  }
  // A clear curb opening between the parked car and the original footpath.
  for(const v of [vehicles.car,vehicles.scooter]){
    for(const a of [-1,1])box(white,v.x+a*(v.width*.5+.113),.061,v.z,.064,.021,v.length+.203);
    box(white,v.x,.061,v.z+v.length*.5+.096,v.width+.276,.022,.074);
    box(0xf0b445,v.x,.109,v.z+v.length*.337,v.width*.828,.114,.141);
  }
  for(let i=0;i<6;i++){
    box(cream,-28.935+i*.565,.073,57.074,.299,.021,1.193);
  }
}
export function concourse(s){
  const {box,sign,pane,tube}=s;
  const [l,r,n,f]=airfield.footprint;
  box(lawn,(l+r)/2,-.095,(n+f)/2,r-l,.218,f-n);
  box(paving,-31,.031,61.936,2.622,.041,13.144);
  box(paving,-35.867,.042,61.91,12.461,.042,1.948);
  apronEdge(s,true);airportGardens(s);
  box(0x697175,(l+cx)/2,.028,58.675,cx-l,.039,4.513);
  box(paving,-35.424,.035,58.675,4.052,.043,4.513);
  for(let i=0;i<7;i++)box(cream,-37.982,.062,firstStripeZ+.531*i,.895,.022,.222);
  box(paving,section.position[0],.033,59.419,6.826,.043,6.016);
  drawAviationWalk(s);
  for(let j=0;j<11;j++){
    box(0xe2e0c9,-31.976,.056,63.227+j*1.177,.058,.012,.665);
    box(amber,-19.235,.057,63.127+j*1.121,.063,.012,.723);
  }
  box(amber,vehicles.plane.x,.058,70.225,.06,.014,11.481);
  box(amber,vehicles.plane.x,.059,65.062,3.482,.014,.042);
  approach(s);
  box(cream,cx,.033,69.461,9.176,.122,13.019);
  box(ink,cx,3.088,zDoor,8.723,.334,.147);
  for(const a of [-1,1]){
    const u=cx+a*2.594;
    pane(u,1.756,zDoor,3.519,3.159,0,0x72a6ac);
    box(steel,u,.186,zDoor,3.458,.211,.165);
    box(grey,u,1.127,zDoor,3.459,.061,.092);
    for(const dx of [.871,1.694,2.521,3.31,4.19]){
      const x=cx+a*dx;
      box(steel,x,1.621,zDoor,.068,3.192,.125);
    }
    // Both side windows open to the actual apron. No backdrop image.
    const x=cx+a*4.252;
    pane(x,2.014,66.302,6.331,3.612,half,0x72a6ab);
    box(cream,x,.341,66.302,.205,.609,6.348);
    // A picture window faces the display aircraft. Keep mullions and
    // crossbars out of the seated sight line through the centre bay.
    for(const y of a>0?[.711,2.994,3.731]:[.711,1.519,2.896,3.731]){
      box(steel,x,y,66.302,.134,.079,6.342);
    }
    for(const k of a>0?[0,1,2,5.6,6]:[0,1,2,3,4,5,6]){
      box(steel,x,2.012,63.189+k*1.047,.136,3.537,.075);
    }
    tube(teal,[cx+a*.956,.101,zDoor-.162],[cx+a*.956,2.884,zDoor-.162],.083);
    box(cream,cx+a*.956,2.772,zDoor-.161,.244,.061,.274);
    box(teal,cx+a*1.234,.222,zDoor-.128,.415,.243,.264);
  }
  connector(s);
  for(let i=-4;i<=4;i++){
    const y=3.586;
    pane(cx+i*.927,y,63.216,.912,(y-3.143)*2,pi);
    box(steel,cx+i*.927,y,63.186,.052,(y-3.141)*2,.083);
  }
  sign('公共等候室',cx,2.517,63.024,1.819,.322,pi,dark);
  // Keep the arrow below the HUD when turning back from stop 3.
  sign('出口   ↑',cx,2.415,zDoor+.02,1.488,.318,0,green);
  airCanopy(s,true);
  rearRoof(s,true);
  water(s);
  fromStreet(s);
}


function connector(s){
  const {box,pane,sign}=s;
  for(const [l,r,n,f] of partitions){
    const x=(l+r)/2,z=(n+f)/2;
    box(cream,x,1.963,z,r-l,3.861,f-n);
    if(f-n<.3){
      box(teal,x,.253,n-.012,r-l,.357,.04);
      box(steel,x,.239,f+.012,r-l,.313,.04);
    }else{
      for(const side of [-1,1]){
        box(steel,x+side*.087,.357,z,.056,.543,f-n);
        for(let i=0;i<12;i++)box(0xc3915f,x+side*.079,2.174,n+.165+i*.324,.069,3.161,.081);
      }
    }
  }
  // Visitors pass under these two distinct openings in opposite directions.
  for(const [a,b,col,out,back] of [[0,1,0xa75828,'抵達出口','提領後出場'],[1,2,teal,'出發　安檢','回報到區']]){
    const l=partitions[a][1],r=partitions[b][0],x=(l+r)/2;
    box(col,x,3.194,69.46,r-l,1.494,.244);
    for(const side of [-1,1])box(col,side<0?l:r,1.257,69.46,.082,2.506,.315);
    sign(out,x,2.756,69.327,1.601,.426,pi,b===2?green:'#813e22');
    sign(back,x,2.732,69.593,1.602,.419,0,dark);
  }
  // Actual sight line into the same apron. Keep a single, wide lens
  // between the columns at security and the end of the boarding lounge.
  for(const side of [-1,1]){
    const u=cx+side*4.252;
    pane(u,2.019,72.614,6.341,3.286,half,0x8cbcce);
    for(const h of [.567,3.31,3.582])box(steel,u,h,72.615,.174,.103,6.414);
    box(ink,u,.331,72.615,.189,.633,6.413);
    for(const z of [69.432,71.13,72.193,75.774])box(ink,u,1.917,z,.145,3.549,.087);
    box(cream,cx+side*2.12,3.694,75.795,4.284,.457,.188,0,0,-side*.09);
    s.lit(()=>box(0x778b81,u-side*.089,3.339,72.591,.049,.033,6.189));
  }
  box(cream,cx,3.947,75.773,.654,.489,.193);
}
// The glass canopy and water underneath are one landmark. Loading or
// releasing passenger equipment never replaces the falling water.
function water(s){
  const {face,tube,glassFace}=s;
  const {x,z,rx,rz}=rainBasin;
  const tau=pi*2,blue=0x1f607d,jade=0x229b8e,milk=0xffefd6;
  const point=(a,y,r)=>[x+rx*r*Math.cos(a),y,z+rz*r*Math.sin(a)];
  const sheet=(a,y,r)=>{
    const t=a+.274*(3.719-y),radius=r*(1+.043*Math.sin(5*t+1.14*y));
    return [x+radius*Math.cos(t),y,z+radius*Math.sin(t)];
  };
  for(let i=0;i<24;i++){
    const u=tau*i/24,v=tau*(i+1)/24;
    face(i%2?blue:jade,point(u,.422,1),point(v,.422,1),point(v,.1,.73),point(u,.1,.73));
    face(milk,point(u,.422,1),point(u,.422,.817),point(v,.422,.817),point(v,.422,1));
    face(0x48b3b3,point(u,.397,.863),[x,.397,z],point(v,.397,.863));
    // Water narrows toward the low pool. Each filament stays inside the
    // collision outline below head height. Glass shares the window pass.
    for(const [top,r0,end,r1] of [[3.719,.637,3.395,.48],[3.395,.48,2.746,.288],[2.746,.288,1.764,.191],[1.764,.191,.641,.153],[.641,.153,.402,.141]]){
      const tint=i%3?0x1de6d7:0x268bca;
      glassFace(tint,sheet(u,top,r0),sheet(v,top,r0),sheet(v,end,r1),sheet(u,end,r1));
      if(i%2===0){
        const d=i%4?.022:.037;
        face(i%4?0xaff4f0:0x3299bb,sheet(u,top,r0),sheet(u+d/r0,top,r0),
          sheet(u+d/r1,end,r1),sheet(u,end,r1));
      }
    }
    // Continuous highlights follow the water rather than floating strips.
    if(i%4===0){
      for(const [a,b] of [[[.402,.143],[.641,.155]],[[.641,.155],[1.764,.193]],[[1.764,.193],[2.746,.29]],[[2.746,.29],[3.395,.482]],[[3.395,.482],[3.719,.639]]])
        tube(i%8?0x83dcf5:0xcffffe,sheet(u,...a),sheet(u,...b),.008,.011,4);
    }
    if(i%2===0){
      tube(0xd4ffff,sheet(u,.404,.11),sheet(v,.463+.067*(i%5),.214),.031,.009,5);
    }
  }
  s.ring(0x508061,x,3.685,z,.804,.092,pi/2);
  s.ring(0xc9ffff,x,.411,z,.224,.011,pi/2);
  s.ring(0x92e9e0,x,.407,z,.266,.007,pi/2);
  s.lit(()=>{
    s.pool(0x18aeb8,x,.424,z,.353,.428);
    for(let j=0;j<7;j++){
      const a=j*tau/7;
      tube(0x3fbec5,sheet(a,.433,.143),sheet(a,2.724,.299),.007,.004,4);
    }
  });
}
function fromStreet(s){
  // A cheap view through the front glass while the room is unloaded. It
  // remains until the detailed desks and their labels can be drawn together.
  s.part({fromStreet:true},()=>{
    s.box(ink,cx,2.067,69.258,2.23,1.643,.131);
    for(let i=0;i<4;i++){
      s.box(i?steel:amber,cx,2.62-i*.302,69.182,1.858,.154,.031);
      s.box(i?cream:teal,cx-.723,2.62-i*.302,69.153,.338,.069,.028);
    }
    for(const [u,v] of airSeats){
      s.box(teal,u,.547,v,1.912,.207,.626);
      s.box(teal,u,.767,v-.22,1.912,.492,.167);
      s.box(steel,u,.314,v,1.463,.519,.394);
      s.box(ink,u+Math.sign(u-cx)*.602,.578,68.277,.717,1.126,2.415);
    }
    s.box(teal,-34.165,.608,70.996,.717,1.158,2.143);
    s.box(steel,-39.767,.441,71.511,2.319,.751,1.141);
  });
}
