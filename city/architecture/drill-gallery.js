import {buildWorkRoom,tag,mug,clipboard,workbench} from './workroom.js';
import {bridge} from './drill-forms.js';
import {attendant} from './people.js';

const steel=0x3c4a53,red=0xba3929,brass=0xd9a441,canvas=0xe5d8b4,rubber=0x2a3036,
  alloy=0xb8c4c6,white=0xf1f0e8,yellow=0xf0b93c,blue=0x2f7f90,oak=0xc99a66,timber=0xb07a4c,ink=0x26343c;
const theme={wall:0xeee6d3,dado:0xb9c8c1,frame:0x5a6a6d,trim:0xb5392d,metal:steel,
  floor:0xa9b2ad,seam:0x8f9995,roof:0x59665f};

function rolledHose(s,x,y,z,r=.19){
  s.tube(canvas,[x,y+r,z-.035],[x,y+r,z+.035],r,r,14);
  s.tube(0xb9a87d,[x,y+r,z+.035],[x,y+r,z+.039],r*.62,r*.62,12);
  s.tube(canvas,[x,y+r,z+.039],[x,y+r,z+.043],r*.4,r*.4,10);
  s.tube(brass,[x+r*.92,y+.05,z-.05],[x+r*.92,y+.05,z+.06],.036,.036,8);
}
const model={
  // The building's own pipe, with a hose left coupled after practice.
  riser(s,work,{back}){
    const {tube,box,ring}=s,x=-.62,z=back+.15;
    box(0x6f7f80,0,.006,.02,1.98,.012,.6);
    tube(red,[x,0,z],[x,3.15,z],.058,.058,12);
    for(const y of [.02,3.1])tube(steel,[x,y,z],[x,y+.05,z],.1,.1,12);
    for(const y of [.55,2.1])box(steel,x,y,back+.05,.17,.05,.1);
    tube(red,[x,1.02,z],[x,1.02,z+.17],.05);
    tube(brass,[x,1.02,z+.15],[x,1.02,z+.27],.07,.07,12);
    tube(steel,[x,1.06,z+.1],[x,1.19,z+.1],.018);
    ring(red,x,1.19,z+.1,.075,.014,Math.PI/2);
    tube(steel,[x,1.5,z],[x,1.5,z+.1],.02);
    tube(white,[x,1.5,z+.1],[x,1.5,z+.125],.07,.07,14);
    box(red,x+.012,1.515,z+.128,.01,.05,.004,0,0,-.7);
    const run=[[x,1.02,z+.27],[x+.02,.84,z+.38],[x+.07,.5,z+.37],[x+.14,.16,z+.34],[x+.34,.06,z+.36],[x+.62,.05,z+.4]];
    for(let i=1;i<run.length;i++)tube(canvas,run[i-1],run[i],.04,.04,8);
    tube(brass,run.at(-1),[x+.74,.05,z+.41],.046,.046,8);
    tube(rubber,[x+.74,.05,z+.41],[x+.97,.06,z+.42],.036,.022,8);
    // Wall cabinet with a flaked hose, door folded back.
    box(red,.34,1.42,back+.09,.86,.86,.18);
    box(0x6d211d,.34,1.42,back+.182,.78,.78,.006);
    for(let i=0;i<7;i++)box(i%2?canvas:0xd3c499,.04+i*.085,1.45,back+.2,.062,.56,.05);
    tube(rubber,[.67,1.2,back+.22],[.67,1.52,back+.22],.022,.04,8);
    box(red,.81,1.42,back+.3,.03,.86,.26);
    // Dry hoses waiting to go back on the engine.
    box(oak,.42,.16,-.02,1.06,.04,.4);
    for(const a of [-1,1])box(steel,.42+a*.5,.07,-.02,.04,.14,.38);
    for(let i=0;i<3;i++)rolledHose(s,.08+i*.36,.18,-.03+i%2*.05,.165);
    tag(s,'送水口',-.32,1.66,back+.03);
  },
  // Detectors come down for cleaning and a smoke test. The good one on the
  // soffit has the pole and cup under it.
  detector(s,work,{back}){
    const {tube,box,soft}=s,x=.32;
    box(0xe0d8c5,0,2.97,back+.3,2.28,.44,.6);
    const at=back+.36;
    tube(white,[x,2.75,at],[x,2.69,at],.12,.12,16);
    tube(0xd7d9d2,[x,2.69,at],[x,2.655,at],.085,.07,16);
    box(red,x+.055,2.667,at+.05,.018,.012,.018);
    tube(alloy,[1.02,.02,.24],[x+.02,2.4,at],.014,.014,6);
    tube(0xc9d8d8,[x+.02,2.4,at],[x,2.6,at],.06,.13,14);
    s.group(x+.06,0,-.02,0,()=>{
      workbench(s,1.5,.6);
      for(const [u,v] of [[-.42,-.08],[-.16,-.12]]){
        tube(white,[u,.84,v],[u,.885,v],.1,.1,14);
        tube(u<-.3?0x3f8f68:0xd7d9d2,[u,.885,v],[u,.9,v],.072,.06,12);
      }
      box(blue,.12,.875,-.1,.19,.07,.14);
      for(let i=0;i<3;i++)box(i?rubber:brass,.07+i*.05,.925,-.1,.032,.05,.05);
      clipboard(s,-.16,.842,.15,.22);
      box(yellow,.14,.853,.14,.13,.02,.022,0,.5);box(alloy,.25,.853,.08,.12,.01,.01,0,.5);
      mug(s,.56,.84,.07);
      soft(0xd9623a,.55,.93,-.15,.24,.18,.18,.03);
      for(let i=0;i<4;i++)box(i%2?0xe7dfcc:0xc9b48c,-.36+i*.02,.29+i*.05,0,.42,.045,.3);
    });
    box(0x8b6a4a,x+.06,1.62,back+.02,1.32,.66,.03);
    for(const [u,h,c] of [[-.44,.3,red],[-.26,.36,steel],[-.08,.28,yellow],[.14,.4,alloy],[.34,.3,blue]]){
      box(c,x+.06+u,1.64,back+.06,.05,h,.03);box(rubber,x+.06+u,1.5,back+.062,.058,.12,.04);
    }
    attendant(s,-.79,0,-.06,Math.PI/2,{coat:0x2c4964,pants:0x232c38,trim:0xe2b04a,
      hands:[[-.12,.98,.37],[.13,.96,.35]]});
    tag(s,'待檢修',x-.38,.715,.296);
  },
  // Pads, chocks and cones for the ladder truck, in the order they leave.
  outrigger(s,work,{back}){
    const {tube,box,ring,oval}=s,x=.24,w=1.96,d=.62,c=back+.36;
    for(const a of [-1,1])for(const b of [-1,1])box(steel,x+a*w/2,.78,c+b*d/2,.05,1.56,.05);
    for(const y of [.1,.68,1.24])box(alloy,x,y,c,w,.035,d);
    for(let i=0;i<5;i++){
      box(i%2?rubber:yellow,x-.52,.147+i*.062,c,.62,.054,.56);
      if(i<4)box(i%2?yellow:rubber,x+.3,.147+i*.062,c,.62,.054,.56,0,.05*(i%2));
    }
    for(const u of [-.52,.3])box(rubber,x+u,.147+(u<0?4:3)*.062+.03,c+.1,.15,.012,.05);
    for(const u of [-.72,-.38]){
      box(yellow,x+u,.755,c+.02,.26,.11,.34);box(yellow,x+u,.825,c-.06,.26,.11,.2,.32);
    }
    for(let i=0;i<3;i++){
      const u=x+.02+i*.3;
      box(rubber,u,.712,c+.04,.24,.028,.24);
      tube(0xe2662f,[u,.72,c+.04],[u,1.12,c+.04],.088,.022,12);
      tube(white,[u,.87,c+.04],[u,.96,c+.04],.062,.045,12);
    }
    for(const [u,k] of [[-.7,yellow],[-.36,yellow],[.0,white]]){
      oval(k,x+u,1.31,c+.05,.135,.13,.16);box(k,x+u,1.285,c+.08,.3,.016,.36);
    }
    for(let i=0;i<4;i++)ring(i%2?0xd98a3a:0xe7a650,x+.44,1.285+i*.032,c+.03,.16,.022,Math.PI/2);
    // One jack left standing on its pad, as it would on the road.
    const u=-1.06;
    box(yellow,u,.03,c+.1,.42,.055,.46);
    tube(steel,[u,.06,c+.1],[u,.11,c+.1],.16,.13,14);
    tube(alloy,[u,.11,c+.1],[u,.5,c+.1],.042,.042,10);
    tube(red,[u,.48,c+.1],[u,1.02,c+.1],.078,.078,10);
    // The crew's own sketch: a wide stance around the cab.
    const y=2.08,k=back+.045;
    box(alloy,x,y,back+.02,1.5,.84,.03);box(white,x,y,back+.037,1.42,.76,.008);
    for(const v of [-.13,.13])box(blue,x,y+v,k,.8,.014,.004);
    for(const v of [-.4,.4])box(blue,x+v,y,k,.014,.27,.004);
    box(blue,x+.25,y,k,.012,.26,.004);
    for(const a of [-1,1])for(const b of [-1,1]){
      box(red,x+a*.26,y+b*.19,k,.013,.13,.004);
      box(red,x+a*.26,y+b*.28,k,.1,.07,.004);
    }
    box(alloy,x,y-.44,back+.07,.7,.02,.07);
    for(const [q,m] of [[-.1,blue],[.03,red]])box(m,x+q,y-.42,back+.07,.11,.02,.02);
    tag(s,'支腿墊板',x,.68,c+d/2+.03);
  }
};

