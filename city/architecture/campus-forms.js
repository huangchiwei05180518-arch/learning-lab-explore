// Exterior construction shared by the light street view and both interiors.
// x runs across the north front. Heights are in the teaching plans' own units.
import {shell} from './shell.js';

const ink=0x183d48,clay=0xb75432,rust=0x813a29,limestone=0xffe7bd,brass=0xe89d46,
  slate=0x21626a,oak=0xe8b16c,cedar=0xaf663a,teal=0x19544f;
function outer(draw){
  return builder=>builder.batch((list,x,y,z)=>{
    const s=shell(list,x,y,z);
    draw(s);
    s.finish();
  });
}

// A lightweight ventilated sheet carried over the earth-brick rooms.
// The crest and the return have the same profile at both distances.
export function schoolCanopy(x){
  return 4.911-.137*Math.abs(x);
}
export function raisedRoof(s,near=true){
  const {box,tube}=s;
  const extent=6.84,front=-1.775,back=7.535,span=back-front,middle=(back+front)/2;
  const zinc=0xc2d6cc,fold=0x8caeaa;
  for(const a of [-1,1]){
    const roll=-a*Math.atan(.137),x=extent*a/2,y=schoolCanopy(x);
    const length=extent/Math.cos(roll);
    box(zinc,x,y+.021,middle,length+.017,.069,span,0,0,roll);
    box(0xc97643,x,y-.042,middle,length,.067,span-.11,0,0,roll);
    for(const z of [front,back])box(ink,x,y-.012,z,length+.054,.145,.079,0,0,roll);
    box(ink,a*extent,schoolCanopy(extent)-.046,middle,.105,.179,span);
    // Folded ribs run downslope. Deep shade underneath stays permeable.
    if(near){
      for(let i=0;i<46;i++){
        const z=front+(i+.5)*span/46;
        box(i%4?fold:0x759693,x,y+.074,z,length,.049,.111,0,0,roll);
        box(0xe4e5d3,x,y-.086,z,length,.033,.063,0,0,roll);
      }
      for(const u of [1.62,3.977,6.279])
        box(ink,u*a,schoolCanopy(u)-.177,middle,.078,.162,span-.113);
    }
    for(const z of [-1.398,7.209]){
      box(ink,a*3.811,3.217,z,5.435,.106,.096);
      box(ink,a*3.811,schoolCanopy(3.811)-.213,z,5.5,.085,.089,0,0,roll);
      const n=near?10:6;
      for(let i=0;i<n;i++){
        const u=1.112+5.392*i/n,v=u+5.392/n;
        const A=i%2?u:v,B=i%2?v:u;
        const h=schoolCanopy(B)-.213,c=i%2?ink:0x965539;
        if(near)tube(c,[A*a,3.217,z],[B*a,h,z],.04,.04,6);
        else box(c,(A+B)*a/2,(3.217+h)/2,z,Math.hypot(B-A,h-3.217),.08,.08,
          0,0,Math.atan2(h-3.217,(B-A)*a));
      }
      if(near)for(const u of [1.21,4.304,5.966]){
        const z0=z<0?.079:6.636;
        box(ink,u*a,3.215,(z0+z)/2,.094,.114,Math.abs(z0-z)+.093);
        tube(ink,[u*a,3.161,z0],[u*a,schoolCanopy(u)-.246,z],.055,.055,6);
      }
    }
  }
  box(ink,0,4.997,middle,.196,.041,span+.021);
}

// The two brick piers continue through the canopy to vented lanterns.
// At street distance retain the cap, the reveal and the four outer piers.
function lantern(s,x,near){
  const {box}=s;
  box(clay,x,3.792,.25,1.653,.568,1.21);
  box(limestone,x,4.067,.25,1.764,.105,1.356);
  for(const side of [-1,1])for(const end of [-1,1]){
    box(rust,x+side*.741,4.395,.25+end*.52,.178,.65,.156);
  }
  box(ink,x,4.703,.25,1.831,.105,1.461);
  box(0xca6943,x,4.796,.25,1.96,.093,1.577);
  box(slate,x,4.86,.25,1.717,.087,1.322);
  if(near){
    // Leave gaps between the slats, including the lateral vents.
    for(const a of [-1,1]){
      for(let j=0;j<3;j++){
        const y=4.2+.15*j;
        box(cedar,x,y,.25+a*.493,1.368,.052,.172,-a*.471);
        box(cedar,x+a*.72,y,.25,.176,.052,.914,0,0,a*.471);
      }
      box(ink,x,4.393,.25+a*.504,.053,.557,.057);
    }
    box(ink,x,4.382,.25,.615,.547,.398);
    box(limestone,x,4.597,.25,1.757,.081,1.32);
  }else box(0x573c32,x,4.391,.25,1.421,.542,.853);
  s.lit(()=>box(0xffc266,x,4.388,.25,1.226,.48,.745));
}

