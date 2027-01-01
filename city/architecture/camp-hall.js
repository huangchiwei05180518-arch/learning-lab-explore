// A pair of daylight hangars. All work-dependent components live in the
// same longitudinal section so an extension needs no spare bay at the rear.
import {studio} from './studio.js';
import {buildSentry} from './camp-shell.js';
import {covers,post,campEntry,campOrigin} from '../camp-exhibition.js?v=city-camp-indoors-1';

const pi=Math.PI,steel=0x244854,brick=0xbc6946,stone=0xf5dcc0,cream=0xffefca;
const oak=0xd0894c,zinc=0x9ab7b6,leaf=0x569573,light=0xffdf8b;
const spring=3.17,rise=1.375;
const crown=x=>spring+rise*(1-(x/3.775)**2);

export function buildCourt(b,rooms){
  const {gate,pointer}=covers;
  b.batch((list,x,y,z)=>{
    const s=studio(list,x,y,z,41),{box,sign}=s;
    // A shallow, ribbed field canopy. Keep the eaves and posts inside the
    // existing flying clearance. The sides are open to both courtyard lanes.
    for(const a of [-1,1]){
      const u=2.027*a;
      box(brick,u,1.053,gate.z+.02,.366,2.106,.381);
      box(steel,u,.183,gate.z+.02,.396,.365,.401);
      box(steel,u,2.28,gate.z+.02,.465,.357,.444);
      for(let k=0;k<4;k++)box(stone,u,.477+.395*k,gate.z+.02,.381,.023,.392);
      for(const side of [-1,1]){
        // Vertical bronze corner trim and recessed light on both approaches.
        box(steel,u,1.403,gate.z+side*.188+.02,.164,1.165,.045);
        box(light,u,1.533,gate.z+side*.216+.02,.071,.763,.024);
      }
      box(steel,a*gate.offset,2.794,gate.z,2.646,.116,.6,0,0,-a*.208);
      box(zinc,a*gate.offset,2.867,gate.z,gate.width,.074,gate.depth,0,0,-a*.208);
      const rise=Math.tan(.208);
      for(const end of [-1,1]){
        box(steel,a*gate.offset,2.833,gate.z+end*(gate.depth/2-.035),gate.width,.162,.068,0,0,-a*.208);
        box(oak,a*gate.offset,2.775,gate.z+end*(gate.depth/2-.034),gate.width,.028,.071,0,0,-a*.208);
      }
      for(let i=0;i<6;i++){
        const t=i*.391+.132;
        box(0x496873,a*t,2.909+(gate.offset-t)*rise,gate.z,.044,.03,gate.depth,0,0,-a*.208);
        const h=.536-t*rise;
        box(0x965331,a*t,2.519+h/2,gate.z+.015,.147,h,.157);
      }
      // Gold diagonal stripes identify the duty line from either side.
      for(const end of [-1,1])for(let i=0;i<3;i++)
        box(0xdba855,a*(1.257+.154*i),2.305,-6.17+end*.145,.085,.253,.025,0,0,-a*.447);
    }
    box(steel,0,3.142,gate.z,.172,.099,gate.depth);
    s.lit(()=>{
      box(0xffdf95,0,2.021,gate.z,3.426,.021,.113);
      s.pool(0xffb04e,0,.086,gate.z,1.574,1.156);
    });
    box(steel,0,2.306,-6.17,4.309,.463,.265);
    box(light,0,2.054,-6.212,3.463,.045,.148);
    sign('返回步道',0,2.286,-6.009,1.934,.365);
    for(const r of rooms){
      const a=r.side,u=r.x-1;
      box(r.accent,a*.314,.063,-3.373,.157,.018,5.539);
      box(r.accent,(u+a*.314)*.5,.063,-.603,Math.abs(u)-.142,.018,.157);
      box(r.accent,u,.064,.004,.157,.017,1.353);
      box(steel,a*pointer.offset,1.307,pointer.z,.095,2.515,.103);
      box(r.accent,a*pointer.offset,2.282,pointer.z,pointer.width,.465,pointer.depth);
      sign((a<0?'':'←  ')+r.name+(a<0?'  →':''),a*pointer.offset,2.282,pointer.z-.079,2.057,.393,pi,r.ink);
    }
    // A two-sided panel on the existing lintel. The centre aisle stays open.
    box(steel,0,pointer.header-.263,pointer.z,1.84,.094,.19);
    box(steel,0,pointer.header,pointer.z,1.83,.428,.109);
    box(light,0,pointer.header+.227,pointer.z,1.86,.043,.139);
    for(const side of [-1,1])
      sign(side<0?'營舍直行':'營門直行',0,pointer.header,pointer.z+side*.074,1.54,.344,side<0?pi:0,'#174e50');
    box(0xebb550,0,.071,7.743,.101,.017,16.083);
    for(const v of [1.87,8.11,12.11])for(const a of [-1,1])
      box(0xe8ab40,a*.12,.099,v,.118,.012,.363,0,-a*.74);
    const beam=covers.shelter.z-covers.shelter.depth/2;
    box(steel,0,2.32,beam-.036,2.513,.478,.142);
    sign('營舍・操場',0,2.32,beam-.114,2.162,.409,pi,'#855018');
    sign('回營門',0,2.32,beam+.046,1.772,.407,0,'#18464e');
    s.finish();
    const duty=studio(list,x-1,y,z-campOrigin,41);
    buildSentry(duty,post,campEntry[0],campOrigin+gate.z);
    duty.finish();
  });
}

