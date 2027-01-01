import {terminalSheet} from './terminal-batches.js';
import {beautyCounters} from './department.js';
import {till} from './fixtures.js';
import * as T from '../../vendor/three.module.js';
import {studio} from './studio.js';
import {attendant} from './people.js';
import {rampSign} from './finishes.js';
import {films,screens,eastHall,wideBank,southDeck,promenade,eastDoor,linkX,pictureWalls,waitingBench,foyer,theatreWalls,auditoriumSeats,projectorBase} from './mall-plan.js';
import {mallFloor,slab} from '../mall-world.js';

const ink=0x191929,plum=0x412840,brass=0xda944c,paper=0xffebc7,velvet=0x9e2836,
  steel=0x515463,light=0xffca72,half=Math.PI/2;

// Original short-film still and two lobby posters, rendered without downloads.
function seascape(c,w,h,dusk,phase=0){
  const sky=c.createLinearGradient(0,0,0,h);
  sky.addColorStop(0,dusk?'#1c2348':'#135070');
  sky.addColorStop(.61,dusk?'#da7583':'#ffbd87');sky.addColorStop(.73,'#fcd288');
  sky.addColorStop(.74,'#39828f');sky.addColorStop(1,'#132949');
  c.fillStyle=sky;c.fillRect(-3,-3,w+6,h+6);
  c.fillStyle='#fff7d8';
  for(let i=0;i<64;i++)c.fillRect((i*67)%w,(i*i*37)%Math.floor(h*.44),1.4,1.4);
  c.beginPath();c.arc(w*.674,h*.429,Math.min(w,h)*.156,0,Math.PI*2);c.fill();
  for(let j=0;j<3;j++){
    c.beginPath();c.moveTo(-2,h*.8);
    for(let i=0;i<=20;i++){
      const t=i/20;
      c.lineTo(t*(w+2),h*(.588+.052*j-.133*Math.abs(Math.sin(t*5.38+j*.613))*Math.abs(.6-t)*2-.027*Math.cos(i*3.37+j)));
    }
    c.lineTo(w+2,h*.752);c.lineTo(-2,h*.752);
    c.fillStyle=['#91617a','#4d526f','#243a54'][j];c.fill();
  }
  c.fillStyle='#ffe6a4';
  for(let i=0;i<14;i++)c.fillRect(w*(.576+.065*Math.sin(i*17+phase*13)),h*(.768+i*.015),w*.132,1.73);
  c.fillStyle='#142842';c.fillRect(w*.21,h*.39,w*.055,h*.37);
  c.fillStyle='#f8efd7';c.fillRect(w*.217,h*.397,w*.039,h*.06);
  c.fillStyle='#15203a';c.fillRect(w*.194,h*.381,w*.088,h*.017);
  c.beginPath();c.moveTo(-2,h);c.lineTo(-2,h*.813);c.lineTo(w*.226,h*.709);c.lineTo(w*.464,h*.906);c.lineTo(w*.505,h);c.fill();
  const pulse=Math.sin(phase*Math.PI*3);
  if(phase){
    const ray=c.createLinearGradient(.223*w,0,w,0);
    ray.addColorStop(0,'rgba(255,243,188,.86)');ray.addColorStop(1,'rgba(255,212,139,0)');
    c.fillStyle=ray;c.beginPath();c.moveTo(w*.236,h*.42);c.lineTo(w,h*(.14+.31*pulse));c.lineTo(w,h*(.394+.31*pulse));c.fill();
  }
  c.save();c.translate(w*.458*phase,h*.014*Math.sin(phase*36));
  c.fillStyle='#fff7c9';c.beginPath();c.moveTo(w*.477,h*.803);c.lineTo(w*.507,h*.726);c.lineTo(w*.507,h*.803);c.fill();
  c.fillStyle='#253349';c.fillRect(w*.469,h*.806,w*.056,3);c.restore();
}
function poster(s,x,y,z,yaw,alt){
  s.group(x,y,z,yaw,()=>{
    s.soft(brass,0,0,0,.925,1.452,.087,.05);
    s.art('poster'+alt,0,0,.052,.858,1.369,0,168,266,(c,w,h)=>{
      if(alt)railway(c,w,h,.52);else seascape(c,w,h,false,.33);
      c.fillStyle='#162d42';c.fillRect(-3,0,w+6,h*.24);
      c.font='bold 25px sans-serif';c.fillStyle='#ffecd3';
      c.textAlign='center';c.fillText(films[Number(alt)],w/2,h*.16,w*.92);
      c.font='bold 14px sans-serif';c.fillText('島 嶼 電 影 院',w/2,h*.946);
    },alt?0x465a8b:0xff9468);
  });
}
function concessions(s){
  const {box,soft,group,sign,tube,oval,part}=s;
  group(...till.mount(),()=>{
    box(plum,0,.455,0,3.752,.91,.555);
    for(let i=-15;i<=15;i++)box(0x714336,.121*i,.462,.288,.063,.866,.026);
    soft(0xbb7d50,0,.932,0,3.784,.106,.612,.038);
    box(brass,0,.816,.306,3.722,.034,.03);
    box(0x453045,0,1.23,-1.057,3.825,2.442,.085);
    sign('售 票',.898,2.019,-.991,1.346,.362,0,'#602c41');
    sign('爆 米 花',-.911,2.019,-.991,1.431,.366,0,'#602c41');
    sign('取票處',1.045,.758,.339,.78,.188,0,'#49263c');
    attendant(s,.641,0,-.638,-.18,{coat:0x713345,trim:0xffc982});
    // Thermal ticket printer and a counter-facing display.
    soft(ink,.712,1.137,.024,.556,.311,.363,.037);
    box(steel,.709,1.153,.209,.394,.044,.022);
    soft(ink,1.41,1.369,.024,.532,.364,.089,.04);
    tube(ink,[1.41,.97,0],[1.41,1.258,0],.045);
    for(const active of [false,true])part({channel:'ticket',active},()=>{
      sign(active?'取票完成':'選擇場次',1.41,1.359,.083,.471,.194,0,'#275868');
      if(active){
        box(paper,.711,1.104,.311,.338,.035,.219,.275);
        for(let i=0;i<11;i++)box(i%3===1?steel:ink,.59+i*.013,1.116,.369,.006,.011,.069,.25);
      }
    });
    // Popper, kettle, serving scoop and striped cartons.
    soft(velvet,-.984,1.114,0,.996,.244,.469,.061);
    soft(velvet,-.984,1.731,0,.996,.121,.474,.044);
    for(const dx of [-.461,.461])for(const z of [-.193,.193])box(brass,-.984+dx,1.429,z,.029,.491,.026);
    tube(steel,[-.974,1.511,-.093],[-.974,1.645,-.093],.112,.185,12);
    for(let i=0;i<36;i++)oval(i%3?0xffde94:0xffefc0,-1.366+i%9*.098,1.25+.038*Math.floor(i/9),-.09+.051*(i%6),.064,.052,.059);
    for(const x of [-.224,-1.628]){
      tube(paper,[x,.979,.081],[x,1.243,.081],.084,.122);
      for(let i=-1;i<=1;i++)box(velvet,x+i*.058,1.119,.182,.024,.219,.018,.12);
    }
    part({channel:'corn',active:true},()=>{
      for(let i=0;i<12;i++)oval(i%3?0xffdc88:0xffefcc,-.222+.087*Math.cos(i*2.36),1.244+.01*(i%4),.08+.079*Math.sin(i*2.36),.043,.049,.044);
    });
  });
}
function southHall(s){
  const {box,soft,sign}=s;
  slab(s,0xdac8aa,[-5.595,1.507,32.44,37.454],0,.093);
  // Continue the concourse paving and the floor guide to the stairs.
  for(const x of [-2.644,-1.367])box(brass,x,.121,34.92,.034,.017,4.77);
  for(let i=0;i<4;i++){
    const x=-2.006,z=33.012+i*1.219;
    box(0x24605c,x,.119,z,.392,.013,.392,0,Math.PI/4);
    box(0xffe4a2,x,.128,z,.216,.009,.216,0,Math.PI/4);
  }
  // A waiting bench faces the mall entrance. It has no ticket equipment.
  const [l,r,n,f]=waitingBench,x=(l+r)/2,z=(n+f)/2;
  box(0x2b5453,x,.436,z,r-l,.139,f-n);
  for(let i=0;i<3;i++){
    const v=n+.362+i*.69;
    soft(0x357670,x-.037,.574,v,.596,.126,.658,.046);
    soft(0x285057,r-.085,.817,v,.151,.63,.656,.052,0,0,-.117);
    for(const u of [l+.089,r-.115])box(0x79533b,u,.244,v,.057,.308,.433);
  }
  for(const v of [n+.026,f-.026])box(brass,x,.707,v,.581,.064,.047);
  for(const v of [33.416,35.056,36.597])box(0xfff0ca,-1.587,2.348,v,1.747,.043,.169);
  rampSign(s,'商場   南口',-1.991,2.151,33.58,1.514,Math.PI,'#185c54');
  rampSign(s,'←  2F 影城    美食街  →',-1.947,2.151,33.748,2.341,0,'#185c54');
  s.group(1.431,1.712,35.715,-half,()=>{
    soft(ink,0,0,0,1.601,1.476,.064,.054);
    sign('樓 層 指 南',0,.495,.044,1.286,.276,0,'#155f59');
    sign('2F  童書・家居・影城',0,.033,.044,1.419,.264,0,'#55314b');
    sign('1F   百貨・書店・餐飲',0,-.391,.044,1.434,.249,0,'#185c54');
  });
}

