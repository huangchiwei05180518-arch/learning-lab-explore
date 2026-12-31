// One brick plinth, window section and through-door for both scales.
// Mullions and signs are built from inside the actual walkable openings.
import {centre} from './camp-post.js';
const pi=Math.PI, zinc=0x527379, night=0x233d45, brick=0xb35e43,
  cream=0xffefce, plaster=0xe8d7b7, timber=0xb97543, amber=0xf4b64d;

export function slab(s,rect,color,y,h,gap=0){
  const [x,z]=centre(rect);
  s.box(color,x,y,z,rect[1]-rect[0]-gap*2,h,rect[3]-rect[2]-gap*2);
}
function wall(s,width,door,trim,small){
  const {box,pane}=s;
  if(door){
    box(trim,0,2.657,0,width,.805,.196);
    box(amber,0,.074,0,width,.026,.44);
    for(const a of [-1,1]){
      box(night,a*(width/2+.051),1.137,0,.11,2.274,.226);
      box(timber,a*(width/2+.052),1.13,.119,.092,2.21,.022);
    }
    box(night,0,2.276,0,width+.22,.081,.215);
    box(night,0,2.922,.093,width+.58,.079,.45);
    box(amber,0,2.96,.314,width+.579,.028,.021);
    return;
  }
  box(brick,0,.489,0,width,.976,.16);
  box(plaster,0,2.655,0,width,.79,.16);
  box(cream,0,.94,0,width,.066,.24);
  box(night,0,2.254,.026,width,.076,.23);
  box(trim,0,.207,.002,width,.227,.187);
  if(width<1.08){
    box(trim,0,1.62,0,width,1.39,.165);
    return;
  }
  const count=Math.ceil(width/(small?1.13:1.8)),span=width/count;
  pane(0,1.584,0,width,1.29,0,0x57828b);
  for(let i=0;i<=count;i++){
    const x=-width*.5+i*span;
    box(night,x,1.621,0,.089,1.325,.154);
    if(i<count){
      box(zinc,x+span*.5,2.026,.005,span-.069,.044,.084);
      if(!small&&i%2===0){
        box(timber,x+.13,1.63,.144,.058,1.28,.208,0,-.32);
        box(timber,x+.28,1.63,.144,.058,1.28,.208,0,-.32);
      }
    }
  }
}

// Exterior faces point out from each wall. The return face gets its own
// artwork and an opaque backing, never a mirrored texture on the glass.
export function quarters(s,r,trim,ink,back,small=false){
  const {box,group,sign}=s,[l,h,n,b]=r.bounds,[x,z]=centre(r.bounds);
  const w=h-l,d=b-n;
  slab(s,r.bounds,small?0xdbc899:0xdab881,.024,.085);
  slab(s,r.bounds,night,3.067,.112,-.104);
  slab(s,r.bounds,cream,2.986,.056,.064);
  for(const [side,cx,cz,yaw,length] of [
    ['north',x,n+.08,pi,w],['east',h-.08,z,pi/2,d],
    ['south',x,b-.08,0,w],['west',l+.08,z,-pi/2,d]]){
    group(cx,0,cz,yaw,()=>{
      const opening=r.entries[side];
      if(opening){
        const offset=((opening[0]+opening[1])/2-(side==='south'?x:z))*(side==='east'?-1:1);
        const span=opening[1]-opening[0];
        for(const a of [-1,1]){
          const width=length/2-a*offset-span/2;
          group(a*(length-width)/2,0,0,0,()=>wall(s,width,false,trim,small));
        }
        group(offset,0,0,0,()=>wall(s,span,true,trim,small));
        s.part({lintel:true},()=>sign(r.title,offset,2.57,.116,Math.min(2.04,span+.09),.424,0,ink));
        s.part({lintel:true},()=>sign(side==='south'?'往警戒棚':back,offset,2.586,-.114,span-.077,.393,pi,ink));
      }else wall(s,length,false,trim,small);
      box(trim,0,2.943,.079,length,.138,.091);
    });
  }
  if(small){
    box(night,x,3.159,z,w+.34,.163,d+.336);
    box(zinc,x,3.258,z,w+.32,.069,d+.32);
    box(cream,x,3.175,z,w+.351,.029,d+.35);
  }else{
    // Vented ridge, weathered folded zinc and exposed ties above the aisle.
    const span=w/2+.275,slope=1.451,angle=Math.atan(slope/span);
    for(const side of [-1,1]){
      const offset=x+side*span/2,run=Math.hypot(span,slope);
      box(zinc,offset,3.822,z,run,.158,d+.532,0,0,-side*angle);
      for(let i=0;i<9;i++)box(0x84a095,offset,3.906,n-.205+(d+.414)*i/8,run,.048,.056,0,0,-side*angle);
    }
    box(night,x,4.61,z,.3,.136,d+.55);
    for(const end of [n+.07,b-.07]){
      s.face(trim,[l,3.055,end],[h,3.055,end],[x,4.536,end]);
      s.face(trim,[h,3.055,end],[l,3.055,end],[x,4.536,end]);
      for(let i=0;i<3;i++)box(zinc,x,3.424+i*.168,end,2.94-i*.652,.088,.18);
    }
    for(let i=0;i<5;i++)box(timber,x,2.887,n+.4+i*(d-.8)/4,w-.33,.16,.151);
  }
  for(const a of [-1,1])for(const k of [-1,1]){
    box(trim,x+a*(w/2-.111),1.533,z+k*(d/2-.111),.249,3.064,.249);
  }
}
export function buildSentry(s,post){
  const {booth,desk}=post,{box,sign,group}=s,[x,z]=centre(desk);
  const ink='#21454a';
  quarters(s,booth,0x35545d,ink,'回中庭',true);
  slab(s,desk,night,.54,.941,.047);
  slab(s,desk,timber,1.053,.104);
  group(x,0,z,-pi/2,()=>{
    box(zinc,0,1.201,-.134,.345,.242,.187);
    box(night,0,1.499,-.147,.87,.603,.088);
    box(0xb1decd,0,1.505,-.096,.78,.49,.017);
    sign('松隊  17',0,1.505,-.079,.731,.244,0,ink);
    box(amber,-.693,1.139,.033,.305,.061,.391);
    box(cream,-.666,1.176,.057,.254,.024,.321,0,-.08);
    for(const a of [-.174,0,.174])box(0xb9bfa8,a,1.117,.201,.16,.025,.14);
    box(zinc,.673,1.238,-.089,.241,.272,.156);
    box(night,.748,1.498,-.124,.031,.338,.032,0,0,-.12);
    box(amber,.68,1.251,.001,.119,.036,.034);
  });
  box(night,x-.736,2.73,z,.32,.059,1.325);
  box(cream,x-.736,2.691,z,.235,.047,1.247);
  s.lit(()=>{box(0xffecba,x-.736,2.659,z,.236,.025,1.247);s.pool(0xd68944,x,1.112,z,.619,.964);});
  // Walk through the gate. A low, coloured branch leads to the booth,
  // without cutting across the two original exhibition arrows.
  box(0xe9d5b1,3.266,.032,z,1.817,.044,1.86);
  box(amber,2.953,.068,z,2.395,.027,.113);
  for(const a of [-1,1])box(amber,3.744,.076,z+a*.152,.487,.017,.077,0,a*.693);
  box(0x24434b,5.55,2.567,61.726,2.23,.567,.107);
  sign('值勤報到',5.55,2.574,61.654,1.97,.445,pi,ink);
}
