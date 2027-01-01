// The street model and the detailed address share this solid envelope.
// Ribbon windows are recessed colour and shadow, never transparent panes.
import {shell} from '../shell.js';
import {hospitalPlan as plan} from './hospital-plan.js';
import {transferBay,transferTrolley} from './clinic-bay.js';

const porcelain=0xfffcf2,pearl=0xe2efe9,ice=0xd8f3ec,marine=0x0e5260,teal=0x00877d,
  jade=0x51bba8,steel=0x527481,ink=0x1a4055,blue=0x437e98,apricot=0xf7b552;
const {inner,outer,entry,hall,portico}=plan;
const rotation={north:Math.PI,east:Math.PI/2,south:0,west:-Math.PI/2};

// Always use a full-depth opaque structural wythe. A continuous coloured
// reveal, a row of sashes and projecting sills sit on the outside only.
function elevation({group,box},panel,near){
  const {zone,bounds:[a,b,c,d],side}=panel;
  const lateral=side==='west'||side==='east',length=lateral?d-c:b-a;
  const accent=zone.accent||teal,top=zone.cap-.28;
  group((a+b)/2,0,(c+d)/2,rotation[side],()=>{
    box(pearl,0,top/2,0,length,top,.2);
    if(length<.56)return;
    box(accent,0,.35,.108,length,.48,.031);
    const w=length-.25,count=Math.max(1,Math.ceil(w/1.21));
    for(let row=0;row<zone.bands;row++){
      const y=1.355+row*(top-1.99)/(zone.bands-1);
      const h=zone.kind==='theatre'?.565:row===0?.953:.779;
      box(ink,0,y,.112,w,h,.032);
      if(near){
        for(let i=0;i<count;i++){
          const x=(i+.5)*w/count-w/2,dx=w/count-.065;
          box((i+row)%3===1?0x5e9da9:blue,x,y+.013,.134,dx,h-.113,.019);
          box(0x8ac3c5,x,y+h*.269,.148,dx,h*.217,.015);
          box(ink,x,y+h*.123,.153,dx,.032,.027);
          if((i+row)%4===0)box(0xe1d4a3,x,y-.096,.148,dx,h*.419,.015);
        }
        box(porcelain,0,y-h/2-.054,.15,w+.128,.094,.113);
        box(steel,0,y+h/2+.01,.146,w+.032,.041,.084);
      }else box(blue,0,y+.061,.137,w-.08,h-.243,.021);
    }
    if(near){
      for(const x of [-1,1])box(porcelain,x*(length/2-.063),top/2,.126,.126,top,.066);
      box(ice,0,1.026,-.111,length,.177,.037);
      box(accent,0,.951,-.135,length,.043,.022);
      box(steel,0,.207,-.109,length,.159,.032);
    }
  });
}

function volume({box},zone,near){
  const [a,b,c,d]=zone.bounds,w=b-a,depth=d-c,x=(a+b)/2,z=(c+d)/2;
  const h=zone.cap,accent=zone.accent||teal;
  box(0xd1d9d3,x,.049,z,w+.4,.105,depth+.4);
  box(0xf3f5ec,x,3.962,z,w+.37,.16,depth+.37);
  box(steel,x,h-.362,z,w+.48,.191,depth+.48);
  box(porcelain,x,h-.261,z,w+.623,.115,depth+.623);
  box(accent,x,h-.168,z,w+.518,.084,depth+.518);
  // A parapet and a pitched ventilation housing follow each new room.
  for(const side of [-1,1]){
    box(pearl,x+side*(w/2+.176),h-.076,z,.082,.208,depth+.418);
    box(pearl,x,h-.076,z+side*(depth/2+.17),w+.283,.208,.082);
  }
  if(!near)return;
  const dx=Math.min(1.312,w*.551),dz=Math.min(2.086,depth*.403);
  box(steel,x,h-.043,z,dx,.189,dz);
  box(ice,x,h+.072,z,dx+.054,.072,dz+.04);
  for(let i=-3;i<=3;i++)box(steel,x+i*dx*.12,h+.113,z,.046,.024,dz*.875);
}