function skyLobby(s,posters){
  const {box,tube,ring,sign}=s;
  const [l,r,n,f]=foyer;
  slab(s,plum,[l+.131,r,n+.114,f-.151],2.551,.021);
  slab(s,plum,[r,-6.913,n+.114,f-.151],2.551,.021);
  // The runner turns twice. Its continuous edge meets the stair landing and
  // never crosses the opening of the stairs or the lift shaft.
  box(velvet,-8.537,2.578,35.643,4.141,.01,1.24);
  box(velvet,-6.382,2.575,36.229,1.032,.012,2.383);
  box(velvet,-4.212,2.57,37.171,4.419,.014,.634);
  for(const d of [-1,1]){
    box(brass,-8.764,2.586,35.64+d*.537,3.654,.008,.035);
    box(brass,-4.252,2.582,37.171+d*.278,4.328,.008,.024);
  }
  concessions(s);
  poster(posters,-9.695,4.369,34.613,0,false);
  poster(posters,-8.713,4.369,34.613,0,true);
  // Concentric shades set the box office apart from the bookshop next door.
  const [cx,,cz]=till.mount();
  for(const [y,radius] of [[5.362,.993],[5.442,1.157],[5.524,1.324]]){
    ring(brass,cx,y,cz-.456,radius,.034,half);
    ring(0xffedb5,cx,y-.043,cz-.456,radius-.018,.018,half);
  }
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,x=cx+1.236*Math.cos(a),z=cz-.456+1.236*Math.sin(a);
    tube(ink,[x,5.486,z],[x,5.853,z],.015,.015,5);
  }
  // A high suspended arch frames the walk in both directions. All low
  // columns sit on top of an existing rail, outside the walking area.
  const archX=-7.333,centre=35.612;
  for(let i=0;i<12;i++){
    const point=j=>[archX,4.776+.784*Math.sin(j*Math.PI/12),centre-.768*Math.cos(j*Math.PI/12)];
    tube(i%2?brass:paper,point(i),point(i+1),.063,.063,6);
  }
  for(const z of [34.849,36.38])tube(brass,[archX,4.776,z],[archX,5.835,z],.027,.027,6);
  rampSign(s,'二樓影城',archX,4.982,35.618,1.373,half,'#67283b');
  rampSign(s,'影廳  →',archX-.022,4.982,35.618,1.373,-half,'#67283b');
  // Filmstrip in the upper bridge soffit and portraits on the landing wall.
  box(ink,-4.017,5.573,37.194,4.097,.066,.787);
  for(let i=0;i<11;i++){
    for(const z of [36.872,37.496])box(light,-5.841+i*.366,5.532,z,.149,.019,.079);
    if(i%2===0)box(0xffe3a2,-5.841+i*.366,5.532,37.19,.41,.019,.361);
  }
  for(const side of [-1,1]){
    const u=-4.148+side*1.477;
    box(plum,u,4.155,37.725,.298,2.91,.081);
    for(const d of [-1,1])box(brass,u+d*.087,4.097,37.675,.027,2.864,.028);
  }
  sign('2F',-4.031,4.066,37.705,.511,.318,Math.PI,'#412840');
}

