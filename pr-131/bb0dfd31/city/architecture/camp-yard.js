// The six stations are a civilian training exercise. No separate scene or
// second learning catalogue: these fittings release with the parade ground.
import {post} from '../camp-exhibition.js?v=city-camp-indoors-1';
import {centre} from './camp-post.js';
import {attendant} from './people.js';
import {quarters,slab} from './camp-shell.js';
import {studio} from './studio.js';
import {lawn,paving} from '../ground-finish.js';

const pi=Math.PI, night=0x1e3640, steel=0x486368, rail=0xa9b9b5, white=0xfff3d3,
  timber=0x995639, oak=0xd39155, mint=0x4b9787, gold=0xf7b539, ink='#154a49';
const {top:z0,spine,ops,dorm}=post;
const floor=(s,box,col,y=.033)=>slab(s,box,col,y,.023);

function lamp(s,x,z){
  s.box(night,x,2.735,z,1.48,.074,.263);
  s.box(white,x,2.68,z,1.344,.06,.191);
  for(const a of [-1,1])s.box(steel,x+a*.53,2.856,z,.019,.276,.028);
  s.lit(()=>{s.box(0xffefa8,x,2.64,z,1.34,.024,.198);s.pool(0xd48b5b,x,.1,z,1.62,2.41);});
}

