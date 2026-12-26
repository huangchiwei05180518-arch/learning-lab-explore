// Visible from the opposite pavement. The low and full models use the
// same roof profiles in plot coordinates. No furniture or sign textures are
// needed here. Exterior colours and daylight are baked by the shared studio.
import {civic,fire,mall,civicLight,fireLight} from './sites.js';
import {shell} from './shell.js';
import {units} from './fire-plan.js';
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

export function engineRoof(s,detail){
  engineBack(s,detail);
  drillTower(s,detail);
  drillLadder(s,detail);
  watchRoof(s,detail);
  publicBlade(s,detail);
  turnoutApron(s,detail);
  if(!detail){
    s.box(slate,-23.895,3.814,34.311,7.422,.181,6.671);
    for(let i=0;i<5;i++)s.box(iron,-25.738,4.001,32.7+i*.86,2.519,.064,.809,.19);
  }
}

// Folded garage doors are recessed. Through the openings the lower LOD
// keeps each vehicle's proportions, role colours, screen and light bar.
function cab(s,unit){
  const {box}=s;
  const {x,id,z}=unit,medical=id==='medical',ladder=id==='ladder';
  const body=medical?cream:red;
  box(0x232e35,x,.442,z,1.819,.565,4.563);
  box(body,x,1.18,z,1.87,1.58,4.53);
  box(medical?0x27877d:0xe4c8aa,x,.948,z+2.277,1.896,.165,.124);
  box(iron,x,1.465,z+2.269,1.698,.662,.063,-.087);
  for(const d of [-1,1]){
    box(0x395b69,x+d*.399,1.45,z+2.323,.755,.539,.027,-.087);
    box(aluminium,x+d*.587,2.042,z+1.952,.59,.142,.25);
    box(medical?0xd84b26:brake,x+d*.587,2.054,z+2.087,.501,.136,.056);
    box(carbon,x+d*.921,1.537,z+2.012,.148,.312,.142);
    box(amber,x+d*.727,.607,z+2.349,.312,.069,.037);
  }
  box(iron,x,.684,z+2.319,.874,.34,.074);
  for(const a of [-1,1]){
    box(0x202d35,x+a*.893,.537,z+1.446,.247,.97,.687);
    box(medical?0x276374:cream,x+a*.947,1.055,z+.671,.054,.193,2.877);
    box(pane,x+a*.928,1.422,z+1.688,.067,.62,.834);
    box(white,x+a*.696,.797,z+2.315,.298,.201,.066);
    box(medical?0x21b7cf:0xff461c,x+a*.522,2.018,z+1.81,.483,.136,.296);
  }
  box(0xa7b4b4,x,.454,z+2.326,1.94,.145,.151);
  box(iron,x,1.43,z+2.342,.066,.654,.035);
  if(medical){
    box(0x28827a,x,1.942,z+2.295,.444,.106,.055);
    box(0x28827a,x,1.912,z+2.309,.13,.282,.035);
  }else{
    for(const h of [.627,.764])box(0x8d9b9e,x,h,z+2.369,.738,.036,.026);
  }
  if(ladder){
    for(const a of [-1,1])box(sand,x+a*.343,2.322,z,.097,.196,4.832);
    for(let i=-3;i<=3;i++)box(0xf9bc68,x,2.363,z+i*.67,.734,.078,.095);
    box(amber,x,2.218,z+2.161,1.105,.094,.465);
    for(const u of [-.518,.518])box(amber,x+u,2.361,z+2.209,.066,.411,.386);
    box(amber,x,2.483,z+2.386,1.064,.071,.06);
  }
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
  for(const z of [29.256,37.587])s.pane(-31,5.548,z,6.584,1.463);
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
});

