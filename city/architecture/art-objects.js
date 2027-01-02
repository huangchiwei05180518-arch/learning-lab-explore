// Four views of ONE existing experiment. Every silhouette and every
// reading uses the puppet or the measure() used by the shared reader.
import {model,measure} from '../shadow/model.mjs';

const oak=0x693d36,gold=0xd8a559,cream=0xffe2ac,wine=0x762944,
  navy=0x172c3e,blue=0x225a66,dim=0xaed9cf,ink=0x322139;
const sides=[-1,1];
function frame(s,x,y,z,w,h,c){
  s.soft(c,x,y,z,w,h,.182,.129);
  s.soft(gold,x,y,z+.093,w-.131,h-.131,.033,.11);
  s.soft(ink,x,y,z+.122,w-.203,h-.2,.04,.091);
  for(const d of sides)for(const t of sides){
    s.oval(gold,x+d*(w/2-.164),y+t*(h/2-.164),z+.157,.035,.035,.035);
  }
}
function lamp(s,x,y,z){
  s.ring(gold,x,y,z,.168,.027);
  s.oval(0xffbc4a,x,y,z,.122,.122,.122);
}
export function theatre(s){
  const b=s.box;
  // The puppet and shadow are emitted in local coordinates at the
  // original stage origin. project() then moves only these two parts.
  s.group(0,0,6,0,()=>s.shadow.stage(s,true,2));
  // The rear aisle is open too. Tension straps, brass eyes and crossed
  // timber stay within the screen clearance on the reverse face.
  b(0x886245,0,1.993,-2.846,4.957,3.448,.051);
  for(const t of sides){
    b(ink,t*2.361,2.183,-2.904,.134,4.152,.071);
    b(gold,t*2.361,2.178,-2.946,.056,4.032,.017);
    b(oak,0,1.988+t*1.582,-2.89,4.725,.152,.071);
    b(gold,0,1.988+t*1.583,-2.929,4.607,.043,.033);
  }
  for(let k=-3;k<=3;k++){
    const x=.662*k;
    b(k%2?0xb57b53:0xc79160,x,1.982,-2.881,.604,2.917,.026);
    b(ink,x-.309,1.992,-2.909,.058,2.936,.028);
    for(const t of sides){
      const y=1.987+t*1.283;
      s.ring(gold,x,y,-2.912,.078,.017);
      b(ink,x,y+t*.141,-2.937,.034,.257,.026);
      s.tube(t===1?oak:0x7b4133,[x-.297,1.984+t*.808,-2.929],[x+.292,1.984+t*.041,-2.929],.043,.043,6);
    }
  }
  s.soft(gold,0,2.325,-2.96,1.252,.474,.046,.084);
  s.sign('幕背',0,2.325,-2.987,1.19,.412,Math.PI,'#493043');
  b(ink,0,4.391,-2.59,6.333,1.353,.422);
  b(wine,0,4.393,-2.34,6.074,1.126,.088);
  b(gold,0,4.931,-2.264,6.122,.047,.071);
  b(gold,0,3.817,-2.264,6.128,.068,.085);
  for(let i=-10;i<=10;i++){
    const x=i*.281;
    b(i%2?0xa0474d:0x85334b,x,4.436,-2.248,.069,.862,.051);
    s.oval(cream,x,.25,1.612,.043,.044,.04);
  }
  for(const d of sides){
    b(oak,d*2.443,.432,-.462,.103,.288,4.117);
    b(gold,d*2.452,.504,-.462,.11,.049,4.119);
    b(gold,d*2.44,2.238,-2.299,.075,3.554,.093);
    s.ring(gold,d*2.313,4.361,-2.15,.316,.028);
    s.oval(cream,d*2.313,4.361,-2.14,.139,.139,.062);
    s.tube(ink,[d*2.761,4.993,-2.57],[d*2.761,5.541,-2.57],.05);
    for(let j=0;j<2;j++){
      const x=d*(2.59+j*.39);
      s.tube(gold,[x,1.322,-2.59],[x,1.43,-2.59],.267,.267,12);
      s.tube(0xbd863f,[x,.185,-2.59],[x,.27,-2.59],.256,.256,12);
    }
    for(const z of [1.36,-.224,-1.918])s.oval(gold,d*2.399,.599,z,.059,.038,.065);
  }
  s.soft(gold,0,4.327,-2.114,3.273,.847,.17,.182);
  s.part({workLabel:'puppet'},()=>s.sign('皮影小試驗',0,4.328,-2.021,3.181,.748,0,'#582439'));
  b(gold,0,.441,1.586,4.913,.045,.052);
  b(oak,0,.233,1.587,4.914,.213,.039);
  s.pool(0x8a4525,-1.253,.596,1.28,.771,.321);
}
function cabinet(s,width,z,depth,c){
  const b=s.box;
  s.soft(oak,0,.407,z,width-.303,.599,depth-.276,.084);
  b(c,0,.462,z+.5*depth-.13,width-.332,.451,.065);
  for(let i=-3;i<=3;i++){
    const x=(width-.562)*i/7;
    b(0x321e29,x,.469,z+.5*depth-.077,(width-.88)/7,.313,.049);
    b(gold,x,.53,z+.5*depth-.04,.138,.033,.042);
  }
  s.soft(gold,0,.694,z,width-.074,.087,depth-.075,.021);
  s.soft(c,0,.788,z,width,.153,depth,.068);
}
export function bench(s){
  const b=s.box;
  cabinet(s,4.614,.095,1.282,wine);
  frame(s,0,2.344,-.353,4.346,3.098,oak);
  b(wine,0,3.918,-.283,4.079,.472,.269);
  s.sign('剪影工坊',0,3.928,-.139,2.049,.423,0,'#702740');
  for(const d of sides){
    const x=d*1.861;
    s.tube(gold,[x,1.104,-.008],[x,3.621,-.008],.047);
    for(let k=0;k<5;k++){
      const y=k*.437+1.48;
      s.tube(k%2?wine:blue,[x,y-.165,-.014],[x,y+.159,-.014],.114);
    }
    s.ring(gold,x,1.089,.021,.127,.028);
    s.tube(ink,[x,1.126,.022],[x-d*.324,1.376,.022],.041);
  }
  // The two lamp conditions are identical in pose, scale and outline.
  for(const active of [false,true])s.part({channel:'artCutout',active},()=>{
    b(active?0xffe3a8:0x96c5b5,0,2.348,-.173,3.631,2.674,.038);
    s.group(-.086,2.338,-.021,0,()=>s.shadow.heron(s,active),2.224);
    b(active?ink:gold,-.325,1.126,-.027,.041,.528,.038);
    s.soft(active?0xf7be49:0x335552,0,.913,.482,.672,.131,.19,.04);
    s.sign(active?'背光':'正面光',0,.763,.745,1.039,.25,0,'#4f253a');
  });
  for(const d of sides){
    for(let k=0;k<4;k++){
      const x=d*(.752+.21*k);
      b([0x43988c,0xce7940,0xba334e,0x315775][k],x,.891,.376,.183,.044,.369,0,.16*d);
    }
  }
}
const mark=.572,base=1.396;
export function triptych(s){
  const b=s.box;
  for(const [j,d] of model.positions.entries()){
    const x=(j-1)*2.458,h=measure(d).shadowHeight;
    frame(s,x,2.221,-.15,2.286,3.482,oak);
    b(cream,x,2.253,.004,2.031,2.983,.035);
    s.group(x-.052,base+mark*h/2,.069,0,()=>s.shadow.heron(s,true),mark*h);
    b(ink,x,.93,.037,2.096,.383,.052);
    s.sign('離燈 '+d+' 格',x,.94,.067,1.586,.32,0,'#30213b');
    s.part({channel:'artRulers',active:true},()=>{
      const u=x+.904;
      b(blue,u,base+mark*1.5,.079,.036,mark*3,.019);
      for(let i=0;i<=6;i++){
        const w=i%2?.069:.142;
        b(blue,u-w/2,base+mark*i/2,.094,w,.029,.022);
      }
      for(const y of [base,base+mark*h])b(0xc65131,x,y,.037,1.813,.019,.021);
      s.sign('影高 '+h+' 格',x,3.518,.07,1.807,.352,0,'#215661');
    });
  }
}
export function rail(s){
  const b=s.box,start=-2.223,unit=-2*start/model.screenDistance,y=2.27;
  cabinet(s,5.598,.009,1.188,navy);
  frame(s,0,2.357,-.432,5.624,3.244,blue);
  b(dim,0,2.307,-.254,5.167,2.289,.076);
  b(navy,-start,y,-.113,.095,2.51,.159);
  b(gold,0,1.369,.035,4.891,.062,.066);
  for(let i=0;i<=model.screenDistance;i++){
    const x=start+i*unit;
    b(cream,x,1.364,.089,.049,.169,.06);
    s.sign(String(i),x,1.079,.176,.279,.261,0,'#173442');
  }
  lamp(s,start,y,.02);
  s.tube(oak,[start,1.484,.038],[start,y-.192,.038],.044);
  s.sign('燈',start,2.782,-.142,.406,.291,0,'#54293d');
  s.sign('幕',-start,3.612,-.165,.428,.318,0,'#27324b');
  for(const d of model.positions){
    const h=measure(d).shadowHeight,x=start+d*unit;
    s.part({artDistance:d},()=>{
      b(0xe27a39,x,1.508,.145,.536,.117,.264);
      s.tube(gold,[x-.079,1.539,.15],[x-.079,y-unit/2,.15],.022);
      s.group(x,y,.179,0,()=>s.shadow.heron(s,false),unit);
      b(0xdc6c32,-start,y,.051,.113,h*unit,.06);
      for(const side of sides){
        const top=y+side*unit*h/2;
        s.tube(0x714331,[start,y,-.136],[-start,top,-.136],.012,.012,5);
        b(cream,-start,top,.071,.308,.049,.032);
      }
      s.sign('離燈 '+d+' 格',-.941,3.634,-.192,1.622,.361,0,'#783545');
      s.sign('影高 '+h+' 格',.927,3.634,-.192,1.893,.361,0,'#215661');
    });
  }
}
