import {metroFloor} from '../metro.js';
import {paving} from '../ground-finish.js';
import {metroLine as line} from './sites.js';
import {gateBoard} from './metro-plan.js';
import {attendant} from './people.js';

const chalk=0xf3eee2,brass=0xf2ac42,bronze=0xa36738,ink=0x193341,
  steel=0x536d75,mist=0xb8cbd0,light=0xfff3c6,high=0x6df8c7,wood=0xc17a41;
const pi=Math.PI,half=pi/2;

// Three-hinged canopy with a daylight slot and suspended strip lighting.
// Longitudinal ribs follow the vault, without a texture for each roof.
function canopy(s,p){
  const {z,edge:[a,b],accent}=p,c=(a+b)/2,length=b-a+.436;
  const {tube,box,pane}=s;
  const y=t=>3.731-.125*t*t;
  for(let i=-4;i<4;i++){
    const l=.638*i,r=l+.638,t=(l+r)/2;
    const h=y(r)-y(l),angle=-Math.atan2(h,.638),span=Math.hypot(h,.638);
    if(i===-1||i===0){
      pane(c,(y(l)+y(r))*.5,z+t,length,span,0,0x8cc0cf,angle-half);
    }else{
      box(0xd8ded5,c,(y(l)+y(r))*.5,z+t,length,.087,span+.009,angle);
      box(i===-4||i===3?accent:chalk,c,(y(l)+y(r))*.5-.053,z+t,length-.037,.032,span-.011,angle);
    }
    for(const x of [a-.161,c,b+.181]){
      box(steel,x,(y(l)+y(r))*.5-.056,z+t,.086,.161,span+.019,angle);
    }
    if(i!==0)box(i===-1||i===1?steel:mist,c,y(l)-.024,z+l,length,.111,.066);
  }
  for(const sign of [-1,1]){
    box(accent,c,2.964,z+sign*2.524,length,.188,.15);
    box(brass,c,2.866,z+sign*2.529,length,.027,.165);
    const t=z+sign*1.622;
    for(const x of [a+.478,c,b-.478])box(steel,x,3.097,t,.039,.431,.039);
    box(ink,c,2.904,t,length-.518,.082,.113);
    box(light,c,2.861,t,length-.601,.035,.094);
  }
  for(const [x,v] of p.columns){
    const side=Math.sign(v-z);
    tube(steel,[x,.12,v],[x,2.898,v],.092,.081,10);
    tube(ink,[x,.116,v],[x,.48,v],.119,.118,10);
    tube(brass,[x,.486,v],[x,.536,v],.098,.098);
    for(const dir of [-1,1]){
      const ox=x+dir*.45,oz=v-side*.435;
      if(ox<a-.17||ox>b+.22)continue;
      tube(mist,[x,2.125,v],[ox,y(oz-z)-.13,oz],.055,.044);
    }
  }
}

export function gate(s,p,station){
  const {box,soft,sign,tube,pane}=s;
  const {stair:st,accent,ink:bg}=p;
  const {top,end,half:w}=st,L=end-top,h=-line.datum;
  const [x,z]=st.point(top);
  s.group(x,h,z,st.entry[2],()=>{
    const {width:W,height,y,face}=gateBoard(st);
    // A lit, open street portal. The two handrails follow the step pitch.
    for(const side of [-1,1]){
      const ax=side*(w+.082);
      for(const v of [0,-2.24,-L+.09]){
        box(ink,ax,1.78,v,.154,2.97,.163);
        box(brass,ax,2.223,v,.17,.058,.186);
      }
      pane(ax,1.911,-L/2,L,1.69,half);
      for(let j=0;j<3;j++)box(accent,ax,1.178+j*.272,-L/2,.047,.064,L);
      box(accent,ax,2.824,-L/2,.146,.157,L);
      const u=side*(w-.089);
      tube(brass,[u,.949,.218],[u,.949-h,-L+.218],.044);
      for(let k=0;k<=6;k++){
        const v=-L*k/6;
        tube(steel,[u,.871-h*k/6,v],[ax,.871-h*k/6,v],.033);
      }
      box(light,side*w*.78,2.873,-L/2,.076,.05,L-.25);
    }
    for(let j=0;j<7;j++)box(wood,0,2.944,-j*L/6,W,.125,.113);
    box(accent,0,3.054,-L/2,W+.13,.157,L+.71);
    soft(accent,0,y,.092,W,height,.243,.081);
    sign(p.code+'  '+station.name,0,y+.02,face,W-.155,.487,0,bg);
    box(brass,0,2.179,.092,W,.047,.255);
    box(steel,0,1.644,-L+.079,1.508,.415,.098);
    sign('B1   ↓   月台',0,1.644,-L+.14,1.455,.359,0,bg,'#fff0a3');
    // Soffit faces the arriving passenger before the final stair.
    box(mist,0,.46,-L+.024,2*w,2.445,.14);
    box(accent,0,.58,-L+.111,w*2,.145,.037);
    box(mist,0,-.77,-L-.047,w*2+.286,.331,.248);
    sign('↑  出口',0,2.526,-.046,1.389,.409,pi,bg);
  });
}

