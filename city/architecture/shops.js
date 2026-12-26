import {bookcase,bookDesk,cafe,sewingBench} from './fixtures.js';
import {studio} from './studio.js';
import {attendant} from './people.js';
import {mallFloor} from '../mall-world.js';
import {planter,hangingLight,rampSign} from './finishes.js';

const oak=0xb3764e,dark=0x5c3931,pine=0x195955,cream=0xf5e7ca,brass=0xeeb863,
  ink=0x1e303d,steel=0x60737b,clay=0xbe5937,half=Math.PI/2;

function binding(s,x,y,z,color,thick=.07){
  s.box(color,x,y,z,thick,.342,.239);
  s.box(cream,x,y+.099,z+.124,thick*.7,.042,.016);
  s.box(0xffdda1,x,y-.113,z+.122,thick*.93,.019,.011);
}
function bookshop(s){
  const {box,sign,group,part,soft,tube}=s;
  group(...bookcase.mount(),()=>{
    box(dark,0,1.16,-.13,2.679,2.299,.134);
    for(let i=0;i<5;i++){
      const h=.146+i*.422;
      box(oak,0,h,.043,2.659,.044,.412);
      for(let j=0;j<14;j++)binding(s,-1.18+j*.178,h+.196,.076,
        [0xd4804e,0x477377,0x245864,0xc7a66c,0x873e35,0x475668][(i*7+j)%6],.159);
    }
    for(const x of [-1.312,0,1.312])box(oak,x,1.155,.051,.052,2.277,.411);
    sign('島嶼書店',0,2.124,.19,2.539,.337,0,'#3c2925');
  });
  group(...bookDesk.mount(),()=>{
    soft(oak,0,.482,-.066,1.388,.922,.486,.044);
    box(dark,0,.958,-.059,1.472,.091,.547);
    sign('結帳',.004,.699,.184,.814,.281,0,'#563426');
    for(let i=0;i<3;i++){
      box([clay,pine,brass][i],.414,1.04+i*.067,-.032,.271,.069,.349,0,i*.063);
      box(cream,.414,1.048+i*.067,.139,.259,.041,.018,0,i*.063);
    }
    // Upright scanner, book with barcode and tilting customer display.
    box(ink,-.322,1.211,-.189,.053,.421,.051);
    soft(ink,-.333,1.435,-.123,.524,.339,.094,.04);
    box(0x76bcc0,-.33,1.422,-.061,.463,.25,.012);
    box(pine,-.135,1.034,.08,.304,.061,.244);
    for(let i=0;i<7;i++)box(i%2?ink:cream,-.18+i*.016,1.066,.132,.014,.009,.093);
    tube(ink,[.041,1.032,-.153],[.042,1.257,.047],.038,.063);
    soft(steel,.048,1.241,.066,.16,.093,.12,.032,.28);
    part({channel:'book',active:true},()=>{
      sign('已掃描  1 本',-.333,1.432,-.049,.46,.186,0,'#124638');
      box(0xe34927,-.119,1.077,.124,.267,.012,.012);
      box(cream,-.49,1.102,.067,.183,.176,.025,.253);
    });
    part({channel:'book',active:false},()=>sign('請掃描',-.333,1.432,-.049,.462,.187,0,'#18505c'));
    attendant(s,.166,0,-.626,-.164,{coat:0x516a5b,bun:true});
  });
}
// Eight points below the eight lantern bays. The stone pieces share
// edges in a single opaque batch, without another texture or collider.
function compass(s){
  const point=(n,r)=>[-12.512+Math.sin(n*Math.PI/8)*r,.119,35.014+Math.cos(n*Math.PI/8)*r];
  for(let n=0;n<16;n++){
    const j=n+1,a=point(n,n%2?.402:.943),b=point(j,j%2?.402:.943);
    s.face(n%2?pine:0x428981,point(n,0),a,b);
    s.face(cream,a,point(n,1.011),point(j,1.011),b);
    for(const [lo,hi,c] of [[1.011,1.062,brass],[1.062,1.209,n%2?0xa75739:0xce814d],
      [1.209,1.261,cream],[1.261,1.318,pine]]){
      s.face(c,point(n,lo),point(n,hi),point(j,hi),point(j,lo));
    }
  }
}
export function atrium(list){
  const s=studio(list,0,0,0,48),{box,soft,ring,tube,sign,oval}=s;
  box(0xb0a78d,-12,.04,35.173,8.694,.104,5.439);
  mallFloor(s,'atrium',[-16.179,-7.797,32.431,37.907],.106,'#e3d8c0','#cdc0ac',[
    [-14.51,33.98,1.33,.915],[-9.608,35.221,1.249,.835],[-14.59,36.928,1.336,.764],[-16.02,36.047,.626,1.926]
  ]);
  compass(s);
  // The previous soft bench, directory and the original KayKit table stay in place.
  soft(pine,-14.5,.314,33.92,1.516,.428,.773,.093);
  soft(0xdab67f,-14.5,.572,33.92,1.555,.177,.821,.09);
  soft(pine,-14.5,.838,33.594,1.557,.681,.176,.129);
  for(const x of [-15.202,-13.799])soft(0xad775c,x,.638,33.914,.133,.26,.832,.051);
  box(dark,-9.573,.625,35.164,.107,.292,.109);
  soft(pine,-9.574,.934,35.155,1.19,.494,.134,.048,0,-.48);
  s.group(-9.574,.934,35.155,-.48,()=>{
    sign('2F　影廳',0,.101,.074,1.087,.215,0,'#533559');
    sign('1F　商店・咖啡吧',0,-.107,.076,1.093,.178,0,'#eee3ca','#283d41');
  });
  for(const a of [-1,1]){
    // Leave the upper western arcade open to the street glazing.
    if(a>0)box(0xe8d7bc,-12+a*4.14,4.09,35.057,.152,3.439,5.634);
    else box(pine,-16.169,2.516,35.057,.19,.237,5.634);
    for(let i=0;i<11;i++)box(0xc2ae90,-12+a*4.05,4.061,32.826+i*.467,.069,3.425,.056);
  }
  // The light rings hang in the open well, aligned with the glass crown.
  for(let i=0;i<3;i++){
    const x=Math.cos(i*2.094),z=Math.sin(i*2.094);
    tube(ink,[-12.512,5.764,35.014],[-12.512+1.67*x,5.764,35.014+1.67*z],.036,.036,6);
  }
  for(const [h,r] of [[4.966,1.046],[4.44,.738],[3.917,.482]]){
    ring(brass,-12.512,h,35.014,r,.038,half);
    ring(0xfff2cd,-12.512,h-.058,35.014,r,.023,half);
    for(let i=0;i<3;i++){
      const x=-12.512+Math.cos(i*2.094)*r,z=35.014+Math.sin(i*2.094)*r;
      tube(ink,[x,h,z],[x,5.771,z],.008,.008,5);
    }
  }
  rampSign(s,'共用走廊    影城  →',-12,2.18,32.68,2.092);
  s.detail(()=>{
    bookshop(s);
    hangingLight(s,-14.623,5.761,36.29,2.837);
    for(const [x,z] of [[-15.81,32.962],[-8.289,37.324]])planter(s,x,.098,z,1.299);
    rampSign(s,'←  書店',-15.016,2.841,35.569,1.556,half,'#654433');
    rampSign(s,'電梯  →',-8.966,2.127,34.594,1.302);
  });
  s.finish();
}

