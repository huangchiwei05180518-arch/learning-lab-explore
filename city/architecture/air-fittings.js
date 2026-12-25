// Local +Z points toward the visitor. Moving a bay also moves its
// sight line, control area and the axes of moving parts.
import {luggage} from './transport-studio.js';

const ink=0x19344a,trim=0x6794a3,blue=0x185571,white=0xfff2d8,
  teal=0x128677,gold=0xffb340,slate=0x45565c;
const dark='#13344b',sea='#08675e',warm='#90471f';
const pi=Math.PI;
function slide(s,frame,dx,dy,dz,duration,draw,bends=[]){
  const [x,z]=frame.position;
  const path=[[0,0,0],...bends,[dx,dy,dz]].map(([a,h,b])=>{
    const [u,v]=frame.world(a,b);
    return [u-x,h,v-z];
  });
  s.part({motion:'slide',input:frame.id,path,duration},draw);
}
function display(s,frame,label,x,y,z,w,h){
  for(const active of [false,true]){
    s.part({channel:frame.id,active},()=>{
      s.sign(label[+active],x,y,z,w,h,0,active?sea:dark,active?'#ebfff2':'#ffdc83');
      s.box(active?0x51e197:gold,x-w*.5-.052,y,z-.011,.051,h,.03);
    });
  }
}

export function trayBelt(s,frame){
  const {soft,box,tube,sign}=s;
  soft(slate,0,.344,0,2.164,.596,.829,.066);
  box(ink,0,.687,0,2.202,.073,.788);
  for(const d of [-1,1]){
    box(blue,0,.749,d*.389,2.146,.142,.074);
    box(trim,0,.784,d*.391,2.154,.031,.084);
    for(const j of [-1,1])box(ink,d*.829,.085,j*.267,.095,.168,.114);
  }
  for(let j=-9;j<=9;j++){
    const x=j*.109;
    tube(j%2?0x7c96a7:0xa1b7bf,[x,.706,-.348],[x,.706,.348],.04,.04,6);
  }
  for(const d of [-1,1]){
    box(ink,0,1.076,d*.356,.673,.685,.072);
    soft(white,0,1.094,d*.41,.689,.711,.057,.049);
    box(gold,0,1.419,d*.445,.624,.035,.031);
  }
  soft(blue,0,1.438,0,.762,.216,.884,.058);
  for(const d of [-1,1]){
    for(let j=-3;j<=3;j++)box(slate,d*.342,1.24,j*.084,.023,.237,.078);
    tube(ink,[d*.719,1.356,-.437],[d*.719,3.32,-.437],.017);
  }
  sign('隨身物品',0,1.201,.454,.613,.173,0,dark);
  soft(ink,0,2.218,-.461,1.761,1.112,.107,.062);
  sign('03   安檢',0,2.539,-.384,1.667,.372,0,sea);
  display(s,frame,['待送出','請取回'],0,1.862,-.393,1.321,.327);
  sign('放入托盤',-.971,1.338,-.362,.731,.205,0,dark);
  sign('取件',.881,1.338,-.362,.623,.205,0,dark);
  slide(s,frame,1.522,0,0,1.134,()=>{
    soft(0x61a9b9,-.763,.79,0,.586,.065,.585,.026);
    for(const d of [-1,1]){
      box(0x94c9d3,-.763,.833,d*.278,.578,.093,.021);
      box(0x94c9d3,-.763+d*.272,.833,0,.022,.096,.56);
    }
    soft(0xd48843,-.771,.907,.009,.376,.177,.272,.042);
    box(ink,-.772,.938,.152,.378,.025,.024);
    box(0xf8e9c3,-.666,.994,.087,.126,.021,.067);
  });
}