// End walls are split at the stair opening. The reverse view therefore
// sees a walkable way up, without an overlay or a cut to a second page.
function stationWalls(s,p){
  const {box}=s,{edge:[a,b,n,f],stair:st,accent}=p;
  const wall=(side,x1,x2,v)=>{
    if(x2<=x1)return;
    const c=(x1+x2)/2,w=x2-x1;
    for(const [height,h,tint] of [[1.58,3.13,0xc3d0cb],[.44,.57,steel],[2.158,.142,accent],[2.284,.041,brass]]){
      const d=tint===0xc3d0cb?.13:.155;
      if(side)box(tint,v,height,c,d,h,w);
      else box(tint,c,height,v,w,h,d);
    }
  };
  const lo=st.at-st.half,hi=st.at+st.half;
  if(p.campus){
    wall(false,a,lo,n-.068);wall(false,hi,b,n-.068);
    wall(true,n,f,a-.078);
  }else{
    wall(true,n,lo,a-.071);wall(true,hi,f,a-.071);
    wall(false,a,b,n-.068);
  }
  wall(false,a,b,f+.068);
  box(0xc7d7d0,(a+b)/2,3.953,p.z,b-a+.56,.09,5.54);
  for(const side of [-1,1])box(light,(a+b)/2,3.654,p.z+side*.33,b-a,.044,.107);
}

export function concourse(s,p){
  const {edge:[l,r,lo,hi],z,accent}=p;
  const {box,tube}=s,c=(l+r)*.5;
  box(0xb2ad9c,c,-.01,(lo+hi)/2,r-l,.216,hi-lo);
  box(paving,c,.1065,(lo+hi)/2,r-l,.017,hi-lo);
  // Keep the two existing arrow paths and the pier's turning space clear.
  for(let u=r-.981;u>l+.175;u-=.987)box(0xc9c1ab,u,.116,z,.009,.002,4.845);
  for(let i=-2;i<=2;i++)box(0xc9c1ab,c,.116,z+i*.962,r-l-.156,.002,.009);
  for(const v of [lo+.144,hi-.144])box(accent,c,.12,v,r-l,.01,.063);
  for(const b of p.fixtures){
    const [x,v]=b.position;
    tube(0xb0a88e,[x,.118,v],[x,.124,v],.454,.454,12);
  }
  box(0x176b67,line.platformX,.124,z,1.28,.014,1.627);
  for(const side of [-1,1]){
    box(0xb6e3cb,line.platformX,.132,z+side*.695,1.099,.005,.035);
    for(let j=0;j<2;j++)box(chalk,line.platformX-.141+.32*j,.133,z+side*.115,.293,.006,.067,0,side*.54);
  }
  box(0x494d43,19.933,.135,z,.281,.024,4.943);
  box(0xf3bc45,19.927,.151,z,.238,.018,4.938);
  s.detail(()=>{
    for(let i=-14;i<=14;i++)box(0xffdc83,19.927,.163,z+i*.168,.173,.016,.051);
  });
  box(steel,20.525,.088,z,.765,.153,4.767);
  box(mist,20.575,.131,z,.693,.147,2.741,0,0,.24);
  stationWalls(s,p);canopy(s,p);
}

