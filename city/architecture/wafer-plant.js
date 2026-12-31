// Only loaded with the near factory. c, z and the door edges all come
// from the same local frame as the visitors' feet and their guide.
import {vestibule as plan,monitor,waferStationById} from './wafer-plan.js';
const pi=Math.PI,half=pi/2;
const ink=0x143b50,petrol=0x136478,azure=0x268797,grey=0x829ea9,steel=0xbacfd2,silver=0xd8e8e8,
      enamel=0xf2f6ec,pale=0xceeee6,glass=0x89dcd7,ochre=0xb76c2f,gold=0xf4af47,
      amber=0xffd07c,led=0x83ffdb,red=0xe6845a,white=0xfff9dc;
const dark='#134557',sea='#116766',copper='#915022';
const {c,outer,clean,shoulder,bypass,office,lockerBench}=plan;
const air='waferAir',hoist='waferBox';
const feed=waferStationById.get('load');
const liftX=feed.x-.065,dockZ=feed.z+.138,distance=2.51;
export const hoistPort=[liftX,2.756,dockZ+distance];

function header(s,text,x,y,z,width,h=.28,angle=pi,bg=dark){
  s.group(x,y,z,angle,()=>{
    s.soft(ink,0,0,0,width+.052,h+.044,.068,.037);
    s.sign(text,0,0,.036,width,h,0,bg,'#fff9e5');
  });
}
function recessed(s,x,z,w,hue){
  s.box(grey,x,3.445,z,w+.113,.123,.814);
  s.box(hue,x,3.371,z,w,.043,.529);
  for(let k=-1;k<=1;k++)s.box(silver,x,3.385,z+.33*k,.033,.029,.081);
  for(const a of [-1,1])s.box(ink,x,3.377,z+a*.336,w,.025,.043);
}
export function filterCeiling(s,site){
  const {box,soft,part,tube}=s;
  const n=site.front,f=site.back;
  for(let j=0;j<7;j++){
    const z=n+.677+j*(f-n-1.354)/6;
    for(const x of [c-2.72,c,c+2.72]){
      recessed(s,x,z,2.231,z>clean&&z<f-1.03&&x<=c?amber:enamel);
    }
    box(steel,c,3.507,z+.541,8.018,.083,.041);
  }
  // A maintenance spine above the inspection aisle and a dedicated
  // overhead hoist along the line. The lid stays on during transport.
  for(const x of [liftX,c+2.43]){
    const z=(clean+f)/2;
    for(const v of [clean+.35,z,f-.424]){
      for(const a of [-1,1])box(grey,x+.172*a,3.33,v,.041,.42,.044);
      box(steel,x,3.212,v,.559,.064,.071);
    }
    for(const a of [-1,1])box(ink,x+.086*a,3.184,z,.075,.113,f-clean-.376);
    box(azure,x,3.201,z,.22,.052,f-clean-.351);
  }
  // Both lift tapes are nested in the head until the carriage reaches
  // the load port. Different paths share a single real-time clock.
  const shift=[0,0,-distance],start=[0,0,0],mid=[0,0,-distance*.51];
  const slide=(tail,draw)=>part({motion:'slide',oneWay:true,input:hoist,duration:2.56,
    path:[start,mid,shift,shift,...tail.map(y=>[0,y,-distance])]},draw);
  const [x,y,z]=hoistPort;
  slide([0,0,0],()=>{
    soft(ink,x,y+.25,z,.61,.251,.642,.055);
    box(steel,x,y+.318,z,.627,.067,.673);
    for(const a of [-1,1]){
      box(led,x+a*.31,y+.236,z,.02,.053,.266);
      box(petrol,x,y+.151,z+a*.32,.523,.188,.055);
    }
  });
  for(const [j,amount]of [.193,.378,.563].entries())slide([-.25*amount,-.71*amount,-amount],()=>{
    for(const a of [-1,1])box(j%2?grey:steel,x+a*(.142+j*.011),y+.139,z,.021,.224,.12);
  });
  slide([-.175,-.46,-.663],()=>{
    soft(ochre,x,y-.166,z,.556,.408,.57,.055);
    soft(gold,x+.028,y-.167,z,.574,.367,.52,.039);
    soft(ink,x+.042,y-.166,z,.565,.261,.437,.026);
    for(let j=-2;j<=2;j++)box(amber,x+.326,y-.16+j*.044,z,.014,.012,.359);
    for(const a of [-1,1])box(silver,x+.01,y-.169,z+a*.286,.325,.205,.033);
    box(ink,x,y+.021,z,.451,.064,.339);
    box(steel,x,y+.069,z,.194,.057,.205);
    tube(steel,[x,y+.066,z],[x,y+.128,z],.044);
    box(led,x+.332,y-.037,z,.012,.022,.127);
    box(ink,x,y-.389,z,.517,.049,.498);
  });
  // The receiving plinth remains in the tool cabinet after unloading.
  box(steel,liftX,1.662,dockZ,.63,.044,.619);
  for(const a of [-1,1])box(petrol,liftX+a*.296,1.687,dockZ,.037,.067,.603);
}

