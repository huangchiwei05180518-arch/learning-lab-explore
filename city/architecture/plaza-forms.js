// Three street entrances. The experiments, collections and room coordinates
// stay separate. Approaching the lab prepares the view through its opening.
import * as T from '../../vendor/three.module.js';
import {shell,shape,sheet} from './shell.js';

const chalk=0xfff1d7,ivory=0xf9e3bc,tan=0xc69766,gold=0xe7af60,
  bronze=0x855130,slate=0x273d47,wood=0xad6b3d,light=0xffecad,
  iron=0x184755,copper=0xcc7548,teal=0x27818a,wine=0x582749;
const tau=Math.PI*2,half=Math.PI/2;
function rim(s,c,x,y,z,r,t,rx=0,ry=0,rz=0){
  const band=shape('plaza-ring',()=>new T.TorusGeometry(1,.068,5,28));
  s.piece(band,c,x,y,z,r,r,t/.068,rx,ry,rz);
}
function pillar(s,c,x,z,y,h,r,cap=r,n=12){
  s.tube(c,[x,y,z],[x,h,z],r,cap,n);
}

function threshold(s,{id,site,tint,half:opening}){
  const {box,pane,tube}=s;
  const [,r,n]=site.footprint;
  const lab=id==='physics',museum=id==='museum';
  const foot=lab?slate:museum?tan:wine;
  const wall=lab?0xd0e2dc:museum?ivory:0xf3c4a4;
  const edge=lab?iron:museum?bronze:wine;
  const top=lab?3.11:museum?3.158:3.016;
  const clear=lab?.926:museum?1.334:.66;
  const mid=(top+clear)/2;
  box(foot,0,.049,-1.221,r*2,.124,3.058);
  if(!lab){
    // Return the inner lintel around the opening on the plaza side, too.
    // Match the mask so no rear wall appears over a visitor's head.
    box(edge,0,2.766,.138,opening*2+.17,.82,.212);
    for(const y of [2.398,3.091])box(gold,0,y,.251,opening*2+.14,.033,.031);
    for(const d of [-1,1])for(let k=0;k<3;k++)
      box(gold,d*(.18+.23*k),2.741,.244,.127,.127,.048,0,0,Math.PI/4);
  }
  // A level passage between the paired steps. The copper inlay crosses
  // the stone joints, all the way from the plaza to the interior trigger.
  box(0xe2cdaf,0,.098,-1.053,opening*2,.048,2.803);
  for(let i=0;i<5;i++)box(tan,0,.125,.09-.489*i,opening*2,.009,.021);
  for(const a of [-1,1]){
    box(gold,a*1.071,.127,-1.068,.052,.011,2.718);
    box(foot,a*(r+opening)/2,.282,-1.224,r-opening,.361,2.98);
    // The two return walls have real punched openings. From the foot of
    // the arch the adjacent street and the frames move independently.
    const u=a*(r-.108);
    for(const z of [n+.151,.028])box(wall,u,1.763,z,.216,3.297,.299);
    box(wall,u,clear*.5,-1.243,.215,clear,2.455);
    box(wall,u,(top+3.349)*.5,-1.245,.215,3.349-top,2.461);
    pane(u,mid,-1.276,2.417,top-clear,a*half,lab?0x90e3ef:0xabcdc8);
    for(const y of [clear,top])box(edge,u,y,-1.283,.274,.097,2.482);
    for(const z of [-2.36,-1.794,-1.256,-.721,-.186])box(edge,u,mid,z,.166,top-clear,.05);
    // Door jambs leave an unobstructed view down the middle. Only the
    // reveal is solid. The light along the soffit leads to the exhibit.
    const j=a*(opening+.116);
    box(edge,j,1.668,-.223,.213,3.268,.613);
    box(tint,j,1.661,.095,.181,3.141,.071);
    box(light,a*(opening+.054),1.671,.143,.043,3.147,.04);
    box(foot,j,1.679,-2.368,.215,3.268,.542);
    box(foot,j,.332,-1.183,.151,.399,1.794);
    for(let i=0;i<3;i++)box(edge,j,1.724,-.692-i*.546,.08,2.501,.054);
    // Rear blind wall behind the centrepiece, daylit bays on both sides.
    const x=a*(r+opening)*.5,w=r-opening-.354;
    box(wall,x,clear*.5,n+.108,r-opening,clear,.216);
    box(wall,x,(top+3.361)/2,n+.107,r-opening,3.361-top,.214);
    pane(x,mid,n+.117,w,top-clear,Math.PI);
    for(const y of [clear,top])box(edge,x,y,n+.075,w+.101,.094,.192);
    for(const dx of [-w*.5,0,w*.5])box(edge,x+dx,mid,n+.084,.076,top-clear,.193);
    for(const dx of [-1,1])box(wall,x+dx*(r-opening-.166)/2,mid,n+.101,.183,top-clear,.197);
    // Inset back panel seams double as rainwater channels.
    for(const h of [.477,2.785])box(tan,a*opening/2,h,n-.017,opening,.051,.041);
    box(edge,a*1.362,1.63,n-.051,.098,3.197,.102);
    tube(gold,[a*1.29,.102,n-.034],[a*1.29,3.205,n-.034],.029,.029,6);
  }
  box(foot,0,1.692,n+.115,opening*2,3.352,.232);
  box(edge,0,1.748,n+.249,2.744,2.877,.061);
  box(foot,0,3.28,-1.216,2*r+.201,.187,3.147);
  for(let j=0;j<3;j++)box(light,0,3.167,-.352-j*.692,2.652,.073,.064);
  s.lit(()=>{
    box(0xffb54b,0,3.125,-.335,2.666,.043,.061);
    for(const a of [-1,1])box(0xffda85,a*(opening+.054),1.671,.179,.047,3.147,.027);
  });
  s.pool(0x997344,0,.146,.668,1.87,1.332);
  for(const a of [-1,1])s.pool(0x7c502c,a*1.498,1.915,.161,.531,1.317,true);
}

