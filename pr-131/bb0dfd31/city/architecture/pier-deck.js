import {passengerVault,vaultTop} from './pier-vault.js';
import {harbour} from './sites.js';
import {pierPlane as p,pierFloor,pierFootY} from '../passenger-pier.js?v=city-passenger-service-1';
import {ferryPose,ferryCounter,passageChart,helm,hallPosts,benches,servicePlan} from '../passenger-service.js?v=city-passenger-service-1';
import {coastline,walkingHeight,seaLevel} from '../terrain.js?v=city-seabed-2';
import {attendant} from './people.js';
import {hangingLight} from './finishes.js';

const ink=0x153e4d,blue=0x216c78,turquoise=0x358e89,ivory=0xfff0d2,
  warm=0xc17a45,wood=0xb78255,brass=0xe7ad54,canvas=0xfffbeb,steel=0x799391,
  night='#163d50',green='#185e5b',orange='#994625',half=Math.PI/2,pi=Math.PI;
const ground=(x,z)=>walkingHeight(...harbour.world(x,z));
// Follow the actual beach, including after a surveyed move of the pier.
// A thin foreshore, open water and scattered highlights are one solid batch.
// Leave the underwater trail (north of z=49) and the approach untouched.
function cove(face){
  const h=seaLevel+.006;
  const point=(x,z,lift=0)=>{
    const [a,b]=harbour.local(x,z);
    return [a,h+lift,b];
  };
  const shore=z=>coastline(Math.min(z,81));
  const line=z=>{
    const x=shore(z);
    return [x,x+.26,x+1.15,x+4.47,x+10.38,x+21,148,321].map(a=>point(a,z));
  };
  const palette=[0x99d5c6,0x5bbfb4,0x38ada9,0x23979e,0x208499,0x247b91,0x427d94];
  let row=line(49);
  // Extend the horizon beyond the walkable shelf. The open water
  // fans out beyond the landscape only, never across the diving trail.
  face(palette.at(-1),point(159,49),point(321,49),point(321,-140));
  for(let k=1;k<=33;k++){
    const z=k===33?213:k>26?68.5+(k-26)*2.5:49+k*.75,next=line(z);
    for(let i=0;i<palette.length;i++){
      face(palette[i],row[i],next[i],next[i+1],row[i+1]);
    }
    row=next;
  }
  for(let j=0;j<172;j++){
    const z=49.7+(1.29831*j)%19;
    const x=shore(z)+.16+(j*7.7264)%30;
    const w=.19+.74*((j*.732)%1),d=.032+.049*((j*.105)%1);
    face([0x85ccc2,0x43b4b1,0x76bfb7,0x98d8cc,0x56abb5][j%5],
      point(x-w/2,z,.008),point(x+.027,z+d,.008),point(x+w/2,z-.011,.008),point(x,z-d,.008));
  }
}
export function pierDeck({box,tube,face,ring,sign}){
  cove(face);
  const {deck,deckY,end,z,half:w,foot}=p;
  const plank=(a,b,u,v,h,color)=>{
    face(color,[a,pierFloor(a)+h,u],[a,pierFloor(a)+h,v],[b,pierFloor(b)+h,v],[b,pierFloor(b)+h,u]);
  };
  for(const [a,b] of [[foot,deck],[deck,end]]){
    const count=Math.round((b-a)/.317),step=(b-a)/count;
    plank(a,b,z-w,z+w,-.022,0x614a39);
    for(let i=0;i<count;i++){
      const x=a+i*step;
      plank(x,x+step-.011,z-w,z+w,0,[0xc8925d,0xd3a578,0xdcb17e,0xcca373][i%4]);
      for(const side of [-1,1])box(0x745239,x+.141,pierFloor(x+.141)+.003,z+side*.681,.028,.009,.031);
    }
    for(const side of [-1,1]){
      const mark=z+side*.24,edge=z+side*.84;
      plank(a,b,mark-.047,mark+.047,.015,side<0?0x1f6361:0xb95828);
      const dy=pierFloor(b)-pierFloor(a);
      box(warm,(a+b)/2,(pierFloor(a)+pierFloor(b))/2-.076,edge,Math.hypot(b-a,dy),.163,.123,0,0,Math.atan2(dy,b-a));
      for(const h of [.235,.48,.721,.991]){
        tube(h===.991?ink:steel,[a,pierFloor(a)+h,edge],[b,pierFloor(b)+h,edge],h===.991?.052:.014);
      }
    }
  }
  box(0xe5d2a4,96.759,(pierFootY+ground(96.5,z))/2-.027,z,.503,.053,1.355);
  for(const side of [-1,1]){
    const edge=z+side*.84;
    for(let i=0;i<=14;i++){
      const x=Math.min(foot+i*1.52,end),y=pierFloor(x);
      tube(blue,[x,y-.104,edge],[x,y+1.011,edge],.049,.036,8);
      tube(ink,[x,y,edge],[x,y+.082,edge],.081);
      if(i%3===0){
        tube(brass,[x,y+.998,edge],[x,y+1.038,edge],.069);
        tube(canvas,[x,y+1.039,edge],[x,y+1.148,edge],.051);
        tube(ink,[x,y+1.143,edge],[x,y+1.188,edge],.072,.04);
      }
    }
    for(const x of [104.5,107.3,110,112.7,115.4,117.6]){
      const v=z+side*.643,bottom=ground(x,v)-.127;
      tube(0x787a6e,[x,bottom,v],[x,.39,v],.147,.123,10);
      tube(0x424f50,[x,.183,v],[x,.341,v],.158);
    }
  }
  for(const h of [.235,.48,.721,.991])tube(h===.991?ink:steel,[end,deckY+h,z-.84],[end,deckY+h,z+.84],h===.991?.054:.017);
  for(const x of [115.8,116.4,117])box(ivory,x,.493,z,.042,.023,1.451);
  for(const [x,side] of [[104,1],[111,-1],[117.13,1]]){
    const v=z+side*.91;
    ring(0xe47733,x,1.048,v,.291,.069);
    for(const a of [-1,1]){
      box(ivory,x+.293*a,1.048,v,.148,.095,.147);
      box(ivory,x,1.048+.293*a,v,.095,.148,.146);
    }
  }
  // Mooring lines stay outside the walking strip, between the hull and
  // the outer edge of the deck. Both ropes clear the outboard rails before they drop.
  for(const [a,x] of [[-1,111.43],[1,117.64]]){
    const v=z-.963;
    tube(ink,[x,.04,v],[x,.683,v],.126);
    tube(brass,[x,.658,v],[x,.734,v],.161);
    const [u,w]=[ferryPose.x+4.691*a,ferryPose.z+1.084];
    const bend=[u+.016*a,1.596+seaLevel,w+1.123];
    tube(0xceab73,[u,1.589+seaLevel,w],bend,.027);
    tube(0xceab73,bend,[x,.622,v],.027);
    ring(ivory,x,.599,v,.127,.022,half);
  }
  // A line of ripples alongside the boat rather than a wake at the stern.
  for(let j=0;j<37;j++){
    const x=112.13+j*.251,span=.13+.083*(j%5);
    const v=58.345-.059*(x-116.06)**2+.175*Math.sin(1.716*j);
    face(j%5?0x98ccc5:0xe0e3bf,[x,seaLevel+.012,v],[x+.088,seaLevel+.012,v+.083],[x+span,seaLevel+.012,v+.033]);
  }
  // Enamel plate over the end rail. The sea side names the landing,
  // independently of the instruction facing visitors on the deck.
  box(ink,end,1.156,z,.076,.272,.779);
  for(const a of [-1,1])box(brass,end,1.156,z+a*.377,.086,.29,.031);
  sign('觀海',end-.045,1.156,z,.72,.218,-half,night);
  sign('客運棧橋',end+.045,1.156,z,.72,.218,half,night);
  for(const x of [99,104.5,109.53,113.107]){
    for(const side of [-1,1])for(const a of [-1,1]){
      const u=x+side*.031;
      box(ivory,u,pierFloor(u)+.026,z+side*.24+a*.062,.227,.01,.041,0,-a*side*.664);
    }
  }
}