function ticketMachine(s,p,destination){
  const {box,soft,sign,tube,part}=s;
  const {ticket,accent,ink:bg}=p;
  s.group(...ticket.mount(),()=>{
    soft(steel,0,1.004,0,1.033,1.996,.647,.147);
    if(p.campus){
      soft(accent,0,1.137,-.328,.946,1.494,.071,.092);
      sign('M2',0,1.504,-.373,.813,.483,pi,bg);
      sign('進站 →',0,.818,-.373,.889,.229,pi,bg);
      box(brass,0,1.11,-.367,.687,.036,.021);
    }
    soft(0xf2ebd7,0,1.057,.293,.989,1.868,.11,.11);
    soft(accent,0,1.889,.342,.946,.229,.049,.064);
    sign('售 票 機',0,1.891,.372,.772,.189,0,bg);
    soft(ink,-.116,1.418,.356,.634,.573,.041,.043);
    sign('往 '+destination.name,-.117,1.531,.383,.54,.143,0,'#103c50','#f2ffe4');
    box(mist,-.109,1.347,.381,.407,.031,.012);
    for(const x of [-.313,.097])tube(brass,[x,1.347,.388],[x,1.347,.409],.047);
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      box(steel,.281+.072*i,1.428-j*.075,.36,.058,.052,.025);
    }
    box(ink,.342,1.579,.361,.173,.083,.034);
    box(mist,.342,1.578,.383,.128,.011,.006);
    soft(ink,0,.854,.352,.798,.307,.142,.063);
    box(0x162126,0,.866,.432,.538,.063,.023);
    box(mist,0,.729,.425,.626,.057,.104);
    box(0x9ba69f,0,.382,.353,.832,.018,.013);
    for(let j=0;j<4;j++)box(steel,.221,.441+.036*j,.363,.283,.016,.018);
    for(const active of [false,true])part({channel:ticket.id,active},()=>{
      const color=active?high:brass;
      box(color,.356,1.167,.36,.152,.042,.047);
      sign(active?'請 取 票':'示 範 票',-.116,1.222,.385,.513,.108,0,'#103c50',active?'#91ffd1':'#ffea9d');
      if(active){
        soft(chalk,0,.793,.502,.453,.24,.017,.024,-.613);
        box(accent,0,.831,.499,.456,.061,.026,-.613);
        sign(destination.name,0,.754,.556,.371,.073,0,bg);
      }
    });
  });
}
function counter(s,p){
  const {desk,accent,ink:bg}=p;
  s.group(...desk.mount(),()=>{
    const {box,soft,sign}=s;
    box(steel,0,.104,0,1.72,.19,.779);
    box(chalk,0,1.304,-.388,1.698,2.312,.086);
    for(const x of [-.809,.809])box(steel,x,1.278,-.076,.067,2.307,.659);
    for(let i=0;i<6;i++){
      const x=.305+i%3*.162,y=1.365+Math.floor(i/3)*.304;
      box(i%2?accent:0xa68464,x,y,-.326,.152,.287,.055);
      box(mist,x,y+.058,-.294,.111,.051,.018);
    }
    box(ink,0,2.235,-.011,1.743,.421,.69);
    sign('站 務 臺',0,2.234,.343,1.358,.329,0,bg);
    attendant(s,-.148,.016,-.076,.155,{coat:accent,trim:0xffce75,hair:ink,
      bun:p.campus,hands:[[-.289,1.099,.387],[.207,1.099,.402]]});
    soft(accent,0,.536,.254,1.704,.923,.316,.077);
    for(let i=-5;i<=5;i++)box(0x344c55,i*.143,.521,.413,.037,.766,.023);
    soft(0xe0b982,0,.978,.251,1.757,.098,.491,.04);
    box(steel,.52,1.156,.15,.052,.3,.094);
    soft(ink,.508,1.342,.13,.418,.299,.068,.027);
    box(mist,.502,1.352,.173,.156,.047,.019);
    for(const active of [false,true])s.part({channel:desk.id,active},()=>{
      sign(active?'交 接 完 成':'站 務 交 接',0,.573,.438,1.347,.246,0,bg);
      s.group(-.236,active?1.219:1.066,.415,0,()=>{
        soft(bronze,0,0,0,.478,.318,.034,.028,active?-.093:-1.52);
        box(chalk,0,0,.014,.432,.277,.029,active?-.093:-1.52);
        if(active)for(let i=0;i<3;i++){
          box(accent,.042,.078-i*.074,.041,.253,.03,.018);
          box(high,-.149,.078-i*.074,.041,.051,.049,.018);
        }
      });
    });
  });
}
function validator(s,p){
  const {box,soft,sign,part}=s;
  s.group(...p.reader.mount(),()=>{
    soft(steel,0,.527,0,.936,1.043,.46,.11);
    box(mist,0,.611,.236,.895,.68,.029);
    soft(ink,0,1.047,.021,.971,.204,.491,.064);
    soft(p.accent,-.008,1.459,-.097,.823,.732,.144,.093);
    sign('感 應 區',0,1.669,-.018,.687,.146,0,p.ink);
    for(let i=0;i<3;i++)s.ring(chalk,0,1.173,.13,.054+.028*i,.006,half);
    for(const active of [false,true])part({channel:p.reader.id,active},()=>{
      const color=active?high:brass;
      box(color,.002,1.051,.275,.685,.047,.012);
      sign(active?'通 過':'待 感 應',0,1.406,-.014,.689,.198,0,'#132f38',active?'#6cffbe':'#ffdc8b');
      if(active){
        soft(chalk,0,1.212,.184,.384,.243,.031,.04,-1.3);
        box(p.accent,0,1.249,.162,.379,.066,.03,-1.3);
      }
      box(color,0,.636,.273,.207,.058,.028);
      for(const d of [-1,1])box(color,0,.636+d*.055,.273,.167,.053,.025,0,0,-d*.715);
    });
  });
}