// A timber-ribbed half shell. The instruments and twins at the service
// end are local silhouettes, not an attempt to reproduce the CERN globe.
function science(s){
  const {box,tube,face,pane}=s;
  box(iron,0,3.488,-.993,7.486,.308,3.539);
  box(copper,0,3.682,-1.025,7.559,.092,3.564);
  const cx=-.476,cz=-1.073;
  pillar(s,slate,cx,cz,3.661,3.858,1.799,1.728,24);
  pillar(s,gold,cx,cz,3.779,3.842,1.769,1.763,24);
  const n=20,steps=6;
  function skin(i,j,dr=0){
    const angle=i*tau/n,phi=j*1.466/steps,r=(1.656+dr)*Math.cos(phi);
    return [cx+r*Math.cos(angle),3.837+(1.592+dr)*Math.sin(phi),cz+r*Math.sin(angle)];
  }
  for(let i=0;i<n;i++){
    for(let j=0;j<steps;j++){
      const corners=[skin(i,j),skin(i,j+1),skin(i+1,j+1),skin(i+1,j)];
      face(i%2?0x237078:0x32616a,...corners);
      face(j%2?0xd7a46c:0xe2bb7b,skin(i,j,.048),skin(i,j+1,.048),
        skin(i+.191,j+1,.048),skin(i+.191,j,.048));
      if(j===2||j===4)face(0x619495,skin(i,j,.012),skin(i,j+.104,.012),skin(i+1,j+.104,.012),skin(i+1,j,.012));
    }
  }
  pillar(s,iron,cx,cz,5.405,5.589,.277,.245,16);
  pillar(s,ivory,cx,cz,5.578,5.621,.307,.299,16);
  for(const [u,z,top] of [[2.075,-1.747,5.668],[2.826,-1.154,5.126]]){
    pillar(s,slate,u,z,3.632,3.96,.42);
    pillar(s,0xcbddcf,u,z,3.885,top-.042,.342,.23);
    for(const y of [top-.436,top-.268,top-.083])
      pillar(s,y<top-.1?copper:iron,u,z,y-.051,y+.053,.302);
    pillar(s,slate,u,z,top-.081,top,.212);
    tube(bronze,[u+.318,3.739,z],[u+.318,top-.366,z],.048);
  }
  // The paired fins wrap from the service deck around the corner.
  for(const a of [-1,1]){
    box(iron,2.587*a,.576,-.011,2.005,1.047,.218);
    box(teal,2.576*a,3.147,-.062,2.134,.364,.261);
    pane(2.594*a,2.036,-.025,1.769,1.932);
    for(let k=0;k<=5;k++){
      const u=a*(1.821+k*.319);
      box(k%2?wood:tan,u,1.851,.074,.091,2.998,.28,0,-a*.506);
      box(iron,u,1.936,-.076,.079,2.166,.117);
    }
    // The waist rail screens the chevrons inside the door pocket.
    box(iron,2.581*a,1.224,.158,2.026,.376,.054);
    box(iron,2.581*a,1.088,.111,2.026,.103,.311);
    box(0x318c8d,2.581*a,.507,.126,2.014,.404,.047);
    for(const v of [-2.321,-1.554,-.763,.013])
      box(teal,a*3.643,1.84,v,.105,2.736,.121);
    // The air handling grilles and short duct sit below the stacks.
    box(iron,a*2.719,3.842,.063,1.472,.216,.536);
    for(let i=0;i<5;i++)box(0x8cabb1,a*2.719,3.965,-.124+i*.089,1.361,.047,.064,-.29);
    tube(slate,[a*3.016,.71,-2.784],[a*3.016,3.755,-2.784],.055);
    tube(slate,[a*3.016,3.755,-2.784],[a*3.016,3.755,-2.325],.055);
    for(const y of [.823,1.851,2.967])box(bronze,a*3.016,y,-2.772,.188,.068,.157);
  }
  // Rear service channels turn from the lower grilles to the roof.
  for(let i=0;i<3;i++){
    const h=1.442+i*.401,x=(i-1)*.466;
    tube(copper,[x,.463,-2.853],[x,h,-2.853],.072);
    tube(copper,[x,h,-2.853],[x-.394,h+.299,-2.853],.072);
    tube(copper,[x-.394,h+.299,-2.853],[x-.394,3.201,-2.853],.072);
    for(const y of [.802,1.295])box(slate,x,y,-2.842,.194,.109,.2);
  }
  // The orbital relief belongs beside the opening. Keep the whole
  // sightline between the two metal door stops clear, including at eye level.
  const emblem=-2.58;
  box(iron,emblem,1.811,.231,1.51,1.64,.13);
  for(const a of [-1,1]){
    rim(s,0xb8ffef,emblem,1.813,.409,.527,.033,.935,a*.725);
    box(bronze,emblem+a*.706,1.807,.322,.024,1.622,.068);
    // Recessed sliding leaves park behind the jambs, never across the opening.
    box(teal,a*1.844,1.261,.219,.478,2.368,.174);
    box(iron,a*1.83,1.266,.31,.323,2.238,.066);
    box(light,a*1.645,1.274,.37,.045,2.221,.038);
    box(gold,a*1.872,1.193,.385,.053,.79,.059);
    box(gold,a*1.311,.111,.791,.057,.019,1.669);
    for(const z of [.588,1.005])box(light,a*.141,.124,z,.349,.016,.057,0,-a*.575);
  }
  s.piece(shape('plaza-core',()=>new T.IcosahedronGeometry(1,1)),0xf99954,emblem,1.815,.45,.136,.136,.136);
  box(iron,0,2.774,.093,3.435,.651,.477);
  box(light,0,2.459,.308,3.064,.043,.053);
  box(slate,0,3.213,.418,5.138,.214,.682);
  box(light,0,3.109,.693,5.103,.046,.073);
  s.lit(()=>{
    for(let i=0;i<n;i+=2)for(let j=0;j<steps;j++)
      face(0x4ddfe4,skin(i+.283,j,.032),skin(i+.283,j+1,.032),skin(i+.375,j+1,.032),skin(i+.375,j,.032));
    box(0x7dece9,0,3.123,.739,5.096,.058,.044);
  });
}