// The mast stands over the west bearing next to the service court. Its lantern
// is equipment, not an extra locked storey. A timber canopy unites the
// lobby with the covered car bay, without a post in either route.
export function civicCrown(s,detail){
  const {box,tube,group}=s;
  const {x,z}=civic.lantern;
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
  box(blue,x,5.181,z,1.974,3.033,1.813);
  box(0x123548,x-.56,5.314,z,.698,3.157,2.037);
  for(let i=0;i<5;i++)box(i===0?pine:linen,x-.24+i*.271,5.321,z+.896,.134,3.23,.301,0,-.189);
  tube(iron,[x,6.642,z],[x,6.947,z],1.803,1.821,8);
  tube(sand,[x,6.924,z],[x,7.054,z],1.779,1.728,8);
  tube(0x154766,[x,7.03,z],[x,8.376,z],1.245,1.564,8);
  tube(iron,[x,8.33,z],[x,8.457,z],1.845,1.872,8);
  tube(cream,[x,8.453,z],[x,8.646,z],1.874,1.869,8);
  tube(0x295b78,[x,8.645,z],[x,8.923,z],1.799,.732,8);
  tube(iron,[x,8.902,z],[x,10.806,z],.068,.034,6);
  box(amber,x,10.816,z,.083,.119,.083);
  for(let i=0;i<8;i++)group(x,0,z,(i+.5)*tau/8,()=>{
    box(0x82b7cb,0,7.713,1.328,1.039,1.216,.052,.213);
    box(i%2?0x246181:0x28516a,0,7.679,1.379,.984,1.096,.045,.213);
    box(white,0,7.209,1.266,.965,.086,.119);
    s.lit(()=>{
      box(0x7ce0ff,0,7.31,1.432,.963,.071,.082,.213);
      box(0xffdd86,0,8.267,1.545,1.116,.092,.066,.213);
    });
    s.pool(0x4776a8,0,7.856,1.563,.647,.611,true);
    beam(s,linen,[-.469,7,1.153],[-.611,8.366,1.504],.069,.107);
    if(detail){
      box(blue,0,7.739,1.427,.041,1.173,.043,.213);
      box(iron,0,7.486,1.613,1.396,.046,.048);
      box(iron,-.63,7.27,1.614,.046,.462,.052);
      box(0x8aa1aa,0,7.348,1.456,.054,.166,.346);
    }
  });
  if(detail){
    for(const a of [-1,1]){
      box(iron,x+a*.219,9.468,z,.457,.043,.056);
      box(cream,x+a*.421,9.452,z,.098,.694,.112);
    }
    box(blue,x+.767,5.418,z+.994,.147,3.096,.082);
    for(const side of [-1,1]){
      box(cream,x,5.217,z+side*.912,2.024,.105,.089);
      if(side===1)for(let k=-2;k<=2;k++)box(pine,x+.98,5.268,z+k*.334,.139,2.94,.093,0,.314);
    }
    for(const h of [4.058,4.809,5.56,6.311])box(0x8cabad,x-1.014,h,z,.047,.045,1.796);
  }
  // A north-lit ridge above the information counter rises towards the
  // street. Recessed reveals and paired ribs keep the glazing visible.
  const left=-41.481,right=-34.874;
  plate(s,[[left,3.895,38.299],[right,3.895,38.058],[right,3.895,37.14],[left,3.895,37.14]],.172,
    0xd6d7cf,0xf4f2e6,0x895c3b);
  box(0x284d5e,-38.173,3.396,37.462,6.33,.716,.121);
  for(let i=0;i<13;i++){
    const u=left+.291+.497*i;
    beam(s,pine,[u,3.12,37.713],[u+.149,3.761,37.914],.082,.142);
  }
  beam(s,white,[left,3.725,38.222],[right,3.725,38.003],.044,.051);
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
  for(const a of [-1,1]){
    const u=-38.17+3.015*a;
    box(pine,u,1.379,37.363,.192,2.52,.25);
    beam(s,linen,[u,.392,37.395],[u-.713*a,2.63,37.617],.164,.142);
    beam(s,pine,[u,1.713,37.389],[u+.364*a,2.651,37.682],.122,.161);
  }
  s.lit(()=>{
    box(0xffd395,-38.174,2.558,38.009,6.451,.043,.071);
    box(0x9adfff,-43.126,2.651,37.197,3.144,.046,.035);
    box(0xffcd68,x,10.816,z,.103,.137,.103);
    for(let i=0;i<5;i++)box(0x58c4f9,x-.195+i*.269,5.435,z+1.065,.043,2.498,.061);
  });
  for(const a of [-1,1]){
    s.pool(0x846237,-38.17+a*1.671,.133,37.816,1.963,1.451);
    s.pool(0xa27a4a,-38.17+a*2.151,2.193,37.415,1.136,1.197,true);
  }
  s.pool(0x435975,-38.17,.137,37.515,1.434,1.702);
  // The light edge over the patrol car turns up into a narrow blue pier.
  box(blue,-43.066,2.778,34.587,3.581,.16,5.067);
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
  box(blue,-38.17,2.902,37.596,6.62,.562,1.353);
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
  box(blue,-42.96,.515,34.56,1.619,.79,3.579);
  box(cream,-42.96,.811,34.566,1.62,.406,3.58);
  box(0x315769,-42.96,1.128,34.5,1.496,.628,1.87);
  box(white,-42.96,1.452,34.337,1.526,.086,1.744);
  box(blue,-42.96,1.562,34.477,1.017,.116,.349);
  civicCrown(s,false);
});

