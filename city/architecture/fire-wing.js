import {cleanup,refill,alarms,rescue} from './fixtures.js';
import {fire} from './sites.js';
import {engineRoof} from './street-forms.js';
import {studio} from './studio.js';
import {floor,rampSign} from './finishes.js';
import {fireWalls,units,bayLabel,localHydrant,upperWalls,trainingStair,hoseTower} from './fire-plan.js';

const iron=0x394957,metal=0x90a7ae,orange=0xeb803a,red=0xc3332c,brick=0x8d2931,ink=0x203242,
  pale=0xddd3bf,paper=0xffedc2,amber=0xfec051,wood=0x9f6746,aqua=0x36838a,half=Math.PI/2;
function wall(s,c,[l,r,n,f],base,h){
  s.box(c,(l+r)/2,base+h/2,(n+f)/2,r-l,h,f-n);
}

function garage(s){
  const {box,sign,soft,tube,part}=s;
  box(0x736c67,-31.025,.046,33.434,6.633,.116,8.523);
  box(0x8a8680,-23.988,.047,30.219,7.415,.116,2.13);
  box(pale,-23.986,3.595,30.212,7.592,.245,2.306);
  wall(s,pale,[-34.359,-34.16,29.368,37.46],0,3.716);
  // engineRoof supplies the back wall, clerestory and tower braces at both LODs.
  wall(s,pale,[-20.54,-20.3,29.16,31.33],0,3.712);
  for(const i of [4,5,6])wall(s,red,fireWalls[i],0,3.744);
  for(const x of [-33.945,-31.177,-30.703,-27.975]){
    box(ink,x,1.519,37.56,.094,2.946,.282);
    for(let i=0;i<5;i++)box(amber,x,.239+i*.146,37.711,.078,.056,.034,0,0,.231);
  }
  // Recessed guide rails and folded shutters above each open aperture.
  for(const u of units.slice(1)){
    for(const a of [-1,1]){
      box(iron,u.x+1.339*a,1.428,37.385,.076,2.701,.122);
      box(metal,u.x+1.308*a,1.428,37.433,.035,2.701,.03);
    }
    for(let j=0;j<6;j++)box(0x8c999a,u.x,2.948,37.314-j*.156,2.613,.077,.142);
    // Recess the light into the lintel, above the stowed rescue basket.
    box(ink,u.x,2.836,37.599,1.466,.073,.122);
    box(0xffecb1,u.x,2.795,37.632,1.343,.019,.049);
  }
  box(red,-31.024,3.244,37.603,6.693,.781,.319);
  box(pale,-31.018,3.693,37.619,6.791,.136,.389);
  box(ink,-31.021,3.797,37.723,6.862,.094,.269);
  box(0x686e71,-31.007,.09,38.472,6.676,.035,1.845);
  for(const u of units){
    const [l,r]=u.door,w=r-l,h=u.id==='water'?2.345:2.785,x=(l+r)/2;
    // Interior control pod on the solid jamb. The surface faces the
    // crew inside, not the road, and stays out of the vehicle envelope.
    const post=l-.093;
    box(ink,post,1.39,37.422,.176,.483,.089);
    box(metal,post,1.39,37.373,.144,.431,.024);
    for(const [y,col] of [[1.473,0x499878],[1.317,red]]){
      tube(iron,[post,y,37.359],[post,y,37.332],.058);
      tube(col,[post,y,37.33],[post,y,37.315],.043);
    }
    for(const y of [1.577,1.213])box(amber,post,y,37.355,.131,.026,.016);
    // The curtain rolls into the header. It never descends through a visitor.
    part({motion:'shutter',bay:u.id},()=>{
      for(let j=0;j<13;j++)box(j%2?red:0xb23534,x,.115+h*(j+.5)/13,37.55,w,h/13-.004,.071);
      box(iron,x,.154,37.55,w,.08,.123);
      for(const a of [-1,1])for(const y of [.548,.793]){
        // Both faces of the same reflective slat travel with the shutter.
        box(paper,x+a*w*.231,y,37.55,w*.433,.077,.081,0,0,-a*.207);
      }
    });
    if(u.id!=='water'){
      box(iron,x,2.849,37.593,w,.112,.209);
      s.part({streetSign:true},()=>{
        soft(brick,x,3.241,37.823,w-.235,.532,.118,.064);
        sign(bayLabel(u),x,3.235,37.891,w-.253,.389,0,'#892e32');
      });
      for(const a of [-1,1])box(amber,x+a*1.152,.122,34.478,.051,.014,5.995);
      for(const z of [32.798,35.803]){
        box(ink,x,3.522,z,1.687,.119,.456);
        box(paper,x,3.453,z,1.547,.027,.321);
      }
    }
    sign(bayLabel(u),x,2.965,37.414,w-.284,.354,Math.PI,'#5a3535');
    box(0xe9e2cf,l-.061,1.393,37.802,.117,.31,.057);
    tube(aqua,[l-.061,1.467,37.818],[l-.061,1.467,37.844],.039);
    tube(0xa73637,[l-.061,1.331,37.818],[l-.061,1.331,37.844],.039);
  }
  // Looped bay markings connect the wash station and stairs without crossing a truck.
  box(amber,-29.147,.118,31.725,8.28,.014,.057);
  box(amber,-28.192,.118,30.938,.058,.014,1.588);
  const [x,z]=localHydrant;
  tube(0x357985,[x,.276,z+.09],[x,.276,z+.196],.066);
  part({streetSign:true},()=>sign('消防栓',x,.678,z+.157,.485,.152,0,'#8c292c'));
}