// A stone portico frames the actual opening. The pediment has a deep
// return, a recessed bronze fan and a standing seam roof on both slopes.
function museum(s){
  const {box,face,tube,pane}=s;
  const clay=0xa94c31,pale=0xffebcb;
  for(const a of [-1,1]){
    for(let i=0;i<3;i++){
      const h=.146+i*.119;
      box(i%2?tan:ivory,a*2.59,h*.5,.019,2.043,h,.501-.112*i);
    }
    box(clay,a*2.589,.862,-.511,2,.912,.217);
    box(bronze,a*2.594,1.347,-.45,2.058,.111,.324);
    box(clay,a*2.599,3.036,-.526,2.099,.232,.201);
    pane(2.581*a,2.146,-.525,1.942,1.613);
    for(const u of [1.792,2.286,2.838,3.371])box(bronze,a*u,2.164,-.525,.051,1.639,.118);
    for(const u of [1.964,3.306]){
      const x=u*a;
      box(tan,x,.513,.017,.613,.151,.499);
      pillar(s,pale,x,.011,.557,.748,.286,.255);
      pillar(s,pale,x,.011,.702,2.809,.218,.183,16);
      for(let j=0;j<7;j++){
        const angle=j*Math.PI/6;
        tube(0xdebd8c,[x+.214*Math.cos(angle),.717,.012+.214*Math.sin(angle)],
          [x+.181*Math.cos(angle),2.757,.012+.181*Math.sin(angle)],.016,.013,5);
      }
      pillar(s,ivory,x,.013,2.771,2.867,.237,.236);
      pillar(s,pale,x,.013,2.857,3.042,.217,.315);
      box(tan,x,3.064,.026,.671,.095,.6);
      box(pale,x,3.166,.028,.746,.114,.679);
    }
    for(const z of [-2.493,-1.359,-.271]){
      box(ivory,a*3.597,1.827,z,.228,2.487,.327);
      box(tan,a*3.615,.61,z,.251,.338,.416);
      box(chalk,a*3.595,3.081,z,.319,.222,.453);
    }
    // Solid slope and jointed clay tiles carry over the rear elevation.
    box(0x8d4d39,1.89*a,4.59,-1.02,4.159,.176,3.734,0,0,-a*.365);
    box(ivory,1.89*a,4.513,.796,4.187,.143,.166,0,0,-a*.365);
    box(tan,1.89*a,4.513,-2.813,4.187,.141,.188,0,0,-a*.365);
    for(let j=0;j<9;j++)box(0xc16c47,a*(.13+.441*j),5.369-.168*j,-1.02,.081,.095,3.716);
  }
  box(pale,0,3.303,-1.062,7.61,.185,3.476);
  box(0xb95733,0,3.602,-1.029,7.481,.427,3.521);
  for(const z of [.732,-2.817]){
    for(let i=-11;i<=11;i++)box(tan,.315*i,3.579,z,.106,.274,.116);
    box(0xfce7bc,0,3.846,z,7.709,.186,.197);
  }
  box(tan,0,3.781,-1.028,7.623,.123,3.623);
  face(0xa74c33,[-3.64,3.814,.586],[3.64,3.814,.586],[0,5.196,.586]);
  face(0xbe8052,[3.64,3.814,-2.717],[-3.64,3.814,-2.717],[0,5.196,-2.717]);
  box(0xcf7953,0,5.322,-1.028,.182,.188,3.779);
  for(let j=-5;j<=5;j++){
    const a=.227*j;
    tube(j===0?ivory:gold,[.36*Math.sin(a),4.031+.298*Math.cos(a),.672],
      [(1.148-Math.abs(j)*.06)*Math.sin(a),4.031+(.936-Math.abs(j)*.039)*Math.cos(a),.672],.028,.046,6);
  }
  rim(s,ivory,0,4.287,.744,.261,.042);
  s.piece(shape('seal',()=>new T.CylinderGeometry(1,1,1,20)),bronze,0,4.287,.718,.235,.086,.235,half);
  // A recessed stone rose is visible from the path behind the museum.
  box(0x8a5540,0,1.652,-2.739,2.368,2.014,.045);
  for(const r of [.485,.867])rim(s,ivory,0,1.652,-2.803,r,.043);
  for(let i=0;i<8;i++){
    const a=i*tau/8;
    box(gold,Math.sin(a)*.59,1.652+Math.cos(a)*.59,-2.799,.137,.592,.084,0,0,-a);
  }
  for(const x of [-1.202,1.202])box(chalk,x,1.651,-2.781,.104,2.067,.108);
  for(const y of [.641,2.672])box(chalk,0,y,-2.78,2.491,.107,.116);
  pillar(s,chalk,0,-1.912,.141,.745,.57,.539,18);
  for(const a of [-1,1]){
    rim(s,copper,.278*a,1.511,-1.928,.558,.098,.324,.592*a,.21);
    tube(bronze,[.159*a,.733,-1.987],[.231*a,1.028,-2.073],.038);
  }
  s.lit(()=>{
    box(0xffca68,0,3.212,.365,7.42,.028,.056);
    for(const x of [-3.306,-1.964,1.964,3.306])
      box(light,x,.573,.236,.402,.028,.046);
  });
}