// The school clock is readable from the crossing without relying on a sign.
// The dial keeps its original display. It is not a second simulation clock.
export function clockPorch(s,near=true){
  const {box,tube,face}=s;
  const copper=0xcb7741;
  box(clay,0,3.487,-.162,2.427,1.618,1.304);
  for(const a of [-1,1]){
    lantern(s,5.158*a,near);
    box(rust,a*1.258,3.512,-.204,.147,1.693,1.431);
    box(limestone,a*1.277,3.811,-.927,.105,1.161,.103);
    box(0xffd397,a*.669,4.628,-.238,1.563,.122,1.708,0,0,-.386*a);
    box(rust,a*.681,4.704,-.236,1.573,.093,1.743,0,0,-.386*a);
    box(limestone,a*1.306,2.624,-.359,.138,.171,1.336);
    box(cedar,a*1.311,2.375,-.398,.123,1.011,.125,.716);
    if(near){
      for(let i=0;i<3;i++)box(brass,a*1.206,3.688+i*.246,-.886,.182,.055,.12);
      for(const z of [-.688,.327])box(ink,a*1.344,3.527,z,.081,1.585,.104);
    }
  }
  box(clay,0,4.322,-.156,2.596,.22,1.329);
  const peak=[0,4.916,-.818];
  face(rust,[-1.381,4.403,-.818],peak,[1.381,4.403,-.818]);
  face(clay,[-1.381,4.403,.518],[1.381,4.403,.518],[0,4.916,.518]);
  const y=3.971;
  function disk(c,r,z,front){
    tube(c,[0,y,z],[0,y,front],r,r,near?24:12);
  }
  disk(ink,.602,-.827,-.909);
  disk(copper,.553,-.91,-.957);
  disk(limestone,.496,-.959,-.982);
  const n=near?12:4;
  for(let j=0;j<n;j++){
    const a=j*Math.PI*2/n;
    box(rust,Math.sin(a)*.426,y+Math.cos(a)*.426,-.994,.038,.082,.031,0,0,-a);
  }
  box(ink,0,y+.153,-1.012,.047,.329,.047);
  box(ink,-.126,y+.063,-1.016,.301,.068,.044,0,0,-.46);
  disk(ink,.062,-1.015,-1.045);
  box(ink,0,2.617,-.37,3.491,.145,1.599);
  s.lit(()=>{
    box(0xffdb87,0,2.557,-1.138,3.367,.061,.069);
    for(const a of [-1,1])box(0xffab52,a*3.779,3.112,-.421,4.477,.056,.104);
    disk(0xffdb91,.468,-.982,-.985);
  });
}

export const schoolProfile=outer(s=>{
  const {box}=s;
  // Keep a real recess at street distance. Include the first thing a walker
  // sees after the threshold, the elevation board at the centre of the hall.
  box(clay,0,1.543,4.948,11.981,3.086,3.776);
  box(ink,0,1.486,3.043,2.23,2.971,.05);
  box(limestone,0,.047,1.457,2.242,.094,3.261);
  box(cedar,0,1.127,2.46,1.837,1.853,.215);
  box(limestone,0,1.453,2.34,1.71,1.074,.03);
  box(ink,0,.646,2.333,1.479,.296,.046);
  box(clay,0,1.349,2.301,1.457,.263,.056);
  box(ink,0,1.333,2.265,.159,.248,.044);
  box(ink,0,2.902,1.569,2.194,.384,3.058);
  for(const a of [-1,1]){
    box(clay,3.544*a,1.543,1.554,4.893,3.086,3.032);
    box(clay,.621*a,1.559,2.301,.21,.388,.05);
    box(clay,.143*a,1.603,2.301,.376,.102,.05,0,0,-a*.471);
    box(0x487981,2.722*a,1.701,-.106,3.106,1.872,.127);
    for(const y of [1.657,2.327])box(ink,2.722*a,y,-.191,3.156,.041,.067);
    for(let j=0;j<5;j++)box(ink,(1.273+j*.718)*a,1.713,-.217,.07,1.895,.134);
    box(limestone,2.734*a,.802,-.128,3.134,.082,.426);
    box(rust,a*5.162,1.727,.246,1.691,3.454,1.284);
    box(0x744230,a*5.162,2.15,-.407,1.009,1.591,.069);
    for(const j of [-1,0,1])box(0xdb884b,(5.162+.318*j)*a,2.155,-.48,.085,1.59,.132);
    box(limestone,a*5.162,3.434,.199,1.823,.128,1.379);
    box(limestone,a*2.755,2.811,-.239,3.111,.14,.368);
    box(0x41616b,a*6.003,1.789,3.434,.066,1.62,4.024);
    box(ink,a*1.097,1.32,-.129,.13,2.64,.264);
  }
  box(ink,0,2.863,6.832,10.971,.409,.084);
  raisedRoof(s,false);
  clockPorch(s,false);
});