export function lobby(list){
  const s=studio(list,0,0,0,43),posters=studio(list);
  mallFloor(list,'south',[-5.566,1.566,32.442,37.404],.102,'#e6d2b6','#b8a690',[
    [1.026,35.62,.987,2.302],[-3.917,34.824,1.67,2.784]],.992);
  southHall(s);
  beautyCounters(s);
  skyLobby(s,posters);
  posters.finish(terminalSheet);
  s.finish(terminalSheet);
}

function booth(s){
  const {box,soft,tube,ring,sign,part}=s;
  // Wall with a real, sighted projection port in place of an opaque box.
  slab(s,ink,[-1.007,1.515,35.593,35.739],2.55,1.705);
  slab(s,ink,[-1.007,1.515,35.593,35.739],4.973,.847);
  slab(s,ink,[-1.007,.238,35.593,35.739],4.255,.72);
  slab(s,ink,[1.026,1.515,35.593,35.739],4.255,.72);
  rampSign(s,'放映室  →',-.961,4.81,37.165,1.179,-half,'#43304b');
  slab(s,0x413342,projectorBase,2.55,1.025);
  box(0x996443,.798,3.601,36.719,1.371,.091,1.939);
  // A lens barrel projecting out of the housing, removable air intakes,
  // lit status display, feet, adjustment wheels and cable loom.
  for(const z of [36.125,36.737])for(const x of [.443,.887]){
    tube(ink,[x,3.645,z],[x,3.749,z],.062);
    ring(brass,x,3.693,z,.064,.011,half);
  }
  soft(0x272638,.661,4.031,36.425,.794,.629,.884,.087);
  soft(steel,.661,4.236,36.423,.849,.452,.912,.124);
  soft(0x383747,.655,4.44,36.461,.582,.148,.718,.051);
  for(let i=0;i<3;i++){
    tube(i%2?brass:ink,[.652,4.387,35.998-i*.088],[.652,4.387,35.916-i*.088],.198-i*.007,.198-i*.007,20);
  }
  for(const d of [.015,.059,.102])tube(0x282c38,[.783+d,3.913,36.847],[.782+d,3.673,37.08],.012);
  for(const x of [.511,.815])tube(0x808597,[x,4.489,36.353],[x,4.562,36.353],.046);
  box(0x3e454c,.66,4.479,36.353,.379,.035,.128);
  box(ink,.242,4.135,36.399,.072,.352,.722);
  for(let i=0;i<6;i++)box(0x90929b,.203,4.026+i*.04,36.291,.036,.012,.389);
  tube(ink,[.652,4.387,36.047],[.652,4.387,35.664],.185,.149,16);
  sign('數位放映',.199,4.134,36.621,.291,.085,-half,'#18313c','#9de5d7');
  for(const z of [36.276,36.512,36.748])tube(0xe89254,[.253,3.837,z],[.215,3.837,z],.023);
  tube(0x9cc9da,[.652,4.387,35.676],[.652,4.387,35.606],.121,.121,16);
  // A separate film reel exhibit next to the modern projector.
  tube(steel,[.746,3.921,37.392],[.547,3.921,37.392],.236,.236,16);
  ring(brass,.537,3.921,37.392,.217,.015,0,half);
  for(let i=0;i<5;i++){
    const a=i*Math.PI*.4,y=3.921+.126*Math.cos(a),z=37.392+.126*Math.sin(a);
    tube(ink,[.554,y,z],[.531,y,z],.056);
  }
  sign('放映機',.041,3.465,36.618,.625,.166,-half,'#29283b');
  soft(ink,.326,3.836,37.033,.268,.449,.313,.045);
  for(let i=0;i<3;i++)tube(0x939ca6,[.196,3.763,36.949+i*.079],[.175,3.763,36.949+i*.079],.023);
  part({channel:'projector',active:true},()=>{
    sign('放映中',.178,3.922,37.028,.253,.112,-half,'#10493d','#d1f9bb');
    tube(0x63d8a0,[.193,3.843,36.966],[.176,3.843,36.966],.019);
    tube(0xfff3cf,[.652,4.386,35.604],[.652,4.386,35.583],.109);
  });
  part({channel:'projector',active:false},()=>sign('待機',.177,3.922,37.028,.253,.112,-half,'#572a3f','#ffcfa8'));
  // On the turn back from the projector, trace the wall to the open
  // passage. No surface crosses the projection port or the aisle.
  box(light,-.175,5.382,36.851,.626,.071,1.218);
  box(0x443246,-.339,4.013,37.731,1.31,2.74,.033);
  for(const edge of [3.351,4.881])box(brass,-.35,edge,37.706,1.303,.032,.023);
  for(let i=0;i<7;i++)box(0x705464,-.91+.183*i,3.009,37.701,.045,.552,.035);
  box(ink,-.402,4.209,37.686,.843,.365,.039);
  sign('出口',-.365,4.211,37.65,.562,.203,Math.PI,'#145548');
  for(const d of [-1,1])box(light,-.732,4.21+d*.041,37.641,.121,.022,.019,0,0,d*.713);
  box(light,-.996,3.56,37.723,.026,1.91,.032);
}
function auditorium(s){
  const {box,tube,soft,part,sign,group}=s;
  for(const wall of theatreWalls.slice(0,-1))slab(s,ink,wall,2.55,3.349);
  box(ink,-.526,5.618,34.601,4.529,.166,4.012);
  box(0x261d32,-.607,2.567,34.616,4.269,.036,3.944);
  for(let i=0;i<8;i++){
    const x=-2.495+i*.523;
    box(0x32283e,x,5.465,34.563,.411,.128,3.682);
  }
  for(const a of [-1,1]){
    const x=a<0?-2.679:1.425;
    for(let i=0;i<5;i++){
      const z=33.077+i*.711;
      soft(i%2?0x583048:0x43263d,x,3.973,z,.637,2.279,.055,.051,0,half);
      box(0xeb994c,x-a*.038,2.781,z,.035,.043,.437);
    }
    for(let i=0;i<4;i++){
      const xx=-.59+a*(1.874+.058*i);
      tube(i%2?0x6b1c32:velvet,[xx,2.647,32.806],[xx,5.446,32.775],.053,.047);
    }
  }
  soft(0x110e1b,-.571,4.135,32.772,3.829,2.294,.107,.083);
  soft(0x242539,-.571,4.135,32.835,3.641,2.025,.056,.022);
  part({channel:'projector',active:false},()=>sign('放映待機',-.571,4.123,32.872,1.681,.417,0,'#232438','#a9b8c4'));
  slab(s,0x5a2838,auditoriumSeats,2.589,.097);
  for(let j=0;j<2;j++){
    const [x0,z0,pitch,spacing]=screens[0].seat,z=z0+j*spacing;
    if(j)slab(s,0x542238,[-1.44,.842,34.732,35.498],2.645,.214);
    for(let i=0;i<3;i++){
      const x=x0+i*pitch;
      group(x,2.687+j*.168,z,0,()=>{
        box(ink,0,.137,.03,.333,.279,.403);
        soft(velvet,0,.316,-.021,.563,.163,.522,.073);
        soft(0x621c32,0,.574,.237,.617,.894,.177,.113,.123);
        soft(0xb63a4b,0,.646,.169,.561,.666,.157,.109,.123);
        soft(0x92243a,0,.881,.124,.47,.19,.089,.061,.121);
        for(const a of [-1,1]){
          box(ink,a*.31,.326,.043,.074,.412,.481);
          soft(0x6a2635,a*.31,.534,.028,.096,.095,.498,.045);
        }
      });
    }
    box(0xeba464,-1.448,2.64+j*.151,z,.036,.036,.486);
  }
  // The return turn faces this acoustic panel before the exit comes
  // into view. A low, continuous brass rail leads around the jamb.
  box(0x472c40,-1.02,4.051,36.082,.022,2.422,.886);
  for(const z of [35.76,35.922,36.084,36.246,36.408])
    box(0x704053,-1.041,4.085,z,.021,2.123,.062);
  box(brass,-1.061,3.534,36.096,.022,.033,.98);
  box(brass,-1.353,3.534,36.543,.598,.033,.027);
  for(const d of [-1,1])box(light,-1.061,4.149+d*.071,36.177,.022,.035,.213,d*.738);
  // An amber reveal stays in sight as visitors turn out of the booth.
  for(const x of [-2.719,-1.666]){
    box(brass,x,3.636,36.651,.039,2.112,.128);
    box(light,x,3.635,36.724,.021,2.031,.018);
    box(light,x,3.635,36.574,.021,2.031,.018);
  }
  box(0x96573d,-2.192,2.564,36.612,1.041,.017,.428);
  rampSign(s,'1 廳',-2.184,4.772,36.714,1.045,0,'#7f2d32');
  sign('出口',-2.142,4.796,36.544,.709,.242,Math.PI,'#145548');
  box(ink,-2.207,5.253,36.621,1.153,1.048,.122);
  box(ink,-.94,5.305,37.172,.136,1.058,1.204);
}
export function filmHall(list){
  const s=studio(list,0,0,0,48);
  display(list,0);
  s.part({channel:'projector',active:true},()=>s.box(0xedbd8e,-.571,3.056,32.839,3.577,.026,.039));
  auditorium(s);booth(s);
  s.finish(terminalSheet);
  const geometry=new T.BufferGeometry();
  const source=[.652,4.386,35.585];
  const edge=[[-2.365,3.124,32.885],[1.214,3.124,32.885],[1.214,5.127,32.885],[-2.365,5.127,32.885]];
  const triangles=edge.flatMap((v,i)=>[...source,...v,...edge[(i+1)%4]]);
  geometry.setAttribute('position',new T.Float32BufferAttribute(triangles,3));
  geometry.computeVertexNormals();
  const beam=new T.Mesh(geometry,new T.MeshBasicMaterial({color:0xe7efff,transparent:true,
    opacity:.056,depthWrite:false,side:T.DoubleSide}));
  Object.assign(beam.userData,{architecture:'part',channel:'projector',active:true});
  list.push(beam);
}