// Five bowed sheets fan out over a low ridge. A coloured return separates
// the transparent roofs when seen against the sky or from the street.
function gallery(s){
  const {box,face,pane,glassFace,tube}=s;
  const palette=[0x64446d,0xbc455c,0xe3734f,0xf5af45,0x167d83];
  box(wine,0,3.326,-1.071,7.343,.287,3.449);
  box(0xd09472,0,3.472,-1.112,7.459,.057,3.448);
  const frame=0xede5cf;
  for(const a of [-1,1]){
    box(wine,a*2.623,.634,-.151,1.936,.723,.243);
    pane(2.603*a,1.955,-.163,1.872,2.221);
    // Triangular panes on each side of the entrance. The low facets
    // fold back into a bench-height ledge within the solid jamb.
    const p=[a*1.704,.713,.108],q=[a*3.502,.713,.164],
      r=[a*3.502,3.176,.084],v=[a*1.704,3.176,.081],
      knot=[a*2.327,1.716,.256];
    for(const [i,[start,end]] of [[p,q],[q,r],[r,v],[v,p]].entries()){
      glassFace(palette[a===1?i:4-i],start,end,knot);
      tube(i===2?gold:frame,start,knot,.055,.055,6);
      tube(wine,start,end,.062,.062,6);
    }
    const mid=[a*3.462,1.862,.194];
    face(palette[a>0?2:0],knot,mid,r);
    face(palette[a>0?2:0],r,mid,knot);
    tube(gold,knot,mid,.059,.059,6);
    tube(frame,mid,q,.056,.056,6);
    tube(frame,mid,r,.056,.056,6);
    for(let i=0;i<5;i++)box(palette[a>0?4-i:i],3.637*a,.984,-2.348+i*.528,.124,.282+i*.216,.493);
    box(wine,a*2.585,3.111,-.067,2.098,.296,.571);
    box(0xf5ca89,a*2.598,.775,.164,1.974,.055,.126);
    // Deliberately asymmetrical bronze blades at the two outer corners.
    for(let i=0;i<3;i++)box(wood,3.614*a,1.815,-2.402+i*.245,.141,2.759,.073,0,.711);
  }
  for(let j=0;j<5;j++){
    const k=j-2,tone=palette[j];
    const H=[1.304,1.911,2.161,1.8,1.117][j];
    function sample(i,t){
      const u=i/7,curve=Math.sin(u*Math.PI*.966);
      const x=k*(1.267+.122*curve)+t*(.544+.203*curve);
      const y=3.467+H*(.14+curve*.814)+.213*t*(k===0?.6:k/2);
      return [x,Math.max(3.478,y),-2.733+u*(3.27+.103*k)-t*.188];
    }
    for(let i=0;i<7;i++){
      const a=sample(i,-1),b=sample(i+1,-1),c=sample(i+1,1),d=sample(i,1);
      glassFace(tone,a,b,c,d);
      const u=sample(i,.332),v=sample(i+1,.332);
      face(tone,u,v,c,d);face(tone,d,c,v,u);
      tube(frame,a,b,.048,.048,6);
      tube(wine,d,c,.071,.071,6);
      tube(gold,u,v,.031,.031,5);
      if(i%2===0)tube(frame,a,d,.041,.041,6);
      if(i===6)tube(gold,b,c,.063,.063,7);
    }
    // Uprights meet the surrounding roof at the two spring lines.
    for(const side of [-1,1])for(const edge of [0,7]){
      const point=sample(edge,side);
      tube(wine,[point[0],3.423,point[2]],point,.062);
    }
  }
  for(let j=0;j<5;j++){
    const x=-.72+j*.351;
    box(palette[j],x,1.602+.346*Math.cos(j*half),-2.779-j*.024,.374,1.592,.046,0,0,.309);
  }
  for(const i of [-1,0,1]){
    box(palette[2+i],i*.527,1.747,-2.149+i*.081,.552,1.447,.111,0,0,i*.528);
    box(gold,i*.527,1.731,-2.194+i*.081,.621,1.538,.065,0,0,i*.528);
  }
  for(const x of [-1.864,1.864]){
    tube(wine,[x,3.137,.084],[x,3.711,.945],.076);
    tube(copper,[x,3.227,.17],[x,3.401,.956],.057);
  }
  box(gold,0,3.421,.455,4.389,.114,1.069);
  s.lit(()=>{
    box(0xffc18f,0,3.417,.997,4.307,.045,.022);
    for(let i=0;i<5;i++)box(palette[i],(i-2)*1.341,3.511,-2.148,1.209,.073,.081);
  });
}