function vestibule(s,near,urgent=false){
  const {box,tube,part}=s;
  const entry=urgent?plan.services.door.gap:plan.entry;
  const mid=(inner+outer)*.5;
  box(0xe3d9c8,0,.104,mid,entry*2,.092,outer-inner+.224);
  box(steel,0,2.61,mid,entry*2+.164,.19,outer-inner+.146);
  for(const [gate,z] of [['outer',outer],['inner',inner]]){
    // The two leaves meet on the centreline. Never remove an entire door
    // when the user crosses the sill, including on a slow or failed import.
    for(const side of [-1,1]){
      const x=side*entry/2,inside=gate==='inner';
      const leaf=()=>{
        box(marine,x,1.349,z,entry+.002,2.455,.078);
        if(!near)return;
        for(const d of [-1,1]){
          box(inside?0x83bdb6:0x31898c,x,1.397,z+d*.042,entry-.122,2.199,.016);
          box(inside?0xd7efdf:0x82c4bf,x,1.721,z+d*.057,entry-.215,.847,.022);
          box(porcelain,x,1.203,z+d*.058,entry-.118,.086,.016);
          box(steel,x,.415,z+d*.058,entry-.119,.247,.018);
          box(ice,side*.073,1.384,z+d*.065,.039,2.057,.024);
          // Paired outward chevrons on the moving leaves, also legible
          // from inside. Mark the second door with the hall's teal stripe.
          const u=side*.224;
          box(inside?marine:ink,u,1.666,z+d*.071,.202,.236,.009);
          for(const up of [-1,1])
            box(inside?ice:apricot,u,1.666+.036*up,z+d*.078,.12,.032,.005,0,0,-up*side*.754);
          box(inside?marine:apricot,x,1.1,z+d*.056,entry-.119,.032,.02);
        }
      };
      if(near)part({gate,side,urgent,localGeometry:true},leaf);
      else leaf();
    }
    box(teal,0,2.582,z,2*entry+.28,.192,.215);
    box(ink,0,2.577,z,.401,.101,.248);
    if(near){
      for(const d of [-1,1]){
        box(0x6affbf,0,2.571,z+.129*d,.232,.034,.022);
        box(marine,d*(entry+.061),1.328,z,.125,2.598,.237);
      }
    }
  }
  // Solid lintel and illuminated ceiling close the view above the doors.
  const height=(urgent?plan.services.precinct.cap:hall.cap)-.28,canopy=hall.canopy;
  box(pearl,0,(height+2.607)/2,hall.front+.1,2*entry,height-2.607,.2);
  box(pearl,0,3.226,inner,2*entry,1.286,.2);
  if(urgent){
    const red=0xb53d2b;
    // A separate red canopy at the second street entrance. It shares
    // the door controller, but the visitor unlocks only the local pair.
    box(0xdacfbf,0,.081,1.6,3.38,.132,1.662);
    box(red,0,2.796,canopy-.737,3.821,.264,1.41);
    box(ink,0,2.943,canopy-.749,3.95,.068,1.48);
    box(red,0,3.474,canopy-.288,3.062,.982,.128);
    for(const [w,h] of [[.767,.23],[.23,.767]])box(porcelain,-.944,3.484,canopy-.204,w,h,.053);
    if(!near)return;
    s.sign('急診',.466,3.485,canopy-.213,1.624,.762,0,'#b53d2b','#ffffff');
    for(const d of [-1,1]){
      tube(steel,[d*1.724,2.933,canopy-.16],[d*1.724,4.021,hall.front+.193],.047,.04,8);
      box(0xffefd6,d*.774,2.642,mid,.122,.057,1.814);
      box(red,d*.608,.158,1.752,.107,.014,3.702);
      box(red,d*(entry+.066),1.844,outer+.139,.128,1.18,.058);
    }
    return;
  }
  box(porcelain,0,2.756,canopy-.746,10.522,.186,1.445);
  box(marine,0,2.852,canopy-.072,10.628,.089,.132);
  box(jade,0,2.662,canopy-.102,10.578,.064,.106);
  for(const [x,z] of portico){
    tube(steel,[x,.081,z],[x,2.667,z],.11,.103,10);
    tube(pearl,[x,.083,z],[x,.547,z],.166,.13,10);
    for(const d of [-1,1])tube(marine,[x,2.231,z],[x+d*.393,2.671,z],.058,.062,7);
  }
  if(!near){
    box(marine,0,3.81,1.393,3.936,1.823,.553);
    box(porcelain,0,3.769,2.21,1.159,.32,.125);
    box(porcelain,0,3.769,2.211,.322,1.111,.139);
    return;
  }
  for(const d of [-1,1]){
    box(0xffedc5,d*.933,2.504,mid,.154,.031,1.152);
    box(0xffedc5,d*3.093,2.654,1.803,2.398,.023,.183);
    for(let i=0;i<9;i++){
      const x=d*(.111+.151*i);
      box(i%3?0xc69061:0xe3b376,x,2.646,2.061,.081,.061,.632);
    }
    for(const x of [.455,1.06])box(0xfff4ca,d*x,2.604,2.131,.145,.028,.201);
    // Tie the canopy to the upper hospital volume.
    for(const x of [2.31,4.63])
      tube(steel,[d*x,2.896,canopy-.192],[d*x,3.972,hall.front+.203],.029,.029,7);
    for(const y of [1.008,1.086])box(ice,d*1.383,y,mid,.035,.046,outer-inner-.17);
    for(const z of [-1.344,-.362,mid,2.801])box(0xd78627,d*.184,z>0?.168:.124,z,.096,.016,.522,0,d>0?-1:1);
    box(teal,d*.871,.16,1.694,.092,.011,3.18);
    box(teal,d*.871,.12,-.782,.092,.015,1.779);
    for(let i=0;i<4;i++)box(i%2?apricot:porcelain,d*(1.96+i*.391),.154,2.512,.133,.009,.356,0,.541);
  }
  // Brackets remain with the roof when the street waymark is hidden.
  box(ice,0,3.792,2.104,2.793,.073,.224);
  for(const side of [-1,1])box(steel,side*1.356,3.398,2.157,.069,1.03,.352);
}