function diagram(s,p,local,destination){
  s.group(...p.map.mount(),()=>{
    const {box,soft,part,sign,tube}=s;
    for(const x of [-.798,.798])box(steel,x,.723,0,.082,1.383,.083);
    soft(ink,0,1.456,0,1.976,1.297,.141,.091);
    soft(chalk,0,1.388,.063,1.868,1.037,.053,.061);
    sign('城市捷運  /  教學線',0,1.977,.077,1.56,.181,0,'#193341');
    box(steel,0,1.506,.098,1.067,.047,.018);
    sign(local,-.517,1.273,.102,.802,.185,0,p.ink);
    sign(destination.name,.517,1.273,.102,.838,.185,0,p.campus?'#0b6965':'#214a80');
    sign('本站',-.517,1.747,.099,.422,.123,0,'#f1e9d7','#214554');
    for(const x of [-.517,.517])tube(ink,[x,1.505,.104],[x,1.505,.121],.117);
    for(const active of [false,true])part({channel:p.map.id,active},()=>{
      tube(brass,[active?.517:-.517,1.505,.124],[active?.517:-.517,1.505,.138],.079);
      if(active){
        sign('下一站',.517,1.747,.099,.533,.123,0,'#f1e9d7','#214554');
        for(const k of [-1,0,1])for(const side of [-1,1]){
          box(0xd2762a,k*.191,1.501+side*.043,.133,.149,.044,.013,0,0,-side*.68);
        }
      }
      sign(active?'往  '+destination.name:'目前在  '+local,0,1.028,.104,1.437,.163,0,'#193341','#fbe193');
    });
  });
}
function chairs(s,p){
  s.group(...p.bench.mount(),()=>{
    const {tube,box,soft}=s;
    for(const x of [-.62,.62]){
      box(steel,x,.214,-.014,.075,.411,.141);
      box(steel,x,.049,0,.141,.061,.472);
    }
    box(ink,0,.364,-.018,1.712,.092,.204);
    for(const x of [-.59,0,.59]){
      const col=x===.59?brass:p.accent;
      soft(col,x,.478,.021,.564,.137,.542,.059);
      soft(col,x,.77,-.208,.553,.552,.107,.116,-.134);
      for(const y of [.673,.745,.817])box(mist,x,y,-.134-(y-.673)*.133,.324,.017,.013);
    }
    for(const x of [-.882,.882]){
      tube(steel,[x,.415,.199],[x,.709,.199],.031);
      tube(steel,[x,.709,.199],[x,.728,-.208],.034);
    }
  });
}
export function stationFurniture(s,p,station,destination){
  counter(s,p);
  ticketMachine(s,p,destination);
  validator(s,p);
  diagram(s,p,station.name,destination);
  chairs(s,p);
}

function doors(s,p){
  const {box,pane,part}=s,z=p.z;
  // Fixed return panels stay clear of the tracks. The gate leaves close
  // over the opening, never across the route to the pier.
  for(const side of [-1,1]){
    const v=z+1.764*side;
    box(steel,20.107,.363,v,.103,.482,1.417);
    pane(20.117,1.289,v,1.315,1.422,half);
    box(steel,20.104,1.973,v,.101,.073,1.424);
    box(brass,20.077,1.335,v,.061,.065,1.453);
    for(const k of [1.102,2.426])box(ink,20.133,1.206,z+k*side,.114,2.175,.093);
    part({dock:z,slide:1.104*side,localGeometry:true},()=>{
      const leaf=z+side*.536;
      box(p.accent,20.211,.413,leaf,.062,.503,1.059);
      box(mist,20.211,1.899,leaf,.065,.073,1.063);
      for(const k of [-.51,.51])box(steel,20.211,1.279,leaf+k,.063,1.255,.042);
      box(brass,20.211,1.331,leaf,.069,.051,1.052);
      for(const t of [-1,1])box(light,20.156,1.417+t*.047,leaf,.034,.047,.148,t*side*.69);
    });
  }
}

