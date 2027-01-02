import {eastCap,eastHall,southDeck} from './mall-plan.js';
import {northPassages,streetWings,rearWallRuns,rear,joint,campusPaving} from './annex-plan.js';
// Visible from the opposite pavement. The low and full models use the
// same roof profiles in plot coordinates. Displays reuse coloured geometry
// without sign textures. Exterior daylight is baked by the shared studio.
import {civic,fire,mall,civicLight,fireLight} from './sites.js';
import {shell} from './shell.js';
import {drillOutline} from './drill-forms.js';
import {units,pullOut,wheelFrame} from './fire-plan.js';
import {servicePost,postX,carHome,verandah,separateRoom} from './civic-plan.js';
import {mallRooms} from '../mall-layout.js';

const red=0xc83027,oxide=0x8f2725,orange=0xf54a2b,iron=0x243540,
  pane=0x426676,slate=0x537080,cream=0xf4e9d6,sand=0xd4c5af,
  brass=0xd69444,amber=0xffc263,white=0xfff3ca,blue=0x135076,teal=0x18565a;
const half=Math.PI/2,tau=Math.PI*2;

// A strip between two bearings. Local Z follows the span, Y is its depth.
function beam(s,c,[x,y,z],[u,v,w],width,height=width){
  const a=u-x,b=v-y,d=w-z;
  s.box(c,(x+u)/2,(y+v)/2,(z+w)/2,width,height,Math.hypot(a,b,d),
    -Math.atan2(b,Math.hypot(a,d)),Math.atan2(a,d));
}

// Top outline starts at the street's left corner and runs counterclockwise
// as seen from above. The curb and the soffit have their own materials.
function plate(s,points,depth,top,edge,below){
  const base=points.map(([x,y,z])=>[x,y-depth,z]);
  s.face(top,...points);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    s.face(edge,base[i],base[j],points[j],points[i]);
  }
  s.face(below,...base.reverse());
}

function profile(draw){
  return builder=>builder.batch((list,x,y,z)=>{
    const s=shell(list,x,y,z);
    draw(s);
    s.finish();
  });
}

// Open a real strip of high glass above the workbenches. The sill stays
// solid below it and the walking boundary is the original wall rectangle.
function serviceLight(s,[l,y,n,r,h,f],top,color,frame,count){
  const x=(l+r)*.5,z=(n+f)*.5,w=r-l,d=f-n;
  s.box(color,x,y*.5,z,w,y,d);
  s.box(color,x,(h+top)*.5,z,w,top-h,d);
  s.pane(x,(y+h)*.5,z,w,h-y,Math.PI);
  for(const k of [y,h])s.box(frame,x,k,z-.044,w+.074,.087,d+.132);
  for(let i=0;i<=count;i++)s.box(frame,l+i*w/count,(y+h)*.5,z,.069,h-y,d+.024);
}

function engineBack(s,detail){
  const {box}=s;
  const [l,r,n]=fire.footprint,[a,,,b,,f]=fireLight;
  serviceLight(s,fireLight,3.716,0xddd3bf,iron,6);
  for(const [u,v] of [[l,a],[b,r]])
    box(0xddd3bf,(u+v)*.5,1.858,(n+f)*.5,v-u,3.716,f-n);
  // Exposed bracing descends from the drying tower. Carry the same folds
  // and red enamel belt back around the stairs to the cleaning bay.
  box(slate,-27.33,.34,n-.026,r-l,.68,.076);
  box(oxide,-27.33,3.596,n-.069,r-l,.197,.193);
  for(const x of [-34.204,-30.037,-27.674]){
    box(red,x,2.373,n-.071,.199,4.714,.152);
    if(detail)box(oxide,x,2.357,n-.16,.083,4.629,.048);
  }
  for(let k=0;k<2;k++){
    const x=-34.18+2.06*k;
    beam(s,red,[x,.643,n-.09],[x+1.032,3.476,n-.09],.157,.166);
    beam(s,oxide,[x+1.032,3.476,n-.09],[x+2.059,.643,n-.09],.157,.166);
  }
  beam(s,iron,[-30.047,3.486,n-.084],[-27.662,.526,n-.084],.133,.148);
  if(detail){
    for(let k=0;k<7;k++){
      const x=a+k*(r-a-.315)/6;
      box(iron,x,1.426,n-.026,.036,1.607,.07);
    }
    for(const x of [-26.068,-22.461]){
      box(iron,x,1.431,n-.055,1.805,.782,.106);
      for(let j=0;j<5;j++)box(0x889599,x,1.116+.148*j,n-.136,1.713,.069,.116,.286);
    }
    for(const z of [30.04,31.468,32.896,34.324,35.752,37.18])
      box(oxide,l-.047,1.798,z,.102,3.598,.068);
    box(slate,l-.041,.339,33.384,.136,.679,8.458);
    box(red,l-.083,3.628,33.407,.176,.166,8.558);
    box(oxide,l-.168,1.801,29.498,.151,3.585,.136);
    // Low intake grilles on the blind service wall, below the crew windows.
    for(const z of [30.754,32.182,36.466]){
      box(iron,l-.04,1.34,z,.108,.817,1.121);
      for(let i=0;i<4;i++)box(slate,l-.121,1.065+i*.179,z,.117,.087,1.019,0,0,.294);
    }
    box(oxide,r+.033,3.596,30.178,.189,.197,2.287);
    box(slate,r+.04,.34,30.228,.106,.68,2.169);
    box(iron,r+.035,1.794,30.248,.096,1.345,1.488);
    for(let j=0;j<6;j++)box(slate,r+.108,1.246+.214*j,30.248,.1,.134,1.394,0,0,-.277);
    s.lit(()=>box(amber,-24.062,3.449,n-.074,6.482,.049,.066));
  }
}
// A thick skew wall, with a different finish on the return. Outline goes
// counter-clockwise from the street. Glass and open air need no backing.
function fin(s,points,dx,dz,front,edge,back=edge){
  const rear=points.map(([x,y,z])=>[x+dx,y,z+dz]);
  s.face(front,...points);
  for(let i=0;i<points.length;i++){
    const j=(i+1)%points.length;
    s.face(edge,points[i],rear[i],rear[j],points[j]);
  }
  s.face(back,...rear.reverse());
}

const signal=0xe63427,clay=0x9d2726,concrete=0xe4d8c3,carbon=0x1b303c,
  aluminium=0xd9ddda,brake=0xff4a29,lemon=0xffcc54;

// Extend the open drying shaft, not the occupied floor. The same rack,
// hanging hoses, rescue frames and ladder are visible at street distance.
function drillTower(s,detail){
  const {box}=s;
  const {x,z,head,platform}=fire.tower;
  s.group(x,0,z,0,()=>{
    const west=-2.09,east=2.08,front=1.23,rear=-1.21;
    // The two bearing walls splay away from the hose rack. The west one
    // folds forward between the upper drill balconies and the street.
    for(const u of [west,east])for(const v of [rear,front])
      box(carbon,u,(head+10.12)/2,v,.17,head-10.12,.17);
    fin(s,[[west-.06,6.78,1.34],[west+.96,6.78,1.34],
      [west+.4,head+.36,1.72],[west-.16,head+.54,1.72]],0,-3.09,signal,clay,red);
    fin(s,[[1.89,7,1.29],[2.207,7,1.29],[2.207,head,1.32],[1.488,head,1.32]],
      0,-2.71,concrete,0xab9b88);
    // A shadow line behind the fabric. No solid face across the well.
    for(const y of [10.08,12.71,platform,head-.38]){
      box(iron,0,y,rear,4.368,.168,.204);
      for(const u of [west,east])box(iron,u,y,0,.169,.168,2.59);
    }
    beam(s,slate,[1.919,10,rear],[-1.995,platform,rear],.14);
    for(const side of [-1,1]){
      beam(s,slate,[side*1.953,platform,rear],[0,head-.38,rear],.143);
    }
    // The real hose ends and couplings continue on the ground floor.
    box(iron,1.086,head-.64,.744,1.838,.148,.187);
    for(let i=0;i<5;i++){
      const u=.409+.327*i;
      box(i%2?0xe59932:white,u,(head+8.598)*.5,.744,.153,head-9.906,.081);
      if(detail){
        box(clay,u,head-.955,.799,.158,.071,.027);
        box(iron,u,head-1.114,.799,.158,.045,.027);
      }
    }
    // Three deep, open training frames. The lower one overlooks the landing.
    for(const y of [10.08,12.71,platform]){
      box(carbon,-.74,y+.89,-.065,1.516,1.798,.148);
      box(iron,-.701,y,1.53,2.179,.179,1.183);
      box(signal,-.707,y,2.123,2.201,.248,.11);
      for(const u of [-1.714,.259])box(iron,u,y+.443,2.122,.078,.898,.077);
      for(const h of [.475,.894])box(h>.6?lemon:iron,-.73,y+h,2.124,2.104,.062,.071);
      box(red,-.672,y+1.931,1.197,1.868,.207,.302);
      // Air slots on both returns follow the open drying rack. Keep
      // the long red face legible looking along the street from the west.
      const outer=west-.06-.1*(y-5.78)/(head+.54-6.78);
      box(carbon,outer,y+1.045,.316,.09,1.24,1.661);
      box(iron,2.219,y+1.047,-.276,.089,1.217,1.261);
      box(signal,outer-.056,y+.412,.316,.164,.105,1.89);
      if(detail){
        for(let i=0;i<5;i++){
          box(oxide,outer-.075,y+.552+i*.226,.316,.131,.094,1.614,0,0,.376);
          box(0xbbac97,2.291,y+.558+i*.228,-.276,.137,.089,1.239,0,0,-.376);
        }
        for(const u of [-1.344,-.963,-.571,-.198])box(iron,u,y+.446,2.12,.034,.876,.034);
        for(const u of [-1.49,.151])box(iron,u,y+1.006,1.197,.109,2.052,.239);
        box(amber,-.663,y-.137,2.073,1.736,.046,.053);
      }
    }
    // Sloped coping with a contrasting underside and low aircraft beacon.
    const A=[-2.535,head+1.104,1.988],B=[2.493,head+.149,1.582];
    plate(s,[A,B,[2.32,head+.181,-1.528],[-2.37,head+1.07,-1.667]],
      .288,concrete,cream,iron);
    fin(s,[[-2.16,head-.34,1.377],[2.2,head-.34,1.377],
      [2.229,head+.061,1.514],[-2.313,head+.939,1.78]],0,-2.734,signal,clay,red);
    box(iron,-1.55,head+.972,.634,.49,.113,.489);
    s.tube(brake,[-1.55,head+.99,.634],[-1.55,head+1.364,.634],.137,.119,8);
    s.lit(()=>s.pool(0xff4625,-1.55,head+1.182,.797,.508,.451,true));
    if(detail){
      for(let i=0;i<4;i++)box(iron,-.75,10.335+i*.268,-1.292,2.717,.093,.17,.16);
      box(iron,2.276,13.846,1.055,.143,8.359,.136);
      for(const y of [10.08,12.71,platform,head-.38])box(cream,2.299,y,1.055,.16,.126,.185);
      beam(s,brake,A,B,.048);
    }
  });
}