function paths(s){
  const {box,tube}=s, [a,b,n,f]=post.bounds;
  // A continuous threshold between the two existing rear gardens. No
  // surface runs through the air over the operating area of the airport.
  floor(s,post.bounds,lawn,-.022);
  floor(s,post.yard,paving,.028);
  floor(s,[a+.47,b-.47,n+.21,n+.945],paving);
  floor(s,[a+.47,b-.47,n+10.485,n+11.61],paving);
  floor(s,[-.199,2.199,n-.27,n+1.18],paving,.044);
  floor(s,[7.95,10.42,n+10.41,n+13.53],paving,.047);
  for(const edge of post.rails){
    slab(s,edge,0xb4906c,.39,.79);
    slab(s,edge,steel,.812,.085,-.031);
    slab(s,edge,0x51735d,.984,.261,.002);
  }
  for(const tree of post.trees){
    const [x,z]=centre(tree);
    tube(timber,[x,0,z],[x,2.05,z],.172,.077,6);
    s.oval(0x385f52,x,2.212,z,.78,1.047,.68);
    s.oval(0x7c9b63,x+.1,2.948,z,.69,.725,.69);
    s.oval(0x8cab60,x-.56,2.074,z,.48,.486,.59);
  }
  // Planted windbreak outside the low perimeter wall. The windows
  // reveal the same tree line as a look back across the track.
  for(const [x,z,angle,count] of [[1,f+2,pi,13],[a-1.8,z0+11.1,pi/2,10],[b+1.8,z0+11.1,-pi/2,10]]){
    s.group(x,0,z,angle,()=>{
      for(let i=0;i<count;i++){
        const u=(i-(count-1)/2)*2.5,h=2.3+.56*Math.sin(i*1.63)+.91*Math.cos(i*3.15);
        s.tube(0x816141,[u,-.22,-.4],[u,h*.86,-.4],.122,.074,5);
        s.tube(i%2?0x477764:0x628166,[u,.92,-.4],[u,h+1.84,-.4],1.24,.096,7);
        s.tube(i%3?0x77915e:0x789b73,[u+.64,.27,.41],[u+.64,h*.55+.66,.41],.869,.198,6);
      }
      box(0x87a178,0,-.11,-1.7,count*2.7,.16,6.2);
    });
  }
  // A rally stripe across both real doorways and a second lane to the start.
  box(mint,1,.054,spine,8.14,.019,.121);
  for(const a of [-1,1]){
    for(const sign of [-1,1])
      box(mint,1+a*3.21,.063,spine+sign*.12,.467,.021,.086,0,a*sign*.599);
  }
  box(gold,1,.069,z0+5.81,.138,.023,11.931);
  for(const x of [.48,1,1.52])for(const i of [0,1,2])
    box(white,x,.055,z0+1.7+.94*i,.355,.022,.321);
  const [x,z]=centre(post.mast);
  slab(s,post.mast,steel,.115,.22);
  tube(rail,[x,.14,z],[x,5.435,z],.077,.044);
  s.oval(gold,x,5.424,z,.101,.101,.101);
  box(mint,x-.657,4.88,z,1.292,.69,.053);
  box(gold,x-.14,4.88,z,.175,.694,.056);
  for(const a of [-1,1])box(white,x-.761,4.881,z+a*.034,.333,.327,.028,0,0,.785);
  // The two timber casings are readable looking either way through the gap.
  for(const foot of post.pointers){
    const [x,z]=centre(foot),side=x<1?-1:1;
    const yaw=side<0?-.228:.228;
    s.group(x,0,z,yaw,()=>{
      box(night,0,.98,0,.091,1.91,.094);
      box(night,0,1.813,0,1.839,.496,.114);
      s.sign(side<0?'營舍 →':'← 指揮所',0,1.823,-.067,1.75,.401,pi,ink);
      s.sign('回營門',0,1.82,.065,1.465,.416,0,ink);
    });
  }
}
function sleeping(s){
  quarters(s,dorm,0x236b65,ink,'回操場');
  const {box,soft,group,sign}=s;
  const [cx]=centre(dorm.bounds);
  for(const u of [-2.53,0,2.53])lamp(s,cx+u,spine);
  // Aisle, slatted blind, storage end and footlockers all occupy different
  // depths. The unobstructed long aisle is also the return path.
  box(0xa8835d,cx,.083,spine,8.18,.021,1.854);
  for(const a of [-1,1])box(0xf7d8a9,cx,.097,spine+a*.791,8.14,.019,.057);
  for(const bed of post.beds){
    const [x,z]=centre(bed);
    group(x,0,z,z<spine?0:pi,()=>{
      for(const a of [-1,1])for(const b of [-1,1]){
        box(steel,a*.536,1.112,b*1.022,.081,2.119,.082);
        box(rail,a*.536,2.191,b*1.022,.099,.043,.096);
      }
      box(timber,0,.251,.301,.898,.303,1.127);
      box(rail,0,.257,.884,.323,.07,.054);
      for(const y of [.503,1.648]){
        box(steel,0,y-.082,0,1.114,.133,2.052);
        box(0xf3e3ca,0,y+.051,0,1.012,.144,2.024);
        box(0x428678,0,y+.149,.143,1.043,.081,1.684);
        box(0x2e5959,0,y+.208,.783,1.058,.049,.337);
        box(0xe8c78b,0,y+.239,.895,1.058,.021,.035);
        soft(white,0,y+.201,-.802,.756,.202,.316,.096);
        box(rail,0,y+.239,1.023,1.036,.05,.036);
      }
      for(let i=0;i<4;i++)box(steel,.366,.62+i*.302,1.058,.358,.036,.055);
      box(steel,.19,1.121,1.058,.043,1.083,.043);
    });
  }
  const [bx,bz]=centre(post.beds[2]);
  for(const a of [-1,1]){
    const u=bx+.291*a;
    box(night,u,.147,bz+.743,.214,.165,.455);
    box(0x634e3e,u,.261,bz+.628,.207,.258,.209);
    box(oak,u,.272,bz+.738,.129,.027,.025);
  }
  const [x,z]=centre(post.cabinets[0]);
  group(x,0,z,pi/2,()=>{
    box(night,0,1.261,0,4.43,2.362,.756);
    for(let i=-2;i<=2;i++){
      const u=i*.864;
      if(i){
        box(i%2?0x68918c:0x54817c,u,1.29,.38,.831,2.265,.051);
        for(let k=0;k<3;k++)box(steel,u,2.02+.065*k,.417,.41,.03,.024);
        box(night,u+.214,1.217,.426,.057,.257,.059);
        box(white,u,1.799,.418,.32,.167,.026);
        sign(String(17+i),u,1.8,.435,.263,.146,0,'#ffefcc','#183c3d');
      }else{
        box(0x36645e,0,1.22,.39,.818,2.101,.046);
        box(white,0,1.876,.425,.751,.037,.034);
        s.part({postProp:'vest'},()=>{
          for(const a of [-1,1]){
            box(gold,a*.174,1.347,.459,.306,.632,.054);
            box(gold,a*.233,1.723,.46,.136,.252,.054);
            box(white,a*.174,1.279,.492,.303,.088,.026);
            box(white,a*.174,1.49,.492,.301,.057,.026);
          }
        });
      }
    }
    // Hanger and number remain after the vest has been collected.
    for(const a of [-1,1])box(rail,.142*a,1.802,.436,.331,.028,.022,0,0,-a*.412);
    sign('17',0,.928,.441,.352,.21,0,ink);
    box(0x1d3b3a,0,2.187,.435,1.44,.389,.075);
    sign('領取背心',0,2.186,.483,1.335,.318,0,ink);
    box(timber,0,.711,.412,.784,.097,.12);
  });
}