// Inclined forks spread the loads above head height. All feet stay in
// the existing column obstacles. The vault line is shared by the street.
function columns(s){
  const {box,tube}=s;
  for(const [x,z] of hallPosts){
    const y=ground(x,z);
    const foot=[x,2.316,z];
    tube(ink,[x,y-.079,z],[x,y+.253,z],.173,.154,8);
    tube(blue,[x,y+.213,z],foot,.119,.078,8);
    tube(brass,[x,y+.253,z],[x,y+.311,z],.141,.134,8);
    tube(brass,[x,2.173,z],foot,.107,.096,8);
    for(const d of [-1,1]){
      const u=Math.max(88.69,Math.min(95.823,x+d*.711));
      const v=Math.max(54.312,Math.min(62.134,z+d*.233));
      const high=[u,vaultTop(u,v)-.084,v];
      tube(blue,foot,high,.083,.061,6);
      const pin=high.map((v,i)=>v*.408+foot[i]*.592);
      tube(steel,[x,1.942,z],pin,.032,.027,6);
      box(ink,u,high[1]-.021,v,.159,.088,.157);
    }
  }
}
function transom(s){
  const {box,tube,pane,glassFace}=s;
  const x=92.26,z=54.58;
  box(ink,x,.437,z,6.851,.621,.143);
  box(wood,x,.759,z,6.873,.079,.184);
  pane(x,1.693,z,6.79,1.842,0,0x90c3c8);
  for(let i=0;i<=16;i++){
    const u=x+(i-8)*.422;
    const top=vaultTop(u,z)-.113,low=2.598;
    if(i<16){
      const v=u+.422;
      glassFace(0x84bfc3,[u,low,z],[v,low,z],[v,vaultTop(v,z)-.113,z],[u,top,z]);
    }
    const h=i%2===0 ? .071 : .031;
    box(i%2?steel:blue,u,(top+.774)*.5,z,h,top-.752,.104);
    if(i%8===4){
      const hub=[u,low,z+.053];
      for(const a of [-1,1]){
        const v=u+1.12*a;
        tube(brass,hub,[v,vaultTop(v,z)-.121,z+.053],.019,.019,6);
      }
    }
  }
  for(const y of [2.351,2.596])box(blue,x,y,z,6.852,y<2.5 ? .035 : .084,.135);
}