// A second original short. A single shot sees rain clear over a valley,
// a train pass through the shafts of light, then the mountains reappear.
function railway(c,w,h,t){
  c.save();c.scale(w/320,h/180);
  const sky=c.createLinearGradient(0,0,0,163);
  sky.addColorStop(0,'#406386');sky.addColorStop(.59,'#b4d7d0');sky.addColorStop(1,'#ffe4a2');
  c.fillStyle=sky;c.fillRect(-4,-4,329,190);
  const rect=(fill,...args)=>{c.fillStyle=fill;c.fillRect(...args);};
  function arc(fill,x,y,r){
    c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  }
  arc('#ffedb6',216,66-25*t,19);
  for(let i=0;i<3;i++){
    const x=-36+i*161+62*t,y=28+21*i;
    for(let j=0;j<5;j++)arc('#e6efdf',x+17*j,y-4*Math.sin(j),9+4*Math.sin(j));
    rect('#e6efdf',x-7,y+3,79,5);
  }
  for(let i=0;i<4;i++){
    c.beginPath();c.moveTo(-5,188);
    for(let x=-5;x<330;x+=5)c.lineTo(x,91+16*i+17*Math.cos(.035*x+2*i)+4*Math.sin(.14*x+i));
    c.lineTo(330,188);c.fillStyle=['#6a8fa1','#457389','#347073','#1b4959'][i];c.fill();
  }
  for(let x=-3;x<338;x+=38){
    rect('#152f46',x,115,5,68);rect('#ad7b5a',x,115,1.5,68);
    c.lineWidth=7;c.strokeStyle='#22364a';c.beginPath();c.arc(x+21,142,19,Math.PI,2*Math.PI);c.stroke();
  }
  rect('#1b3141',-3,112,330,9);rect('#f4c276',-3,112,330,2);
  for(let j=0;j<3;j++){
    const x=371-522*t+45*j;
    rect('#9b4235',x,96,43,15);rect('#ffe2aa',x+2,96,41,2);
    rect('#e98e45',x,107,43,2);rect('#422635',x+3,110,37,2);
    for(let k=0;k<6;k++)rect(k%3?'#ffd985':'#fff0c2',x+3+k*6.5,100,4,5);
    if(!j){rect('#fff5bf',x,104,3,3);rect('#263c45',x,99,5,5);}
  }
  if(t<.46){
    c.globalAlpha=Math.max(0,.77-1.7*t);
    for(let i=0;i<86;i++)rect('#ffffff',(i*97)%319,(i*71+1301*t)%178,.85,6.6);
    c.globalAlpha=1;
  }
  for(let i=0;i<24;i++)arc('#0c3140',i*15,181-(i%4)*3-9*Math.cos(.49*i),11);
  c.restore();
}

