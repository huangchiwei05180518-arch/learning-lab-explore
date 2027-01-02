// A room that the building's own crew works in. It stands on exactly the
// same plan as an exhibition hall (see workRoom in teaching-wing.js): bays,
// collision, guided stops and the roof line do not move when a building
// changes over. Plain walls with one ordinary window per bay replace the
// glazed aisle, and equipment stands on the floor or on a workbench at its
// real size. Names are small tags; the explanation belongs to the panel.
import {studio} from './studio.js';

const pi=Math.PI,steel=0x43525b,timber=0xb07a4c,oak=0xc99a66,paper=0xf6efdd,ink=0x26343c,
  ceiling=0xf3ede0,glow=0xfff0c4,glass=0xa9d3da;
// The largest tag allowed in a room. The post office is the reference.
export const tagLimit=[.9,.2];
export function tag(s,text,x,y,z,yaw=0,{h=.15,ink:fg='#26343c',back='#f4ecd9'}={}){
  const em=[...text].reduce((n,c)=>n+(c===' '?.28:c.codePointAt(0)<0x2000?.57:1),0);
  const w=em*h*2/3+.1;
  if(w>tagLimit[0]||h>tagLimit[1])throw RangeError('Tag too large: '+text);
  s.group(x,y,z,yaw,()=>{
    s.box(steel,0,0,-.013,w+.024,h+.024,.02);
    s.sign(text,0,0,0,w,h,0,back,fg);
  });
}
// Loose belongings shared by every room. Each stands on y=0 of its frame.
export function mug(s,x,y,z,c=0xc4573c){
  s.tube(c,[x,y,z],[x,y+.095,z],.037,.041,8);
  s.box(c,x+.05,y+.052,z,.03,.05,.014);
}
export function clipboard(s,x,y,z,yaw=0,tilt=0){
  s.group(x,y,z,yaw,()=>{
    s.box(timber,0,.008,0,.23,.014,.32,tilt);
    s.box(paper,0,.018,.012,.2,.006,.27,tilt);
    s.box(steel,0,.024,-.135,.09,.016,.03,tilt);
    for(let i=0;i<4;i++)s.box(0x8795a0,-.014,.0225,-.07+i*.045,.13,.003,.009,tilt);
  });
}
export function workbench(s,w,d,h=.84){
  const {box}=s;
  box(oak,0,h-.03,0,w,.06,d);
  box(steel,0,h-.1,0,w-.1,.08,d-.08);
  for(const a of [-1,1])for(const b of [-1,1])box(steel,a*(w/2-.07),(h-.1)/2,b*(d/2-.07),.06,h-.1,.06);
  box(timber,0,.24,0,w-.14,.035,d-.12);
}
// Low pieces below the windows, on the quiet side of the aisle.
const pieces={
  settle(s,w,d){
    const {box,soft,tube}=s;
    box(oak,0,.44,0,w,.05,d);
    for(const a of [-1,1])box(steel,a*(w/2-.09),.21,0,.05,.42,d-.06);
    box(steel,0,.13,0,w-.2,.03,d-.08);
    for(const x of [-.43,-.13]){
      for(const a of [-1,1]){
        tube(0x262b30,[x+a*.065,.15,-.03],[x+a*.065,.39,-.03],.052,.06,8);
        box(0x262b30,x+a*.065,.18,.03,.09,.07,.2);
      }
    }
    soft(0x9a4b36,w*.27,.585,0,.46,.24,.26,.07);
    box(0x2e2a29,w*.27,.72,0,.22,.022,.03);
    box(0xdfe6df,-w*.28,.49,0,.34,.05,.24);
    box(0x6f99a3,-w*.28,.519,0,.34,.01,.07);
  },
  sideboard(s,w,d){
    const {box,tube,soft}=s;
    box(0xd9d0bd,0,.42,0,w,.78,d);
    box(oak,0,.83,0,w+.04,.04,d+.03);
    for(const a of [-1,1]){
      box(0xc7bda8,a*w/4,.43,d/2+.006,w/2-.05,.68,.014);
      box(steel,a*.07,.58,d/2+.02,.016,.13,.016);
    }
    tube(0xd6dcdb,[-w*.33,.85,0],[-w*.33,1.06,0],.085,.07,10);
    box(ink,-w*.33+.1,.97,0,.035,.13,.022);
    mug(s,-w*.13,.85,.03);mug(s,-w*.03,.85,-.05,0x3e7482);mug(s,w*.05,.85,.06,0xe3b354);
    soft(0xeef0e8,w*.31,.93,0,.3,.16,.2,.03);
    box(0x3b8a68,w*.31,.93,.104,.1,.03,.006);box(0x3b8a68,w*.31,.93,.104,.03,.1,.006);
  }
};