function blouse(s,x,y,z,color,angle=0,scale=1){
  const {group,tube,soft,box}=s;
  group(x,y,z,angle,()=>{
    soft(color,0,.023,0,.396,.587,.179,.056);
    for(const a of [-1,1]){
      tube(color,[a*.136,.216,.008],[a*.31,-.051,.017],.109,.083);
      box(cream,a*.056,.272,.106,.107,.109,.028,0,0,a*.543);
    }
    for(let i=0;i<4;i++)box(cream,0,.146-i*.098,.094,.017,.019,.012);
  },scale);
}
function sewing(s){
  const {box,soft,tube,group,part,sign,ring}=s;
  group(...sewingBench.mount(),()=>{
    box(oak,0,.863,0,2.489,.143,.525);
    for(const x of [-1.049,1.049])box(dark,x,.406,0,.121,.823,.494);
    box(0x90644d,0,.648,0,2.243,.238,.063);
    // A forward-set plate stays clear of both the hem and the table lip.
    box(dark,.472,.646,.143,.949,.237,.234);
    sign('裁縫工作台',.472,.646,.268,.897,.211);
    soft(cream,.361,1.219,-.028,.232,.511,.264,.067);
    soft(cream,.089,1.453,-.019,.778,.21,.259,.069);
    soft(cream,.063,.972,.007,.954,.074,.333,.029);
    box(steel,-.246,1.306,.021,.075,.118,.154);
    tube(steel,[-.24,1.273,.066],[-.24,1.043,.066],.012);
    tube(ink,[.486,1.404,0],[.545,1.404,0],.133);
    tube(clay,[.288,1.537,.021],[.288,1.705,.021],.066);
    tube(cream,[.288,1.653,.086],[-.13,1.574,.108],.004);
    tube(cream,[-.13,1.574,.108],[-.24,1.371,.108],.004);
    for(let j=0;j<6;j++)box(steel,.256,1.141+j*.027,.109,.098,.011,.014);
    box(dark,.093,1.467,.116,.249,.083,.02);
    for(let i=0;i<6;i++)box(i%2?brass:clay,.032+i*.024,1.467,.128,.015,.037,.012);
    for(let i=0;i<22;i++)box(ink,-1.034+.101*i,.883,.264,.009,i%5?.039:.071,.008);
    soft(ink,.279,.161,.146,.345,.088,.278,.024,.105);
    tube(ink,[.317,.129,.087],[.705,.783,-.051],.011);
    for(let i=0;i<4;i++)box([0xc7795e,0xe6bf94,0x4e8380,0x526678][i],.889,.971+i*.07,-.03,.439,.066,.31);
    for(const active of [false,true]){
      part({channel:'stitch',active},()=>{
        const dye=active?0x207e7b:0xb54731;
        box(dye,-.331,1.034,.069,.511,.032,.351);
        box(dye,-.331,.812,.259,.511,.482,.043);
        if(active)for(let i=0;i<11;i++)box(cream,-.238,.595+i*.041,.284,.02,.026,.012);
        blouse(s,-.864,1.47,-.063,dye,.05,1.18);
      });
    }
  });
}
export function clothing(list){
  const s=studio(list,0,0,0,48),{box,soft,tube,group,ring}=s;
  box(0xc4976e,8,.051,34.788,6.535,.087,4.701);
  mallFloor(s,'cloth',[4.812,11.181,32.432,37.033],.102,'#d3ab83','#bf9771',[[5.88,34.665,1.18,1.89],[10.039,34.648,1.24,1.74]],.717);
  box(0xffedcf,8,3.458,34.774,6.72,.129,4.733);
  for(const a of [-1,1]){
    const x=8+a*2.077;
    box(0x946b4d,x,.158,34.696,1.245,.126,2.427);
    box(0xe2b78a,x,.239,34.696,1.226,.076,2.413);
    for(const z of [33.619,35.779])tube(ink,[x,.231,z],[x,1.929,z],.037);
    tube(brass,[x,1.901,33.603],[x,1.901,35.802],.04);
    for(let i=0;i<5;i++){
      const z=33.838+i*.404;
      ring(brass,x,1.842,z,.061,.012);
      for(const d of [-1,1])tube(oak,[x,1.799,z],[x+d*.214,1.65,z],.021);
      blouse(s,x,1.362,z,[0xb05337,0x266466,0xe5ae54,0x5d6880,0xdbc8aa][a===1?i:4-i],-a*.498,1.169);
    }
    box(ink,8+a*3.034,1.471,34.664,.082,2.211,2.819);
    s.sign(a===1?'上 衣':'襯 衫',8+a*2.984,2.174,34.663,1.592,.378,-a*half,'#9f462d');
    hangingLight(s,x,3.367,34.807,.556);
    box(0xe8d2b5,8+a*3.162,2.873,34.809,.129,1.61,4.713);
    box(0xe6cbad,8+a*2.312,2.888,32.507,2.337,1.213,.127);
  }
  rampSign(s,'往中庭   ←',8,2.234,32.684,1.848,0,'#9a422e');
  sewing(s);
  s.finish();
}