// A recessed header clears the door motors and fits a landscape view
// from one step in front of the boarding mark. Keep it clear of the car.
export const platformHeader=Object.freeze({x:20.704,depth:.116,face:20.639,y:metroFloor+2.208});
export function platformSigns(s,p,station,destination){
  const {box,sign,soft,part}=s,{z,edge:[l],ink:bg,accent}=p;
  doors(s,p);
  const words=p.code+'  '+station.name;
  const crest=(x,v,yaw)=>{
    soft(ink,x,2.552,v,2.562,.509,.124,.079,0,yaw);
    sign(words,x+.068*Math.sin(yaw),2.558,v+.068*Math.cos(yaw),2.33,.397,yaw,bg);
    box(brass,x,2.288,v,2.369,.033,.108,0,yaw);
    for(const a of [-1,1])box(steel,x+a*Math.cos(yaw),2.971,v-a*Math.sin(yaw),.033,.346,.033);
  };
  crest(15.931,z,-half);
  if(p.campus)crest(16.315,z-1.856,pi);
  // Clear the raised car floor as well as a passenger still on the platform.
  const {x:rail,y:h,depth,face}=platformHeader;
  soft(ink,rail,h,z,3.142,.383,depth,.074,0,half);
  for(const side of [-1,1])box(steel,rail,(3.314+h)/2,z+side*.908,.047,3.054-h,.051);
  // Group direction and status over the centre of the open doors. The
  // narrow portrait view can get one walking stride closer than the mark.
  sign('往 '+destination.name,face,h,z-.264,.926,.227,-half,bg);
  for(const [signal,label,color] of [['here','停靠','#9effc9'],['moving','行駛中','#ffdf83'],['away','候車','#f8f8de']]){
    part({dock:z,signal},()=>{
      sign(label,face,h,z+.478,.485,.227,-half,'#102c34',color);
      box(signal==='here'?high:brass,rail,h-.197,z,.1,.026,2.277);
    });
  }
  for(const end of [-1,1]){
    const v=z+end*2.514;
    sign(words,(l+20.109)*.5,2.979,v+end*.115,1.939,.309,end<0?pi:0,bg);
  }
  soft(accent,16.304,2.556,z,2.279,.498,.101,.063,0,half);
  sign(p.campus?'出口  →  校園':'出口  ↑  市政街',16.361,2.552,z,2.189,.354,half,bg);
}

// The original platforms and gates share one closed B1 tunnel.
export function trackside(s){
  const {box,soft,tube,sign}=s, [l,r,n,f]=line.track;
  const c=(n+f)/2,L=f-n;
  box(0x20363e,r-.079,1.891,c,.147,4.21,L);
  box(0x293e44,line.trackX,3.871,c,r-l+.42,.167,L);
  for(const v of [n,f])box(ink,line.trackX,1.89,v,r-l+.3,4,.165);
  for(const [a,b] of [[n,line.campus[2]],[line.campus[3],line.platform[2]],[line.platform[3],f]]){
    box(0x243b44,l-.065,1.837,(a+b)/2,.104,4.132,b-a);
    box(steel,l+.008,1.295,(a+b)/2,.096,.117,b-a);
  }
  for(let i=0;i<16;i++){
    const v=n+(i+.5)*L/16;
    box(steel,r-.209,1.891,v,.114,3.831,.141);
    box(i%4?mist:light,r-.248,2.765,v,.184,.131,1.28);
  }
  box(0x57cabb,r-.204,1.184,c,.062,.137,L);
  for(const [z,accent,word] of [[line.campusZ,0x235378,'M2'],[line.centreZ,0x0f6669,'M1']]){
    soft(accent,24.591,1.639,z,3.947,1.11,.129,.096,0,-half);
    sign(word,24.521,1.655,z,1.218,.717,-half,'#f3f3e3','#174b4a');
    for(const side of [-1,1]){
      box(chalk,24.507,1.65,z+side*1.235,.047,.085,1.011);
      box(ink,24.642,.742,z+side*1.728,.088,.933,.086);
    }
  }
  for(let i=0;i<4;i++){
    const z=line.campusZ+4.142+4.522*i;
    const tint=i%2?brass:light;
    for(const x of [20.332,24.62]){
      tube(steel,[x,.154,z],[x,3.75,z],.078,.056);
      box(tint,x,1.891,z,.179,.468,.139);
      tube(mist,[x,2.764,z],[x+(x<22?1:-1),3.67,z],.046);
    }
    box(steel,line.trackX,3.693,z,4.473,.143,.154);
    box(light,line.trackX,3.587,z,1.244,.064,.122);
  }
  for(const z of [line.campusZ-4.274,line.centreZ+4.274]){
    box(ink,line.trackX,.603,z,2.267,.629,.21);
    for(let i=-2;i<=2;i++)box(brass,line.trackX+i*.457,.602,z,.18,.606,.23,0,0,-.49);
  }
}