function kitRack(s){
  const {box,sign}=s,[x,z]=centre(post.kit);
  slab(s,post.kit,0x354e4e,.546,1.038);
  s.group(x,0,z,pi/2,()=>{
    box(night,0,1.612,-.377,2.382,1.237,.107);
    box(oak,0,1.049,0,2.56,.061,.913);
    box(timber,0,2.238,-.033,2.533,.114,.85);
    box(0x6a8983,0,.606,.453,2.311,.666,.039);
    for(const a of [-1,0,1]){
      box(night,a*.744,1.371,-.191,.087,.589,.116);
      box(steel,a*.744,1.658,-.051,.126,.067,.361);
      s.part({postProp:!a?'muffs':'spare'},()=>{
        s.ring(night,.744*a,1.475,.105,.176,.031);
        for(const h of [-1,1]){
          s.oval(h===1?gold:0xffbf43,.744*a+h*.176,1.365,.143,.091,.146,.133);
          box(night,.744*a+h*.114,1.363,.134,.044,.214,.217);
        }
      });
    }
    sign('操場集合',0,1.965,-.302,1.823,.345,0,ink);
  });
  for(let i=0;i<3;i++)for(const a of [-1,1]){
    box(0xfaf0cb,.55+i*1.28+a*.116,.055,z,.108,.018,.342,0,a*1.452);
  }
}