export function coffeeStand(list){
  const s=studio(list,0,0,0,48),{group,box,soft,part,tube,sign,oval}=s;
  group(...cafe.mount(),()=>{
    box(0x345453,0,.442,0,3.481,.871,.577);
    box(oak,0,.918,0,3.535,.104,.641);
    for(let i=-13;i<=13;i++)box(0x527669,i*.127,.44,.298,.043,.721,.023);
    sign('咖 啡 吧',0,.613,.318,1.224,.329,0,'#2d5147');
    box(oak,0,1.284,-1.168,3.476,2.498,.118);
    // Centre the complete sequence between the two tasting sightlines.
    sign('研磨   →   萃取   →   取餐',-.058,2.022,-1.096,1.758,.287,0,'#4e3428');
    for(const x of [-1.286,-.906,-.535]){
      tube(cream,[x,.967,-.077],[x,1.362,-.077],.127,.144);
      tube(dark,[x,1.362,-.077],[x,1.446,-.077],.152);
    }
    box(ink,-.413,1.168,-.056,.258,.397,.225);
    tube(0x765038,[-.415,1.339,-.056],[-.415,1.614,-.056],.083,.166);
    soft(steel,.155,1.217,-.034,.701,.507,.284,.076);
    soft(cream,.155,1.364,.101,.716,.201,.117,.036);
    box(ink,.157,1.235,.133,.229,.078,.151);
    for(const x of [-.063,.091,.327]){
      tube(steel,[x,1.386,.158],[x,1.386,.179],.047,.047,12);
      tube(pine,[x,1.386,.181],[x,1.386,.185],.032,.032,10);
    }
    box(ink,.104,1.262,.256,.081,.055,.295);
    for(const x of [-.013,.184,.398])tube(steel,[x,1.195,.092],[x,1.125,.139],.014);
    for(let j=0;j<8;j++)box(steel,-.031+j*.055,.981,.171,.024,.021,.184);
    for(let i=0;i<8;i++){
      const a=i*Math.PI*.25;
      oval(dark,-.414+.098*Math.cos(a),1.621,-.049+.114*Math.sin(a),.038,.019,.022);
    }
    for(const active of [false,true]){
      part({channel:'brew',active},()=>{
        const x=active?.719:.156;
        tube(cream,[x,.97,.168],[x,1.147,.168],.083,.104);
        tube(active?dark:0xd9c5a1,[x,1.143,.168],[x,1.15,.168],.086);
        if(active)oval(cream,x,1.151,.166,.033,.003,.054);
      });
    }
    attendant(s,.742,0,-.644,-.129,{coat:0x495e58});
    for(const x of [-.989,1.196])hangingLight(s,x,2.482,0,.202);
  });
  s.finish();
}