// A fixed rescue drill ladder runs from the small roof lookout to the
// high platform. It is not the folding ladder on the movable appliance.
function drillLadder(s,detail){
  const {box}=s;
  const {watchX:u,watchZ:v}=fire.tower;
  const {top,foot}=fire.ladder;
  const at=(t,h=0,o=0)=>[foot[0]+t*(top[0]-foot[0]),foot[1]+t*(top[1]-foot[1])+h,
    foot[2]+o+t*(top[2]-foot[2])];
  const count=18;
  box(carbon,u,7.389,v,2.266,.154,2.194);
  for(const o of [-.44,.44]){
    beam(s,aluminium,at(0,0,o),at(1,0,o),.13,.165);
    beam(s,lemon,at(0,.823,o),at(1,.823,o),.091,.132);
    for(let j=0;j<=count;j++){
      const t=j/count;
      if(j%3===0)beam(s,iron,at(t,0,o),at(t,.829,o),.097);
      if(j<count&&(o>0||detail))beam(s,aluminium,at(t,j%2?.786:.045,o),
        at((j+1)/count,j%2?.045:.786,o),.109,.085);
    }
    // Paired triangulated bearings join the lookout to the lower stringer.
    beam(s,signal,[u-.738,5.469,v+o],at(.273,-.08,o),.176,.203);
    beam(s,iron,[u-.735,6.949,v+o],at(.272,-.052,o),.078,.092);
  }
  for(let j=0;j<=count;j++){
    const [a,y,b]=at(j/count);
    box(carbon,a,y,b,.201,.072,1.003);
  }
  for(const a of [u-.962,u+.972]){
    for(const b of [v-.929,v+.961])box(iron,a,7.787,b,.082,.834,.077);
    for(const h of [7.75,8.175])box(lemon,a,h,v,.067,.059,1.938);
  }
}

// The low roof folds one way over the garage, the high roof the other
// over the watch room. Both ends have depth even from directly overhead.
function watchRoof(s,detail){
  const {box}=s;
  const a=[-34.617,8.095,38.991],b=[-27.051,7.148,38.046],
    c=[-27.472,7.202,31.864],d=[-34.519,8.085,31.864];
  plate(s,[a,b,c,d],.232,concrete,cream,0x9a8979);
  // The angled returns close the volume above the old horizontal ceiling.
  fin(s,[[-34.38,6.614,37.708],[-27.47,6.614,37.708],
    [-27.47,6.993,37.708],[-34.38,7.855,37.708]],0,-5.897,carbon,clay,iron);
  const A=[-34.573,7.669,38.917],B=[-27.207,6.778,37.999];
  beam(s,concrete,A,B,.254,.34);
  beam(s,clay,[-27.267,6.765,37.975],[-27.415,6.767,31.958],.148,.339);
  beam(s,iron,[-34.367,6.571,37.867],[-27.478,6.571,37.867],.251,.178);
  for(let i=0;i<=7;i++){
    const t=i/7,u=-34.224+6.588*t,h=7.556-t*.799;
    beam(s,iron,[u,6.556,37.781],[u,h,38.796-t*.825],.066);
    if(detail&&i>0){
      const mix=(p,q)=>p.map((x,j)=>x+(q[j]-x)*t);
      beam(s,0xb1a697,mix(a,b),mix(d,c),.037,.044);
    }
  }
  // A concrete bearing tilts out at the end of the ribbon window.
  fin(s,[[-34.431,3.955,37.859],[-34.041,4.01,37.859],
    [-33.473,7.568,38.831],[-34.47,7.726,38.831]],0,-.426,concrete,0xa39382);
  fin(s,[[-27.977,4.017,37.811],[-27.515,4.017,37.811],
    [-27.214,6.875,38.039],[-28.221,6.984,38.109]],0,-.373,signal,clay);
  for(const i of [0,1,2,3]){
    const x=-33.682+i*1.445;
    beam(s,carbon,[x,4.807,37.869],[x+.55,6.596,37.954],.098,.176);
  }
  // Deep horizontal reveals separate crew glazing from vehicle clearance.
  box(carbon,-30.978,4.413,37.763,6.337,.686,.129);
  for(const y of [4.281,4.483,4.685])
    box(0x875349,-30.973,y,37.878,6.28,.103,.177,-.346);
  s.lit(()=>{
    beam(s,brake,A,B,.263,.069);
    box(0xffb86c,-30.986,4.918,37.816,6.373,.045,.041);
  });
}

// The cranked red wall turns into an ivory blade over the public counter.
// Open slots between the fins borrow light from the existing clerestory.
function publicBlade(s,detail){
  const {box}=s;
  const a=[-25.095,4.183,38.108],b=[-19.864,6.927,39.102];
  plate(s,[a,b,[-20.183,6.758,34.386],[-25.02,4.141,36.261]],
    .224,0xe4ddcc,cream,0xa59580);
  fin(s,[[-25.056,3.733,37.837],[-20.24,3.733,37.837],
    [-20.24,6.455,38.444],[-25.056,3.955,38.042]],0,-.396,carbon,iron);
  for(let i=0;i<=5;i++){
    const t=i/8,u=-24.655+t*4.06;
    beam(s,i%3?red:brake,[u+.273,3.827,37.99],[u,4.047+t*2.083,38.414+t*.453],.108,.227);
  }
  // A free concrete return on the blind end. No columns in the entrance.
  fin(s,[[-20.699,.113,37.316],[-20.374,.113,37.316],
    [-19.978,6.517,38.87],[-21.854,5.727,38.75]],0,-.398,concrete,0x978777);
  beam(s,brake,[-25.01,3.848,38.114],[-20.091,6.402,39.001],.133,.235);
  beam(s,iron,[-20.132,6.361,38.972],[-20.294,6.321,34.454],.164,.216);
  if(detail){
    for(const v of [34.681,35.894,37.107,38.32])
      beam(s,iron,[-20.43,3.905,Math.min(37.493,v)],[-20.209,6.35,v],.107);
    for(const t of [.43,.69,.9])
      beam(s,0xb5ac97,[-25.095+t*5.231,4.188+t*2.744,38.108+t*.994],
        [-25.02+t*4.837,4.147+t*2.617,36.26-t*1.875],.045,.046);
  }
  box(iron,-24.006,2.686,37.993,2.166,.119,.616);
  s.pool(0x98643d,-24,.149,38.164,1.321,1.323);
  s.lit(()=>{
    box(0xffe699,-24,2.511,38.32,2.174,.042,.052);
    beam(s,0xff4e21,a,b,.062,.076);
  });
}

// Three operating bays read as one long opening. Short black returns mark
// only original solid jambs. Even the projecting ribs start above the doors.
function turnoutApron(s,detail){
  const {box}=s;
  const a=[-34.612,4.772,39.45],b=[-24.728,3.985,38.092];
  plate(s,[a,b,[-24.728,3.985,37.372],[-34.612,4.772,37.372]],.177,
    0xc94636,signal,0x812526);
  beam(s,concrete,[-34.581,4.792,39.465],[-24.753,4.012,38.105],.088,.067);
  const ends=fire.stripes;
  for(let i=0;i<ends.length;i++){
    const x=ends[i],t=(x-a[0])/(b[0]-a[0]),h=4.55-t*.787,z=39.366-1.36*t;
    const k=i===3?.105:.165;
    box(carbon,x,1.509,37.724,k,2.807,.088);
    // Recessed safety bands belong to the piers, never the opening.
    for(let j=0;j<4;j++)box(j%2?amber:lemon,x,.427+j*.213,37.78,k+.014,.108,.021,0,0,-.349);
    beam(s,signal,[x,2.877,37.691],[x-.125,h,z],.173,.173);
    beam(s,iron,[x-.142,3.173,37.668],[x-.202,h-.031,z-.146],.055,.067);
    // The bay-ready lamps are lenses, not lettering or HUD markers.
    box(iron,x,2.582,37.756,k+.036,.501,.085);
    for(const d of [-1,1])box(d===1?brake:lemon,x,2.59+d*.113,37.807,k*.823,.146,.038);
  }
  for(const unit of units){
    const {x,door:[l,r]}=unit;
    const t=(x-a[0])/(b[0]-a[0]);
    box(carbon,(l+r)/2,2.853,37.772,r-l-.073,.121,.166);
    box(white,x,4.537-.787*t,39.237-1.358*t,1.947,.048,.087,0,.136,-.078);
    // One set of tyre traces and chevrons runs to the road, clear of
    // the earlier floor guides inside the bay.
    for(const d of [-1,1]){
      box(0xd9b162,x+d*1.004,.132,38.502,.044,.008,1.673);
      if(detail){
        box(0x414a4b,x+d*.814,.123,38.525,.166,.006,1.652);
        for(let j=0;j<3;j++)
          box(0xf5cf79,x+d*.361,.136,38.591+j*.266,.753,.009,.093,0,d*.363);
      }
    }
    s.pool(0x96673d,x,.148,38.197,1.61,1.29);
    s.lit(()=>box(0xffe2a2,(l+r)/2,2.782,37.819,r-l-.189,.054,.038));
  }
}


// Three chalk paths are samples of the rear axle on its way to the avenue.
// Shorten them before they meet the divider. The vehicles can turn either
// way. This is one example per bay, not a new drive or traffic controller.
function turnLine(s,u){
  const d=u.id==='ladder'?-1:1;
  function point(t){
    const {x,z,yaw}=pullOut(u,t,d);
    const rear=wheelFrame.rear*u.scale;
    return [x-rear*Math.sin(yaw),.068,z-rear*Math.cos(yaw)];
  }
  const color=0xffd479;
  for(let i=0;i<10;i++){
    const t=.32+.043*i;
    beam(s,color,point(t),point(t+.044),.081,.008);
  }
  const [x,y,z]=point(.75);
  for(const a of [-1,1]){
    const b=d*.75*half+a*.594;
    beam(s,color,[x,y+.004,z],[x-.387*Math.sin(b),y+.004,z-.387*Math.cos(b)],.097,.009);
  }
}

// A folded concrete wall opens out above the western jamb. The base stays
// within the solid pier. The high end folds back over the crew window.
function foldedWing(s,detail){
  const edge=[-34.598,4.818,39.441];
  // The first 2.9 m are flush with the pier. No sloping soffit in the
  // pedestrian head space or the raised ladder's departure envelope.
  fin(s,[[-34.356,2.934,37.694],[-34.166,2.934,37.694],[-34.18,4.775,39.411],edge],
    0,-.376,concrete,0xb5a691);
  fin(s,[edge,[-33.241,4.712,39.276],[-34.033,7.428,37.942],[-34.517,7.535,37.97]],
    0,-.476,concrete,0x9c8e7e);
  // The point over the vehicle doors narrows toward the pedestrian entrance.
  const tip=[-25.062,4.142,38.277],back=[-34.414,5.086,37.467];
  plate(s,[[-34.641,4.939,39.49],tip,[-25.092,4.232,37.492],back],
    .128,0xe7ddd1,cream,0x998573);
  beam(s,carbon,[-34.509,4.715,39.469],[-25.072,3.967,38.241],.079,.072);
  beam(s,brake,[-33.258,4.753,39.311],[-34.026,7.448,37.979],.086,.108);
  fin(s,[[-34.556,6.711,38.037],[-27.475,6.413,37.926],[-27.389,6.663,37.967],
    [-34.556,7.596,38.038]],0,-.582,cream,0xbca78f);
  if(detail){
    for(const t of [.212,.407,.618,.822]){
      const a=[-34.641+9.579*t,4.952-.797*t,39.49-1.213*t],
        b=[-34.414+9.322*t,5.102-.854*t,37.467+.025*t];
      beam(s,0x9c9489,a,b,.035,.025);
    }
    for(let i=0;i<3;i++){
      const x=-33.707+i*.345;
      beam(s,signal,[x,6.842,38.071],[x-.137,7.267,38.062],.133,.053);
    }
    for(const u of units)turnLine(s,u);
  }
}

export function engineRoof(s,detail){
  engineBack(s,detail);
  drillTower(s,detail);
  drillLadder(s,detail);
  watchRoof(s,detail);
  publicBlade(s,detail);
  turnoutApron(s,detail);
  foldedWing(s,detail);
  if(!detail){
    s.box(slate,-23.895,3.814,34.311,7.422,.181,6.671);
    for(let i=0;i<5;i++)s.box(iron,-25.738,4.001,32.7+i*.86,2.519,.064,.809,.19);
  }
}

