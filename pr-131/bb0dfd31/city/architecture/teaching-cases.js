// The visible garden is a pedestrian crossing, not a strip of spare cases.
// The covered terrace is shared by the operating room and the public aisle.
import {galleryTitle} from './teaching-wing.js';
import {studio} from './studio.js';

const pi=Math.PI,steel=0x264252,paper=0xffefc6,slate=0x2d5660,light=0xffdc89,wood=0xc88742;
const moss=0x438563,leaf=0x89b659,clay=0xb9673d,zinc=0x9cbdbe,aqua=0x47adbc;
const grass={dark:0x15564b,trim:0xbd6536,wall:0xeac8a1,metal:0xd08c46,glass:0x83c4bc,ink:'#174d44'};
const clean={dark:0x195a6e,trim:0x208489,wall:0xe2eeeb,metal:0xb1cccc,glass:0xffba46,ink:'#125067'};

function garden(s,e,t){
  const {box,tube,sign,oval}=s;
  const {terrace:[l,r,n,f],side,x,door,aisle,grid,posts,beds}=e;
  const w=r-l,d=f-n,m=(l+r)/2,z=(n+f)/2;
  box(grid?0xe7c696:0xb3d0cc,m,.035,z,w,.105,d);
  box(paper,m,.092,aisle,w,.018,1.453);
  const deckY=3.245;
  box(t.dark,m,deckY,f-.219,w,.226,.342);
  box(t.dark,m,deckY,n+.225,w,.226,.212);
  s.pane(m,deckY+.083,z,w,d-.369,0,0x91c7cf,pi/2);
  const count=Math.ceil(w/.644);
  for(let k=0;k<=count;k++){
    const u=l+w*k/count;
    box(t.metal,u,deckY+.013,z,.113,.165,d);
    box(paper,u,deckY-.083,z,.114,.031,d);
    if(k%2===1)box(light,u,deckY-.113,aisle,.129,.045,1.118);
  }
  for(const u of posts){
    box(t.dark,u,1.644,f-.278,.164,3.204,.163);
    for(const dir of [-1,1]){
      const v=Math.max(l,Math.min(r,u+.605*dir));
      tube(t.metal,[u,2.202,f-.273],[v,3.193,f-.273],.062);
    }
  }
  // Surface arrows repeat along the two directions without furniture
  // obstructing the public east–west footpath.
  const dx=side*(x-door);
  for(const dir of [-1,1]){
    const color=dir>0?t.dark:clay;
    const v=aisle+dir*.197;
    box(color,(x+door)/2,.109,v,dx,.013,.065);
    for(let i=0;i<Math.ceil(dx/2.264);i++){
      const u=door+side*(i+.5)*dx/Math.ceil(dx/2.264);
      for(const a of [-1,1])box(color,u,.116,v+a*.079,.227,.009,.043,0,dir*side*a*.76);
    }
    box(color,x+dir*.163,.109,(aisle+f)/2,.067,.017,f-aisle);
    box(color,door+dir*.163,.109,(aisle+n)/2,.067,.017,aisle-n);
  }
  if(grid)for(const a of [5.16,6.831,8.472]){
    // Planting screen against the outer wall of the apparatus room.
    box(t.dark,a,1.725,n+.042,1.67,2.12,.109);
    for(let i=0;i<6;i++){
      const u=a-.676+.272*i;
      box(t.metal,u,1.712,n+.128,.123,2.03,.081);
      for(let j=0;j<3;j++){
        const h=1.024+j*.616+.107*Math.sin(i+j);
        oval((i+j)%2?moss:leaf,u,h,n+.186,.159,.297,.149,0,0,(i%2?.391:-.396));
      }
    }
  }
  for(const [i,[a,b,c,d]] of beds.entries()){
    const u=(a+b)/2,v=(c+d)/2,width=b-a;
    box(t.trim,u,.247,v,width,.312,d-c);
    box(steel,u,.119,v,width+.022,.079,d-c+.031);
    if(!i){
      for(let k=0;k<5;k++)box(wood,u,.443,c+.092+k*.14,width+.039,.087,.119);
      for(const y of [.655,.833])box(wood,u,y,d-.061,width,.131,.081);
      for(const a of [-1,1])box(steel,u+.353*a,.632,d-.013,.047,.494,.053);
    }else{
      box(t.wall,u,.405,v,width+.061,.139,d-c+.052);
      for(let j=0;j<5;j++){
        const q=a+(j+.5)*width/5;
        oval(j%2?leaf:moss,q,.624,v,.191,.221+j%2*.21,.247);
        oval(leaf,q+.074,.665+j%2*.187,v-.153,.084,.131,.157);
      }
    }
  }
  const axis=(u,labels)=>{
    s.group(u,2.724,aisle,-side*pi/2,()=>{
      for(const a of [-1,1])box(steel,a*.655,.212,0,.027,.531,.037);
      box(t.dark,0,0,0,1.692,.397,.119);
      sign(labels[0],0,0,.068,1.603,.339,0,t.ink);
      sign(labels[1],0,0,-.068,1.603,.339,pi,t.ink);
    });
  };
  axis(door+side*dx*.447,[e.flags+'  ↑','回正門  ↑']);
}