// A table for talking through a street. Plain blocks stand on a road plan,
// with the crew's cups and notes around them. The open alley is the exit.
function drillTable(s,{x,z,width:w,depth:d,roofs}){
  const {box,tube}=s;
  s.group(x,.1155,z,Math.PI/2,()=>{
    const top=.8;
    box(oak,0,top-.025,0,w,.05,d);
    for(const a of [-1,1])for(const b of [-1,1])box(steel,a*(w/2-.1),top/2-.025,b*(d/2-.07),.05,top-.05,.05);
    box(steel,0,top-.09,0,w-.2,.06,d-.16);
    box(0xe9e6d8,0,top+.004,.01,2.04,.008,.52);
    box(0xaeb6b4,0,top+.0095,.17,2.04,.004,.14);
    box(0xaeb6b4,-.091,top+.0095,-.02,.16,.004,.5);
    for(let i=-3;i<=3;i++)box(white,i*.29,top+.0125,.17,.12,.002,.01);
    for(const [i,[u,h]] of roofs.entries()){
      box(i%2?timber:0xd2a877,u,top+.008+h/2,-.09,.3,h,.24);
      for(const a of [-1,1])box(red,u+a*.078,top+h+.036,-.09,.18,.016,.27,0,0,-a*.42);
      for(const a of [-1,1])box(ink,u+a*.075,top+.008+h*.55,.032,.05,.045,.004);
    }
    mug(s,1.06,top,.16,blue);mug(s,-1.09,top,-.18);
    clipboard(s,1.0,top+.002,-.1,-.3);
    box(red,-1.07,top+.01,.13,.014,.014,.15,0,.5);box(ink,-1.11,top+.01,.1,.014,.014,.15,0,.2);
    s.part({channel:'streetExit',active:true},()=>{
      box(0x5fdb8f,-.091,top+.014,.0,.1,.008,.5);
      for(const a of [-1,1])box(0xfff6bc,-.091+.027*a,top+.02,.12,.022,.006,.09,0,.663*a);
      tag(s,'出口 ↓',-.091,top-.07,d/2+.016,0,{h:.17,back:'#046444',ink:'#fff6e0'});
    });
  });
}
function approach(s,e){
  bridge(s,e);
  drillTable(s,e.lesson);
  tag(s,'訓練塔',e.x,2.66,-e.landing+.006);
}
export function* drillGallery(list,e){
  yield* buildWorkRoom(list,e,theme,(s,work,room)=>{
    if(!model[work.model])throw Error('Unknown fire equipment '+work.id);
    model[work.model](s,work,room);
  },approach,Math.PI);
}
