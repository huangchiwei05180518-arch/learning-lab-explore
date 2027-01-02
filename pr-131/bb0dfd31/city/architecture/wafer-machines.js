// The numbered machines face the circulation aisle. A clear space on
// each stage is reserved for the existing line's actual travelling token.
const pi=Math.PI,half=pi/2;
const ink=0x263847,navy=0x2d5669,metal=0x9db9bf,ice=0xd6f0ee,ceramic=0xeff1e6,
  gold=0xe2aa5a,green=0x009c8a,signal=0x71ffcb,sky=0x5daac5,purple=0x855db5;
const deep='#143c51';
const steelColor=0x44647c;
function post(s,x,z,y,h,r,color=metal){
  s.tube(color,[x,y,z],[x,y+h,z],r,r,r>.14?18:10);
}
function disk(s,x,z,y,rad,color){
  s.tube(color,[x,y,z],[x,y+.022,z],rad,rad,24);
}
function cassette(s,stroke){
  const {box,soft,tube}=s;
  soft(ink,-.14,1.364,-.298,.628,.678,.296,.08);
  for(const a of [-1,1]){
    box(metal,-.141+a*.284,1.363,-.204,.046,.626,.366);
    box(ice,-.141+a*.278,1.38,-.001,.033,.595,.03);
  }
  for(let j=0;j<6;j++){
    const y=1.115+j*.088;
    disk(s,-.139,-.159,y,.249,j===5?0x8f87c9:sky);
    for(const a of [-1,1])box(gold,-.139+.229*a,y-.012,-.141,.046,.027,.229);
  }
  post(s,.337,-.214,.963,.419,.094,navy);
  stroke(-.115,0,.077,()=>{
    post(s,.337,-.214,1.351,.062,.112,gold);
    tube(ice,[.337,1.379,-.214],[.359,1.379,.243],.061);
    post(s,.359,.243,1.317,.123,.071,navy);
    tube(metal,[.359,1.31,.243],[.137,1.31,.303],.047);
    for(const a of [-1,1])box(ice,.02,1.278,.287+a*.073,.272,.022,.031);
  });
}
function coating(s,stroke){
  const {box,tube,soft,ring}=s;
  post(s,-.183,-.237,.952,.511,.233,navy);
  post(s,-.183,-.237,1.041,.386,.247,metal);
  for(const y of [1.036,1.192,1.42])disk(s,-.183,-.237,y,.253,ice);
  tube(ink,[-.183,1.26,-.043],[-.183,1.26,.034],.162,.162,24);
  ring(ice,-.183,1.26,.035,.139,.012);
  box(purple,-.183,1.268,.04,.204,.026,.018);
  post(s,.327,-.201,.962,.834,.068,steelColor);
  soft(ink,.175,1.775,.005,.479,.118,.561,.033);
  stroke(0,-.151,0,()=>{
    post(s,.004,.236,1.491,.25,.066,metal);
    tube(gold,[.004,1.503,.236],[.004,1.393,.236],.057,.016);
    s.oval(purple,.004,1.33,.236,.024,.043,.024);
  });
}
function exposure(s,stroke){
  const {box,tube,ring}=s;
  for(const x of [-.371,.371]){
    tube(navy,[x,.973,-.269],[x,2.019,-.269],.071);
    tube(ice,[x,1.578,-.269],[x,1.955,-.269],.079);
    box(steelColor,x,1.834,-.062,.093,.088,.452);
    box(gold,x,1.303,.291,.16,.025,.024);
    box(gold,x,1.303,.291,.022,.028,.19);
  }
  box(navy,0,2.001,-.128,.911,.165,.53);
  post(s,0,-.038,1.795,.198,.161,metal);
  box(ink,0,1.766,.112,.772,.065,.438);
  box(purple,0,1.801,.111,.595,.019,.325);
  for(let i=-2;i<=2;i++)box(ice,i*.095,1.761,.337,.021,.032,.016);
  tube(steelColor,[0,1.742,.169],[0,1.428,.169],.18,.095,24);
  ring(ice,0,1.69,.169,.181,.019,half);
  disk(s,0,.169,1.408,.111,sky);
  stroke(0,-.143,0,()=>{
    for(const x of [-.166,0,.166])tube(0xe8c6fa,[x*.176,1.402,.177],[x,1.336,.285],.006);
  });
}
function transfer(s,stroke){
  const {box,soft,tube}=s;
  for(let i=0;i<3;i++){
    const x=(i-1)*.303,y=1.548+.101*(i%2);
    post(s,x,-.166,.968,y-.968,.126,navy);
    post(s,x,-.166,1.069,.408,.137,metal);
    for(const h of [1.073,y])disk(s,x,-.166,h,.151,ice);
    soft(ink,x,1.243,-.019,.215,.147,.073,.03);
    box([sky,purple,green][i],x,1.228,.021,.138,.033,.013);
    tube(ice,[x,y,-.154],[x,1.932,-.308],.043);
  }
  soft(steelColor,0,1.929,-.331,.928,.095,.158,.041);
  stroke(.587,0,0,()=>{
      box(gold,-.293,1.821,-.029,.154,.128,.151);
      box(signal,-.293,1.735,-.015,.133,.034,.143);
  });
}
function inspection(s,stroke){
  const {box,ring,soft,tube}=s;
  soft(navy,-.34,1.418,-.281,.155,.931,.167,.058);
  box(navy,-.132,1.872,-.147,.563,.169,.428);
  post(s,-.047,-.085,1.601,.273,.122,metal);
  disk(s,-.047,-.085,1.573,.111,sky);
  ring(ice,-.047,1.615,-.085,.117,.02,half);
  for(const x of [-.359,.359]){
    post(s,x,.266,.958,.465,.042);
    tube(steelColor,[x,1.457,.268],[x*.47,1.457,.268],.04);
  }
  stroke(0,-.135,0,()=>{
    soft(green,0,1.45,.265,.394,.051,.256,.019);
    for(let i=-2;i<3;i++)post(s,i*.068,.265,1.364,.072,.009,gold);
  });
  // The share of passing samples is taken from the original experiment.
  // Only the idle reticle is present before the probe result arrives.
  soft(ink,.293,1.641,-.296,.276,.338,.075,.031);
  ring(ice,.293,1.641,-.25,.091,.009);
  box(ice,.293,1.641,-.243,.216,.013,.011);
  box(ice,.293,1.641,-.243,.013,.216,.011);
}
function dicing(s,stroke){
  const {box,soft,ring,tube}=s;
  for(const x of [-.365,.365]){
    soft(navy,x,1.424,-.242,.16,.898,.194,.044);
    for(const z of [.183,.349])post(s,x,z,.965,.081,.025);
  }
  soft(ice,0,1.82,-.219,.903,.168,.306,.058);
  stroke(-.183,-.11,0,()=>{
    soft(sky,.097,1.622,-.094,.198,.451,.221,.062);
    tube(ink,[.095,1.491,-.11],[.095,1.491,.194],.091);
    tube(metal,[.095,1.491,.174],[.095,1.491,.211],.223,.223,24);
    ring(steelColor,.095,1.491,.22,.195,.009);
    tube(gold,[.095,1.491,.209],[.095,1.491,.245],.061);
  });
  for(let i=-3;i<=3;i++)box(steelColor,i*.097,.966,.117,.012,.023,.733);
}
function packaging(s,stroke){
  const {box,soft}=s;
  box(steelColor,-.36,1.307,-.251,.14,.687,.16);
  soft(navy,-.17,1.711,-.132,.576,.173,.404,.041);
  stroke(0,-.14,.197,()=>{
    post(s,.027,.032,1.371,.307,.081,metal);
    box(gold,.027,1.35,.067,.207,.073,.223);
  });
  for(let i=0;i<5;i++){
    box(green,.31,1.022+i*.047,-.212,.236,.026,.238);
    box(gold,.31,1.038+i*.047,-.212,.199,.012,.21);
  }
  for(const x of [-.352,.352])box(metal,x,1.011,.319,.13,.076,.391);
}
function testing(s,stroke){
  const {soft,box,art}=s;
  soft(navy,0,1.445,-.294,.882,.718,.162,.051);
  art('test-screen',0,1.464,-.207,.771,.495,0,202,124,(c,w,h)=>{
    c.fillStyle='#133143';c.fillRect(-3,-3,w+6,h+6);
    c.fillStyle='#31535c';
    for(let i=10;i<w;i+=12)c.fillRect(i,0,1,h);
    for(let j=8;j<h;j+=12)c.fillRect(0,j,w,1);
    c.strokeStyle='#7cd4bc';c.lineWidth=4;c.beginPath();c.moveTo(5,89);
    for(let i=0;i<4;i++){c.lineTo(14+i*45,89);c.lineTo(14+i*45,37);c.lineTo(37+i*45,37);c.lineTo(37+i*45,89);}
    c.lineTo(w-4,89);c.stroke();
  },ink);
  stroke(.685,0,0,()=>box(gold,-.343,1.466,-.192,.019,.441,.017));
  for(const x of [-.292,.292]){
    box(ink,x,1.019,.273,.112,.112,.481);
    for(let i=0;i<5;i++)box(gold,x,1.082,.108+i*.082,.083,.026,.042);
  }
}
const forms={load:cassette,coat:coating,expose:exposure,etch:transfer,inspect:inspection,dice:dicing,pack:packaging,test:testing};