function endWall(s,e,t,entrance){
  const {box,pane,sign}=s;
  const {x,gate,half,lip,front,end}=e,z=(entrance?front:end)+lip/2;
  const halfOpen=entrance?gate:0;
  for(const a of [-1,1]){
    const w=half-halfOpen,u=x+a*(half+halfOpen)/2;
    box(t.wall,u,.439,z,w,.813,lip);
    box(t.trim,u,.842,z,w,.084,lip+.103);
    box(t.dark,u,2.92,z,w,.76,lip);
    pane(u,1.739,z,w,1.764,0,t.glass);
    for(const v of [half,halfOpen+(half-halfOpen)/2])
      box(steel,x+a*v,1.739,z,.081,1.789,.153);
    for(const y of [.921,2.239,2.525])box(t.dark,u,y,z,w,.069,.111);
    if(entrance)box(t.dark,x+a*(gate+.05),1.267,z,.121,2.467,.241);
  }
  if(entrance){
    box(t.dark,x,2.958,z,2*gate,.891,lip);
    if(e.bridgeBoard){
      const [w,h]=e.bridgeBoard;
      box(t.trim,x,e.title[1],e.title[2]+.053,w+.058,h+.064,.093);
      sign(e.flags,...e.title,w,h,pi,t.ink);
    }else{
      box(t.trim,x,e.title[1],e.title[2]+.087,1.742,.478,.157);
      sign(e.flags,...galleryTitle(e),pi,t.ink);
      box(steel,x,2.552,z-.277,2.473,.092,.735);
      box(light,x,2.493,z-.389,1.95,.03,.215);
    }
    sign(e.exit||'回休息廊',x,2.763,z+.092,1.95,.384,0,t.ink);
  }else{
    box(t.dark,x,2.819,z-.084,2.111,.459,.14);
    sign(e.turnBack||'回正門  ↶',x,2.812,z-.171,1.983,.393,pi,t.ink);
  }
  box(t.wall,x,3.495,z,2*half,.412,lip);
  box(t.dark,x,3.648,z,2*half,.096,lip);
  for(const a of [-1,1]){
    const A=[x+a*half,3.644,z],B=[x,3.644,z],C=[x,3.967,z];
    s.face(t.wall,A,B,C);s.face(t.wall,A,C,B);
  }
  box(t.trim,x,3.955,z,.864,.136,.187);
}
// A walk-through bay, not a transparent door. Its two headers have
// independent front faces, with an opaque timber transom between them.
function sidePorch(s,e,t,d){
  const {box,sign}=s,{lip,sideDoor:{x,g,plate:[px,h,,w,height]}}=e;
  const depth=x+lip/2-px;
  // Recess the two open sliding leaves into the fixed end bays.
  // No crossbar or glazing in the walking opening. The lit edges and
  // the floor runners meet at the same clearance as the collision gate.
  for(const dir of [-1,1]){
    box(t.dark,dir*(g+.057),1.285,.188,.11,2.53,.264);
    box(light,dir*(g+.02),1.322,.328,.034,2.307,.033);
    box(t.trim,dir*(g+.198),1.286,.195,.116,2.425,.115);
  }
  box(t.dark,0,3.092,0,d,1.161,lip);
  box(t.metal,0,3.061,.218,2*g+.442,.139,.734);
  box(steel,0,h,.098,2*g+.128,.493,.533);
  box(t.dark,0,.099,1.491,2*g+.286,.046,3.148);
  box(paper,0,.124,1.51,2*g-.126,.012,3.091);
  box(light,0,2.498,.237,2*g-.166,.032,.181);
  const plate=(title,z,yaw)=>s.part({lintel:true,localGeometry:true},()=>
    sign(title,0,h,z,w,height,yaw,t.ink));
  plate(e.flags,depth,0);
  plate('回城市步道',-.181,pi);
  box(t.wall,0,.047,1.033,2*g+.356,.118,2.32);
  box(paper,0,.113,.635,2*g-.14,.014,2.961);
  for(const a of [-1,1]){
    const width=d/2-g;
    box(t.wall,(g+width/2)*a,1.291,0,width,2.475,lip);
    box(t.dark,(g+.076)*a,1.344,0,.152,2.615,.351);
    for(let i=0;i<3;i++)
      box(t.metal,(g+.04+i*.08)*a,1.337,.188,.039,2.354,.073);
    box(steel,(g+.094)*a,.206,.01,.189,.243,.425);
    box(t.dark,a*(g-.197),.128,.436,.074,.013,3.341);
  }
  for(let i=0;i<3;i++)for(const a of [-1,1])
    box(t.dark,a*.113,.141,1.27+.521*i,.292,.014,.071,0,-a*.54);
}
// The east door has an independent return face. Keep the original
// switchback model and its caption beside the ramp, out of the aisle.
function trailDoor(s,e,t,item,d){
  const {box,sign}=s,{g}=e.garden;
  const face=e.lip/2+item.plate[0]-e.garden.x;
  box(t.dark,0,3.083,0,d,1.18,e.lip);
  box(steel,0,2.708,0,d,.463,.252);
  s.part({lintel:true,localGeometry:true},()=>{
    sign(item.work.name,0,item.plate[1],face,1.707,.36,pi,t.ink);
    sign('回展廊',0,item.plate[1],.137,1.53,.36,0,t.ink);
  });
  box(light,0,2.484,0,2*g,.025,.328);
  for(const a of [-1,1]){
    const w=d/2-g;
    box(t.wall,a*(g+w/2),1.29,0,w,2.475,e.lip);
    box(t.dark,a*(g+.057),1.29,0,.114,2.46,.267);
    box(t.metal,a*(g+.154),1.38,0,.082,2.45,.255);
    box(t.dark,a*(g-.221),.131,-.876,.07,.014,2.11);
    for(const u of [-.446,.288,.992])box(wood,a*.128,.137,u,.322,.012,.064,0,a*.576);
  }
}
function section(s,e,t,item){
  const {box,pane,group}=s;
  const {x,half,lip,side}=e,{z,lights}=item,d=item.end-item.at;
  box(t.wall,x,.041,z,2*half,.122,d);
  box(e.grid?0xe6b382:0x9ec4c9,x,.107,z,2*half-.22,.017,d);
  box(paper,x-side*.368,.116,z,1.662,.012,d);
  for(const a of [-1,1]){
    box(t.dark,x-side*.368+a*.807,.124,z,.056,.014,d);
    group(x+a*(half-lip*.5),0,z,a*pi/2,()=>{
      if(a===-1&&e.sideDoor?.z===z)return sidePorch(s,e,t,d);
      if(a===1&&item.landing)return trailDoor(s,e,t,item,d);
      box(t.wall,0,.481,0,d,.894,lip);
      box(t.dark,0,.187,0,d,.141,lip+.035);
      box(t.metal,0,.911,0,d,.124,lip+.103);
      box(t.dark,0,3.145,0,d,1.061,lip);
      if(a===side)box(t.wall,0,1.781,0,d,1.703,lip);
      else{
        pane(0,1.817,0,d,1.708,0,t.glass);
        for(const x of [-d*.285,d*.285])box(slate,x,1.786,0,.065,1.749,.101);
        for(const y of [.989,2.269,2.611])box(slate,0,y,0,d,.052,.111);
      }
      box(t.trim,0,2.605,0,d,.13,lip+.055);
      box(t.metal,-d/2+.066,1.789,0,.136,3.572,.249);
    });
    // Two opposed slopes share an uninterrupted central skylight.
    const dx=half-.39,dY=.417,len=Math.hypot(dx,dY);
    const angle=-a*Math.atan2(dY,dx),u=x+a*(.481+dx/2);
    box(e.grid||e.planted?moss:zinc,u,3.735,z,len+.043,.151,d,0,0,angle);
    box(t.wall,u,3.627,z,len+.045,.072,d,0,0,angle);
    box(t.dark,x+.455*a,3.952,z,.087,.192,d);
    box(t.trim,x+(half+.118)*a,3.503,z,.223,.236,d);
    box(steel,u,3.55,item.at+.059,len+.067,.126,.112,0,0,angle);
  }
  pane(x,3.949,z,.907,d,0,0xb6e6ec,pi/2);
  box(t.metal,x,3.919,item.at+.036,.894,.084,.073);
  for(const v of lights){
    if(!e.grid&&!e.planted){
      const u=x-side*1.381;
      box(steel,u,3.437,v,.871,.087,.698);
      for(let i=-3;i<=3;i++)box(zinc,u,3.374,v+.091*i,.809,.043,.054);
      box(t.trim,u,.124,v,.071,.013,.286);
    }
    const u=x+side*.565;
    box(steel,u,3.494,v,.065,.591,.083);
    box(t.dark,u,3.172,v,1.375,.102,.261);
    box(light,u,3.101,v,1.292,.047,.212);
    s.lit(()=>box(light,u,3.068,v,1.281,.024,.201));
  }
}