// Folded garage doors are recessed. Through the openings the lower LOD
// keeps each vehicle's proportions, role colours, screen and light bar.
function cab(s,unit){
  const {box}=s,medical=unit.id==='medical',ladder=unit.id==='ladder';
  // The proxy uses the same axle positions, height and scale as the rig.
  s.group(unit.x,.115,unit.z,0,()=>{
    const k=medical?0x0a826e:cream;
    box(carbon,0,.428,0,1.689,.432,4.285);
    box(medical?cream:red,0,medical?1.351:1.21,-.861,medical?1.969:1.894,
      medical?1.906:1.599,2.703);
    box(medical?cream:red,0,.826,1.334,1.858,.793,1.819);
    box(k,0,1.106,2.244,1.715,.126,.077);
    box(iron,0,1.541,medical?1.636:2.135,1.669,.658,.092,medical?-.34:0);
    box(medical?cream:k,0,1.946,medical?1:1.346,1.866,.147,medical?1.111:1.723);
    box(medical?teal:aluminium,0,.401,2.229,1.882,.213,.261);
    box(carbon,0,.769,2.258,.966,.487,.084);
    if(medical)box(k,0,1.164,1.956,1.459,.091,.725,.088);
    else if(!ladder)for(let i=-3;i<=3;i++)box(aluminium,i*.117,.762,2.309,.058,.384,.031);
    else for(const y of [.691,.842])box(slate,0,y,2.314,.866,.053,.035);
    for(const d of [-1,1]){
      box(pane,d*.399,1.534,medical?1.702:2.197,.733,.539,.036,medical?-.34:0);
      box(medical&&d<0?teal:brake,d*.552,2.103,medical?1.203:1.86,.589,.156,.287);
      if(medical)box(d<0?teal:orange,d*.658,2.164,.532,.46,.201,.089);
      box(carbon,d*1.022,1.508,medical?1.534:2.068,.162,.281,.144);
      box(white,d*.713,.81,2.254,.317,.183,.066);
      box(carbon,d*.883,.341,1.328,.246,.662,.659);
      box(k,d*.952,1.11,1.337,.047,.162,1.527);
      box(pane,d*.859,1.477,medical?1.039:1.328,.063,.586,medical?.868:1.331);
    }
    if(ladder){
      for(const d of [-1,1]){
        box(aluminium,d*.384,2.311,-.059,.096,.119,4.661);
        box(brake,d*.384,2.579,-.059,.078,.096,4.661);
        box(cream,d*.573,2.48,2.062,.054,.507,.433);
      }
      box(signal,0,2.353,2.101,1.225,.195,.465);
      box(cream,0,2.701,2.316,1.171,.052,.052);
    }
  },unit.scale);
}

export const fireSilhouette=profile(s=>{
  const {box}=s;
  box(0x6e7474,-27.33,.039,33.5,14.06,.143,8.51);
  box(sand,-34.23,1.831,33.391,.233,3.662,8.446);
  box(sand,-20.43,1.832,33.391,.233,3.664,8.446);
  box(cream,-24.12,3.635,33.49,7.611,.291,8.491);
  box(oxide,-29.68,3.353,34.44,9.297,.384,5.934);
  box(red,-27.33,3.237,37.614,14.06,.858,.284);
  for(const unit of units){
    cab(s,unit);
    box(iron,unit.x,2.817,37.797,2.626,.093,.103);
  }
  for(const [x,w] of [[-34.18,.37],[-30.94,.411],[-27.754,.357],[-24.977,.192],[-23.086,.168],[-20.437,.288]]){
    box(red,x,1.443,37.566,w,2.886,.29);
  }
  box(0xc59061,-21.848,.497,35.923,1.97,.924,.734);
  s.pane(-21.844,1.67,37.56,2.364,1.767);
  box(iron,-21.843,1.715,37.544,.084,1.698,.09);
  box(sand,-23.526,1.849,31.479,6.217,3.463,.176);
  box(iron,-23.526,1.924,31.619,2.328,1.083,.185);
  box(red,-21.844,.44,37.603,2.368,.882,.166);
  box(iron,-24,2.584,38.019,2.342,.112,.903);
  box(sand,-31,4.182,33.443,6.758,1.262,8.533);
  box(iron,-30.997,4.814,33.375,6.313,.17,8.059);
  s.pane(-31,5.548,37.587,6.584,1.463);
  if(fire.gallery){
    const {x,gap}=fire.gallery;
    for(const [a,b] of [[-34.292,-x-gap],[-x+gap,-27.708]])
      s.pane((a+b)/2,5.548,29.256,b-a,1.463);
  }else s.pane(-31,5.548,29.256,6.584,1.463);
  box(0x845e49,-31,5.548,34.449,.148,1.463,5.512);
  box(0x526672,-31,5.219,33.668,4.437,.773,.849);
  box(0x839798,-30.974,4.917,37.587,6.622,.122,.186);
  for(let i=0;i<4;i++){
    const a=-34.129+i*1.704;
    s.face(0x557b8e,[a,4.935,37.64],[a+.38,4.935,37.64],[a+1.254,6.128,37.64],[a+.847,6.128,37.64]);
  }
  for(const a of [-34.301,-27.69]){
    s.pane(a,5.513,33.471,8.342,1.432,half);
    for(let i=0;i<7;i++)box(iron,a,5.54,29.333+i*1.365,.186,1.444,.131);
  }
  box(iron,-31,6.548,33.443,6.78,.77,8.547);
  for(let i=0;i<6;i++)box(iron,-34.139+i*1.269,5.52,37.762,.108,1.56,.183);
  // Twin vertical accents: the hose rack and the smaller watch lantern.
  for(const x of [-34.156,-29.996])for(const z of [29.287,31.69])box(iron,x,8.519,z,.172,3.399,.171);
  for(const y of [7.194,8.33,9.677])box(red,-32.066,y,31.698,4.343,.166,.17);
  for(let i=0;i<5;i++)box(i%2?amber:cream,-31.659+.327*i,8.026,31.215,.147,2.493,.079);

  const {watchX,watchZ}=fire.tower;
  box(oxide,watchX,4.92,watchZ,1.491,2.42,1.511);
  box(pane,watchX,6.65,watchZ,1.619,.902,1.619);
  box(cream,watchX,7.19,watchZ,2.066,.21,2.066);
  engineRoof(s,false);
  drillOutline(s,fire.gallery);
});

// The mast stands over the west bearing next to the service court. Its lantern
// is equipment, not an extra locked storey. A timber canopy unites the
// lobby with the covered car bay, without a post in either route.
// Two courses of enamel share vertices along each fold. Use the same
// masonry on the roof, the public entrance and the patrol bay.
function checks(s,a,b,n,height){
  const at=(i,j)=>[a[0]+(b[0]-a[0])*i/n,a[1]+height*j/2,a[2]+(b[2]-a[2])*i/n];
  for(let i=0;i<n;i++)for(let j=0;j<2;j++)
    s.face((i+j)%2?0x1051a5:0xe9ece3,at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1));
}

// Turning the white piers inwards gives the watch room a shield-shaped
// section. The opening below stays clear for the vehicle and the side door.
// All horizontal profiles wind from left to right across the street face.
function watchRoom(s,detail){
  const {box,tube,face}=s,{x,z,deck,cap,antenna}=civic.lantern;
  const alloy=0xe9ebe5,cobalt=0x15489a,ink=0x142c46,rim=0x94b9c8;
  const plan=[[-.98,.54],[-.75,.86],[0,1],[.75,.86],[.98,.54],[.98,-.65],[.68,-.98],[-.68,-.98],[-.98,-.65]];
  const point=(i,r,y)=>[x+r*plan[i][0],y,z+r*plan[i][1]];
  towerBase(s,detail);
  const belt=(a,h,b,v,color)=>{
    for(let i=0;i<plan.length;i++){
      const j=(i+1)%plan.length;
      face(typeof color==='function'?color(i):color,
        point(i,a,h),point(j,a,h),point(j,b,v),point(i,b,v));
    }
  };
  // The broadest band shelters the recessed observation windows. Light
  // leaks through narrow reveals at dusk without adding another light.
  belt(.921,7.055,2.158,deck-.433,cobalt);
  belt(2.158,deck-.433,2.18,deck-.213,alloy);
  belt(2.18,deck-.213,2.169,deck-.131,ink);
  belt(2.169,deck-.131,2.048,deck,alloy);
  belt(2.048,deck,1.903,deck,ink);
  belt(1.903,deck+.564,2.16,cap-.532,i=>[0x356789,0x185078,0x296487,0x183f59][i%4]);
  belt(1.903,deck,1.938,deck+.58,ink);
  belt(1.938,deck+.58,1.903,deck+.58,alloy);
  belt(2.16,cap-.532,2.352,cap-.532,ink);
  belt(2.352,cap-.532,2.386,cap-.416,cobalt);
  belt(2.386,cap-.416,2.307,cap-.124,alloy);
  belt(2.307,cap-.124,2.156,cap,ink);
  for(let i=0;i<plan.length;i++){
    const j=(i+1)%plan.length;
    face(0x527585,point(i,2.156,cap),point(j,2.156,cap),[x,cap,z]);
    // Lower ribs fold back on themselves at the point of the bow.
    const slope=i===2?7.106:i===1||i===3?8.417:7.587;
    beam(s,i===2?rim:alloy,point(i,.947+(slope-7.055)*.463,slope),point(i,2.22,deck-.21),.18,.222);
    beam(s,alloy,point(i,1.956,deck+.047),point(i,2.216,cap-.53),.081,.097);
    checks(s,point(i,1.954,deck+.034),point(j,1.954,deck+.034),[4,6,6,4,8,4,10,4,8][i],.52);
    const span=(r,y,color,a,b,size)=>{
      const A=point(i,r,y),B=point(j,r,y);
      const at=t=>A.map((q,k)=>q+t*(B[k]-q));
      beam(s,color,at(a),at(b),.063,size);
    };
    span(2.12,cap-1.311,ink,0,1,.074);
    if(detail){
      span(2.004,deck+.762,rim,.081,.423,.046);
      span(2.189,cap-.762,0x749fb9,.03,.96,.054);
      span(2.089,deck+1.153,ink,.463,.522,1.061);
    }
    s.lit(()=>span(2.156,cap-1.176,0x65caff,.039,.965,.138));
  }
  // The two lamp compartments are separated by a dark service channel.
  for(const k of [-1,1]){
    const a=k<0?0x2587e8:0xc83248;
    box(ink,x+k*.597,cap+.048,z+.624,1.149,.164,.542);
    box(a,x+k*.59,cap+.146,z+.676,1.108,.132,.372);
    s.lit(()=>box(k<0?0x3cbaff:0xff573c,x+k*.59,cap+.164,z+.871,1.066,.087,.041));
  }
  for(const [dx,top] of [[-.316,antenna],[.647,antenna-.928]]){
    tube(ink,[x+dx,cap,z-.409],[x+dx,cap+.591,z-.409],.104,.083,8);
    tube(iron,[x+dx,cap+.531,z-.409],[x+dx,top,z-.409],.054,.023,6);
    box(amber,x+dx,top,z-.409,.084,.106,.083);
  }
  if(detail)for(let j=0;j<3;j++)box(alloy,x-.316,cap+.929+j*.364,z-.409,.613,.049,.052);
}