// Append the two parked leaves last, in the existing frame and glass
// batches. Only these contiguous vertex ranges travel inside the tracks.
export function labDoors(s,door,offset=0,depth=.091){
  const sides=[-1,1],ink=0x204452,ice=0x8bded4,brass=0xc89855;
  const cube=shape('lab-rail',()=>new T.BoxGeometry());
  const w=door.half,park=w+.188;
  let solids=0;
  function b(...args){s.piece(cube,...args);solids+=cube.attributes.position.count;}
  for(const d of sides)s.group(offset+d*(w/2+park),0,depth,0,()=>{
    s.pane(0,1.286,0,w-.09,2.083,0,0x8fcabb);
    for(const k of sides){
      b(ink,k*(w-.058)/2,1.283,0,.058,2.307,.064);
      b(teal,0,1.283+k*1.085,0,w-.104,.136,.071);
      b(brass,0,1.283+k*.997,0,w-.114,.022,.051);
    }
    // Non-lettered chevrons read the same way on the return trip.
    b(teal,0,1.243,0,w-.101,.086,.022);
    b(ice,0,1.316,0,w-.104,.022,.015);
    for(const k of sides){
      b(gold,d*.023,1.243+k*.067,0,.173,.041,.042,0,0,-k*d*.875);
      b(ink,-d*(w/2-.153),1.264+k*.289,0,.066,.064,.109);
      b(brass,-d*(w/2-.153),1.264,k*.058,.043,.632,.037);
    }
  });
  return {shell:solids,glass:2*sheet.attributes.position.count,park};
}