export function machine(s,station){
  const {bench,color,i,id,name,ax,az}=station;
  const {box,soft,sign,group,ring,art}=s;
  group(...bench.mount(),()=>{
    box(ink,0,.196,0,.786,.18,.764);
    soft(metal,0,.574,-.012,.912,.716,.924,.095);
    soft(ice,0,.897,0,.995,.139,1.083,.047);
    box(navy,0,.964,.256,.627,.017,.545);
    soft(navy,0,.579,.461,.819,.511,.059,.046);
    box(color,0,.774,.499,.737,.039,.028);
    for(let j=0;j<3;j++)box(metal,-.141,.587-.057*j,.499,.342,.021,.015);
    ring(signal,.264,.626,.515,.056,.011);
    // Recess the numbering in a common fascia outside the work area.
    for(const x of [-.389,.389])box(navy,x,1.695,-.438,.041,1.576,.048);
    // The carrier drops in front of the backplate. Put the intake
    // number on the fixed receiver so it stays legible when occupied.
    if(id==='load'){
      soft(ink,-.138,1.666,.307,.71,.189,.062,.03);
      sign(i+'   '+name,-.138,1.666,.342,.654,.157,0,deep,'#fffbde');
    }else{
      soft(ink,0,2.286,-.389,1.122,.376,.099,.062);
      box(color,0,2.276,-.329,1.102,.331,.025);
      sign(i+'   '+name,0,2.286,-.313,1.056,.279,0,deep,'#fffbde');
    }
    const band=.2;
    box(metal,.419,2.559,-.379,.051,band,.05);
    for(let k=0;k<2;k++)post(s,.418,-.379,2.557+.087*k,.082,.049,k?green:gold);
    // Each operation advances one real part in the machine's own frame.
    // Keep its transformer with the near block. Idle tools need no timer.
    const stroke=(a,h,b,draw)=>{
      const [tx,tz]=bench.world(a,b),[x,z]=bench.position;
      const home=[0,0,0],work=[tx-x,h,tz-z];
      s.part({motion:'slide',input:'tool-'+id,duration:1.53,oneWay:true,
        path:[home,work,work,home]},draw);
    };
    forms[id](s,stroke);
  });
  art('landing-'+id,ax,.124,az,.538,.534,bench.heading,96,96,(c,w,h)=>{
    c.fillStyle=deep;c.fillRect(-3,-3,w+6,h+6);
    c.fillStyle='#f6edcd';c.textAlign='center';c.textBaseline='middle';c.font='bold 68px sans-serif';c.fillText(i,w*.5,h*.51);
    c.fillStyle='#75d7c7';c.fillRect(9,4,w-18,5);
  },color,-half);
}