export function gateReader(s,frame){
  const {box,soft,tube,sign}=s;
  // The top of the turnstile stays below the line of sight to the aircraft.
  for(const side of [-1,1]){
    const x=.626*side;
    soft(trim,x,.517,0,.397,.99,.604,.089);
    box(ink,x,.124,0,.411,.168,.601);
    soft(ink,x,1.016,0,.403,.136,.606,.053);
    box(white,x,1.094,-.026,.282,.034,.264);
    tube(teal,[x,.308,.306],[x,.898,.306],.039,.039,6);
    slide(s,frame,side*.403,0,0,.534,()=>{
      soft(teal,side*.234,.59,0,.384,.671,.056,.096);
      box(0xb6e9c4,side*.238,.835,.037,.318,.031,.02);
    });
  }
  soft(ink,0,2.499,-.065,1.99,1.238,.107,.063);
  sign('登機口   01',0,2.82,0,1.891,.485,0,sea);
  for(const x of [-.679,.679])tube(ink,[x,2.966,0],[x,3.721,0],.016);
  sign('IS 17    座位 3A',0,2.419,0,1.883,.293,0,dark);
  display(s,frame,['核對班號','IS 17   已核對'],0,2.042,.018,1.521,.286);
  for(const active of [false,true])s.part({channel:frame.id,active},()=>{
    box(active?0x9ef2ba:gold,-.626,1.124,.104,.272,.031,.03);
    if(active){
      box(white,-.608,1.143,.051,.262,.023,.176);
      for(let j=0;j<7;j++)box(ink,-.685+.023*j,1.158,.059,j%2?.012:.005,.007,.106);
    }
  });
}

export function claimBelt(s,frame){
  const {box,soft,tube,sign}=s;
  // Two semicircular returns and straight slats around a raised island.
  for(const side of [-1,1]){
    const x=side*.582;
    tube(blue,[x,.084,0],[x,.535,0],.543,.579,20);
    tube(ink,[x,.528,0],[x,.623,0],.584,.58,20);
    for(let j=-5;j<=5;j++){
      const angle=side*pi*j/10;
      box(j%2?0x67808c:slate,x+side*.39*Math.cos(angle),.633,.39*Math.sin(angle),
        .363,.027,.019,0,-side*angle);
    }
  }
  box(blue,0,.321,0,1.17,.512,1.12);
  box(ink,0,.583,0,1.189,.092,1.171);
  for(let i=-6;i<=6;i++)box(i%2?0x68818c:slate,i*.095,.628,0,.079,.022,1.162);
  box(0xd7bc7d,0,.313,.572,1.036,.054,.031);
  soft(trim,0,.689,0,1.386,.128,.338,.059);
  // Visible through the arrivals door from check-in. The lamps and the
  // suspension rods share a solid cabinet even from the back of the board.
  soft(ink,0,2.164,-.074,2.312,1.262,.127,.073);
  box(trim,0,2.171,-.142,2.204,.742,.024);
  for(let i=0;i<5;i++)box(ink,0,1.988+i*.079,-.159,1.482,.031,.022);
  sign('行李提領   01',0,2.543,0,2.218,.423,0,warm);
  for(const a of [-1,1])tube(ink,[a*.714,2.506,-.016],[a*.714,3.742,-.016],.022);
  sign('抵達      IS 17',0,2.137,0,1.776,.311,0,dark);
  display(s,frame,['核對標籤','IS 17   已提領'],0,1.727,0,1.512,.293);
  luggage(s,.858,.627,-.242,0x3c799a,-.268);
  luggage(s,.021,.635,-.363,0x397b5d,.205);
  // Follow the curved end, the straight belt, then the pickup shelf.
  soft(trim,.185,.596,.806,.79,.103,.437,.045);
  box(ink,.185,.398,.753,.212,.337,.222);
  box(ink,.185,.552,1.026,.536,.197,.035);
  sign('取件',.185,.557,1.052,.467,.167,0,dark);
  slide(s,frame,1.117,0,.953,1.54,()=>{
    luggage(s,-.932,.65,-.14,0xc35037);
    sign('IS 17',-.932,.988,.005,.34,.119,0,'#f8edcf',dark);
    box(0xf3d77f,-1.044,.846,.001,.043,.341,.023);
  },[[-.021,0,.228],[.092,0,.418],[.348,0,.525],[.619,0,.525],
    [.89,0,.525],[1.117,0,.525],[1.117,0,.733]]);
}