// One cropped RGB5_A1 map per screen. The same data and UVs work in the
// WebGL and software renderers. No MP4, renderer instance or off-site stream.
const paintFrame=(index,c,w,h,t)=>index?railway(c,w,h,t):seascape(c,w,h,false,t);
const frameW=320,frameH=180;
function display(list,index){
  const s=studio(list),[x,y,z,w,h]=screens[index].screen;
  s.part({film:index+1,surface:true,...(index?{}:{channel:'projector',active:true})},()=>{
    s.art('screen',x,y,z,w,h,0,frameW,frameH,(c,w,h)=>paintFrame(index,c,w,h,index?.52:0),0x9bdac9);
  });
  s.finish();
}

// The two stills have equal UVs. Exchange the existing textures on ticket
// issue or return, including after a room reload. Never retain a mesh in the
// ticket or allocate another poster. Playback updates just the chosen still.
export function project(model,state){
  const {swapped,index,film=index,ctx,phase}=state;
  if(swapped!=null){
    if(swapped===!!model.userData.swapped)return;
    const [a,b]=[1,2].map(n=>model.children.find(m=>m.userData.film===n)?.material);
    if(!a?.map||!b?.map)return;
    [a.map,b.map]=[b.map,a.map];
    model.userData.swapped=swapped;
    return;
  }
  const panel=model.children.find(m=>m.userData.film===index+1);
  const tex=panel?.material.map;
  if(!tex||!ctx)return;
  const {data,width,height}=tex.image;
  if(ctx.canvas.width!==width||ctx.canvas.height!==height){
    ctx.canvas.width=width;ctx.canvas.height=height;
  }
  ctx.save();ctx.translate((width-frameW)/2,(height-frameH)/2);
  paintFrame(film,ctx,frameW,frameH,phase??(film?.52:0));ctx.restore();
  const rgba=ctx.getImageData(0,0,width,height).data;
  for(let i=0,j=height-1;j>=0;j--){
    for(let k=width*j,end=k+width;k<end;k++,i+=4)
      data[k]=(rgba[i]>>3)<<11|(rgba[i+1]>>3)<<6|(rgba[i+2]>>3)<<1|1;
  }
  tex.needsUpdate=true;
}