function track(s){
  const {box,oval}=s,[a,b,n,f]=post.lanes;
  floor(s,post.lanes,0xa95238,.029);
  for(let i=0;i<6;i++)box(0xffdfba,-10.59+2.657*i,.053,(n+f)/2,.057,.017,f-n-.21);
  for(const z of [n+.61,n+3.012,f-.67])box(white,(a+b)/2,.059,z,b-a-.077,.016,.082);
  for(let i=0;i<4;i++){
    const x=1+(i%2?-.267:.267),z=n+3.45+i*1.11;
    s.group(x,0,z,i%2?.132:-.132,()=>{
      oval(white,0,.063,0,.148,.023,.312);
      oval(white,.008,.063,-.354,.099,.021,.124);
      s.part({postProp:'foot',step:i},()=>box(gold,0,.069,0,.507,.021,.99));
    });
  }
  for(let i=0;i<7;i++)box(i%2?white:night,.97+.312*(i-3),.065,n+2.781,.29,.023,.276);
  for(const pole of post.poles)slab(s,pole,night,.799,1.52);
  box(night,1,1.582,z0+22.407,2.72,.636,.144);
  box(gold,1,1.935,z0+22.38,2.812,.057,.184);
  s.sign('訓練場',1,1.592,z0+22.321,2.108,.512,pi,ink);
  // Flat numbered lanes remain fully walkable.
  for(let i=0;i<4;i++){
    const x=-9.35+2.657*i;
    s.art('lap'+i,x,.075,n+1.72,.92,.92,pi,45,45,(c,w,h)=>{
      c.fillStyle='#993e32';c.fillRect(-3,-3,w+6,h+6);c.fillStyle='#ffeac6';c.font='bold 35px sans-serif';
      c.textAlign='center';c.textBaseline='middle';c.fillText(String(i+1),w/2,h/2);
    },0xeac594,-pi/2);
  }
}
function watch(s){
  const {box,sign}=s,[x,z]=centre(post.shade);
  floor(s,post.shade,0xc2ba9a,.061);
  for(const rect of post.posts){
    slab(s,rect,steel,1.587,3.193);
    slab(s,rect,gold,.731,.126,-.017);
  }
  for(let i=0;i<8;i++)box(steel,x,3.096,post.shade[2]+.296+i*1.024,7.423,.151,.083);
  for(const a of [-1,1]){
    box(0x47676a,x+1.85*a,3.316,z,3.783,.125,7.721,0,0,.113*a);
    box(white,x+3.68*a,3.469,z,.163,.151,7.735);
  }
  for(const a of [-1,1]){
    box(night,x+a*3.426,2.694,z,.091,.526,2.447);
    sign('防空陣地',x+a*3.426+a*.062,2.695,z,2.165,.448,a*pi/2,ink);
  }
  const [u,v]=centre(post.display);
  slab(s,post.display,night,.559,1.056);
  slab(s,post.display,timber,1.087,.097,-.085);
  s.group(u,0,v,pi,()=>{
    box(steel,0,1.72,-.34,3.14,1.176,.116);
    box(night,0,1.696,-.24,2.936,1.04,.09);
    // Keep the station and instrument legible together at the duty stop.
    box(night,0,2.53,-.284,1.78,.424,.124);
    sign('防空陣地',0,2.53,-.211,1.693,.338,0,'#ffcf69','#163841');
    sign('本班燈號',0,2.133,-.182,1.56,.289,0,ink);
    for(const a of [0,1,2]){
      const x=(a-1)*.806;
      box(0x334e55,x,1.649,-.17,.717,.656,.076);
      const shape=(c,w)=>a===0?s.tube(c,[x,1.651,w],[x,1.651,w+.019],.212,.212,17)
        :a===1?box(c,x,1.65,w,.318,.318,.033,0,0,.785)
        :s.tube(c,[x,1.654,w],[x,1.654,w+.019],.237,.237,3);
      shape(0x778881,-.112);
      s.part({postProp:'light',step:a},()=>shape(0xffea83,-.042));
    }
    for(let i=0;i<4;i++)box(i===1?gold:rail,.098+.21*i,1.172,.233,.145,.061,.183);
    box(mint,-.768,1.181,.149,.44,.077,.302);
  });
  const [mx,mz]=centre(post.signal);
  slab(s,post.signal,night,.711,1.422);
  s.tube(rail,[mx,.9,mz],[mx,5.083,mz],.089,.048);
  for(let i=0;i<3;i++)s.tube([gold,mint,white][i],[mx,4.41+i*.211,mz],[mx,4.586+i*.211,mz],.13);
  s.tube(rail,[mx,5.10,mz],[mx+.621,5.10,mz],.019);
  s.tube(0xe88146,[mx+.074,5.072,mz],[mx+.828,4.92,mz],.145,.061);
}
function office(s){
  const {box,sign}=s;
  quarters(s,ops,0x9d4935,'#6f3426','回操場');
  for(const a of [-1,1])lamp(s,9.38+a*1.813,spine);
  const [u,v]=centre(post.radio);
  slab(s,post.radio,steel,.618,1.07);
  slab(s,post.radio,timber,1.186,.094,-.035);
  for(let i=-1;i<=1;i++){
    const x=u+i*1.387;
    box(night,x,1.639,v-.17,1.191,.817,.161);
    box(mint,x,1.656,v-.079,1.05,.665,.046);
    for(let j=0;j<5;j++)box(j===i+2?gold:0xb9ccbd,x-.401+.204*j,1.62,v-.044,.041,.391-.17*Math.cos(j+i),.027);
    box(rail,x,1.245,v+.26,.783,.047,.322);
  }
  slab(s,post.seat,0xb06837,.282,.501);
  slab(s,post.seat,0x518173,.527,.131,-.028);
  s.group(u,0,v-.56,0,()=>{
    s.tube(night,[0,2.59,-.139],[0,2.59,.037],.331,.331,20);
    s.tube(white,[0,2.59,.041],[0,2.59,.064],.285,.285,20);
    box(night,.028,2.7,.082,.026,.23,.014,0,0,-.244);
    box(night,-.084,2.568,.082,.19,.031,.014,0,0,.266);
    sign('營區勤務',1.55,2.58,-.069,1.601,.392,0,ink);
  });
  const [x,z]=centre(post.cabinets[1]);
  slab(s,post.cabinets[1],steel,.577,1.028);
  slab(s,post.cabinets[1],oak,1.098,.077,-.078);
  s.group(x,0,z,-pi/2,()=>{
    box(night,0,1.756,-.172,2.217,1.192,.183);
    box(0x234345,0,1.758,-.04,2.076,1.066,.094);
    sign('值勤交接',0,2.052,.026,1.42,.313,0,ink);
    for(const a of [-1,1]){
      const x=a*1.635;
      box(0x384856,x,1.388,-.113,.637,.513,.437);
      box(night,x,1.494,.126,.544,.146,.049);
      for(let i=0;i<4;i++)box(gold,x-.195+i*.132,1.352,.154,.049,.042,.046);
      box(rail,x+.18,1.857,-.212,.043,.611,.046,0,0,-.144);
      box(white,x,1.153,.312,.425,.033,.244);
    }
    box(steel,0,1.165,.226,1.371,.065,.35);
    for(const b of [-1,0,1])box(0xc3bfa9,b*.437,1.213,.254,.381,.046,.226);
    for(let i=0;i<3;i++)s.part({postProp:'record',step:i},()=>sign(['背心　耳罩？','背心？　耳罩','兩件已歸還'][i],0,1.582,.032,1.699,.353,0,i===2?ink:'#804d26'));
  });
}