function windowed(s,t,d,w,sill=.94,head=2.34){
  const {box,pane}=s,lip=.155,side=(d-w)/2,mid=(sill+head)/2;
  box(t.wall,0,sill/2,0,d,sill,lip);
  box(t.wall,0,(head+3.5)/2,0,d,3.5-head,lip);
  for(const a of [-1,1])box(t.wall,a*(w/2+side/2),mid,0,side,head-sill,lip);
  pane(0,mid,.02,w,head-sill,0,glass);
  for(const a of [-1,0,1])box(t.frame,a*(w/2-.025),mid,.01,.05,head-sill,.09);
  for(const y of [sill+.025,head-.025])box(t.frame,0,y,.01,w,.05,.09);
  box(t.frame,0,sill-.008,-.1,w+.14,.035,.1);
}
// Where the plan leaves a gap in a side wall, people walk through. from and
// to are the edges of the gap in the same frame as the wall.
function doorway(s,t,d,from,to){
  const {box}=s,lip=.155,w=to-from,m=(from+to)/2;
  for(const [a,b] of [[-d/2,from],[to,d/2]])if(b-a>.01)box(t.wall,(a+b)/2,1.75,0,b-a,3.5,lip);
  box(t.wall,m,2.99,0,w,1.02,lip);
  for(const a of [-1,1])box(t.frame,m+a*(w/2-.035),1.25,0,.09,2.5,.22);
  box(t.frame,m,2.49,0,w,.09,.22);
}
export function wallGap(e,a,{at,end,z}){
  const edge=e.x+a*(e.half-e.lip/2);
  const run=e.walls.filter(w=>w[0]<edge&&w[1]>edge&&w[3]-w[2]>e.lip*1.5&&w[2]<end&&w[3]>at).sort((p,q)=>p[2]-q[2]);
  if(run.length<2)return null;
  // Local +X runs along -Z on one side and along +Z on the other.
  return [run[0][3]-z,run[1][2]-z].map(u=>-a*u).sort((p,q)=>p-q);
}
// Paint line, skirting and the outer band of the building. Local +Z is out.
function dado(s,t,d,x=0){
  s.box(t.dado,x,.56,-.0795,d,1.1,.008);
  s.box(t.frame,x,1.12,-.083,d,.03,.014);
  s.box(steel,x,.16,-.087,d,.11,.02);
}
function bay(s,e,t,item){
  const {box,group}=s,{x,half,lip,side,inside}=e,{z}=item,d=item.end-item.at;
  box(t.wall,x,.041,z,2*half,.122,d);
  box(t.floor,x,.107,z,2*inside,.017,d);
  for(const v of [item.at,z])box(t.seam,x,.1163,v,2*inside,.003,.012);
  for(const a of [-1,1]){
    group(x+a*(half-lip/2),0,z,a*pi/2,()=>{
      const gap=wallGap(e,a,item);
      if(gap){
        doorway(s,t,d,...gap);
        for(const [l,r] of [[-d/2,gap[0]],[gap[1],d/2]])if(r-l>.01)dado(s,t,r-l,(l+r)/2);
      }else{
        if(a===side)box(t.wall,0,1.75,0,d,3.5,lip);
        else windowed(s,t,d,Math.min(1.56,d-.86));
        dado(s,t,d);
      }
      box(t.trim,0,3.2,.05,d,.52,lip);
      box(t.metal,-d/2+.066,1.75,.07,.136,3.5,.1);
    });
    const dx=half-.39,dY=.417,angle=-a*Math.atan2(dY,dx),len=Math.hypot(dx,dY),u=x+a*(.481+dx/2);
    box(t.roof,u,3.735,z,len+.043,.151,d,0,0,angle);
    box(t.trim,x+(half+.118)*a,3.503,z,.223,.236,d);
  }
  box(t.roof,x,3.9,z,1.02,.17,d);
  box(ceiling,x,3.3,z,2*inside,.07,d);
  for(const v of item.lights){
    box(0xd9d5c9,x,3.245,v,.33,.05,1.12);
    s.lit(()=>box(glow,x,3.216,v,.25,.012,1.02));
  }
}
function end(s,e,t,entrance){
  const {box,group}=s,{x,gate,half,inside,lip,front,end}=e,z=(entrance?front:end)+lip/2;
  group(x,0,z,entrance?pi:0,()=>{
    if(!entrance){windowed(s,t,2*half,2.06);dado(s,t,2*inside);return;}
    for(const a of [-1,1]){
      const w=half-gate;
      box(t.wall,a*(gate+w/2),1.75,0,w,3.5,lip);
      dado(s,t,inside-gate,a*(gate+inside)/2);
      box(t.frame,a*(gate+.035),1.25,0,.09,2.5,.22);
    }
    box(t.wall,0,2.99,0,2*gate,1.02,lip);
    box(t.frame,0,2.49,0,2*gate+.16,.09,.22);
    // The door stands open against the inner face, beyond the jamb.
    const dir=e.side;
    box(t.trim,dir*(gate+.56),1.24,-.112,.94,2.3,.045);
    s.pane(dir*(gate+.56),1.72,-.138,.44,.7,0,glass);
    box(steel,dir*(gate+.18),1.12,-.142,.03,.2,.03);
    // What people leave by the door they use every day.
    const u=-dir*(gate+.66);
    box(timber,u,1.72,-.096,.82,.62,.03);box(0xc9a271,u,1.72,-.113,.76,.56,.008);
    for(const [a,b,w,h,c] of [[-.24,.1,.2,.26,paper],[.02,.13,.22,.17,0xf3d27e],[.25,.08,.19,.27,paper],
      [-.2,-.16,.25,.16,0xbcd9cf],[.13,-.13,.28,.2,paper]])box(c,u+a,1.72+b,-.119,w,h,.004,0,0,a*.16);
    s.tube(ink,[u,2.45,-.08],[u,2.45,-.11],.16,.16,16);s.tube(paper,[u,2.45,-.11],[u,2.45,-.114],.135,.135,16);
    box(ink,u,2.49,-.117,.014,.09,.005);box(ink,u+.03,2.45,-.117,.07,.013,.005);
  });
  const board=entrance?e.doorTag:null;
  if(board)tag(s,e.flags,...board,pi);
  if(entrance)tag(s,e.exit,x,2.66,front+lip+.022,0,{h:.14,back:'#1f6a50',ink:'#f6fff4'});
  for(const a of [-1,1]){
    const A=[x+a*half,3.5,z],B=[x,3.5,z],C=[x,3.967,z];
    s.face(t.wall,A,B,C);s.face(t.wall,A,C,B);
  }
  box(t.trim,x,3.955,z,.864,.136,.187);
}
function station(s,e,item,draw){
  const {work,width,x,z}=item,[,d]=work.size;
  s.group(x,.1155,z,-e.side*pi/2,()=>{
    // back is the finished wall behind the equipment, in the same frame.
    const room={back:-(d/2+.131),width};
    if(work.mount==='floor')return draw(s,work,room);
    workbench(s,width-.1,d);
    s.group(0,.84,0,0,()=>{
      if(!work.parts)return draw(s,work,room);
      const [w,,h]=work.size;
      for(const [c,x,y,z,dx,dy,dz,roll=0] of work.parts)s.box(c,x*w,y*h,z*d,dx*w,dy*h,dz*d,0,0,roll);
    });
    tag(s,work.tag||work.name,0,.72,d/2+.016);
  });
}
// Planting behind a room at street level, on the bounds the plan reserves.
function yard(s,e,t){
  const {box,oval}=s,[l,r,n,f]=e.orchard,m=(n+f)/2;
  box(0x8eaf80,e.x,-.078,e.back+1.485,4.696,.146,3.156);
  box(t.dado,e.x,.24,m,r-l,.48,f-n);box(t.trim,e.x,.5,m,r-l+.05,.05,f-n+.05);
  for(let i=0;i<6;i++)oval(i%2?0x4f7d55:0x6b9a5c,l+.45+i*.72,.78,m+(i%2?.16:-.12),.42,.42+.07*(i%3),.4);
}
// turn is for a plan written in a half-turned frame.
export function* buildWorkRoom(list,e,theme,draw,approach,turn=0){
  const base=e.raised?e.height-.1155:0;
  const s=studio(list,0,base,0,47);
  s.group(0,0,0,turn,()=>{
    approach(s,e,theme);
    if(e.orchard&&!e.raised)yard(s,e,theme);
    end(s,e,theme,true);end(s,e,theme,false);
    for(const {kind,x,z,width,depth} of e.fittings)
      s.group(x,.1155,z,e.side*pi/2,()=>pieces[kind](s,width,depth));
  });
  s.finish();yield;
  for(const item of e.items){
    const r=studio(list,0,base,0,47);
    r.group(0,0,0,turn,()=>{bay(r,e,theme,item);
      // A bay that is a landing keeps its floor. Its building draws it.
      if(!item.landing)station(r,e,item,draw);});
    r.finish();yield;
  }
}