function transferGallery(s){
  const {box,sign}=s,[l,r,n,f]=southDeck,mid=(l+r)/2,len=r-l;
  // Alternating pools of blue light and warm window bays give the floor
  // a second direction cue. No obstruction along the entire return path.
  slab(s,0x253349,southDeck,2.55,.023);
  for(const z of [n+.204,f-.4]){
    box(brass,mid,2.584,z,len,.009,.03);
    box(0x8bd0cb,mid,2.584,z+.042,len,.009,.02);
  }
  for(let i=0;i<13;i++){
    const x=l+.712+1.277*i;
    box(0x442f34,x,5.624,promenade,1.194,.103,1.65);
    box(0xffd59c,x,5.561,promenade,.867,.033,.068);
    if(i>2&&i<9)for(const a of [-1,1])
      box(0x99d2d7,x,2.588,promenade+a*.096,.289,.011,.087,0,a*.69);
  }
  for(const [u,v,b,d] of pictureWalls.slice(0,2)){
    if(v-u<1)slab(s,0x51343b,[u,v,b,d],2.55,3.28);
    else slab(s,0x245965,[u,v,b,d],2.55,.749);
  }
  // Coat the end wall on the inside as well as the stone exterior.
  slab(s,0x184654,pictureWalls[2],2.55,3.24);
  for(const side of [-1,1]){
    const end=r-.192,v=promenade+side*.486;
    box(brass,end,4.057,v,.043,2.829,.064);
    box(0xffdead,end,4.209,v,.074,1.36,.026);
  }
  // From the stairs the visitor faces south; the east screening room
  // is on their left. The opposite face has a solid brass back.
  for(const dir of [-1,1])box(brass,linkX+dir*.482,5.032,f-.244,.041,1.395,.035);
  rampSign(s,'← 2 廳',linkX,4.209,f-.263,1.259,Math.PI,'#0d4651');
  // A second window over the café looks up the real glass vault.
  const [a,b,z0,z1]=pictureWalls[3],x=(a+b)*.5;
  slab(s,0x214243,pictureWalls[3],2.55,.67);
  s.pane(x,4.527,(z0+z1)/2,b-a,2.605);
  for(let i=0;i<=4;i++)box(brass,a+i*(b-a)/4,4.517,z1,.041,2.584,.067);
  box(brass,x,3.228,z1,b-a,.048,.061);
  for(const [x,z,w,bg,text,yaw] of [
    [3.149,37.938,2.071,'#0e4756','← 1 廳　2 廳 →',0],
    [eastDoor,n+.047,.738,'#07546a','2 廳',0],
    [eastDoor,37.691,1.18,'#135645','出口',Math.PI],
    [8.164,37.971,2.89,'#125365','2 廳　藍座・三排',0],
    [-3.971,37.945,2.427,'#472844','1 廳　紅座・兩排',0]
  ])rampSign(s,text,x,4.751,z,w,yaw,bg);
  // The two faces share a backing but always read from their own side.
  for(const [x,label,back]of [[.12,'2 廳 ↑','樓梯・1 廳'],[3.562,'前方左轉','回售票廳'],[7.071,'← 2 廳','售票廳 ↑']]){
    box(brass,x,4.945,promenade,.067,.424,1.146);
    for(const dir of [1,-1]){
      sign(dir>0?back:label,x+dir*.036,4.945,promenade,1.089,.36,dir*half,'#104e59');
      box(brass,x,5.429,promenade+dir*.49,.033,.53,.042);
    }
  }
  // Recessed blue aisle lights continue up to the door, clear of the floor.
  for(const side of [-1,1]){
    const x=eastDoor+side*.622;
    box(brass,x,3.658,n+.033,.061,2.173,.083);
    box(0xade2e5,x,3.648,n+.085,.032,2.054,.018);
  }
  box(ink,eastDoor,5.375,n-.087,1.257,1.584,.173);
  box(0x228f96,eastDoor,2.578,n,1.087,.018,.322);
}