// One open preparation room, divided by workbenches, not by invisible gates.
function serviceRoom(s){
  const {box,soft,tube,oval,ring,sign,group}=s;
  floor(s,'wash',[-27.575,-20.524,29.384,31.298],.112,'#a8b7b3','#91a19e',[[-25.88,29.8,1.781,.931],[-23.459,29.8,1.285,.982]],.61);
  group(...cleanup.mount(),()=>{
    box(iron,0,.415,0,2.468,.793,.618);
    box(metal,0,.889,.034,2.491,.18,.64);
    box(0x466375,-.57,.988,.035,1.084,.012,.494);
    box(0x42687a,-.567,.901,.361,1.02,.326,.035);
    box(0xbbe7ea,-.571,.993,.046,.938,.021,.369);
    tube(iron,[-.599,.996,-.204],[-.599,1.369,-.204],.037);
    tube(iron,[-.599,1.366,-.204],[-.599,1.366,.049],.039);
    tube(iron,[-.599,1.364,.049],[-.599,1.239,.049],.037);
    for(const x of [.19,.491,.795]){
      tube(x===.491?0xc8d86f:aqua,[x,.981,0],[x,1.289,0],.107,.091);
      tube(paper,[x,1.289,0],[x,1.351,0],.061);
    }
    box(0xd8e4da,0,1.862,-.263,2.477,.652,.063);
    sign('回局清消',0,1.934,-.217,2.07,.333,0,'#23655e');
    sign('清洗   →   消毒   →   晾乾',0,1.658,-.209,2.378,.189,0,'#e6eadd','#225c59');
  });
  group(...refill.mount(),()=>{
    for(const x of [-.773,.773])box(iron,x,1.079,.127,.079,2.137,.553);
    for(const h of [.13,.825,1.522,2.103])box(steel,0,h,.127,1.546,.046,.562);
    for(let i=0;i<3;i++){
      soft(i===1?aqua:wood,(i-1)*.486,.452,.102,.406,.454,.44,.034);
      soft(paper,(i-1)*.486,.471,.331,.145,.064,.019,.021);
      for(let j=0;j<3;j++)soft(j%2?amber:pale,(i-1)*.484,.951+j*.123,.09,.415,.114,.412,.054);
      tube(aqua,[(i-1)*.45,1.64,.137],[(i-1)*.45,1.974,.137],.119,.132,12);
    }
    sign('裝備補充',0,2.13,.431,1.568,.291,0,'#24635f');
  });
  // Civilian fire prevention exhibit, using original illustrative props.
  group(...alarms.mount(),()=>{
    box(aqua,0,1.288,-.073,1.789,2.413,.148);
    sign('防火教育',0,2.31,.019,1.516,.314,0,'#14595b');
    box(pale,-.427,1.31,.046,.717,1.346,.139);
    tube(red,[-.436,.751,.216],[-.436,1.423,.216],.132,.128,12);
    tube(brick,[-.436,1.405,.214],[-.436,1.554,.214],.13,.049);
    tube(iron,[-.536,1.57,.213],[-.256,1.57,.213],.031);
    tube(ink,[-.54,1.548,.217],[-.643,1.163,.269],.021);
    box(paper,-.438,1.126,.349,.169,.246,.011);
    sign('滅火器',-.426,1.817,.143,.673,.151,0,'#8a3027');
    tube(paper,[.423,1.615,.027],[.423,1.615,.173],.241,.216,14);
    tube(0xb5c5c1,[.423,1.615,.173],[.423,1.615,.194],.132);
    sign('住警器',.412,1.991,.092,.661,.156,0,'#175259');
    // A section model: the smoke layer is high, a green exit is to the side.
    box(0x213743,.419,.946,.047,.705,.699,.069);
    for(let i=0;i<4;i++)oval(i%2?0x74828a:0x556270,.179+i*.143,1.136,.133,.112,.112,.052);
    box(0x5eb387,.656,.818,.104,.112,.289,.057);
    tube(amber,[.226,.744,.108],[.513,.744,.108],.019);
    sign('濃煙逃生',.421,.519,.109,.762,.177,0,'#173e46');
  });
  // Hydraulic rescue tool on an open cradle by the vehicle lane.
  group(...rescue.mount(),()=>{
    box(iron,0,1.166,-.064,1.29,2.159,.185);
    sign('油壓剪',0,1.874,.048,1.105,.24);
    tube(orange,[-.469,1.252,.088],[.173,1.252,.088],.117);
    ring(ink,-.226,1.252,.091,.191,.027,0,half);
    for(const a of [-1,1])tube(metal,[.132,1.252,.091],[.484,1.252+a*.154,.091],.069,.026);
    tube(steel,[.091,1.254,.028],[.091,1.254,.228],.081);
    for(const z of [-.103,.174])box(orange,0,.512,z,.934,.369,.149);
  });
}
const steel=0x72858a;
function training(s){
  const {top,bottom,n,s:south,steps,level:y}=trainingStair;
  const {box,sign,tube}=s;
  const [left,right,,edge]=hoseTower;
  for(const b of [[-34.337,top,29.182,south],[bottom,-27.595,29.182,south],
    [-34.337,left,south,edge],[right,-27.595,south,edge],[-34.337,-27.595,edge,37.626]]){
    wall(s,pale,b,y-.152,.151);
  }
  const w=(bottom-top)/steps,d=y/steps;
  for(let i=0;i<steps;i++){
    const x=bottom-(i+.5)*w,h=(i+1)*d;
    box(iron,x,h/2,(n+south)/2,w+.002,h,south-n);
    box(0xbab09f,x,h-.022,(n+south)/2,w+.006,.041,south-n);
    box(amber,x+.102,h+.006,(n+south)/2,.032,.012,south-n);
    if(!(i%3))for(const z of [n,south])tube(iron,[x,h,z],[x,h+.97,z],.029);
  }
  for(const z of [n,south])tube(amber,[bottom,1.048,z],[top,y+.987,z],.035);
  for(let i=0;i<9;i++)tube(iron,[top+i*.601,y,south],[top+i*.601,y+.974,south],.028);
  tube(iron,[bottom,y+.966,south],[top,y+.966,south],.047);
  wall(s,0x3c4c55,hoseTower,0,.143);
  // Protect the opening on the landing and carry the hose ends on a gantry.
  for(const x of [left,right])tube(iron,[x,y,edge],[x,y+.94,edge],.027);
  for(const h of [.46,.93])tube(iron,[left,y+h,edge],[right,y+h,edge],.032);
  tube(iron,[left,9.267,31.215],[right,9.267,31.215],.085);
  for(const x of [left,right])tube(metal,[x,9.267,31.215],[x,10.146,31.215],.031);
  for(let i=0;i<5;i++){
    const x=-31.659+.327*i,z=31.215;
    box(i%2?0xc88b45:paper,x,4.84,z,.145,8.829,.079);
    tube(metal,[x,.299,z],[x,.481,z],.091);
    tube(iron,[x,.299,z],[x,.337,z],.11);
  }
  // Drying tower with a clear vertical shaft and an accessible stair landing.
  for(const x of [-34.156,-29.996])for(const z of [29.287,31.69])box(iron,x,5.124,z,.152,10.199,.153);
  for(const h of [7.194,8.33,9.677]){
    box(red,-32.066,h,29.26,4.343,.20,.223);
    box(amber,-32.066,h,31.698,4.343,.136,.17);
    for(const x of [-34.179,-29.999])box(red,x,h,30.468,.163,.149,2.681);
  }
  // The upper hoist and balconies are shared with the distant profile.
  s.part({streetSign:true},()=>{
    sign('訓練塔',-32.132,9.779,31.806,2.534,.639,0,'#9a3429');
  });
  rampSign(s,'訓練塔 ↑',-30.589,2.794,29.466,2.026,0,'#94332d');
  rampSign(s,'水帶晾曬',-31.003,2.169,31.429,1.627);
  if(fire.gallery){
    rampSign(s,'防災展廊',-fire.gallery.x,6.388,29.48,1.392);
    rampSign(s,'備勤室  →',-31.785,5.91,29.48,1.621);
  }else rampSign(s,'備勤室  →',-33.347,5.91,29.48,1.621);
}
function crew(s){
  const {box,sign,soft,tube}=s;
  const h=trainingStair.level;
  const e=fire.gallery;
  for(const [i,b] of upperWalls.entries()){
    if(i===2&&e){
      const [l,r,n,f]=b;
      for(const [a,c] of [[l,-e.x-e.gap],[-e.x+e.gap,r]]){
        wall(s,pale,[a,c,n,f],h,.99);
        wall(s,iron,[a,c,n,f],h+.99,.091);
        s.pane((a+c)*.5,h+1.705,(n+f)/2,c-a,1.335);
      }
      wall(s,brick,b,h+2.331,.761);
      for(const a of [-1,1])box(iron,-e.x+a*(e.gap+.036),h+1.17,29.26,.075,2.34,.27);
    }else if(i<4){
      wall(s,pale,b,h,.99);
      wall(s,brick,b,h+2.331,.761);
      wall(s,iron,b,h+.99,.091);
    }else wall(s,0x987358,b,h,2.991);
  }
  for(let i=0;i<6;i++)for(const z of [29.266,37.592])box(iron,-34.139+i*1.269,h+1.704,z,.078,1.342,.185);
  for(const x of [-34.266,-27.694])for(let i=0;i<7;i++)box(iron,x,h+1.704,29.268+i*1.365,.149,1.342,.072);
  for(const z of e?[37.618]:[29.256,37.618])s.pane(-30.975,h+1.705,z,6.397,1.335);
  for(const x of [-34.275,-27.688])s.pane(x,h+1.705,33.434,8.139,1.342,half);
  for(let i=0;i<17;i++){
    const x=-34.118+i*.393;
    box(0xbcad95,x,4.364,37.712,.016,.779,.019);
    if(i%3===0)box(0x273847,x,6.468,37.763,.068,.687,.195);
  }
  box(iron,-30.972,4.816,37.826,6.758,.095,.353);
  for(const h of [6.21,6.323,6.436])box(0x803338,-30.978,h,37.882,6.765,.068,.335,-.154);
  box(iron,-30.973,h+3.104,34.785,7.039,.224,6.017);
  box(pale,-28.796,h+3.104,30.464,2.567,.223,2.658);
  // Timber floor returns on both sides of the vertical drop.
  for(const b of [[-34.133,-31.812,30.888,31.537],[-30.113,-27.721,30.888,31.537]]){
    wall(s,0xa28068,b,h,.012);
  }
  floor(s,'crew',[-34.138,-27.747,31.53,37.488],h+.013,'#cd9e70','#af8256',[
    [-33.64,33.972,.771,2],[-32.722,33.897,.669,.896],[-29.038,34.5,1.59,2.996]
  ],.68);
  for(const z of [32.615,34.711,36.68]){
    box(wood,-28.799,h+.251,z,1.905,.354,.887);
    soft(0xf6f0db,-28.798,h+.511,z,1.94,.224,.903,.08);
    soft(0x406271,-29.086,h+.668,z,1.361,.132,.913,.046);
    soft(0x638b8d,-28.554,h+.734,z,.255,.092,.914,.044);
    soft(paper,-28.094,h+.713,z,.413,.166,.692,.075);
  }
  box(wood,-31.016,h+2.62,33.734,.148,.931,1.281);
  rampSign(s,'寢 室',-31.114,h+2.352,33.711,1.126,-half,'#593e37');
  soft(0x33555d,-33.767,h+.367,33.855,.644,.567,2.672,.126);
  soft(0x48757a,-33.975,h+.771,33.855,.174,.689,2.678,.087);
  for(let i=0;i<3;i++)soft(0x597f79,-33.681,h+.644,32.966+i*.89,.491,.161,.848,.055);
  box(wood,-32.739,h+.272,33.86,.495,.477,1.069);
  soft(0xc58951,-32.739,h+.575,33.862,.734,.128,1.407,.041);
  for(const z of [33.474,34.337])tube(paper,[-32.774,h+.638,z],[-32.774,h+.823,z],.071);
  box(wood,-32.604,h+.51,37.129,2.654,.98,.545);
  box(paper,-32.576,h+1.032,37.119,2.69,.098,.591);
  box(iron,-33.274,h+1.314,37.093,.705,.52,.516);
  box(ink,-33.276,h+1.336,36.826,.521,.31,.017);
  tube(aqua,[-31.777,h+1.057,37.149],[-31.777,h+1.427,37.149],.164);
  rampSign(s,'備 勤 室',-32.59,h+2.523,37.227,1.679,Math.PI,'#8b332e');
  for(const x of [-32.589,-29.516])box(paper,x,6.627,34.847,.219,.067,3.604);
}

export function fireWing(list){
  const s=studio(list);
  garage(s);training(s);crew(s);engineRoof(s,true);s.detail(()=>serviceRoom(s));s.finish();
}
