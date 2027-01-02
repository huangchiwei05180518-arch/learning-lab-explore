import {scents,jewels} from './department-plan.js';

const teal=0x14524d,jade=0x258477,brass=0xdfac55,ivory=0xf8e6c4,ink=0x1f3241,
  wine=0x8d2840,blush=0xe3998c,cream=0xfff1cd,half=Math.PI/2;
const centre=([l,r,n,f])=>[(l+r)/2,(n+f)/2];
function bottle(s,x,h,z,tint,type){
  const {box,tube}=s;
  const a=.088+type*.022;
  if(type===1){
    tube(tint,[x,h+.011,z],[x,h+a+.037,z],.079,.055,7);
    tube(brass,[x,h+.011,z],[x,h+.029,z],.082,.08,7);
  }else{
    box(tint,x,h+a*.55,z,.126,a*1.1,.082);
    box(brass,x,h+.012,z,.129,.015,.084);
  }
  box(cream,x,h+.062,z+(type===1?.071:.042),.062,.037,.009);
  box(brass,x,h+a+.046,z,.046,.103,.043);
  box(type===0?teal:brass,x,h+a+.089,z,type===1?.098:.071,.038,.069,0,Math.PI*.25);
}
function perfume(s){
  const {box,group,sign}=s,[x,z]=centre(scents);
  group(x,0,z,0,()=>{
    box(teal,0,.536,0,2.114,.861,.794);
    box(ivory,0,.968,0,2.119,.11,.798);
    box(brass,0,.921,.4,2.117,.035,.023);
    box(brass,0,.208,.4,2.117,.057,.022);
    for(const x of [-.721,0,.721]){
      box(jade,x,.546,.409,.637,.554,.017);
      box(brass,x,.541,.422,.222,.222,.014,0,0,half*.5);
      box(teal,x,.541,.432,.161,.161,.008,0,0,half*.5);
    }
    box(0x194541,0,1.645,-.311,2.087,1.365,.107);
    // A brass fan radiates from the centre of the perfume wall.
    for(let i=0;i<15;i++){
      const t=i*Math.PI/14;
      const point=(a,r)=>[r*Math.cos(a),1.307+r*Math.sin(a),-.25];
      const a=point(t,.891),b=point(t,.192);
      s.tube(brass,b,a,.012,.009,5);
      if(i<14)s.face(i%2?0x6a9586:0x407768,[0,1.307,-.251],a,point(t+Math.PI/14,.891));
    }
    for(const h of [1.337,1.689]){
      box(brass,0,h,-.167,2.077,.037,.204);
      for(let i=0;i<7;i++){
        const k=i+(h>1.5?1:0);
        bottle(s,(i-3)*.292,h+.02,-.153,[blush,0x55bbb3,0xe0ad56][k%3],k%3);
      }
    }
    sign('百 貨    ・    香 氛',-.248,2.114,-.195,1.344,.268,0,'#164740');
    for(const [i,colour] of [wine,0x3b9ea6,0xe69831].entries()){
      const x=(i-1)*.621;
      box(i===1?teal:0xcf9660,x,1.056,.168,.513,.061,.355);
      for(const a of [-1,1])bottle(s,x+.107*a,1.09,.185,colour,(i+(a+1)/2)%3);
    }
  });
}
function jewellery(s){
  const {box,group,sign}=s,[x,z]=centre(jewels);
  group(x,0,z,-half,()=>{
    box(ink,0,.564,0,1.069,.91,.737);
    box(brass,0,1.014,0,1.073,.061,.746);
    box(0x303657,0,1.059,0,1.063,.041,.736);
    box(ink,0,1.644,-.329,1.067,1.401,.073);
    for(const x of [-.503,.503]){
      box(brass,x,1.529,.351,.031,.947,.03);
      box(brass,x,2.143,-.273,.021,.428,.022);
    }
    box(ink,0,2.094,.34,1.072,.276,.056);
    sign('珠 寶 飾 品',0,2.092,.373,.934,.239,0,'#252445');
    box(brass,0,1.942,.354,1.049,.036,.028);
    // An inclined jewellery bust, actual chain and a stone under glass.
    box(0x624052,0,1.218,-.061,.322,.246,.214);
    s.face(0x773952,[-.176,1.192,.119],[.176,1.192,.119],[.358,1.702,-.048],[-.358,1.702,-.048]);
    for(const d of [-1,1]){
      s.tube(brass,[d*.244,1.686,-.008],[0,1.37,.106],.014,.014,6);
      for(const i of [.16,.43,.71])box(cream,d*.244*i,1.37+.316*i,.116-.107*i,.043,.043,.04,0,0,half/2);
      box(blush,d*.354,1.136,.182,.245,.113,.243);
      s.ring(brass,d*.354,1.246,.198,.063,.012,.218);
      box(cream,d*.354,1.308,.213,.053,.053,.048,0,0,half/2);
    }
    box(brass,0,1.346,.134,.129,.129,.038,0,0,half/2);
    box(0x52d2bb,0,1.346,.158,.096,.096,.017,0,0,half/2);
    s.pane(0,1.494,.363,.995,.845);
  });
}

export function beautyCounters(s){
  perfume(s);
  jewellery(s);
  // Keep the entire opening free below the canopy.
  s.group(-.746,2.172,33.919,-half,()=>{
    s.box(teal,0,0,0,2.053,.342,.076);
    s.sign('百 貨    ・    香氛  飾品',0,0,.041,1.902,.257,0,'#165551');
    for(const x of [-.966,.966])s.box(brass,x,.104,0,.046,.301,.089);
  });
  for(const z of [33.731,34.607])s.box(brass,-.089,.109,z,1.707,.011,.029);
}