function detailTeam(s){
  const hands=[
    [[-.21,1.173,.46],[.218,1.123,.461]],
    [[-.13,1.143,.413],[.21,1.566,.089]],
    [[-.229,1.138,.389],[.218,1.211,.391]]
  ];
  for(const [i,{rect,yaw}] of post.crew.entries()){
    const [x,z]=centre(rect);
    attendant(s,x,.072,z,yaw,{coat:i===2?0x965129:0x35655b,pants:night,
      hair:0x352d31,bun:i===0,skin:i===1?0xbe815d:0xe1af86,trim:gold,headset:i!==2,hands:hands[i]});
    s.group(x,.069,z,yaw,()=>{
      if(i===2){
        s.box(0x233241,0,1.192,.355,.427,.058,.318,.46,0,.12);
        s.box(white,0,1.22,.361,.354,.035,.246,.46,0,.12);
        s.box(rail,0,1.302,.256,.142,.044,.041);
      }
      if(i===1)s.box(night,-.132,1.171,.385,.165,.19,.071);
      if(!i)s.box(mint,0,1.109,.424,.443,.035,.269,.128);
    });
  }
}

export function* build(list){
  for(const build of [paths,sleeping,kitRack,track,watch,office,detailTeam]){
    const s=studio(list,0,0,0,39);
    build(s);s.finish();yield;
  }
}
export function present(group,journal){
  for(const m of group.children){
    const {postProp:key,step}=m.userData;
    if(key==='vest')m.visible=journal.at<2||journal.at===6;
    if(key==='muffs')m.visible=journal.at<3||journal.at===6;
    if(key==='foot')m.visible=(journal.cadet?.hits||0)>step;
    if(key==='light')m.visible=step===journal.light;
    if(key==='record')m.visible=step===(journal.at===6?2:journal.missing);
  }
}