// Preserve exact closed coordinates across repeated visits. The position
// attribute belongs to this particular building, including rotated copies.
export function bindLabDoors(mesh,spec){
  const count=spec[mesh.userData.architecture];
  if(!count)return;
  const pos=mesh.geometry.attributes.position,first=pos.count-count;
  const base=Float32Array.from({length:count},(_,i)=>pos.getX(first+i));
  let last=spec.park;
  mesh.userData.slideLabDoor=travel=>{
    if(last===travel)return;
    last=travel;
    for(let i=0;i<count;i++){
      const d=i<count/2?-1:1;
      pos.setX(first+i,base[i]+d*(travel-spec.park));
    }
    pos.clearUpdateRanges();
    pos.addUpdateRange(3*first,3*count);
    pos.needsUpdate=true;
  };
}

export function buildPavilion(list,door){
  const elements=[],s=shell(elements);
  threshold(s,door);
  let sliding;
  if(door.id==='physics'){
    science(s);
    sliding=labDoors(s,door);
  }else if(door.id==='museum')museum(s);
  else gallery(s);
  s.finish();
  for(const mesh of elements){
    if(sliding)bindLabDoors(mesh,sliding);
    mesh.name=door.id+'-entrance-'+mesh.userData.architecture;
    list.push(door.site.place(mesh));
  }
}