// Recessed public gallery. A real opening under each arch, with a deep
// soffit, and a separate line of shutters set back from the columns.
function publicBow(s,detail){
  const {box,tube,face}=s,cx=civic.origin[0],front=37.853;
  const stone=0xf2e6cc,shade=0xb8a186,brick=0xb0634d,pale=0xeee0c6,deep=0x172e4c;
  const beamBlue=0x205486,shutter=0x2e656c;
  function arch(left,right,z,y,height,rim,depth){
    const x=(left+right)/2,r=(right-left)/2-rim;
    const n=detail?14:7;
    const point=(i,outer=0,shift=0)=>{
      const a=Math.PI*i/n;
      return [x-(r+outer)*Math.cos(a),y+(height+outer)*Math.sin(a),z+shift];
    };
    for(let i=0;i<n;i++){
      const a=point(i),b=point(i+1),c=point(i+1,rim),d=point(i,rim);
      const back=point(i,0,-depth),next=point(i+1,0,-depth);
      face(i===n/2||i===n/2-1?0xf4ce8f:stone,a,b,c,d);
      face(shade,back,next,b,a);
      face(brick,point(i,rim,-depth),point(i+1,rim,-depth),next,back);
      const top=p=>[p[0],y+height+rim+.038,p[2]-.021];
      face(brick,d,c,top(c),top(d));
      if(detail&&i>0)beam(s,shade,[a[0],a[1],a[2]+.006],[d[0],d[1],d[2]+.006],.015,.014);
    }
    box(stone,x,y+height+rim+.103,z-depth*.5,right-left,.147,depth+.021);
  }
  // Rise past the nearby street panel before the east console projects.
  for(const [x,z] of verandah){
    box(shade,x,.311,z,.371,.484,.368);
    box(stone,x,.552,z,.362,.081,.343);
    tube(stone,[x,.573,z],[x,2.099,z],.148,.121,detail?12:7);
    if(detail)for(const y of [.617,1.927,1.989])
      tube(y<1?shade:pale,[x,y,z],[x,y+.032,z],.157,.157,10);
    box(stone,x,2.062,(z+front)/2,.332,.156,front-z+.325);
    box(stone,x,2.384,front,.253,.601,.268);
    // Upper architrave runs behind the relief, across the full entry.
    box(pale,x,4.488,front,.301,2.287,.392);
    box(shade,x,3.578,front,.379,.147,.442);
    box(stone,x,5.458,front,.379,.154,.434);
    if(detail)for(const dx of [-.057,.057])box(shade,x+dx,4.484,front+.199,.024,1.619,.019);
  }
  box(deep,cx,3.244,37.492,6.364,.645,.367);
  box(stone,cx,3.483,37.719,6.565,.149,1.02);
  box(beamBlue,cx,3.361,37.998,6.551,.147,.391);
  checks(s,[cx-3.152,3.418,38.229],[cx+3.152,3.418,38.229],28,.231);
  for(let j=0;j<verandah.length-1;j++){
    const l=verandah[j][0],r=verandah[j+1][0],u=(l+r)/2,w=r-l;
    arch(l,r,37.976,2.061,j===1?.363:.424,.121,.387);
    arch(l,r,38.079,5.43,j===1?.741:.624,.159,.477);
    box(blue,u,3.742,37.826,w,.254,.321);
    if(j!==1){
      box(deep,u,4.835,37.168,w-.115,2.153,.153);
      // The ceiling vents are set back in the shadow of the loggia.
      for(const d of [-1,1]){
        const x=u+d*w*.224;
        box(shutter,x,4.878,37.292,w*.397,1.757,.164);
        if(detail)for(let i=0;i<10;i++)box(0x529086,x,4.173+i*.148,37.409,w*.346,.061,.122,.315);
      }
      for(let i=0;i<7;i++)box(stone,l+.221+i*(w-.442)/6,4.03,37.941,.071,.424,.114);
      box(stone,u,4.261,37.942,w,.086,.192);
    }else{
      box(deep,cx,4.849,37.544,2.282,2.862,.317);
      // Mount the original civic star on the central shield.
      for(const a of [-1,1]){
        const foot=[cx,3.721,38.517],corner=[cx+a*1.072,4.281,38.497];
        beam(s,brass,foot,corner,.074,.066);
        beam(s,brass,corner,[corner[0],5.798,38.492],.078,.064);
        const p=[[cx,3.705,38.476],[cx+a*1.061,4.262,38.476],
          [cx+a*1.061,5.886,38.476],[cx,6.147,38.476]];
        face(beamBlue,...(a<0?p.reverse():p));
      }
      box(deep,cx,5.042,38.078,1.843,1.867,.926);
    }
  }
  // A low pitched roof above the open verandah. The original roof plant
  // remains behind it. Tile cheeks line up with the entrance piers.
  for(const a of [-1,1]){
    const x=cx+a*3.172;
    box(brick,x,4.967,36.527,.179,2.941,2.612);
    box(stone,x,4.117,36.514,.208,.162,2.613);
    if(detail)for(let i=0;i<7;i++)box(0xcd8063,x+a*.093,4.368+i*.249,36.514,.014,.018,2.578);
    box(deep,x+a*.094,5.041,36.494,.076,1.385,1.587);
    for(let i=0;i<6;i++)box(shutter,x+a*.15,4.506+i*.208,36.488,.102,.121,1.416,0,0,a*.176);
    box(blue,cx+1.658*a,6.837,36.842,3.486,.236,3.436,0,0,-a*.187);
    beam(s,brass,[cx,7.178,38.589],[cx+3.329*a,6.544,38.589],.083,.087);
    const pediment=[[cx,6.351,38.481],[cx+a*3.286,6.351,38.481],[cx,7.148,38.481]];
    face(stone,...(a<0?pediment.reverse():pediment));
    face(brick,...pediment.slice().reverse().map(([u,v])=>[u,v-.049,35.255]));
  }
  box(stone,cx,6.367,37.007,6.68,.217,3.116);
  box(beamBlue,cx,6.185,36.897,6.52,.187,2.869);
  box(brick,cx,4.971,35.344,6.511,2.772,.182);
  box(blue,cx,6.417,38.551,6.722,.084,.082);
  for(let j=-3;j<=3;j++)box(beamBlue,cx+j*.186,6.731,38.497,.117,.377-.057*Math.abs(j),.041);
  checks(s,[-44.74,2.802,37.203],[-41.424,2.802,37.203],12,.551);
  checks(s,[-44.894,2.802,32.109],[-44.894,2.802,37.203],18,.551);
  for(let i=-3;i<=3;i++)box(i%2?0xd1c191:0x837e66,cx,.092,37.732+i*.114,1.593,.025,.087);
}

// Rear service entry. The solid room separates this non-public threshold
// from the lobby and the service car. No cut-through to the visitors' desk.
function rearEntry(s,detail){
  const {box}=s,[l,r,n,f]=separateRoom;
  const x=(l+r)/2,z=(n+f)/2,w=r-l,d=f-n;
  const brick=0xae6350,lintel=0xe6d5b8;
  box(slate,x,.072,z,w,.123,d);
  for(const u of [l+.087,r-.087])box(brick,u,1.794,z,.174,3.543,d);
  box(brick,x,1.794,f-.082,w,3.543,.164);
  for(const a of [-1,1])box(brick,x+a*(w+1.45)/4,1.794,n+.076,(w-1.45)/2,3.543,.152);
  box(brick,x,3.033,n+.076,1.481,1.056,.152);
  box(lintel,x,3.544,z,w+.124,.179,d+.109);
  box(iron,x,3.729,z,w+.19,.24,d+.146);
  for(const u of [l+.061,r-.061])box(lintel,u,.288,z,.166,.478,d+.021);
  box(iron,x,1.296,n-.047,1.517,2.511,.103);
  for(const a of [-1,1]){
    box(0x46667a,x+a*.337,1.296,n-.11,.651,2.378,.051);
    box(lintel,x+a*.838,1.336,n-.038,.159,2.68,.134);
  }
  box(lintel,x,2.736,n-.061,1.966,.205,.185);
  box(iron,x,2.33,f+.014,1.653,.799,.061);
  for(let i=0;i<6;i++)box(slate,x,2.036+i*.117,f+.076,1.53,.063,.069,.363);
  if(detail){
    for(let i=0;i<4;i++){
      const v=29.05+i*.661;
      box(iron,r+.024,2.697,v,.058,.631,.474);
      for(let j=0;j<4;j++)box(slate,r+.064,2.479+j*.13,v,.051,.07,.414,0,0,.212);
    }
    for(const a of [-1,1])box(aluminium,x+a*.118,1.317,n-.157,.046,.349,.055);
    box(brass,x,.132,n-.398,1.481,.022,.092);
  }
}

// A stone base, brick returns and louvres protect the lower part
// of the service tower. Cornices line up with the public porch.
function towerBase(s,detail){
  const {x,z}=civic.lantern;
  const {box}=s,brick=0xac624c,stone=0xeedec1,green=0x2d696c;
  box(iron,x,3.486,z,3.82,1.082,3.523);
  box(stone,x,4.006,z,3.922,.293,3.643);
  box(brick,x,6.747,z,3.168,5.347,3.093);
  for(const a of [-1,1])for(const b of [-1,1])
    box(stone,x+a*1.49,6.289,z+b*1.47,.291,4.417,.297);
  for(let i=0;i<4;i++){
    s.group(x,0,z,i*half,()=>{
      for(const a of [-1,1]){
        const u=a*.638;
        box(iron,u,5.779,1.572,.963,2.369,.128);
        box(green,u,5.837,1.637,.846,2.161,.037);
        if(detail)for(let k=0;k<11;k++)box(0x578e89,u,4.897+k*.181,1.681,.817,.087,.108,.298);
        box(stone,u,4.621,1.642,1.129,.152,.267);
        box(stone,u,7.017,1.644,1.129,.149,.247);
        for(const v of [-1,1])box(0xd6b597,u+v*.46,5.822,1.669,.062,2.296,.137);
      }
      box(stone,0,7.472,1.548,3.47,.217,.462);
      if(detail)for(let i=-5;i<=5;i++)box(cream,i*.273,7.271,1.679,.131,.247,.147);
    });
  }
}
function policeProxy(s){
  const {box}=s;
  s.group(carHome.x,.094,carHome.z,0,()=>{
    box(iron,0,.491,0,1.996,.44,4.312);
    box(cream,0,.914,0,2.028,.614,4.218);
    box(blue,0,1.192,1.54,1.91,.144,1.041,.058);
    box(0x365b70,0,1.508,-.529,1.841,.635,2.688);
    box(iron,0,1.529,.894,1.796,.733,.068,-.594);
    box(cream,0,1.879,-.594,1.853,.123,2.652);
    box(iron,0,.872,2.116,1.813,.359,.072);
    for(const d of [-1,1]){
      box(blue,d*1.019,.714,0,.036,.151,2.062);
      box(d>0?brake:0x238ac3,d*.363,2.073,0,.676,.129,.314);
      box(white,d*.717,1.017,2.159,.347,.073,.028);
      box(iron,d*.488,.714,2.19,.074,.556,.075);
      for(const z of [-1.305,1.335])s.tube(carbon,[d*.879,.35,z],[d*1.066,.35,z],.349,.349,8);
    }
  },.819);
}