function anchor(s,x,y,z,yaw){
  // Cast brass stock, flukes and shank, visible even with text hidden.
  const {group,tube,ring,face}=s;
  group(x,y,z,yaw,()=>{
    tube(ink,[0,0,-.059],[0,0,.006],.289,.289,22);
    ring(brass,0,0,.013,.267,.017);
    ring(ivory,0,.157,.029,.043,.013);
    tube(ivory,[0,.118,.028],[0,-.154,.028],.022,.021,7);
    tube(ivory,[-.124,.061,.028],[.124,.061,.028],.018,.018,7);
    for(const a of [-1,1]){
      tube(ivory,[0,-.154,.028],[a*.117,-.113,.028],.021,.019,6);
      tube(ivory,[a*.117,-.113,.028],[a*.171,-.043,.028],.019,.016,6);
      const p=[a*.214,-.001,.031],q=[a*.116,-.034,.031],r=[a*.179,-.096,.031];
      face(ivory,p,q,r);face(ivory,r,q,p);
    }
  });
}

export function portico(s){
  const {box,tube,sign,face,group}=s;
  passengerVault(s,true);
  columns(s);
  transom(s);
  for(const x of [90.46,94.082])for(const z of [56.856,60.519]){
    hangingLight(s,x,vaultTop(x,z)-.088,z,.721);
  }
  // Short timber apron fitted to the slope. The original painted shoreline
  // path down the middle of the canopy stays visible between the benches.
  for(let k=0;k<14;k++){
    const a=54.555+k*.274,b=a+.268;
    for(let j=0;j<4;j++){
      const l=88.773+j*1.763,r=l+1.76;
      const at=(x,z)=>[x,ground(x,z)+.037,z];
      face([0xdfbc8e,0xd9b183,0xe4c79a][k%3],at(l,a),at(l,b),at(r,b),at(r,a));
    }
  }
  for(const [x,z] of benches){
    const y=ground(x,z),side=Math.sign(z-servicePlan.z);
    group(x,y,z,side>0?pi:0,()=>{
      for(const a of [-1,1]){
        tube(ink,[.512*a,-.078,0],[.512*a,.431,0],.054);
        tube(ink,[.512*a,.384,-.195],[.512*a,.942,-.283],.033);
        tube(steel,[.512*a,.386,.116],[.512*a,.618,.116],.023);
        tube(steel,[.512*a,.618,.116],[.512*a,.618,-.238],.023);
      }
      for(let i=0;i<4;i++){
        box(i%2?wood:warm,0,.429,i*.115-.151,1.362,.058,.103);
        box(wood,0,.553+i*.103,-.21-i*.016,1.362,.089,.043,-.152);
      }
      box(ink,0,.381,-.033,1.141,.082,.201);
    });
  }
  for(const [x,yaw,name] of [[95.761,half,'候船棚'],[88.773,-half,'客運棧橋']]){
    const z=servicePlan.z,h=2.579,side=Math.sign(yaw);
    for(const a of [-1,1]){
      const u=z+a*.991;
      tube(ink,[x,h-.043,u],[x,vaultTop(x,u)-.083,u],.028,.026,6);
      box(brass,x,h,u,.152,.426,.069);
      box(ink,x,h+.257,u,.128,.104,.133);
    }
    box(ink,x,h,z,.137,.431,1.986);
    box(brass,x,h-.215,z,.146,.035,2.072);
    sign(name,x+side*.073,h,z,1.614,.368,yaw,night);
    sign(side>0?'往棧橋':'沿港灣步道回岸',x-side*.073,h,z,1.661,.356,-yaw,green);
    anchor(s,side>0?95.951:88.589,3.069,z,yaw);
  }
}