// The public arcade has three wide shop bays and two narrow passages.
// Its spring points sit on the existing shop walls. The ribs turn the
// west corner so the entrance reads from the direction of the firehouse.
const piers=[-16.29,-7.721,-5.563,1.572,4.814,11.172];
const green=0x295858,terracotta=0xb27744,limestone=0xf4ddb8;
function arch(s,x,z,span,rise,detail,fan=false){
  const n=detail?20:10,y=2.816,w=span*.5-.112,band=span>4?.245:.167;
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
    if(detail)beam(s,green,point(i,band+.046,.001),point(i+1,band+.046,.001),.096,.081);
  }
  if(fan){
    // A clear glazed fanlight. No wall is hidden behind its spokes.
    for(let i=1;i<10;i++)beam(s,green,[x,y,.01+z-.197],point(n*i/10,band+.026,-.186),
      .064,i===5?.089:.056);
    for(let i=0;i<n;i++)beam(s,brass,point(i,band+.547,-.163),point(i+1,band+.547,-.163),.062);
  }
}

export function colonnade(s,detail){
  const {box}=s;
  for(let i=0;i<piers.length;i++){
    const x=piers[i],z=i<2?37.91:i<4?37.4:37.15;
    // Ground shafts stay on the collision jambs. The projecting capitals
    // and arches start above head height and leave both passages open.
    box(limestone,x,1.317,z,.287,2.488,.271);
    box(cream,x,4.153,38.179,.327,2.981,.301);
    box(brass,x,2.734,38.188,.523,.17,.484);
    box(0xc79c68,x,5.764,38.242,.493,.263,.397);
    s.lit(()=>box(0xffe5a7,x,3.17,38.456,.122,.316,.047));
    s.pool(0xebae6a,x,3.17,38.488,.746,.778,true);
    if(detail){
      box(terracotta,x,1.445,z+.144,.131,2.193,.024);
      box(0x977858,x,.29,z,.31,.444,.312);
      box(sand,x,2.445,z,.371,.165,.498);
      beam(s,0xd7b688,[x,2.22,z+.076],[x,2.672,38.292],.203,.19);
      for(const a of [-1,1])box(terracotta,x+a*.089,4.188,38.334,.031,2.715,.047);
      box(white,x,3.17,38.373,.148,.337,.138);
      for(const h of [2.987,3.355])box(iron,x,h,38.371,.197,.062,.181);
    }
    if(i){
      const a=piers[i-1];
      arch(s,(a+x)/2,38.427,x-a,i===1?3.578:i%2?2.757:1.577,detail,i===1);
    }
  }
  for(const {x,w,front} of mallRooms){
    s.lit(()=>box(0xffd899,x,2.397,front+1.36,w-.466,.041,.068));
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
  // Two smaller barrel lights run over the side arcades, separate from
  // the projection booth. Cut the roof slab away under each glass span.
  let edge=x+r;
  for(const [l,right,rise] of mall.vaults){
    const mid=(l+right)*.5,w=mid-l,n=detail?10:6;
    const front=37.964,back=29.871;
    deck(edge,l,29.546,38.166);
    deck(l,right,29.546,back);
    deck(l,right,front,38.166);
    edge=right;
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
  deck(edge,11.47,29.546,38.166);
  for(const u of [-3.97,-1.66,.651]){
    box(0xbcb5a4,u,6.474,34.417,1.98,.671,2.445);
    tube(iron,[u,6.789,34.417],[u,6.83,34.417],.707,.707,detail?16:8);
    if(detail)for(let i=-3;i<=3;i++)box(0x71777c,u,6.863,34.417+i*.167,1.153,.052,.059);
  }
  for(const v of [29.694,38.108])box(green,-2.543,6.144,v,27.964,.142,.123);
  for(let j=0;j<6;j++){
    const v=30.535+j*1.22;
    box(0x375467,8.01,6.363,v,5.09,.079,1.157,.224);
    for(const u of [5.497,7.176,8.85,10.527])box(0xa0b2ac,u,6.421,v,.049,.042,1.159,.224);
  }
  deck(x-r,x+r,29.546,z-r);
  deck(x-r,x+r,z+r,38.166);
  const levels=detail?
    [[r,6.091],[r,6.731],[2.948,7.376],[2.693,8.003],[2.263,8.535],[1.704,8.963],[1.026,9.226],[.615,9.29]]:
    [[r,6.091],[r,6.731],[2.693,8.003],[1.704,8.963],[.615,9.29]];
  function radial(i,range,y){
    const t=i*tau/n;
    return [x+range*Math.cos(t),y,z+range*Math.sin(t)];
  }
  function corner(i,y){
    const t=i*tau/n;
    return radial(i,r/Math.max(Math.abs(Math.sin(t)),Math.abs(Math.cos(t))),y);
  }
  for(let i=0;i<n;i++){
    const j=i+1;
    // Corners of the well, with their inner soffits visible from below.
    const a=radial(i,r,5.852),b=radial(j,r,5.852);
    s.face(base,corner(i,5.852),corner(j,5.852),b,a);
    s.face(sand,radial(i,r,6.121),radial(j,r,6.121),corner(j,6.121),corner(i,6.121));
    beam(s,base,radial(i,r,5.981),radial(j,r,5.981),.166,.303);
    s.lit(()=>{
      beam(s,amber,radial(i,r+.092,6.156),radial(j,r+.092,6.156),.052);
      if(i%2===0)for(let k=1;k<levels.length;k++){
        const line=([a,b])=>radial(i,a+.069,b+.058);
        beam(s,0xffbc5a,line(levels[k-1]),line(levels[k]),.047);
      }
    });
    beam(s,brass,radial(i,r,6.143),radial(j,r,6.143),.148,.073);
    for(let k=1;k<levels.length;k++){
      const p=radial(i,...levels[k-1]),q=radial(i,...levels[k]),u=radial(j,...levels[k]),v=radial(j,...levels[k-1]);
      s.glassFace(k===1?0xb1d8cc:(i+k)%4===0?0x9ed7dd:0x428898,p,q,u,v);
      beam(s,i%2?teal:0x25505b,p,q,i%2?.053:.108,.077);
      const hoop=k===1||k===levels.length-1;
      if(hoop||detail)beam(s,hoop?green:0x4d7773,q,u,hoop?.124:.047,hoop?.115:.046);
      if(detail&&i%2===0)beam(s,0xd89c54,[p[0],p[1]+.046,p[2]],[q[0],q[1]+.046,q[2]],.031,.026);
    }
    if(detail&&i%2===0){
      const foot=radial(i,r+.159,5.609);
      beam(s,green,foot,radial(i,r-.042,6.473),.119,.131);
      beam(s,amber,radial(i,r,5.769),radial(i,1.622,5.75),.055);
    }
  }
  tube(base,[x,9.275,z],[x,9.439,z],.721,.725,16);
  tube(0xc98b49,[x,9.437,z],[x,9.866,z],.488,.489,12);
  tube(teal,[x,9.832,z],[x,10.241,z],.774,.096,16);
  tube(amber,[x,10.196,z],[x,10.654,z],.094,.022,8);
  if(detail){
    for(let i=0;i<12;i++)beam(s,base,radial(i*4/3,.494,9.438),radial(i*4/3,.494,9.87),.053);
    for(let i=0;i<n;i++)beam(s,green,radial(i,1.622,5.75),radial(i+1,1.622,5.75),.07);
  }
}

export const mallSilhouette=profile(s=>{
  const {box}=s;
  box(sand,-2.55,2.91,29.819,27.696,5.821,.229);
  box(teal,-2.55,.067,33.741,27.7,.131,8.08);
  box(cream,11.145,2.931,33.864,.201,5.855,8.027);
  box(cream,-16.266,1.328,31.059,.233,2.655,2.791);
  for(const [a,b] of [[-7.6,-7.52],[-5.824,1.919],[4.484,11.245]]){
    box(pane,(a+b)*.5,4.126,37.916,b-a,2.918,.119);
    for(let i=0;i<4;i++)box(0x487582,a+(i+.5)*(b-a)/4,4.126,37.995,(b-a)*.22,2.756,.033);
  }
  for(const [l,r] of mall.vaults)s.pane((l+r)*.5,4.126,37.916,r-l,2.906);
  for(const x of piers)box(0xe2c495,x,2.828,29.663,.192,5.512,.292);
  for(const h of [.307,2.576,2.725])box(slate,-2.553,h,29.686,27.781,.137,.181);
  for(let i=0;i<28;i++){
    const x=-15.92+i*.991;
    if(x<-7.779)s.pane(x,4.126,37.916,.991,2.849);
    box(terracotta,x-.478,4.126,38.102,.064,2.858,.216);
  }
  box(cream,-2.55,5.784,38.164,27.914,.321,.188);
  box(0x293c48,-2.55,2.681,38.011,27.79,.171,.634);
  // Keep actual display depth from the other side of the road. Only
  // silhouettes of equipment are needed before the detailed shop loads.
  for(const {x,w,color,front,id} of mallRooms){
    const width=w/2-.94;
    box(0x88674e,x,1.214,32.403,w-.211,2.359,.184);
    box(0xc9a677,x,2.485,35.24,w,.279,5.502);
    box(color,x,2.505,front+.577,w-.322,.19,1.596);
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
      box(0x6b3149,x,1.364,34.787,6.11,2.723,.351);
      for(let i=-1;i<=1;i++){
        box(cream,x+1.59*i,1.453,34.994,1.079,1.639,.083);
        box([0xcd5223,teal,brass][i+1],x+1.59*i,1.473,35.054,.974,1.404,.066);
      }
      box(0x945443,x-1.97,.491,36.194,2.07,.972,.816);
      box(white,x-1.97,1.016,36.194,2.195,.114,.884);
    }else{
      for(const a of [-1,1]){
        const v=x+1.952*a;
        box(0x946137,v,.207,36.388,1.239,.269,.967);
        box(sand,v,1.161,36.388,.099,1.832,.102);
        box(a<0?red:teal,v,1.365,36.388,.618,.851,.282);
        box(sand,v,1.986,36.388,.303,.322,.25);
      }
    }
  }
  colonnade(s,false);
  marketDome(s,false);
});