// A folded timber edge lifts over the door and tapers to an open book
// valley. Behind it the planted surface still pitches toward the street.
function curl(u){
  const wing=Math.sin(Math.abs(u)*.298);
  return {top:3.91+1.08*wing+.47*(u/6.53)**2,front:-1.047-.481*wing};
}
export function readingCeiling(x,z){
  const {front,top}=curl(x);
  return top-.591+.242*(z-front)/(6.202-front);
}
export function readingRoof(s,near=true){
  const {box,face,tube}=s;
  const n=near?24:12,w=6.53;
  function at(i,rear,dy=0,dz=0){
    const x=(i*2/n-1)*w,{top,front}=curl(x);
    return [x,top+.242*rear+dy,rear?6.202+dz:front+dz];
  }
  for(let i=0;i<n;i++){
    function strip(color,level,height,dz=0,rear=0){
      const a=at(i,rear,level,dz),b=at(i,rear,level+height,dz),
        c=at(i+1,rear,level+height,dz),d=at(i+1,rear,level,dz);
      if(rear)face(color,d,c,b,a);
      else face(color,a,b,c,d);
    }
    // Living roof, with the ribbed underside visible from the threshold.
    face(i%3?0x63884f:0x76985b,at(i,0),at(i,1),at(i+1,1),at(i+1,0));
    face(i%2?0xde9857:0xf0b873,at(i,0,-.591),at(i+1,0,-.591),at(i+1,1,-.591),at(i,1,-.591));
    strip(0xd89355,-.591,.548);
    strip(ink,-.069,.111,-.019);
    strip(limestone,-.176,.113,-.022);
    strip(teal,-.592,.627,.008,1);
    strip(oak,-.545,.127,.029,1);
    if(near){
      for(let j=0;j<4;j++){
        strip(j%2?cedar:0xcc7e40,-.552+.085*j,.021,-.019);
      }
      tube(teal,at(i,0,.04),at(i+1,0,.04),.037,.037,5);
      tube(0x4a6d48,at(i,0,.018,.028),at(i,1,.018),.027,.027,4);
      tube(0x835033,at(i,0,-.599),at(i,1,-.599),.049,.049,4);
    }
    if(i===0||i===n-1){
      const j=i===0?0:n;
      const points=[at(j,0,-.591),at(j,0),at(j,1),at(j,1,-.591)];
      face(0xc8874e,...(j?points:points.reverse()));
      if(near){
        tube(ink,at(j,0),at(j,1),.084,.084,5);
        tube(ink,at(j,0,-.544),at(j,1,-.544),.079,.079,5);
      }
    }
    if(near||i%2===0)s.lit(()=>strip(0xffcd79,-.576,.051,-.022));
  }
  // Narrow channel at the fold, with a visible timber spine below.
  box(ink,0,4.042,2.577,.131,.081,7.247,-.033);
  if(near)box(cedar,0,3.432,2.577,.161,.121,7.247,-.033);
}