export function civicCrown(s,detail){
  const {box}=s;
  const pine=0xb87947,linen=0xe1dcd0;
  // The annex holds the dispatch map on the right and uniform lockers
  // on the left. Daylight falls over the lockers only, clear of the map.
  const [l,,n,r,,f]=civicLight;
  serviceLight(s,civicLight,3.6,linen,blue,3);
  for(const [a,b] of [[-41.37,l],[r,-34.97]])box(linen,(a+b)/2,1.8,(n+f)/2,b-a,3.6,f-n);
  box(blue,-38.17,.265,n-.014,6.4,.53,.052);
  box(blue,-36.732,2.02,n-.022,3.384,2.961,.074);
  box(linen,-38.17,3.488,n-.041,6.63,.163,.17);
  for(let k=0;k<12;k++){
    const h=1.748+.591*Math.cos(k*.57);
    box(pine,-38.228+k*.275,3.383-h/2,n-.091,.117,h,.086,0,.269);
  }
  if(detail){
    for(const u of [-41.177,-40.273,-39.37,-38.465]){
      box(0x926139,u,1.541,n-.033,.062,2.017,.086);
      box(pine,u,2.937,n-.063,.085,.736,.151);
    }
    for(const u of [-37.678,-36.562,-35.448]){
      box(iron,u,.839,n-.066,.807,.402,.062);
      for(let i=0;i<4;i++)box(0x84aac0,u,.695+i*.093,n-.097,.773,.046,.09,.234);
    }
    s.lit(()=>box(amber,-39.783,3.325,n-.084,2.735,.041,.064));
    // A narrow timber reveal around the existing side exit to the car.
    for(const v of [29.192,30.772])box(pine,-41.394,1.327,v,.1,2.654,.101);
    box(blue,-41.501,2.74,29.981,.495,.161,1.906);
  }
  rearEntry(s,detail);
  watchRoom(s,detail);
  publicBow(s,detail);
  // A timber return folds down the outside of the glazed end walls.
  for(const side of [-1,1]){
    const u=-38.17+3.266*side;
    box(linen,u,3.715,34.709,.153,.321,6.4);
    for(let k=0;k<7;k++){
      const v=31.944+k*.786;
      box(pine,u+side*.053,2.933,v,.154,1.057,.051,0,.325);
      if(detail)beam(s,0x8e643b,[u,3.444,v],[u+.079*side,3.106,v+.248],.05);
    }
  }
  s.lit(()=>{
    box(0xffd395,-38.174,2.558,38.009,6.451,.043,.071);
    box(0x9adfff,-43.126,2.651,37.197,3.144,.046,.035);
  });
  for(const a of [-1,1]){
    s.pool(0x846237,-38.17+a*1.671,.133,37.816,1.963,1.451);
    s.pool(0xa27a4a,-38.17+a*2.151,2.193,37.415,1.136,1.197,true);
  }
  s.pool(0x435975,-38.17,.137,37.515,1.434,1.702);
  // The light edge over the patrol car turns up into a narrow blue pier.
  box(blue,-43.066,2.989,34.587,3.581,.498,5.067);
  for(const v of servicePost.slice(2)){
    box(blue,postX,1.372,v,.257,2.739,.288);
    box(0xabbfc7,postX,.389,v,.304,.746,.319);
  }
  box(linen,-43.066,3.401,34.587,3.589,.158,5.223);
  for(const k of [-1,1])beam(s,blue,[-43.066+k*1.528,3.358,37.113],
    [-42.665+k*1.397,4.07,34.522],.225,.168);
  box(cream,-43.041,2.688,37.141,3.404,.094,.087);
  box(blue,-41.495,3.289,34.377,.169,1.201,5.293);
  box(linen,-41.578,3.811,34.423,.214,.188,5.398);
}

export const civicSilhouette=profile(s=>{
  const {box}=s;
  // Keep the west passage visible even on the distant shell.
  for(const [x,u,v] of [[-35.09,28.587,31.678],[-41.25,28.587,29.197],[-41.25,30.747,31.678]])
    box(0xd5e0da,x,1.781,(u+v)/2,.24,3.562,v-u);
  box(blue,-41.25,3.047,29.973,.24,.968,1.58);
  box(slate,-38.17,.044,30.026,6.401,.083,3.319);
  box(blue,-38.17,3.59,30.019,6.62,.222,3.546);
  box(iron,-38.17,1.856,31.72,6.404,3.71,.235);
  box(0x97a29e,-38.17,.046,34.5,6.4,.117,5.705);
  box(blue,-38.17,3.771,34.5,6.76,.307,5.995);
  box(sand,-38.17,3.385,34.5,6.4,.61,5.72);
  for(const a of [-1,1]){
    box(cream,-38.17+a*2.031,.236,37.224,2.174,.46,.244);
    box(iron,-38.17+a*.937,1.35,37.234,.091,2.731,.263);
    s.pane(-38.17+a*3.116,1.725,34.394,5.568,2.892,half);
    box(cream,-38.17+a*3.116,.462,34.394,.185,.924,5.568);
    for(let k=0;k<5;k++)box(iron,-38.17+a*3.116,1.921,31.783+k*1.356,.11,2.108,.075);
    s.pane(-38.17+a*2.026,1.548,37.22,2.094,2.236);
    box(iron,-38.17+a*2.016,1.521,37.267,.078,2.221,.093);
  }
  box(blue,-38.17,2.767,37.394,6.62,.292,1.464);
  box(white,-38.17,2.634,37.666,6.52,.041,1.293);
  box(cream,-38.836,.629,34.701,2.982,1.239,.922);
  box(blue,-38.836,.427,35.212,2.928,.603,.164);
  box(iron,-38.396,1.569,34.741,.687,.406,.072);
  box(sand,-38.17,1.724,31.892,5.844,2.998,.112);
  box(blue,-38.45,2.211,32.001,3.813,.681,.081);
  box(0x386381,-39.903,1.395,33.89,.522,.62,.329);
  box(0xba865b,-39.904,1.831,33.89,.262,.326,.261);
  box(iron,-39.904,2.017,33.882,.313,.099,.315);
  for(let i=0;i<5;i++)box(slate,-38.923+.753*i,4.155,33.749,.713,.064,2.99,.102);
  for(const x of [-40.051,-36.289])box(cream,x,4.224,36.27,1.184,.563,.936);
  box(0xe1dfca,-42.98,2.66,34.535,3.332,.188,4.876);
  policeProxy(s);
  civicCrown(s,false);
});

// The public arcade has three wide shop bays and two narrow passages.
// Its spring points sit on the existing shop walls. The ribs turn the
// west corner so the entrance reads from the direction of the firehouse.
const piers=[-16.29,-7.721,-5.563,1.572,4.814,11.172];
const green=0x295858,terracotta=0xb27744,limestone=0xf4ddb8;
function arch(s,x,z,span,rise,detail){
  const n=detail?20:10,y=2.816,w=span*.5-.112,band=span>4?.327:.203;
  function point(i,r,offset){
    const t=i*Math.PI/n;
    return [x+Math.cos(t)*(w-r),y+Math.sin(t)*(rise-r),z+offset];
  }
  for(let i=0;i<n;i++){
    const p=point(i,0,0),q=point(i+1,0,0),u=point(i,band,0),v=point(i+1,band,0);
    const key=detail&&(i===n/2-1||i===n/2);
    s.face(key?amber:i%2?0xedd3a9:limestone,p,q,v,u);
    s.face(terracotta,u,v,point(i+1,band,-.227),point(i,band,-.227));
    s.face(0xc49257,p,point(i,0,-.227),point(i+1,0,-.227),q);
    s.face(sand,point(i,band,-.227),point(i+1,band,-.227),point(i+1,0,-.227),point(i,0,-.227));
    beam(s,green,point(i,band+.052,.001),point(i+1,band+.052,.001),.106,.098);
    if(detail){
      beam(s,brass,point(i,.032,.027),point(i+1,.032,.027),.049,.056);
      if(span>4)beam(s,0xb57d4b,point(i,.072,.016),point(i,.279,.016),.026);
    }
  }
  if(span>4){
    const h=y+rise;
    s.box(limestone,x,h-.104,z-.024,.417,.512,.421);
    s.box(green,x,h-.124,z+.198,.233,.266,.062);
    s.box(brass,x,h-.124,z+.246,.141,.141,.043,0,0,.785);
    for(const a of [-1,1]){
      const u=x+a*(w-.126);
      s.box(terracotta,u,y-.023,z-.134,.593,.239,.496);
      s.box(cream,u,y+.056,z-.127,.642,.068,.532);
    }
  }
}

// An arched opening in front of the actual atrium. Each wedge runs
// through to the return face. There is no opaque rectangular infill.
function galleryGate(s,detail){
  const {box,tube,face,glassFace}=s;
  const l=piers[0],r=piers[1],cx=(l+r)/2,span=(r-l)/2;
  const n=detail?24:16,spring=4.644,z=38.801;
  const bronze=0x995727,patina=0x125852,stone=0xf3d7a4;
  function knot(i,inset=0,front=z){
    const t=i*Math.PI/n;
    return [cx+Math.cos(t)*(span+.068-inset),spring+Math.sin(t)*(4.577-inset),front];
  }
  const hub=[cx,spring,z-.364];
  for(let i=0;i<n;i++){
    const j=i+1;
    const a=knot(i),b=knot(j),c=knot(j,.529),d=knot(i,.529);
    face(i%2?stone:0xecd09a,a,b,c,d);
    face(0xa8734c,d,c,knot(j,.529,z-.763),knot(i,.529,z-.763));
    face(0xcf9d57,a,knot(i,0,z-.763),knot(j,0,z-.763),b);
    face(limestone,knot(i,.529,z-.763),knot(j,.529,z-.763),knot(j,0,z-.763),knot(i,0,z-.763));
    const line=(inset,shade,depth,size)=>beam(s,shade,knot(i,inset,depth),knot(j,inset,depth),size);
    line(-.028,cream,z+.078,.141);
    line(.488,brass,z+.046,.103);
    line(.593,patina,z-.177,.153);
    line(1.103,green,z-.277,.094);
    glassFace(i%3?0x5596a0:0x9bcecb,hub,knot(i,.52,hub[2]),knot(j,.52,hub[2]));
    // Separate the amber glass edging from the clear fan above the door.
    glassFace(0xf5a73a,knot(i,.65,z-.294),knot(j,.65,z-.294),knot(j,1.061,z-.294),knot(i,1.061,z-.294));
    if(detail){
      line(.178,bronze,z+.035,.046);
      line(1.858,patina,z-.332,.067);
      const p=knot(i,.06,z+.021);
      beam(s,0x976844,p,knot(i,.48,z+.021),.032);
    }
    s.lit(()=>line(.374,0xffcd6c,z+.069,.062));
  }
  for(let j=0;j<=12;j++){
    const f=n*j/12;
    beam(s,patina,hub,knot(f,.587,z-.28),.091,.079);
    if(detail)beam(s,brass,knot(f,1.178,z-.223),knot(f,1.852,z-.222),.031);
  }
  for(const [depth,w,finish] of [[.216,.652,patina],[.172,.555,brass],[.137,.487,green],[.073,.178,brass]])
    tube(finish,[cx,spring,z-depth-.072],[cx,spring,z-depth],w,w,16);
  for(let j=0;j<8;j++){
    const t=j*tau/8;
    beam(s,0xeeb95b,[cx+Math.sin(t)*.151,spring+Math.cos(t)*.151,z-.102],
      [cx+Math.sin(t)*.477,spring+Math.cos(t)*.477,z-.102],.058);
  }
  for(const y of [3.633,spring]){
    box(patina,cx,y,z-.462,7.697,.126,.173);
    box(brass,cx,y-.08,z-.391,7.689,.048,.095);
  }
  for(let i=-3;i<=3;i++)box(green,cx+.956*i,4.137,z-.479,.063,.962,.124);
  s.pane(cx,4.066,z-.547,7.531,1.186);
  for(const a of [-1,1]){
    const x=cx+span*a;
    // The columns widen only above the collision jambs. The two public
    // passages and the delivery lane beside the west wall stay clear.
    box(0xcf9c6c,x,3.522,38.312,.836,1.884,.947);
    box(limestone,x,5.417,38.154,.874,1.524,.851);
    for(const v of [-1,1]){
      tube(cream,[x+.249*v,2.828,z+.026],[x+.249*v,4.603,z+.026],.162,.137,8);
      box(terracotta,x+.249*v,3.732,z+.179,.042,1.527,.039);
    }
    for(const [h,w,d,c] of [[2.817,1.03,.198,stone],[4.411,1.017,.183,stone],
       [4.58,1.144,.137,cream],[5.878,.968,.244,stone],[6.146,1.267,.32,cream]]){
      box(c,x,h,38.372,w,d,1.083);
    }
    box(0x996343,x,5.253,38.624,.47,.861,.149);
    box(0xe6c28a,x,5.246,38.739,.332,.704,.123);
    box(patina,x,6.519,38.324,.778,.548,.747);
    for(const off of [-.261,0,.261])box(brass,x+off,6.519,38.733,.062,.398,.077);
    tube(bronze,[x,6.773,38.324],[x,7.13,38.324],.604,.121,8);
    tube(amber,[x,7.085,38.324],[x,7.452,38.324],.104,.027,8);
    if(detail){
      beam(s,bronze,[x,2.38,37.97],[x,2.793,38.767],.214,.146);
      s.pool(0xa07a42,x,4.612,38.971,.684,.757,true);
    }
  }
  // Two pools throw light into the arcades, on either side of the
  // entrance. The real equipment remains visible through the glazing.
  for(const side of [-1,1]){
    s.pool(0x855626,cx+side*2.802,1.883,37.006,1.391,1.759,true);
    s.pool(0xb97a40,cx+side*1.684,.116,36.742,1.596,1.471);
  }
  // A stepped limestone key projects beyond the brass archivolt.
  box(0xc48949,cx,9.013,z-.312,.816,.698,.891);
  box(cream,cx,9.393,z-.315,.906,.134,1.012);
  box(green,cx,9.083,z+.172,.397,.36,.118);
  box(brass,cx,9.064,z+.26,.209,.209,.117,0,0,.786);
}