function specimen(s,{model,size:[w,d,h],parts}){
  const draw=(color,x,y,z,dx,dy,dz,roll=0)=>s.box(color,x*w,y*h,z*d,dx*w,dy*h,dz*d,0,0,roll);
  if(parts){for(const row of parts)draw(...row);return;}
  function slope(color,a,b,y,v,z,t,depth){
    const X=w*(b-a),Y=h*(v-y);
    s.box(color,(a+b)*w/2,(y+v)*h/2,z*d,Math.hypot(X,Y)+.012,t*h,d*depth,0,0,Math.atan2(Y,X));
  }
  const stem=(a,z,y,u)=>{
    draw(wood,a,y+.082,z,.022,.178,.041);
    s.oval(moss,a*w,(y+.194)*h,z*d,u*w,.114*h,u*2*d);
    s.oval(leaf,a*w+.031,(y+.24)*h,z*d-.055,u*.679*w,.084*h,u*1.204*d);
  };
  draw(steel,0,.036,0,.989,.072,.954);
  if(model==='slope'){
    for(const z of [-.365,.365]){
      for(let k=0;k<5;k++){
        const a=-.416+k*.189,Y=.859-.118*k;
        draw(clay,a,Y/2,z,.03,Y,.047);
        if(z<0)draw(zinc,a+.097,Y*.457,z,.17,Y*.816,.034);
      }
    }
    for(const a of [-.319,-.14,.053]){
      draw(steel,a,.128,0,.144,.13,.381);
      for(let j=0;j<3;j++)draw(wood,a,.249+.079*j,0,.127,.056,.304);
      draw(paper,a,.46,0,.152,.056,.323);
    }
    draw(slate,-.361,.589,-.234,.067,.818,.129);
    slope(steel,-.477,.451,.906,.324,0,.061,.88);
    slope(leaf,-.477,.451,.953,.371,0,.039,.914);
    slope(paper,-.476,.448,.989,.407,.097,.018,.235);
    for(const a of [.123,.267])stem(a,-.153,.672-a*.631,.047);
  }else if(model==='switchback'){
    for(let i=0;i<6;i++){
      const x=-.378+i*.151;
      draw(i%2?moss:leaf,x,.222+.03*i,-.069,.151,.344+.06*i,.731);
    }
    for(let i=0;i<3;i++){
      const a=i%2?-1:1,y=.182+i*.192,z=.386-i*.255;
      slope(wood,-.414*a,.414*a,y,y+.179,z,.043,.146);
      for(let k=-2;k<=2;k++)draw(paper,k*.172*a,y+.154+k*.037,z+.073,.014,.119,.027);
      slope(steel,-.414*a,.414*a,y+.129,y+.308,z+.073,.019,.023);
      if(i<2)draw(paper,a*.417,y+.183,z-.129,.136,.046,.395);
    }
    for(const x of [-.285,.021,.37])stem(x,-.33,.59+x*.33,.076);
  }else if(model==='water'){
    draw(clay,-.201,.391,-.121,.505,.642,.546);
    for(let i=0;i<3;i++)draw(paper,-.356+i*.158,.39,.154,.107,.433,.044);
    slope(steel,-.486,.09,.897,.567,-.117,.095,.663);
    for(let j=0;j<3;j++)slope(aqua,-.431,.118,.93,.62,-.294+.174*j,.033,.05);
    draw(aqua,.119,.384,.119,.043,.489,.078);
    draw(aqua,.226,.167,.119,.236,.059,.088);
    for(let j=0;j<3;j++)draw([wood,leaf,moss][j],.312,.093+.045*j,-.026,.316,.045,.784);
    for(let k=-1;k<=1;k++)stem(.323+k*.051,-.031+k*.216,.189,.054);
  }else throw Error('Exhibit needs model or parts');
}
function cabinet(s,e,t,item,render){
  if(item.landing){
    const [l,r,n,f]=item.base,u=(l+r)/2,v=(n+f)/2;
    return s.group(u,0,v,-pi/2,()=>cabinet(s,e,t,{...item,landing:false,x:0,z:0,
      plate:[item.work.size[1]/2-.087,2.649,0]},render));
  }
  const {box,sign,group}=s,{work,width,x,z}=item;
  const d=work.size[1],yaw=-e.side*pi/2;
  group(x,0,z,yaw,()=>{
    box(steel,0,.416,0,width,.589,d);
    box(t.trim,0,.398,0,width+.058,.415,d+.033);
    box(t.wall,0,.721,0,width+.182,.116,d+.172);
    box(wood,0,.804,0,width+.077,.052,d+.103);
    const labelBase=()=>sign(work.name,0,.431,d/2+.031,1.407,.33,0,t.ink);
    // The primary board stays above each exhibit. At the side-door
    // viewing distance, fade the duplicate before it meets the D-pad.
    if(e.sideDoor)s.part({lintel:true,plinth:true,localGeometry:true},labelBase);
    else labelBase();
    group(0,.83,0,0,()=>work.parts?specimen(s,work):render(s,work));
    const label=Math.min(width,item.high?1.551:2.245);
    const face=(x-item.plate[0])*e.side;
    for(const a of [-1,1]){
      if(item.high)box(steel,a*label*.38,3.39,face-.083,.042,1.05,.049);
      else box(steel,a*label*.387,1.838,-d/2-.026,.047,2.116,.074);
    }
    box(t.dark,0,item.plate[1],face-.087,label,.389,.127);
    sign(work.name,0,item.plate[1],face,label-.028,.353,0,t.ink);
  });
}
export function* buildTeachingWing(list,site,render=specimen){
  const e=site.extension;
  if(!e)return;
  yield* buildExhibitHall(list,e,e.grid?grass:clean,render,garden);
}
function orchard(s,e,t){
  const [left,right,n,f]=e.orchard;
  const mid=(n+f)/2;
  s.box(0x8eaf80,e.x,-.078,e.back+1.485,4.696,.146,3.156);
  s.box(t.trim,e.x,.331,mid,right-left,.661,f-n);
  s.box(t.wall,e.x,.681,mid,right-left+.066,.116,f-n+.067);
  s.box(0x568163,e.x,.784,mid,right-left-.166,.093,f-n-.154);
  for(const [i,h] of [1.503,2.236,1.349,2.613,1.446].entries()){
    const x=left+.498+i*.87,z=mid+(i%2?.172:-.126);
    s.tube(wood,[x,.76,z],[x,.71+h*.777,z],.077,.051);
    s.oval(e.grid?moss:slate,x,.789+h*.717,z,.519,h*.363,.447);
    s.oval(leaf,x+.186,.789+h*.83,z-.132,.321,h*.261,.373);
    s.oval(leaf,x-.184,1.036,z-.213,.38,.321,.258);
  }
}
export function* buildExhibitHall(list,e,t,render,approach,turn=0){
  const base=e.raised?e.height-.1155:0;
  const s=studio(list,0,base,0,51);
  s.group(0,0,0,turn,()=>{
    if(!e.raised)orchard(s,e,t);
    approach(s,e,t);
    endWall(s,e,t,true);endWall(s,e,t,false);
  });
  s.finish();yield;
  for(const item of e.items){
    const bay=studio(list,0,base,0,47);
    bay.group(0,0,0,turn,()=>{
      section(bay,e,t,item);cabinet(bay,e,t,item,render);
    });
    bay.finish();yield;
  }
}