function partition(s,a,b,z){
  const x=(a+b)/2,w=b-a;
  s.box(silver,x,.454,z,w,.727,.125);
  s.box(petrol,x,.181,z,w,.15,.17);
  s.box(enamel,x,3.034,z,w,1.054,.127);
  s.pane(x,1.663,z,w,1.81,0,glass);
  for(const u of [a,b])s.box(azure,u,1.825,z,.075,3.413,.153);
  for(const y of [.799,.884,1.266,2.529])s.box(y===1.266?glass:grey,x,y,z,w,.037,.141);
}
function inlay(s,x,z,dir,tone){
  s.box(tone,x,.121,z,.104,.015,.598);
  for(const a of [-1,1])s.box(tone,x+a*.076,.121,z+dir*.169,.051,.018,.242,0,dir*a*.779);
}

export function changeRoom(s,site){
  const {box,group,soft,tube,part}=s;
  const [l,r,n]=site.footprint,g=(bypass[0]+bypass[1])/2;
  // A second door gives the public a dry viewing route and a way out
  // even when the airlock is in use. This is not a real fab access plan.
  for(const z of [outer,clean]){
    partition(s,l+.124,bypass[0],z);partition(s,bypass[1],c-shoulder,z);
    box(enamel,g,3,z,bypass[1]-bypass[0],1.08,.144);
    box(amber,g,.115,z,bypass[1]-bypass[0],.018,.192);
  }
  header(s,'參觀通道',g,2.59,outer-.13,1.155,.269,pi,copper);
  header(s,'回更衣室',g,2.598,clean+.117,1.155,.269,0,copper);
  header(s,'更衣室',l+1.113,2.518,outer-.11,1.362,.324,pi,sea);
  for(let i=0;i<3;i++){
    const x=l+.699+i*.378;
    box(steel,x,1.292,outer-.23,.386,2.19,.277);
    for(const y of [.774,1.821]){
      soft(i===1?azure:petrol,x,y,outer-.378,.348,1.013,.052,.028);
      box(steel,x-.108,y-.112,outer-.41,.036,.118,.033);
      for(let j=0;j<3;j++)box(ink,x,y+.309+.044*j,outer-.416,.247,.013,.022);
      box(white,x,y+.061,outer-.41,.122,.049,.011);
    }
  }
  // The long seat is on the solid side, outside the exit lane.
  const [a,b,v,w]=lockerBench,bx=(a+b)/2,bz=(v+w)/2;
  soft(petrol,bx,.482,bz,b-a,.125,w-v,.046);
  for(const dir of [-1,1]){
    box(steel,bx+dir*.387,.275,bz,.064,.352,.41);
    tube(ink,[bx+dir*.388,.276,bz],[bx+dir*.388,.276,bz+.23],.036);
    soft(enamel,bx+dir*.12,.597,bz,.189,.143,.284,.038);
    box(azure,bx+dir*.12,.666,bz-.053,.135,.016,.124);
  }
  // Parallel lanes are readable even without floating markers.
  for(const x of [c-.442,c+.442]){
    box(azure,x,.127,(outer+n)/2,.043,.012,outer-n-.144);
    box(azure,x,.121,clean+.521,.052,.014,.909);
  }
  inlay(s,c,n+1.331,1,petrol);inlay(s,g,(outer+clean)/2,-1,ochre);
  header(s,'風淋室',c,2.541,outer-.152,1.59,.382,pi,sea);
  box(silver,c,3.057,outer,1.871,.906,.171);
  box(petrol,c,2.557,outer,1.854,.47,.196);
  box(ink,c,2.449,clean,1.845,.294,.232);
  box(enamel,c,3.044,clean,1.874,.979,.159);
  header(s,'潔淨產線',c,2.455,clean-.156,1.463,.253,pi,sea);
  header(s,'風淋室',c,2.554,clean+.137,1.455,.273,0,copper);
  const center=(outer+clean)/2;
  box(ink,c,.12,center,1.755,.024,clean-outer);
  for(let i=-7;i<=7;i++)box(steel,c+i*.103,.141,center,.086,.026,clean-outer-.188);
  for(const z of [outer+.21,center,clean-.21])box(azure,c,.151,z,1.434,.014,.05);
  box(petrol,c,2.717,center,1.854,.232,clean-outer);
  for(let i=-3;i<=3;i++)box(i%3?enamel:steel,c,2.584,center+i*.208,1.424,.053,.174);
  for(const dir of [-1,1]){
    const x=c+dir*shoulder;
    box(steel,x,1.383,center,.221,2.561,clean-outer);
    for(const z of [outer,clean]){
      box(ink,x,1.318,z,.16,2.461,.126);
      box(azure,x-dir*.093,1.395,z,.044,2.248,.061);
    }
    for(const z of [center-.475,center+.014,center+.476]){
      box(silver,x-dir*.106,1.382,z,.044,2.285,.502);
      for(const y of [.777,1.332,1.894]){
        tube(grey,[x-dir*.114,y,z],[x-dir*.156,y,z],.127,.118,14);
        tube(ink,[x-dir*.155,y,z],[x-dir*.188,y,z],.097,.071,12);
        tube(glass,[x-dir*.188,y,z],[x-dir*.2,y,z],.049,.053,10);
      }
      for(let i=0;i<4;i++)box(ink,x-dir*.145,.314+i*.054,z,.024,.03,.381);
    }
    // The two leaf sets use the same progress value as the jet streaks.
    const step=(x=0,y=0,z=0)=>[dir*x,y,z];
    const drive=(path,draw)=>part({motion:'slide',input:air,oneWay:true,path,duration:2.45},draw);
    const leaf=(x,z)=>{
      // Keep a sight line through each moving leaf at standing eye level.
      // The opaque kick plate and bright jambs still read as a closed door.
      box(azure,x,.661,z,.858,1.048,.073);
      box(enamel,x,.745,z,.747,.856,.082);
      box(azure,x,2.26,z,.858,.365,.073);
      for(const a of [-1,1]){
        box(azure,x+a*.369,1.63,z,.12,.926,.067);
        box(ink,x+a*.317,1.63,z,.039,.942,.083);
        box(ink,x,1.63+a*.45,z,.625,.047,.087);
        box(glass,x+a*.28,1.63,z,.012,.884,.039);
      }
      s.pane(x,1.632,z,.599,.865,0,glass);
      for(const y of [1.33,1.361])box(white,x,y,z,.585,.009,.018);
      for(const y of [.489,.567,.646])box(grey,x,y,z,.614,.018,.092);
      box(amber,x-dir*.384,1.28,z,.034,2.224,.096);
    };
    drive([step(),step(),step(),step(),step(),step(),step(0,2.47)],()=>leaf(c+dir*.432,clean-.016));
    const raised=step(0,2.47);
    drive([raised,step(),step(),step(),step(),raised,raised],()=>leaf(c+dir*.432,outer+.024));
    // Jets start and finish behind the side panel, without retaining
    // animation timers or a particle emitter after release.
    drive([step(),step(),step(-.576),step(),step(-.591),step(),step()],()=>{
      for(const y of [.78,1.339,1.894])for(const z of [center-.475,center+.014,center+.476]){
        tube(glass,[x,y,z],[x-dir*.151,y-.034,z-.05],.013,.004,5);
        tube(white,[x+.02*dir,y+.029,z+.034],[x-dir*.122,y,z+.014],.009,.001,5);
      }
    });
  }
  for(const on of [false,true])part({channel:air,active:on},()=>{
    box(on?led:gold,c,2.241,clean-.138,1.34,.078,.038);
    for(const a of [-1,1])box(on?led:gold,c+a*.751,1.451,outer-.085,.045,1.733,.032);
  });
  // No flat glass directly at the head of the street entrance.
  const x=c+shoulder;
  group(x,0,(outer+n)/2,half,()=>partition(s,-(outer-n)/2,(outer-n)/2,0));
  header(s,'監控室由產線進入',x-.137,2.402,(outer+n)/2,1.676,.234,-half);
  partition(s,x,office[0],clean);partition(s,office[1],r-.16,clean);
  const door=(office[0]+office[1])/2;
  box(silver,door,3.074,clean,office[1]-office[0],1.062,.141);
  header(s,'良率監控室',door,2.566,clean+.137,1.615,.358,0);
  header(s,'回產線',door,2.589,clean-.138,1.18,.31);
  for(const u of office)box(azure,u,1.314,clean,.055,2.389,.187);
  box(gold,door,.124,clean,1.273,.018,.164);
  inlay(s,door,clean+.523,-1,ochre);
  for(const [j,h]of [1.389,2.116].entries()){
    box(petrol,c+1.095,h,n+.966,.035,.041,1.343);
    box(led,c+1.119,h,n+1.022,.013,.027,.383);
  }
}