// Cloth is attached to the existing head rails rather than a row of
// sidewalk posts. Solid ends and turned hems stay legible across the road.
// Shorten only the centre of the atrium shade. Its lamp and solid
// outline must end together below the view back to the mall name.
export const shadeReach=room=>room.id==='shopping-centre'?.744:1.389;
function shopShade(s,room,detail){
  const {x,w,id,front}=room;
  const books=id==='shopping-centre',color=books?0x156358:0xa43d32;
  const count=books?9:6;
  for(const side of [-1,1]){
    const centre=x+side*(w/4+.435),size=w/2-1.237;
    const f=front+(books?1.255:1.448),h=books?2.229:2.204;
    const left=centre-size/2;
    for(let k=0;k<count;k++){
      const u=left+size*k/count,v=left+size*(k+1)/count;
      const tint=k%2===0?color:0xffe3b0;
      const l=[u,h,f],r=[v,h,f],p=[v,2.482,front+.107],q=[u,2.482,front+.107];
      s.face(tint,l,r,p,q);
      s.face(books?green:0x864637,q,p,r,l);
      const tip=[(u+v)/2,h-.207,f+.008];
      s.face(tint,[u,h-.119,f], [v,h-.119,f],r,l);
      s.face(tint,[u,h-.119,f],tip,[v,h-.119,f]);
    }
    for(const a of [-1,1]){
      const u=centre+size/2*a,edge=[u,h,f];
      beam(s,brass,edge,[u,2.478,front+.101],.047);
      beam(s,green,edge,[u,2.107,front+.143],.052);
      if(detail)beam(s,green,[u,2.128,front+.269],[u,2.342,front+.694],.042);
    }
    // Short pendants hang under the awning; the warm cone ends at the
    // display, away from the open doorway and the neighbouring theatre.
    const u=x+side*1.318,v=front+.693;
    if(detail){
      s.tube(green,[u,2.204,v],[u,2.397,v],.022,.022,6);
      s.tube(brass,[u,2.152,v],[u,2.231,v],.107,.039,8);
      s.lit(()=>s.tube(0xffdf9c,[u,2.049,v],[u,2.152,v],.062,.097,8));
      s.pool(0x92551d,u,2.11,v+.111,.254,.224,true);
    }
    s.pool(0x966737,centre,.118,front-.327,size*.473,.587);
    s.box(brass,centre,h,f+.013,size+.056,.043,.048);
    s.lit(()=>s.box(0xffda83,centre,h-.016,f+.037,size,.03,.031));
  }
}

// These displays occupy the existing counter and rack footprints. Keeping
// their silhouettes in both meshes avoids empty windows across the street.
function windows(s,detail){
  const {box,tube}=s;
  // A stepped book stand faces the street, the scanner faces the aisle.
  box(0x724329,-14.57,.479,37.454,1.369,.779,.185);
  for(let i=0;i<2;i++){
    const y=.67+i*.373,z=37.496-i*.046;
    box(brass,-14.57,y,z,1.382,.043,.106);
    for(let j=0;j<5;j++){
      const x=-15.089+j*.258,h=.273+.024*((i+j)%3);
      box([teal,0xb54b2b,0x45608c,amber,0x89483e][(i*2+j)%5],x,y+.017+h/2,z,.222,h,.067);
      if(detail){
        box(cream,x,y+.23,z+.039,.143,.04,.014);
        box(brass,x-.086,y+.176,z+.04,.013,.242,.014);
      }
    }
  }
  s.pool(0x9c5b1d,-14.57,1.181,37.565,.741,.758,true);
  s.lit(()=>box(0xffc873,-14.57,1.013,37.556,1.351,.02,.013));
  // Tailor's forms at the ends of the two rails, clear of the centre mullions.
  for(const side of [-1,1]){
    const x=8+side*2.539,z=35.673,c=side<0?0xb43a21:0x116d74;
    const axis=y=>[x,y,z];
    tube(0x874624,axis(.113),axis(.316),.294,.281,10);
    tube(brass,axis(.307),axis(.768),.046,.042,6);
    tube(c,axis(.639),axis(1.164),.309,.138,12);
    tube(c,axis(1.149),axis(1.501),.139,.195,10);
    tube(c,axis(1.496),axis(1.615),.195,.084,10);
    tube(0xc99665,axis(1.598),axis(1.735),.082,.065,8);
    tube(brass,axis(1.734),axis(1.798),.064,.018,8);
    s.pool(0x8a571a,x,1.387,z+.308,.533,.816,true);
    tube(cream,axis(1.124),axis(1.19),.154,.152,10);
    if(detail){
      tube(cream,axis(.663),axis(.698),.309,.299,12);
      for(const d of [-1,1]){
        tube(c,[x+d*.125,1.5,z],[x+d*.268,1.293,z],.099,.077,8);
        box(cream,x+d*.066,1.516,z+.168,.14,.079,.034,0,0,d*.739);
      }
    }
  }
}

// A daylight canopy marks the south public entrance. Its glass and
// bronze ribs belong to the arcade, on both detail levels.
function southCanopy(s,{x,front},detail){
  const n=detail?12:6;
  const point=(i,z)=>[x-2.82*Math.cos(i*Math.PI/n),2.47+.736*Math.sin(i*Math.PI/n),z];
  const back=front+.223,end=front+1.682;
  for(let i=0;i<n;i++){
    const a=point(i,back),b=point(i+1,back),c=point(i+1,end),d=point(i,end);
    s.glassFace(0x4eaea2,a,b,c,d);
    beam(s,green,d,c,.081);
    if(i%2===0)beam(s,brass,a,d,.055);
  }
  for(const side of [-1,1]){
    const u=x+side*2.826;
    beam(s,green,[u,2.468,front+.067],[u,2.468,end],.103);
    beam(s,brass,[u,2.476,end],[u,3.531,38.271],.046);
  }
}

// Second auditorium over the shop, north of the cantilevered transfer.
// The shell, fanlight and projection canopy have the same profile in both LODs.
function lanternHouse(s,detail){
  const {box,face,tube}=s,[l,r,n,b]=eastHall,x=(l+r)/2;
  const [west,east,rear,street]=southDeck,f=street-.073,m=(west+east)/2;
  const top=eastCap[4]-.728,foot=6.122;
  const curve=(a,z)=>[x+(r-l)*.5*Math.cos(a),foot+(top-foot)*Math.sin(a),z];
  const slats=detail?20:10;
  for(let i=0;i<slats;i++){
    const a=i*Math.PI/slats,c=(i+1)*Math.PI/slats;
    const p=curve(a,n),q=curve(c,n),u=curve(c,b),v=curve(a,b);
    face([0x315363,0x386371,0x47727b][i%3],p,q,u,v);
    face(0x164957,[x,foot-.049,b],v,u);
    face(0x34505d,[x,foot-.049,n],q,p);
    beam(s,brass,v,u,.09);
    if(i%2===0)beam(s,0x68908c,p,v,.062);
  }
  // The four original collector rows sit clear of the new barrel roof.
  for(let j=0;j<4;j++){
    const v=n+.691+j*1.234;
    box(0x375467,x,top+.241,v,5.09,.079,1.157,.224);
    if(detail)for(const u of [-2.52,-.85,.85,2.52]){
      box(0xa0b2ac,x+u,top+.296,v,.049,.042,1.159,.224);
      if(Math.abs(u)>2)box(iron,x+u,top-.501,v,.078,1.412,.093);
    }
  }
  // Bronze reel over the long window. Everything readable stays on the
  // exterior lip or on an opaque backing, never in the glass itself.
  for(const [radius,color,depth] of [[1.142,brass,.078],[1.033,iron,.115],[.958,cream,.16],[.184,terracotta,.21]])
    tube(color,[x,7.451,b+.041],[x,7.451,b+depth],radius,radius,22);
  for(let i=0;i<5;i++){
    const a=tau*i/5,u=x+.585*Math.sin(a),h=7.451+.585*Math.cos(a);
    tube(green,[u,h,b+.14],[u,h,b+.184],.247,.247,10);
  }
  box(iron,m,2.457,(rear+f)*.5,east-west+.293,.156,f-rear+.32);
  box(cream,m,5.865,(rear+f)*.5,east-west+.43,.319,f-rear+.34);
  box(green,m,6.112,(rear+f)*.5,east-west+.362,.193,f-rear+.369);
  box(iron,m,2.486,f+.161,east-west+.302,.255,.236);
  box(brass,m,2.617,f+.29,east-west+.358,.047,.036);
  for(const u of [west+.09,east-.08])
    box(cream,u,4.125,(rear+f)/2,.164,3.276,f-rear);
  for(let i=0;i<3;i++){
    const a=piers[2+i],w=piers[3+i]-a,count=i===1?3:6;
    box(0x18393c,a+w*.5,2.909,f,w,.701,.151);
    box(brass,a+w*.5,3.277,f,w,.063,.193);
    for(let j=0;j<count;j++){
      const u=a+w*(j+.5)/count;
      s.pane(u,4.485,f,w/count,2.46);
      box(green,u-w/(2*count),4.484,f,.052,2.451,.086);
      if(detail)box(brass,u,5.154,f+.028,w/count,.039,.047);
    }
    if(!detail)box(0x64443c,a+w*.5,4.263,rear-.028,w,2.89,.081);
  }
  // South entrance, roof and upper piers project above the pavement.
  // Keep headroom and the ground-floor kerbs and thresholds unchanged.
  for(const side of [-1,1]){
    const u=-2+side*1.579;
    beam(s,brass,[u,2.302,37.452],[u,2.412,f+.11],.09);
  }
}


// Raised silver shell over the auditorium. The internal ceiling remains
// acoustically closed, and the top stays below the mall's flight envelope.
function cinemaCrown(s,detail){
  const x=-.589,z=35.152,n=detail?22:12,rows=detail?6:4;
  const point=(i,k)=>{
    const a=i*tau/n,b=k*half/rows;
    return [x+2.059*Math.cos(a)*Math.cos(b),6.19+1.685*Math.sin(b),z+2.346*Math.sin(a)*Math.cos(b)];
  };
  const tints=[0xa7b6ba,0x9eafb4,0xc9d0cd,0xc2d1cf];
  for(let i=0;i<n;i++){
    for(let j=0;j<rows;j++){
      const a=point(i,j),b=point(i,j+1),c=point(i+1,j+1),d=point(i+1,j);
      const tint=tints[(j*2+(i+j)%2)%4];
      if(j===rows-1)s.face(tint,a,b,d);
      else s.face(tint,a,b,c,d);
      if(j===0||j===rows-1)beam(s,j===0?green:brass,a,d,.073);
    }
    if(detail)beam(s,0x405460,point(i,0),point(i,1),.043);
  }
  s.tube(slate,[x,6.109,z],[x,6.219,z],2.011,2.011,n);
  s.lit(()=>s.tube(0xffbb73,[x,7.846,z],[x,7.897,z],.38,.323,n));
}