export function wideHouse(list){
  const s=studio(list,0,0,0,34);
  const {box,soft,tube}=s,[l,r,n,b]=eastHall;
  const {seat,screen}=screens[1],[sx,sy,sz,sw,sh]=screen;
  // Acoustic box. Its back wall and door are shared with the gallery.
  for(const a of pictureWalls.slice(4))slab(s,0x142333,a,2.55,3.598);
  slab(s,0x22263b,eastHall,2.55,.022);
  const step=(r-l)/14;
  const rise=i=>6.12+1.823*Math.sin(i*Math.PI/14);
  for(let i=0;i<14;i++){
    const x=l+step*(i+.5),y=rise(i),u=rise(i+1),angle=Math.atan2(u-y,step);
    box(i%2?0x27334a:0x172438,x,(u+y)/2,(n+b)/2,Math.hypot(u-y,step)+.01,.146,b-n,0,0,angle);
    for(const z of [n+.066,b-.066]){
      box(ink,x,5.958+(Math.max(y,u)-5.958)/2,z,step+.008,Math.max(y,u)-5.958,.098);
      if(i>0&&i<13)box(0x7eadae,x,(u+y)/2-.103,z+(z<35?.224:-.224),.382,.022,.064,0,0,angle);
    }
  }
  for(const side of [-1,1]){
    const x=side<0?l+.214:r-.23;
    for(let i=0;i<7;i++){
      const z=33.139+i*.66;
      box(i%2?0x194453:0x225265,x,4.119,z,.077,2.82,.563,0,side*.08);
      box(0x76cbce,x-side*.046,2.792,z,.024,.027,.407);
      if(i%2===1){
        box(ink,x-side*.094,4.976,z,.142,.369,.303,0,0,-side*.173);
        tube(0x434c54,[x-side*.135,4.965,z],[x-side*.184,4.965,z],.098,.098,8);
      }
    }
  }
  // Back projector in a baffle. Keep the silver lip off the image.
  box(ink,sx,6.161,b-.274,.118,1.732,.246);
  box(steel,sx,5.242,b-.289,.724,.353,.364);
  tube(ink,[sx,5.238,b-.438],[sx,5.238,b-.599],.102,.119,12);
  tube(0xc3f7fe,[sx,5.238,b-.599],[sx,5.238,b-.612],.071);
  box(ink,sx,sy,sz-.144,sw+.372,sh+.301,.233);
  box(0x87c4c5,sx,sy-sh*.5-.032,sz-.026,sw,.029,.054);
  const [x0,z0,dx,dz,columns,rows]=seat;
  for(let j=0;j<rows;j++){
    const z=z0+dz*j,h=2.638+j*.192;
    slab(s,0x192b44,[wideBank[0],wideBank[1],z-.348,z+.385],2.571,h-2.571);
    box(0xf3ae5e,wideBank[0]-.009,h-.033,z,.021,.037,.586);
    for(let i=0;i<columns;i++){
      const x=x0+dx*i;
      box(ink,x,h+.179,z,.499,.369,.525);
      soft(0x178099,x,h+.422,z,.751,.176,.598,.071);
      soft(0x144360,x,h+.743,z+.258,.761,1.071,.164,.103,.113);
      soft(0x1c647b,x,h+.794,z+.152,.688,.807,.139,.113,.113);
      soft(0x267b8f,x,h+1.073,z+.081,.552,.252,.098,.074,.118);
      for(const side of [-1,1]){
        const u=x+side*.402;
        box(0x172436,u,h+.392,z+.01,.094,.412,.572);
        box(0xa9653d,u,h+.602,z+.014,.111,.041,.568);
      }
    }
  }
  transferGallery(s);
  s.finish(terminalSheet);
  display(list,1);
}