// A fan of timber ribs turns into acoustic baffles over the stacks.
// The root on the right stays outside the sweep of the window shades.
function galleryHead(s,near){
  const {box,tube,face}=s;
  const centre=-3.68,steps=near?24:12,amber=0xe69549;
  function arch(i,t,layer=0){
    const a=Math.PI*i/steps,c=-Math.cos(a),m=Math.sin(a);
    const width=1.785+.348*t+.152*layer;
    const x=centre+width*c;
    const y=1.745+(2.037+.269*t+.148*layer)*m;
    const z=-.073-.541*(.5+.5*c)-(.746+.434*t)*m*m;
    return [x,y,z];
  }
  const rings=near?6:2;
  for(let i=0;i<steps;i++){
    const a=arch(i,0),b=arch(i+1,0),c=arch(i+1,1),d=arch(i,1);
    const e=arch(i,1,1),g=arch(i+1,1,1);
    face(cedar,a,b,c,d);face(cedar,d,c,b,a);
    face(amber,d,c,g,e);face(amber,e,g,c,d);
    if(near)for(let j=0;j<rings;j++){
      const k=j/(rings-1),p=arch(i,k),q=arch(i+1,k);
      tube(j%2?oak:0xc4783e,p,q,.061,.061,7);
    }
    if(near&&i%2===0){
      tube(cedar,a,d,.041,.041,6);
      const [x,y,z]=e;
      if(y>3.38)tube(cedar,e,[x,readingCeiling(x,z),z+.168],.051,.051,6);
    }
  }
  for(const side of [-1,1]){
    const x=centre+side*1.941,z=side>0?-.613:-.074;
    box(cedar,x,.896,z,.524,1.733,.149);
    box(teal,x,.209,z,.57,.353,.168);
    if(near)for(let j=-2;j<=2;j++)
      box(oak,x+j*.093,1.051,z-.073,.056,1.327,.024);
    box(ink,centre+side*1.188,2.777,-.564,.091,.118,1.114);
  }
  box(ink,centre,2.733,-.558,2.617,.126,1.113);
  box(0xffdfa6,centre,2.663,-1.098,2.649,.053,.091);
  if(near){
    for(let i=0;i<10;i++)box(oak,centre+(i-4.5)*.259,2.655,-.562,.143,.071,.939);
    s.part({roofPanel:true},()=>{
      for(let i=0;i<9;i++){
        const z=.441+i*.573;
        function point(k){
          const r=k/10,x=centre-1.994+4.375*r;
          return [x,readingCeiling(x,z)-.144-.816*(2*r-1)**2,z];
        }
        for(let j=0;j<10;j++){
          const p=point(j),q=point(j+1);
          tube(i%2?0xc67a40:oak,p,q,.066,.066,6);
          if(j===2||j===7)box(teal,p[0],(p[1]+readingCeiling(p[0],z))/2,z,
            .044,readingCeiling(p[0],z)-p[1],.044);
        }
      }
    });
  }
  s.lit(()=>box(0xffd187,centre,2.628,-1.094,2.639,.035,.092));
}

// A separate white lattice sits beyond the glass and the full sweep
// of the working sunshades. The hexagons have open centres at eye level.
function readingScreen(s,near){
  const {box,face}=s;
  const ivory=0xfdf5df,sea=0x34777b,pale=0x91c2b9;
  function screen(start,end,count,z,base,peak){
    const span=(end-start)/count,half=span*.5;
    const high=peak-.487,low=base+.464;
    for(let i=0;i<count;i++){
      const x=start+span*(i+.5),l=x-half,r=x+half;
      const bars=[[l,low],[x,base],[r,low],[r,high],[x,peak],[l,high],[l,low]];
      for(let j=0;j<6;j++){
        if(j===5&&i)continue;
        const [a,b]=bars[j],[u,v]=bars[j+1];
        const len=Math.hypot(u-a,v-b),thick=j===2?.092:.115;
        if(near)box(ivory,(a+u)/2,(b+v)/2,z,len+.041,thick,.124,0,0,Math.atan2(v-b,u-a));
        else{
          const dx=(b-v)*thick/(2*len),dy=(u-a)*thick/(2*len);
          const quad=[[a-dx,b-dy,z],[u-dx,v-dy,z],[u+dx,v+dy,z],[a+dx,b+dy,z]];
          face(ivory,...(z<0?quad.reverse():quad));
        }
      }
      if(i)for(const [y,h] of [[base,low],[peak,high]]){
        const p=[l-half,y,z],q=[l,h,z],r=[x,y,z];
        const c=(i%2===0)===(y===base)?sea:pale;
        face(c,p,q,r);face(c,r,q,p);
        if(near)box(ivory,l,(y+h)/2,z+.012,.053,Math.abs(h-y),.143);
      }
    }
    for(const y of [base,peak])box(ivory,(start+end)/2,y,z,end-start+.082,.094,.142);
  }
  screen(-1.298,5.933,5,-.591,.359,3.157);
  for(const d of [-1,1]){
    s.group(d*6.479,0,2.866,d*Math.PI/2,()=>screen(-2.713,2.713,4,0,.662,3.556));
  }
}

