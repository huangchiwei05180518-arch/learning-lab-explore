import {beautyCounters} from './department.js';
import {till} from './fixtures.js';
import * as T from '../../vendor/three.module.js';
import {studio} from './studio.js';
import {attendant} from './people.js';
import {rampSign} from './finishes.js';
import {waitingBench,foyer,theatreWalls,auditoriumSeats,projectorBase} from './mall-plan.js';
import {mallFloor,slab} from '../mall-world.js';

const ink=0x191929,plum=0x412840,brass=0xda944c,paper=0xffebc7,velvet=0x9e2836,
  steel=0x515463,light=0xffca72,half=Math.PI/2;

// Original short-film still and two lobby posters, rendered without downloads.
function seascape(c,w,h,dusk){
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
  for(let i=0;i<14;i++)c.fillRect(w*(.576+.065*Math.sin(i*17)),h*(.768+i*.015),w*.132,1.73);
  c.fillStyle='#142842';c.fillRect(w*.21,h*.39,w*.055,h*.37);
  c.fillStyle='#f8efd7';c.fillRect(w*.217,h*.397,w*.039,h*.06);
  c.fillStyle='#15203a';c.fillRect(w*.194,h*.381,w*.088,h*.017);
  c.beginPath();c.moveTo(-2,h);c.lineTo(-2,h*.813);c.lineTo(w*.226,h*.709);c.lineTo(w*.464,h*.906);c.lineTo(w*.505,h);c.fill();
  c.fillStyle='#fff7c9';c.beginPath();c.moveTo(w*.477,h*.803);c.lineTo(w*.507,h*.726);c.lineTo(w*.507,h*.803);c.fill();
  c.fillStyle='#253349';c.fillRect(w*.469,h*.806,w*.056,3);
}
function poster(s,x,y,z,yaw,alt){
  s.group(x,y,z,yaw,()=>{
    s.soft(brass,0,0,0,.925,1.452,.087,.05);
    s.art('poster'+alt,0,0,.052,.858,1.369,0,168,266,(c,w,h)=>{
      seascape(c,w,h,alt);
      c.font='bold 26px sans-serif';c.fillStyle='#ffecd3';
      c.textAlign='center';c.fillText(alt?'岸 邊 星 光':'潮 汐 之 島',w/2,h*.181);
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
    sign('取票處',.938,.596,.321,1.209,.276,0,'#49263c');
    attendant(s,.641,0,-.638,-.18,{coat:0x713345,trim:0xffc982});
    // Thermal ticket printer and a counter-facing display.
    soft(ink,.712,1.137,.024,.556,.311,.363,.037);
    box(steel,.709,1.153,.209,.394,.044,.022);
    soft(ink,1.49,1.369,.024,.532,.364,.089,.04);
    tube(ink,[1.49,.97,0],[1.49,1.258,0],.045);
    for(const active of [false,true])part({channel:'ticket',active},()=>{
      sign(active?'取票完成':'選擇場次',1.49,1.359,.083,.471,.194,0,'#275868');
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
  rampSign(s,'商場   南口',-1.737,2.209,32.139,1.576,Math.PI,'#185c54');
  rampSign(s,'←  2F 影城    美食街  →',-1.947,2.193,32.708,2.542,0,'#185c54');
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
    const u=-4.112+side*1.518;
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
  posters.finish();
  s.finish();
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
  sign('放映機',.041,3.351,36.27,.869,.215,-half,'#29283b');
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
      const xx=-.59+a*(1.802+.074*i);
      tube(i%2?0x6b1c32:velvet,[xx,2.647,32.916],[xx,5.446,32.775],.081,.068);
    }
  }
  soft(0x110e1b,-.571,4.135,32.772,3.829,2.294,.107,.083);
  soft(0x242539,-.571,4.135,32.835,3.641,2.025,.056,.022);
  part({channel:'projector',active:false},()=>sign('放映待機',-.571,4.123,32.872,1.681,.417,0,'#232438','#a9b8c4'));
  slab(s,0x5a2838,auditoriumSeats,2.589,.097);
  for(let j=0;j<2;j++){
    const z=34.338+j*.788;
    if(j)slab(s,0x542238,[-1.44,.842,34.732,35.498],2.645,.214);
    for(let i=0;i<3;i++){
      const x=-1.042+i*.747;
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
  rampSign(s,'影 廳',-2.184,4.772,36.714,1.045);
  sign('出口',-2.142,4.796,36.544,.709,.242,Math.PI,'#145548');
  box(ink,-2.207,5.253,36.621,1.153,1.048,.122);
  box(ink,-.94,5.305,37.172,.136,1.058,1.204);
}
export function filmHall(list){
  const s=studio(list,0,0,0,48);
  const screen=studio(list);
  screen.part({channel:'projector',active:true,surface:true},()=>{
    screen.art('screen',-.571,4.135,32.872,3.609,2.021,0,512,288,(ctx,w,h)=>seascape(ctx,w,h,false),0x9bdac9);
    screen.box(0xedbd8e,-.571,3.056,32.839,3.577,.026,.039);
  });
  screen.finish();
  auditorium(s);booth(s);
  s.finish();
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