export function monitorBase(s){
  s.group(...monitor.mount(),()=>{
    const {box,soft,sign}=s;
    box(ink,0,.514,0,1.287,.846,.441);
    soft(steel,0,.991,.105,1.388,.113,.56,.044);
    box(petrol,0,.459,.235,.957,.231,.015);
    for(const a of [-1,1])box(grey,a*.512,1.56,.018,.052,1.1,.059);
    soft(ink,0,1.611,.113,1.327,.885,.107,.054);
    box(azure,0,1.612,.171,1.244,.802,.023);
    sign('等候終測',0,1.643,.186,1.051,.257,0,dark);
    for(let i=0;i<4;i++)box(grey,-.13,1.056,.211+i*.037,.752,.015,.027);
    soft(gold,.463,1.098,.247,.173,.098,.152,.032);
    sign('良率監控',0,2.291,.052,1.253,.302,0,dark);
    box(ink,0,2.294,.017,1.287,.347,.066);
  });
}

// This is the same 21-die trial as the instrument. Never substitute a
// different test matrix for the 9 cells of the in-line probe.
export function renderReadout(s,batch,qc){
  s.group(...monitor.mount(),()=>{
    const {box,sign}=s;
    box(ink,0,1.611,.193,1.201,.757,.01);
    if(!qc){
      sign(batch,0,1.724,.201,1.038,.224,0,dark);
      sign('準備抽驗',0,1.45,.201,1.038,.202,0,sea);
      return;
    }
    qc.tiles.forEach(([i,j,ok])=>{
      box(ok?led:red,-.349+i*.117,1.617-j*.117,.205,.105,.106,.009);
      box(ink,-.349+i*.117,1.617-j*.117,.212,ok ? .026 : .068,.019,.006);
    });
    sign(qc.good+' / '+qc.tiles.length,.265,1.729,.206,.565,.16,0,dark);
    sign(qc.pass?'達標':'重測',.265,1.509,.206,.523,.157,0,qc.pass?sea:copper);
  });
}