// Curved plate and exposed triangulated supports. The clear crown spans
// the centre aisle. Each glazed end is independent of the roof length.
function rib(s,z,room){
  const {box,tube}=s;
  for(let i=-6;i<6;i++){
    const dx=room.half/6,u=i*dx,v=u+dx;
    const point=(x,dy)=>[x,crown(x)+dy,z];
    tube(steel,point(u,0),point(v,0),.064,.064,5);
    tube(room.accent,point(u,-.307),point(v,-.307),.046,.046,5);
    tube(oak,point(u,i%2?0:-.307),point(v,i%2?-.307:0),.035,.035,5);
  }
  for(const a of [-1,1]){
    box(steel,a*3.661,1.568,z,.155,3.136,.14);
    box(room.accent,a*3.661,.35,z,.193,.642,.221);
  }
}
function roof(s,room,n,f){
  const {box,glassFace}=s;
  const z=(n+f)/2,d=f-n;
  for(let i=-6;i<6;i++){
    const step=room.half/6,u=i*step,v=u+step,lo=crown(u)+.064,hi=crown(v)+.064;
    if(i===0||i===-1){
      glassFace(0xa7d6d7,[u,lo,n],[u,lo,f],[v,hi,f],[v,hi,n]);
    }else{
      const angle=Math.atan2(hi-lo,step),x=(u+v)/2,y=(lo+hi)/2;
      box(i%2?zinc:0xadc7c5,x,y,z,Math.hypot(step,hi-lo)+.026,.112,d,0,0,angle);
      box(0xe9c18c,x,y-.064,z,Math.hypot(step,hi-lo)+.024,.027,d,0,0,angle);
    }
    box(steel,u,lo+.048,z,.051,.089,d);
  }
  box(steel,room.half,spring+.108,z,.051,.089,d);
}
function facade(s,room,entry){
  const {box,pane,sign,glassFace}=s,{front,back,gate,half,lip,accent}=room;
  const z=entry?front+lip/2:back-lip/2;
  for(let i=-6;i<6;i++){
    const step=half/6,u=i*step,v=u+step;
    glassFace(0x95cbd5,[u,2.958,z],[u,crown(u),z],[v,crown(v),z],[v,2.958,z]);
    if(i%2===0)box(steel,u,(2.959+crown(u))/2,z,.06,crown(u)-2.959,.137);
  }
  box(accent,0,2.973,z,2*half,.156,.239);
  for(const a of [-1,1]){
    const start=entry?gate:0,w=half-start,m=a*(half+start)/2;
    box(brick,m,.422,z,w,.818,lip);
    box(stone,m,.843,z,w,.119,lip+.069);
    box(brick,m,2.682,z,w,.575,lip);
    pane(m,1.642,z,w,1.493,0,0x91ced6);
    for(let i=0;i<4;i++)box(steel,a*(half-w*i/4),1.63,z,.087,1.622,.154);
    for(const y of [.942,2.147,2.369])box(steel,m,y,z,w,.051,.178);
    box(steel,a*half,1.568,z,.121,3.116,.263);
  }
  if(entry){
    box(accent,0,2.617,z,2*gate,.627,lip);
    for(const a of [-1,1])box(accent,a*(gate+.043),1.172,z,.095,2.314,.292);
    box(steel,0,2.477,covers.porch.z,covers.porch.width,.107,covers.porch.depth);
    box(light,0,2.415,z-.648,2.224,.034,.064);
    // Put the lettering on the leading edge so the canopy cannot clip it.
    const face=covers.porch.z-covers.porch.depth/2;
    box(accent,0,2.795,face+.091,covers.porch.width,.543,.181);
    sign(room.name+'展室',0,2.795,face-.01,2.911,.49,pi,room.ink);
    sign('出口　中庭',0,2.653,z+.127,1.839,.376,0,'#16544b');
    box(stone,0,.059,z-.275,1.93,.065,.603);
  }else{
    // A wide centre pane keeps a clear view even against the rear sill.
    sign('回中庭　↶',0,2.674,z-.13,1.367,.302,pi,'#1d564e');
  }
  rib(s,z,room);
  roof(s,room,z-lip/2,z+lip/2);
}
function sidewall(s,room,item,a){
  const {box,pane}=s;
  const d=item.end-item.at;
  s.group(a*(room.half-room.lip/2),0,item.z,a*pi/2,()=>{
    box(brick,0,.454,0,d,.859,room.lip);
    box(stone,0,.883,0,d,.107,.282);
    box(room.accent,0,2.971,0,d,.424,room.lip);
    pane(0,1.847,0,d,1.841,0,0x8cc9cf);
    for(const y of [.992,2.421,2.717])box(steel,0,y,0,d,.065,.148);
    for(const x of [-d/4,d/4])box(steel,x,1.856,0,.074,1.788,.154);
    box(cream,0,2.778,.133,d,.062,.289);
  });
}
function bench(s,rect){
  const {box}=s,[l,r,n,f]=rect,x=(l+r)/2,z=(n+f)/2,a=Math.sign(x);
  for(const u of [n+.16,f-.16]){
    box(steel,x,.314,u,.595,.468,.105);
    box(steel,x+a*.304,.596,u,.081,.847,.097);
  }
  for(let j=-1;j<=1;j++)box(oak,x+j*.215,.543,z,.19,.085,f-n);
  for(const y of [.761,.955])box(oak,x+a*.289,y,z,.093,.15,f-n);
}
// Unit coordinates keep the work inside the dimensions in its catalogue.
// A catalogue can supply its own cuboids without modifying this renderer.
function miniature(s,{size,model,parts},accent){
  const [w,d,h]=size;
  const block=(c,x,y,z,u,v,t,roll=0)=>s.box(c,x*w,y*h,z*d,u*w,v*h,t*d,0,0,roll);
  const beam=(a,b,z)=>s.tube(cream,[a[0]*w,a[1]*h,z*d],[b[0]*w,b[1]*h,z*d],.033,.033,5);
  if(parts){for(const p of parts)block(...p);return;}
  if(model==='seat'||model==='table'){
    const table=model==='table';
    for(const a of [-1,1]){
      for(const b of [-1,1])block(steel,a*.383,table?.319:.227,b*(table?.19:.281),.064,table?.617:.432,.081);
      if(table)for(let i=-1;i<=1;i++){
        block(accent,i*.323,.292,a*.387,.235,.089,.153);
        block(steel,i*.323,.137,a*.387,.078,.278,.095);
        block(accent,i*.323,.478,a*.466,.232,.349,.044);
      }
      else block(steel,a*.383,.663,-.315,.06,.664,.089);
    }
    for(let k=-2;k<=2;k++)block(oak,0,table?.66:.451,k*(table?.116:.135),1,.075,table?.103:.117);
    if(table){
      block(cream,-.141,.716,.01,.213,.037,.256);
      block(brick,.251,.716,-.046,.185,.038,.164);
      block(leaf,.314,.853,.12,.082,.281,.088);
    }else for(let k=0;k<3;k++)block(accent,0,.616+.147*k,-.327,1,.12,.066);
  }else if(model==='arbour'||model==='forum'){
    const covered=model==='arbour';
    for(const a of [-1,1]){
      block(leaf,0,.056,a*.36,1,.111,.258);
      for(const x of [-.439,0,.439]){
        block(covered?oak:brick,x,.474,a*.374,.054,.86,.067);
        if(!covered)s.oval(leaf,x*w,.72*h,a*.37*d,.145*w,.236*h,.121*d);
      }
      block(accent,0,.896,a*.365,1,.085,.073);
    }
    for(let k=-3;k<=3;k++){
      block(stone,k*.142,.047,0,.125,.083,.438);
      if(covered)block(oak,k*.144,.957,0,.057,.067,.913);
    }
    if(!covered)block(steel,0,.322,.287,.431,.318,.107);
  }else if(model==='shed'||model==='truss'){
    const solid=model==='shed';
    for(const a of [-1,1]){
      if(solid){
        block(brick,a*.323,.334,.414,.352,.661,.096);
        block(steel,a*.331,.38,.467,.214,.323,.018);
        block(cream,a*.331,.38,.48,.024,.32,.016);
        block(brick,a*.484,.34,0,.032,.677,.802);
        block(zinc,a*.251,.82,0,.55,.089,.992,-a*Math.atan2(.286*h,w*.5));
      }
      for(const z of [-.427,0,.427]){
        block(accent,a*.467,.346,z,.048,.682,.062);
        beam([a*.477,.693],[0,.969],z);
        beam([a*.461,.679],[0,.679],z);
        beam([a*.239,.838],[a*.113,.679],z);
        beam([a*.239,.838],[a*.351,.679],z);
      }
      block(steel,a*.46,.67,0,.032,.061,1);
    }
    if(solid)block(steel,0,.336,-.442,.932,.667,.054);
    else block(oak,0,.954,0,.068,.082,1);
  }else throw Error('Missing model '+model);
}
function display(s,room,item){
  const {box,sign,group}=s,{work,x,z,seat,label}=item;
  const [width,depth]=work.size;
  const yaw=-room.side*pi/2;
  group(x,0,z,yaw,()=>{
    box(steel,0,.438,0,width,.699,depth);
    box(room.accent,0,.59,0,width+.093,.278,depth+.094);
    box(stone,0,.834,0,width+.22,.124,depth+.21);
    box(oak,0,.917,0,width+.018,.056,depth+.014);
    group(0,.945,0,0,()=>miniature(s,work,room.accent));
    for(const a of [-1,1])box(steel,a*.548,1.721,-depth/2,.044,1.673,.044);
    box(room.accent,0,label[1],-depth/2,Math.min(width+.05,2.18),.431,.112);
    sign(work.title,0,label[1],(x-label[0])*room.side,Math.min(width,2.04),.383,0,room.ink);
    sign(work.title,0,.541,depth/2+.064,Math.min(width,1.62),.311,0,room.ink);
  });
  if(seat)bench(s,seat);
  for(const u of item.lights){
    const x=room.side*1.438,y=crown(x)-.5;
    box(steel,x,y+.19,u,.049,.441,.059);
    box(steel,x,y,u,.922,.091,.184);
    box(light,x,y-.062,u,.841,.036,.157);
    s.lit(()=>box(light,x,y-.086,u,.827,.017,.153));
  }
}
export function buildCampRoom(b,room){
  b.batch((list,x,y,z)=>{
    const make=()=>studio(list,x+room.x-1,y,z,42);
    const shell=make();
    facade(shell,room,true);facade(shell,room,false);
    // The same planted court is visible through the real rear panes.
    // Its masonry kerb also closes the collision area behind each room.
    shell.box(0x91ac7f,0,-.116,room.back+1.799,8.119,.216,4.221);
    shell.box(brick,0,.213,room.back+2.047,6.692,.426,2.353);
    shell.box(leaf,0,.451,room.back+2.047,6.488,.066,2.14);
    for(const [u,v,h] of room.garden){
      shell.box(oak,u,h*.38,v,.163,h*.764,.168);
      shell.oval(0x4a7b5d,u,h*.699,v,h*.253,h*.34,h*.244);
      shell.oval(0x85a95f,u+.216,h*.853,v-.017,h*.212,h*.231,h*.213);
      shell.oval(0x8cac5a,u-.326,.661,v-.621,.625,.298,.328);
    }
    shell.finish();
    for(const item of room.items){
      // A local atlas per actual work keeps the pack independent of count.
      const s=make(),d=item.end-item.at;
      s.box(0xe5ca97,0,.04,item.z,2*room.half,.094,d);
      s.box(0xf3e4c8,0,.092,item.z,2.296,.018,d);
      for(const a of [-1,1]){
        sidewall(s,room,item,a);
        s.box(room.accent,a*1.104,.107,item.z,.069,.017,d);
      }
      s.box(oak,0,.108,item.at+.022,7.186,.013,.044);
      rib(s,item.at,room);
      roof(s,room,item.at,item.end);
      display(s,room,item);
      s.finish();
    }
  });
}