// The pavement belongs to the permanent city walk. Only the two
// door arrows belong to the mall, at both levels of detail.
function campusWalk(s){
  const [,,n,f]=campusPaving,z=(n+f)/2;
  for(const [a,b] of northPassages){
    const x=(a+b)/2;
    s.box(0x37726a,x,.091,z,1.394,.012,.722);
    // The library and observatory are now both reachable from the doors.
    for(const side of [-1,1])for(const d of [-1,1])
      beam(s,white,[x+side*.451,.101,z],[x+side*.15,.101,z+d*.212],.082,.008);
  }
}
export function colonnade(s,detail){
  campusWalk(s);
  galleryGate(s,detail);
  windows(s,detail);
  const {box}=s;
  for(let i=0;i<piers.length;i++){
    const x=piers[i],z=i<2?37.91:i<4?37.4:37.15;
    // Ground shafts stay on the collision jambs. The projecting capitals
    // and arches start above head height and leave both passages open.
    box(limestone,x,1.317,z,.287,2.488,.271);
    const offset=i<2?0:southDeck[3]-37.979;
    box(cream,x,4.153,offset+38.179,.327,2.981,.301);
    box(brass,x,2.734,offset+38.188,.523,.17,.484);
    box(0xc79c68,x,5.764,offset+38.242,.493,.263,.397);
    s.lit(()=>box(0xffe5a7,x,3.17,offset+38.456,.122,.316,.047));
    s.pool(0xebae6a,x,3.17,offset+38.488,.746,.778,true);
    if(detail){
      box(terracotta,x,1.445,z+.144,.131,2.193,.024);
      box(0x977858,x,.29,z,.31,.444,.312);
      box(sand,x,2.445,z,.371,.165,.498);
      beam(s,0xd7b688,[x,2.22,z+.076],[x,i<2?2.672:2.452,offset+38.292],.203,.19);
      for(const a of [-1,1])box(terracotta,x+a*.089,4.188,offset+38.334,.031,2.715,.047);
      box(white,x,3.17,offset+38.373,.148,.337,.138);
      for(const h of [2.987,3.355])box(iron,x,h,offset+38.371,.197,.062,.181);
    }
    if(i>1){
      const a=piers[i-1];
      arch(s,(a+x)/2,(i===2?0:offset)+38.427,x-a,i%2?2.757:1.577,detail);
    }
  }
  for(const room of mallRooms){
    const {x,w,front}=room;
    if(room.id==='cinema')s.group(0,3.618,southDeck[3]-38.367,0,()=>southCanopy(s,room,detail));
    else shopShade(s,room,detail);
    s.lit(()=>box(0xffd899,x,2.397,front+shadeReach(room)-.029,w-.466,.041,.068));
    s.pool(0x977450,x,.152,front+.302,2.334,1.139);
  }
  // The same arcade returns around the atrium instead of terminating at
  // a blank end wall on the approach from the civic buildings.
  const shop=mallRooms.find(room=>room.id==='shopping-centre');
  const from=mall.passage[3],end=shop.front,len=end-from,mid=(end+from)/2;
  box(cream,shop.left+.11,.311,mid,.22,.622,len);
  box(terracotta,shop.left+.11,.625,mid,.306,.081,len);
  box(cream,shop.left+.11,2.419,mid,.22,.398,len);
  s.pane(shop.left+.093,1.442,mid,len,1.592,-half);
  for(let i=0;i<=4;i++){
    const v=from+.053+i*(len-.106)/4;
    box(green,shop.left+.086,1.434,v,.263,1.656,.078);
    if(i%2===0)box(cream,shop.left-.062,1.371,v,.236,2.572,.182);
  }
  s.group(-16.632,0,33.929,-half,()=>{
    for(const d of [-1,1]){
      arch(s,d*1.977,0,3.956,2.687,detail);
      s.pane(d*1.977,4.175,-.289,3.892,2.834);
      for(const t of [-1,0,1])box(green,d*1.977+t*.936,4.175,-.25,.067,2.84,.109);
    }
    for(const dx of [-3.953,0,3.953])box(cream,dx,4.121,-.163,.214,2.941,.408);
    box(terracotta,0,2.625,-.193,8.066,.229,.317);
  });
}

// Shared street-facing arch at the library end of the shopping walk.
// Only the two shop roofs meet the old plate. The middle stays glazed.
function northFront(s,detail,index){
  const {box}=s,[left,right]=streetWings[index],[a,b]=northPassages[index];
  const z=rear;
  for(const [l,r] of [[left,a],[b,right]]){
    const x=(l+r)/2;
    box(green,x,5.978,(z+29.64)/2,r-l,.253,29.64-z);
    box(sand,x,3.018,z+.087,r-l,6.035,.174);
    box(cream,x,5.638,z-.021,r-l,.248,.27);
    box(teal,x,2.926,z-.023,r-l,.23,.264);
    for(const h of [1.501,4.288]){
      box(green,x,h,z-.041,r-l-.236,2.007,.088);
      box(0x547e87,x,h,z-.094,r-l-.315,1.897,.029);
      for(const d of [-1,1])box(brass,x+d*.378,h,z-.115,.037,1.895,.033);
      box(cream,x,h+.391,z-.132,r-l-.327,.059,.043);
    }
    for(const u of [l+.072,r-.072])box(cream,u,2.912,z+.023,.129,5.824,.302);
  }
  for(const x of [left+.084,right-.083]){
    box(sand,x,4.159,(z+29.716)/2,.167,3.881,29.716-z);
    if(!detail)box(sand,x,1.176,(z+29.7)/2,.167,2.353,29.7-z);
    for(let i=0;i<4;i++)box(cream,x,2.909,z+.096+i*1.746,.211,5.818,.102);
  }
  const width=b-a;
  box(green,(a+b)/2,4.107,z+.07,width,1.015,.101);
  s.pane((a+b)/2,5.32,z+.071,width,1.51,Math.PI);
  const arch=i=>[(a+b)/2+width*.5*Math.cos(i*Math.PI/12),2.477+1.28*Math.sin(i*Math.PI/12),z-.069];
  for(let i=0;i<12;i++)beam(s,brass,arch(i),arch(i+1),.127,.134);
  for(const x of [a,b])box(green,x,1.252,z+.087,.123,2.504,.224);
}

// The longitudinal street meets the coffee lane in an eight-sided
// lantern. Its clear span, centre tile and roof clearance share one plan.
function glassStreet(s,detail){
  const {x,z,r,foot,spring,tip}=mall.crossing;
  const {glassFace}=s;
  function span(start,end,axis,bays,cx=x,radius=r){
    const n=detail?10:6;
    const arc=(u,i)=>{
      const a=i*Math.PI/n,h=foot+1.43*Math.sin(a),w=radius*Math.cos(a);
      return axis?[u,h,z+w]:[cx+w,h,u];
    };
    for(let i=0;i<n;i++){
      glassFace(i%4===1?0x88d7d9:0x428b9a,arc(start,i),arc(end,i),arc(end,i+1),arc(start,i+1));
      if(detail||i%2===0)beam(s,green,arc(start,i),arc(end,i),.034);
      for(let j=0;j<=bays;j++){
        const u=start+(end-start)*j/bays;
        beam(s,j===0||j===bays?brass:green,arc(u,i),arc(u,i+1),.062,.085);
      }
      const o=axis?[start,foot,z]:[cx,foot,end];
      if(cx!==x)glassFace(0x8ed2ca,[cx,foot,start],arc(start,i),arc(start,i+1));
      glassFace(0x8ed2ca,o,arc(axis?start:end,i),arc(axis?start:end,i+1));
    }
    beam(s,green,arc(start,n),arc(end,n),.08);
    if(detail)for(let j=1;j<bays;j++){
      const u=start+(end-start)*j/bays;
      const a=arc(u,0),b=arc(u,n);
      beam(s,green,a,b,.055);
      for(const i of [2,5,8]){
        const t=arc(u,i);
        beam(s,brass,t,[t[0],foot,t[2]],.029);
      }
    }
  }
  span(-5.824,x-r,true,detail?5:3);
  span(11.17,x+r,true,detail?4:2);
  span(z+r,37.964,false,detail?4:2);
  span(z-r,rear,false,detail?4:2);
  for(const [a,b] of northPassages.slice(1))span(joint,rear,false,detail?4:2,(a+b)/2,(b-a)/2);
  // Square corners below become eight equal facets around the clerestory.
  const edge=(i,h,w)=>{
    const a=Math.PI*(2*i+1)/8;
    return [x+Math.cos(a)*w,h,z+Math.sin(a)*w];
  };
  const tiers=[[r/Math.cos(Math.PI/8),foot],[1.931,spring],[1.759,spring+.63],[1.144,spring+1.22],[.33,tip-.33]];
  const pt=(i,k)=>edge(i,tiers[k][1],tiers[k][0]);
  for(let i=0;i<8;i++){
    const j=i+1,a=pt(i,0),b=pt(j,0);
    if(i%2===0){
      const u=[x+Math.sign(a[0]-x)*r,foot,z+Math.sign(b[2]-z)*r];
      glassFace(0x88cace,a,u,b);
      beam(s,green,u,pt(i,1),.079);
      beam(s,green,u,pt(j,1),.079);
    }
    beam(s,green,a,b,.103);
    for(let k=1;k<tiers.length;k++){
      const p=pt(i,k),q=pt(j,k);
      glassFace(k===1?0x9ad7d7:i%2===0?0x56b0bd:0x267c91,pt(i,k-1),p,q,pt(j,k-1));
      beam(s,k===1?brass:green,pt(i,k-1),p,.091);
      beam(s,k===1?green:brass,p,q,k===1?.148:.054);
    }
    if(detail){
      const mid=edge(i+.5,spring-.43,1.683);
      beam(s,green,edge(i,foot+.43,1.499),mid,.04);
      beam(s,green,edge(i+1,foot+.43,1.499),mid,.04);
    }
    s.lit(()=>beam(s,amber,edge(i,spring-.129,1.85),edge(j,spring-.129,1.85),.043));
  }
  s.tube(brass,[x,tip-.351,z],[x,tip-.201,z],.379,.372,8);
  s.tube(green,[x,tip-.2,z],[x,tip,z],.384,.11,8);
}