function routeDiagram(c,w,h,active){
  c.fillStyle='#143848';c.fillRect(-3,-3,w+6,h+6);
  c.fillStyle='#256d80';c.fillRect(w*.763,0,w*.25,h);
  c.fillStyle='#fff0ce';c.fillRect(w*.68,h*.776,w*.29,h*.071);
  c.fillStyle='#316266';c.fillRect(w*.114,h*.639,w*.563,h*.292);
  c.textAlign='center';c.textBaseline='middle';
  const text=(label,x,y,color='#fff4dd',px=25)=>{
    c.fillStyle=color;c.font='bold '+px+'px sans-serif';c.fillText(label,x*w,y*h);
  };
  text('候船動線',.5,.121,'#ffcb77',32);
  text('售票',.167,.383);text('駕駛台',.603,.383);text('候船棚',.464,.806);text('棧橋',.875,.62);
  const route=[[.367,.367],[.167,.529],[.473,.532],[.588,.667],[.719,.673],[.857,.807]];
  c.beginPath();c.lineWidth=6;
  if(!active)c.setLineDash([7,8]);
  for(const [x,y] of route)c.lineTo(x*w,y*h);
  c.strokeStyle=active?'#ffba67':'#85a6a8';c.stroke();
  for(const i of [0,1,3,5]){
    const [x,y]=route[i];
    c.beginPath();c.arc(x*w,y*h,i===3&&active?14:8,0,2*pi);
    c.fillStyle=i===0?'#fff5b2':i===3&&active?'#ff833e':'#ffeece';c.fill();
  }
  text('在此',.353,.271,'#fff5b2',19);
}
export function passageDesk(s){
  const {box,tube,sign,soft,part,art,group}=s;
  group(...ferryCounter.mount(),()=>{
    soft(blue,0,.491,.041,2.405,.981,.561,.112);
    for(let i=-12;i<=12;i++)box(i%2?turquoise:ink,i*.089,.502,.334,.042,.821,.037);
    soft(ivory,0,1.017,.033,2.524,.101,.751,.048);
    box(ink,-.704,1.218,-.051,.063,.341,.093);
    soft(ink,-.701,1.344,-.035,.562,.353,.083,.043,.154);
    box(steel,-.698,1.076,.14,.464,.023,.161);
    soft(ink,.681,1.191,.197,.46,.264,.322,.055);
    box(steel,.681,1.219,.368,.379,.069,.034);
    box(ink,.681,1.219,.392,.349,.031,.016);
    attendant(s,.012,-.034,-.419,-.108,{coat:blue,bun:true,hands:[[-.182,1.137,.423],[.236,1.113,.431]]});
    for(const x of [-.682,.682])tube(ink,[x,2.24,-.122],[x,vaultTop(...ferryCounter.world(x,-.122))-.277,-.122],.017);
    soft(ink,0,2.203,-.122,1.827,.406,.092,.047);
    sign('售票服務台',0,2.204,-.066,1.758,.378,0,night);
    for(const active of [false,true])part({channel:'ferryTicket',active},()=>{
      if(active){
        box(ivory,.681,1.403,.34,.42,.27,.016);
        sign('A 12',.68,1.411,.355,.378,.164,0,'#fff1d5',night);
      }
      sign(active?'A 12　候船':'號碼機',.418,.732,.36,.972,.283,0,active?orange:green);
    });
  });
  group(...passageChart.mount(),()=>{
    soft(ink,0,1.439,0,3.119,1.927,.183,.093);
    for(const a of [-1,1]){
      tube(steel,[a*1.139,-.032,0],[a*1.139,.547,0],.066);
      box(brass,1.512*a,1.429,.094,.061,1.72,.019);
    }
    for(const active of [false,true])part({channel:'ferryMap',active},()=>{
      art('pier-'+active,0,1.441,.1,2.949,1.787,0,448,272,(...args)=>routeDiagram(...args,active));
    });
  });
}