export function hospitalExterior(s,near){
  const {box}=s;
  for(const room of plan.zones)volume(s,room,near);
  for(const panel of plan.panels)elevation(s,panel,near);
  const care=plan.services;
  for(const rect of plan.partitions){
    if(!near&&care?.partitions.includes(rect))continue;
    const [a,b,c,d]=rect;
    const front=c>0,h=front?2.684:3.91;
    box(pearl,(a+b)/2,h/2,(c+d)/2,b-a,h,d-c);
    if(!front){
      box(teal,(a+b)/2,1.009,(c+d)/2,b-a+.046,.156,d-c+.047);
      box(steel,(a+b)/2,.182,(c+d)/2,b-a+.022,.162,d-c+.025);
    }
  }
  for(const [a,b,c,d,cap] of plan.upperWalls){
    const top=cap-.28;
    box(pearl,(a+b)/2,(top+3.91)/2,(c+d)/2,b-a,top-3.91,d-c);
  }
  for(const {x,z,half} of [...plan.openings,...(near&&care?care.doors:[])]){
    box(pearl,x,3.2365,z,plan.wall,1.347,half*2);
    box(marine,x,2.571,z,.288,.123,half*2+.177);
    for(const d of [-1,1])box(teal,x,1.351,z+d*half,.273,2.427,.074);
  }
  box(0xdacfbf,0,.081,1.579,10.698,.134,1.738);
  vestibule(s,near);
  if(care){
    s.group(care.door.axis,0,0,0,()=>vestibule(s,near,true));
    if(near)for(const {x,z,half,accent} of care.portals){
      box(pearl,x,3.215,z,half*2,1.39,.16);
      box(accent,x,2.513,z,half*2+.172,.142,.264);
      for(const d of [-1,1])box(accent,x+d*half,1.294,z,.056,2.386,.233);
    }
  }
  if(plan.gardenDoor){
    const {gap,inner,outer,mid}=plan.gardenDoor;
    const {room,posts,beds,back}=plan.site.gallery;
    const top=room.cap-.28;
    const arch=room.bounds[3]+plan.wall/2;
    box(pearl,0,3.189,arch,2.062,1.464,plan.wall);
    box(teal,0,2.495,arch,2.18,.15,.27);
    box(pearl,0,(top+2.44)/2,outer,2*gap,top-2.44,plan.wall);
    box(pearl,0,3.184,inner,2*gap,1.478,plan.wall);
    box(steel,0,2.533,mid,2*gap,.16,inner-outer);
    if(near){
      // Keep both directions from the original garden entrance. Move each
      // plate to the face of its new lintel, clear of both moving leaves.
      for(const [z,dir,text] of [[inner,1,'花園出口'],[outer,-1,'醫院北門']]){
        box(marine,0,2.719,z+dir*.118,2*gap+.123,.458,.049);
        s.sign(text,0,2.719,z+dir*.151,2*gap+.038,.356,dir===1?0:Math.PI,'#13514a');
      }
      for(const side of [-1,1]){
        box(side===1?apricot:teal,side*.382,.125,mid,.062,.012,inner-outer+.22);
        box(jade,side*.299,.122,inner+.64,.071,.016,1.29);
      }
    }
    for(const [gate,z] of [['outer',outer],['inner',inner]]){
      for(const side of [-1,1]){
        const x=side*gap/2;
        const leaf=()=>{
          box(marine,x,1.282,z,gap+.002,2.423,.072);
          if(near)for(const d of [-1,1]){
            box(jade,x,1.609,z+d*.045,gap-.108,1.352,.034);
            box(ice,x,1.264,z+d*.062,gap-.092,.066,.021);
          }
        };
        if(near)s.part({gate,side,rear:true,localGeometry:true},leaf);
        else leaf();
      }
    }
    if(!near){
      const start=posts[0][1];
      box(pearl,0,3.436,-(start+back)/2,3.076,.168,back-start);
      for(const [x,z] of posts)box(teal,-x,1.663,-z,.18,3.271,.182);
      for(const [a,b,c,d] of beds)box(jade,-(a+b)/2,.522,-(c+d)/2,b-a,1.012,d-c);
    }
  }
  transferTrolley(s,near);
}

export function hospitalStreet(builder){
  builder.batch((list,x,y,z)=>{
    const s=shell(list,x,y,z);
    hospitalExterior(s,false);
    transferBay(s);
    s.finish();
  });
}