// Standing at the suspended rings, the opening above is real. The roof
// deck ends at a square well. Eight pairs of tapering glass sectors meet
// a smaller lantern and vent. No opaque lid crosses the well.
export function marketDome(s,detail){
  const {box,tube}=s,{x,z,r}=mall.well,h=6.094;
  const n=16,base=0x334d4d;
  function deck(a,b,c,d){
    box(0x485954,(a+b)/2,h-.12,(c+d)/2,b-a,.24,d-c);
    box(0xb4aa94,(a+b)/2,h+.019,(c+d)/2,b-a-.006,.038,d-c-.006);
  }
  deck(-16.565,x-r,29.546,38.166);
  // The west mezzanine keeps its narrow skylight. Leave the full
  // cross-street open to the glass on both sides of the centre.
  let edge=x+r;
  for(const [l,right,rise] of mall.vaults){
    const mid=(l+right)*.5,w=mid-l,n=detail?10:6;
    const front=37.964,back=29.871;
    if(edge===x+r)deck(edge,l,29.546,38.166);
    else{
      deck(edge,l,mall.crossing.z+mall.crossing.r,38.166);
      deck(edge,l,29.546,back);
    }
    if(l<0)deck(l,right,29.546,back);
    deck(l,right,front,38.166);
    edge=right;
    if(l>0)continue;
    const point=(i,v)=>[mid+w*Math.cos(i*Math.PI/n),6.073+rise*Math.sin(i*Math.PI/n),v];
    for(let i=0;i<n;i++){
      const a=point(i,front),b=point(i+1,front),c=point(i+1,back),d=point(i,back);
      s.glassFace(0x79bdbd,a,b,c,d);
      s.glassFace(0xa9d8c7,[mid,6.072,front],a,b);
      s.glassFace(0x8fc7c5,[mid,6.072,back],d,c);
      for(let j=0;j<=4;j++){
        const v=front-(front-back)*j/4;
        beam(s,j===0||j===4?brass:green,point(i,v),point(i+1,v),.063,.073);
      }
    }
    for(const i of [0,n/2,n])beam(s,green,point(i,front),point(i,back),.089);
  }
  deck(edge,11.17,29.546,29.871);
  // The auditorium follows its barrel internally. Keep the original
  // glazed arcade shoulders intact around the opening in the flat roof.
  deck(edge,eastHall[0],mall.crossing.z+mall.crossing.r,38.166);
  deck(eastHall[0],11.17,mall.crossing.z+mall.crossing.r,eastHall[2]);
  deck(eastHall[0],11.17,eastHall[3],38.166);
  deck(11.17,11.47,29.546,38.166);
  glassStreet(s,detail);
  cinemaCrown(s,detail);
  for(const [l,r] of rearWallRuns)box(green,(l+r)/2,6.144,29.694,r-l,.142,.123);
  for(let i=0;i<streetWings.length;i++)northFront(s,detail,i);
  box(green,-6.577,6.144,38.108,2.206,.142,.123);
  lanternHouse(s,detail);
  deck(x-r,x+r,29.546,z-r);
  deck(x-r,x+r,z+r,38.166);
  // A larger octagonal drum carries a curved glass cap. Keep the
  // original well and suspension points at balcony level. Paired ribs
  // continue up from each corner rather than ending on the glass.
  const {rim,spring,crown,tip}=mall.well;
  function radial(i,range,y){
    const t=i*tau/n;
    return [x+range*Math.cos(t),y,z+range*Math.sin(t)];
  }
  function corner(i,y){
    const t=i*tau/n;
    return radial(i,r/Math.max(Math.abs(Math.sin(t)),Math.abs(Math.cos(t))),y);
  }
  function oct(i,w,y){
    return radial(i,w*(i%2?Math.cos(Math.PI/8):1),y);
  }
  // Same spring, shoulders and apex for the distant and close roofs.
  const skin=[[rim,spring],[rim-.096,9.454],[3.236,10.594],[2.57,11.622],
    [1.631,12.439],[.612,crown]];
  const cap=detail?skin:[skin[0],skin[2],skin[3],skin[5]];
  const seat=7.012;
  for(let i=0;i<n;i++){
    const j=i+1;
    const a=radial(i,r,5.852),b=radial(j,r,5.852);
    s.face(base,corner(i,5.852),corner(j,5.852),b,a);
    s.face(sand,radial(i,r,6.121),radial(j,r,6.121),corner(j,6.121),corner(i,6.121));
    beam(s,green,radial(i,r,5.981),radial(j,r,5.981),.166,.303);
    beam(s,brass,radial(i,r,6.143),radial(j,r,6.143),.148,.073);
    // The gallery remains transparent from eye height to the lantern.
    const p=oct(i,rim,seat),q=oct(j,rim,seat),u=oct(j,rim,spring),v=oct(i,rim,spring);
    s.glassFace(0x559b9c,radial(i,r,6.121),p,q,radial(j,r,6.121));
    s.glassFace(i%4===0?0xdeb375:0x7dbcbf,p,v,u,q);
    beam(s,green,a,p,.135,.158);
    beam(s,i%2?green:limestone,p,v,i%2?.079:.272,i%2?.082:.248);
    beam(s,terracotta,p,q,.303,.328);
    beam(s,cream,oct(i,rim+.079,seat+.151),oct(j,rim+.079,seat+.151),.312,.115);
    beam(s,green,v,u,.351,.297);
    beam(s,brass,oct(i,rim+.139,spring+.084),oct(j,rim+.139,spring+.084),.178,.091);
    // A shallow iron arch in each of the eight bays.
    const m=p.map((c,k)=>.5*(c+q[k]));
    m[1]=spring-.287;
    beam(s,green,oct(i,rim,seat+.57),m,.086,.078);
    beam(s,green,m,oct(j,rim,seat+.57),.086,.078);
    if(detail){
      beam(s,brass,oct(i,rim-.041,seat+.276),oct(j,rim-.041,seat+.276),.071);
      beam(s,green,oct(i,rim+.09,seat+.462),oct(j,rim+.09,seat+.462),.053);
    }
    if(i%2===0){
      beam(s,green,radial(i,r+.181,5.651),p,.196,.181);
      tube(brass,oct(i,rim+.043,spring+.065),oct(i,rim+.043,spring+.458),.142,.046,6);
      beam(s,brass,radial(i,r,5.769),radial(i,1.622,5.75),.055);
    }
    for(let k=1;k<cap.length;k++){
      const at=(idx,level,gap=0)=>{
        const [w,y]=cap[level];
        return radial(idx,w+(level===0&&idx%2?rim*(Math.cos(Math.PI/8)-1):0)+gap,y+gap);
      };
      const a=at(i,k-1),b=at(i,k),c=at(j,k),d=at(j,k-1);
      s.glassFace(i%4===0?0x8ac8ce:(k+i)%3?0x197481:0x328f9d,a,b,c,d);
      beam(s,i%2?green:0x12484a,a,b,i%2?.079:.147,.147);
      beam(s,green,b,c,k===cap.length-1?.149:.063,.088);
      if(i%2===0){
        if(detail)beam(s,0xe5ae61,at(i,k-1,.086),at(i,k,.086),.053,.062);
        s.lit(()=>beam(s,0xffbd68,at(i,k-1,.129),at(i,k,.129),.052));
      }
    }
    // Real suspension for the existing tiered lights below the oculus.
    beam(s,green,radial(i,1.622,5.75),radial(j,1.622,5.75),.07);
    s.lit(()=>{
      beam(s,amber,radial(i,r-.057,5.803),radial(j,r-.057,5.803),.054);
      beam(s,0xffcc74,oct(i,rim+.152,seat+.365),oct(j,rim+.152,seat+.365),.066);
    });
  }
  // A vented lantern, leaving daylight above visitors standing off-axis.
  tube(green,[x,crown-.074,z],[x,crown+.135,z],.724,.721,16);
  tube(brass,[x,crown+.12,z],[x,crown+.213,z],.697,.683,16);
  for(let i=0;i<8;i++){
    const p=radial(2*i,.536,crown+.21),q=radial(2*i,.536,crown+1.072);
    beam(s,green,p,q,.128);
    s.glassFace(0xd9e5ca,p,q,radial(2*i+2,.536,q[1]),radial(2*i+2,.536,p[1]));
    s.lit(()=>beam(s,amber,radial(2*i,.454,crown+.284),radial(2*i,.454,crown+.993),.124));
  }
  tube(brass,[x,crown+1.04,z],[x,crown+1.144,z],.719,.701,8);
  tube(teal,[x,crown+1.141,z],[x,crown+1.891,z],.718,.171,8);
  tube(brass,[x,crown+1.871,z],[x,tip,z],.126,.025,8);
  tube(brass,[x,tip-.402,z],[x,tip-.246,z],.148,.149,8);
}

export const mallSilhouette=profile(s=>{
  const {box}=s;
  for(const [l,r] of rearWallRuns)box(sand,(l+r)/2,2.91,29.819,r-l,5.821,.223);
  box(teal,-2.55,.067,33.741,27.7,.131,8.08);
  box(cream,11.145,2.931,33.864,.201,5.855,8.027);
  box(cream,-16.266,1.328,31.059,.233,2.655,2.791);
  for(const [a,b] of [[-7.6,-7.52],[-5.824,southDeck[0]]]){
    box(pane,(a+b)*.5,4.126,37.916,b-a,2.918,.119);
    for(let i=0;i<4;i++)box(0x487582,a+(i+.5)*(b-a)/4,4.126,37.995,(b-a)*.22,2.756,.033);
  }
  for(const [l,r] of mall.vaults)if(l<southDeck[0])s.pane((l+r)*.5,4.126,37.916,r-l,2.906);
  for(const x of piers)if(!northPassages.some(([l,r])=>x>=l-.1&&x<=r+.1))box(0xe2c495,x,2.828,29.663,.192,5.512,.292);
  for(const [a,b] of rearWallRuns)for(const h of [.307,2.576,2.725])box(slate,(a+b)/2,h,29.686,b-a,.137,.181);
  for(let i=9;i<11;i++){
    const x=-15.92+i*.991;
    box(terracotta,x-.478,4.126,38.102,.064,2.858,.216);
  }
  box(cream,1.852,5.784,38.164,19.1,.321,.188);
  box(0x293c48,-11.004,2.681,38.011,10.891,.171,.634);
  // Keep actual display depth from the other side of the road. Only
  // silhouettes of equipment are needed before the detailed shop loads.
  for(const {x,w,color,front,id} of mallRooms){
    const width=w/2-.94;
    if(id==='shopping-centre'){
      // Keep a visible opening to the arcade and the same floor rosette
      // across the bus stop boundary. The distant view needs no bitmaps.
      for(const side of [-1,1]){
        box(0xdbbc8e,x+side*2.761,1.233,32.403,3.048,2.273,.184);
        box(green,x+side*1.195,1.218,32.519,.123,2.283,.124);
        box(green,x+side*1.832,1.654,32.518,1.193,1.251,.033);
        for(let j=0;j<3;j++)box([0xd9a047,0xa84a32,white][j],x+side*1.839,1.11+j*.355,32.558,1.123,.123,.071);
      }
      box(teal,x,2.201,32.642,2.25,.343,.079);
      box(cream,x,.14,34.685,w-.24,.024,6.704);
      box(0x295d56,x,.41,30.015,4.492,.09,.341);
      box(0x7c5237,x,1.571,29.983,2.767,.642,.051);
      const p=(a,r)=>[x-.512+r*Math.sin(a),.158,35.014+r*Math.cos(a)];
      for(let i=0;i<16;i++){
        const a=i*tau/16,b=(i+1)*tau/16;
        s.face(i%2?0x428981:teal,p(a,0),p(a,i%2?.414:.947),p(b,i%2?.947:.414));
        s.face(i%2?brass:terracotta,p(a,1.048),p(a,1.29),p(b,1.29),p(b,1.048));
      }
    }else box(0x88674e,x,1.214,32.403,w-.211,2.359,.184);
    if(id!=='shopping-centre')box(0xc9a677,x,2.485,35.24,w,.279,5.502);
    if(id==='cinema')box(green,x,2.465,front+.669,w-.89,.09,1.431);
    else box(green,x,2.503,front+.287,1.982,.156,1.364);
    for(const a of [-1,1]){
      const u=x+a*(.94+width/2);
      if(id!=='shopping-centre'||a>0)box(cream,x+a*(w/2-.143),1.244,35.057,.293,2.439,5.38);
      box(teal,u,.24,front,width,.328,.272);
      s.pane(u,1.363,front,width,1.936);
      box(iron,u,1.362,front,.072,1.946,.123);
      box(iron,x+a*.994,1.248,front+.037,.096,2.438,.253);
      box(white,x+a*1.887,2.396,front+.831,1.137,.051,.124);
    }
    if(id==='shopping-centre'){
      box(0x745037,x-2.317,1.123,35.063,2.688,2.241,.649);
      for(let i=0;i<4;i++){
        for(let k=0;k<6;k++)box([0xb5402b,amber,teal,cream][(i+k)%4],x-3.267+k*.363,.368+i*.457,35.421,.334,.366,.193);
        box(0x875939,x-2.316,.143+i*.453,35.432,2.456,.065,.275);
      }
      box(0xb87947,x-2.218,.569,36.021,2.413,1.011,.513);
      box(0x1f3641,x-1.731,1.303,36.134,.487,.355,.116);
      box(teal,x+2.241,.423,34.063,1.919,.669,.723);
      box(0x87614c,x+2.22,.861,35.865,.539,1.578,.403);
      box(teal,x+2.22,1.337,35.79,.963,.45,.064);
    }else if(id==='cinema'){
      for(let i=0;i<5;i++)box(0x90624f,x-2,.256+i*.509,33.416+i*.724,1.972,.528,.736);
      box(green,1.074,.42,35.625,.579,.681,2.051);
      box(brass,1.281,.855,35.625,.116,.231,2.051);
    }
  }
  colonnade(s,false);
  marketDome(s,false);
});