export function bridge(s){
  const {box,tube,sign,soft,ring,part,group,oval}=s;
  group(...helm.mount(),()=>{
    soft(ink,0,.52,.067,2.666,1.165,.644,.071);
    soft(wood,0,1.067,.103,2.769,.114,.864,.051);
    soft(blue,0,1.39,.061,2.561,.641,.391,.046,-.085);
    for(let i=-1;i<=1;i++){
      const x=i*.219-.672;
      tube(ink,[x,1.461,.252],[x,1.461,.314],.096);
      tube(ivory,[x,1.461,.314],[x,1.461,.327],.078);
      tube(0xc55e2e,[x,1.461,.329],[x+.045*i,1.528,.329],.008);
    }
    for(const x of [-.864,-.714]){
      tube(steel,[x,1.119,.398],[x,1.307,.316],.02);
      oval(x<-.75?0xc05333:ink,x,1.31,.319,.061,.049,.047);
    }
    tube(brass,[.061,1.166,.222],[.061,1.166,.529],.102);
    ring(ink,.061,1.166,.508,.316,.038);
    tube(steel,[.061,1.166,.499],[.061,1.166,.567],.094);
    for(const active of [false,true])part({channel:'rudder',active},()=>{
      for(let i=0;i<6;i++){
        const angle=i*pi/3-(active?.587:0),sn=Math.sin(angle),cs=Math.cos(angle);
        tube(wood,[.061,1.166,.511],[.061+sn*.383,1.166+cs*.383,.511],.021,.027,8);
        oval(i===0?0xf09b47:brass,.061+sn*.39,1.166+cs*.39,.511,.032,.032,.032);
      }
      sign(active?'向左轉舵':'舵輪回正',.791,1.569,.302,.763,.218,0,active?orange:green);
      // Top-down model looking towards the bow. The trailing edge swings
      // in the same direction as the rudder command.
      box(ivory,.797,1.261,.382,.397,.183,.204);
      group(.797,1.252,.483,active?-.546:0,()=>{
        box(0xef8939,0,0,.083,.047,.16,.204);
      });
    });
    for(const x of [-.784,.784])tube(steel,[x,2.157,.038],[x,vaultTop(...helm.world(x,.038))-.279,.038],.019);
    soft(ink,0,2.101,.041,1.803,.367,.096,.042);
    sign('岸上模擬駕駛台',0,2.101,.096,1.764,.329,0,night);
  });
}