export function readingArch(s,near=true){
  const {box,tube,glassFace,face}=s;
  galleryHead(s,near);
  readingScreen(s,near);
  const pane=near?glassFace:face, tint=near?0x83cdcf:0x477880;
  // Daylight slot above the original lintel and a continuous view out
  // through the louver bank. No additional surface crosses the shutters.
  for(const a of [-1,1]){
    for(let j=0;j<6;j++){
      const x=j*a,k=x+a;
      for(const rear of [0,1]){
        const z=rear?5.681:.071,base=rear?3.528:3.273;
        const high=u=>Math.max(base+.02,readingCeiling(u,z)+.01);
        const L=[x,high(x),z],R=[k,high(k),z];
        pane(tint,[x,base,z],L,R,[k,base,z]);
        if(near)tube(ink,L,R,.041,.041,5);
        if(near||j%2)box(ink,k,(high(k)+base)/2,z,.056,high(k)-base,.066);
        if(near&&j%2)tube(cedar,[x,base,z-.056],[k,high(k),z-.056],.057,.069,6);
      }
    }
    const x=6.042*a,base=near?3.635:3.471;
    const point=z=>[x,readingCeiling(x,z),z];
    pane(tint,[x,base,.071],point(.071),point(5.68),[x,base,5.68]);
    for(let j=0;j<=4;j++){
      const z=.071+j*1.402,y=readingCeiling(x,z);
      box(ink,x,(y+base)*.5,z,.092,y-base+.036,.105);
      if(near&&j<4)tube(oak,[x,base+.008,z],point(z+1.398),.058,.059,6);
    }
    if(near){
      for(const z of [1.026,2.971,4.923]){
        tube(0x80482f,[6.06*a,3.153,z],[6.427*a,readingCeiling(6.427*a,z),z],.073,.096,6);
      }
      for(const z of [.181,3.074,5.392]){
        // Laminated ribs held by the posts, not suspended below the roof.
        for(let j=0;j<6;j++){
          const at=i=>[i*a,readingCeiling(i*a,z)-.067,z];
          tube(cedar,at(j),at(j+1),.072,.072,6);
        }
      }
    }
  }
}

export const libraryProfile=outer(s=>{
  const {box}=s;
  // Recess the desk behind the doors and repeat the outdoor shutters.
  // Interior text and books are loaded only on the close approach.
  box(0xc89664,0,1.743,4.958,12.318,3.486,1.536);
  box(0x355965,1.799,1.743,2.104,8.709,3.486,4.194);
  box(cedar,-5.488,1.743,1.048,1.341,3.486,2.089);
  box(ink,-3.688,3.034,2.1,2.306,.92,4.197);
  box(0xffdb92,-4.377,.039,2.052,3.486,.088,4.296);
  box(0xba693e,-5.118,.533,3.264,.84,1.032,1.722);
  box(oak,-5.118,1.044,3.264,.969,.089,1.83);
  box(teal,-2.174,.454,2.859,1.157,.827,.976);
  box(ink,-2.172,1.347,2.859,1.16,.82,.171);
  box(0xb4dad4,-2.172,1.347,2.755,.959,.659,.071);
  box(cedar,-5.491,1.703,-.072,1.393,3.398,.101);
  for(let j=0;j<14;j++)box(j%2?oak:0xd79355,-2.292+j*.635,1.694,-.174,.114,2.695,.32,0,.398);
  for(const y of [.301,3.043])box(ink,1.705,y,-.185,8.676,.144,.349);
  for(const a of [-1,1]){
    for(let i=0;i<6;i++)box(0xc88448,6.177*a,1.728,.572+i*.92,.175,3.307,.136);
    box(teal,6.192*a,.377,2.85,.139,.691,5.694);
  }
  box(0xb87241,0,1.452,5.77,12.328,2.745,.071);
  for(let j=-5;j<=5;j++)box(0x975334,j*1.033,1.465,5.795,.087,2.65,.079);
  readingRoof(s,false);
  readingArch(s,false);
});
