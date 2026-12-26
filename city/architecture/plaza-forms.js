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

// A shaded research wing and a taller glazed beam hall share the entry.
// The ring is a section through a machine, not a second entrance or sign.
function labTower(s){
  const {box,tube,pane}=s;
  const enamel=0xf1f0dc,deep=0x103949,sea=0x70c3bc,amber=0xffad50;
  box(iron,0,3.49,-1.043,7.45,.32,3.36);
  box(copper,0,3.69,-1.042,7.472,.092,3.373);
  // A setback observation wing doubles the depth of the entry building.
  // The original side and rear windows still look into actual open bays.
  const west=-5.362,east=3.584,north=-6.78,front=-2.74;
  const m=(west+east)/2,midZ=(north+front)/2;
  const w=east-west,depth=front-north;
  for(let k=0;k<=3;k++){
    const y=[.14,3.673,6.902,10.132][k];
    box(k===3?enamel:teal,m,y,midZ,w+.124,.212,depth+.115);
    if(!k)continue;
    const h=y-1.603;
    box(iron,m,h,north+.333,w-.316,3.226,.131);
    pane(m,h,north+.064,w-.174,3.114,Math.PI,sea);
    for(let j=0;j<7;j++){
      const x=west+.29+j*1.391;
      box(enamel,x,h,north,.123,3.248,.279,0,-.161);
      box(j===1?amber:sea,x+.473,h+.438,north+.239,.522,.115,.081);
    }
    for(const d of [-1,1]){
      const u=d<0?west:east;
      pane(u,h,midZ,depth-.061,3.097,d*half,sea);
      box(deep,u-d*.356,h,midZ,.164,3.219,depth-.103);
      for(let j=0;j<=4;j++)box(j===1?amber:enamel,u,h,north+.172+j*.924,.25,3.247,.123);
      tube(0x7eb9ae,[u-d*.107,y-3.12,north+.224],[u-d*.107,y-.104,front-.218],.062,.062,5);
    }
    box(iron,west+.849,h,front-.206,1.709,3.203,.181);
    pane(west+.851,h,front-.038,1.673,3.171,0,sea);
    for(let j=0;j<5;j++)box(j===1?amber:enamel,west+.136+.349*j,h,front,.074,3.14,.133);
  }
  // An inset roof plant with copper couplings continues the laboratory
  // service spine. It stays below the safety plane used in flight.
  for(const x of [-3.439,-1.773,.063,1.725]){
    box(iron,x,10.576,-4.919,1.287,.731,1.784);
    for(let j=-2;j<=2;j++)box(sea,x,10.969,-4.919+.293*j,1.161,.098,.105);
  }
  for(const z of [-3.391,-6.064])tube(copper,[west+.433,10.337,z],[east-.427,10.337,z],.091,.091,8);
  // The projecting white bays screen the west sun. The fins have depth
  // and cast a different silhouette from either side of the plaza.
  const levels=[3.77,7.005,10.24];
  for(const y of levels){
    box(slate,0,y,-1.213,7.229,.219,3.08);
    box(chalk,-1.786,y,.232,3.74,.213,.813);
    box(iron,1.818,y,.079,3.56,.115,.43);
    box(enamel,0,y,-2.732,7.29,.13,.183);
  }
  for(const d of [-1,1]){
    const x=d*3.526;
    box(enamel,x,7.021,-1.305,.202,6.693,2.959);
    for(const z of [-2.512,-1.882,-1.252,-.622,.001]){
      box(iron,x,7.01,z,.283,6.46,.369);
      box(enamel,d*3.684,7.01,z-.193,.165,6.52,.077,0,d*.29);
    }
    for(const y of [5.37,8.604])pane(x+d*.162,y,-1.28,2.664,2.937,d*half,sea);
    box(enamel,d*3.492,7.03,.241,.227,6.563,.586);
    box(teal,d*3.425,7.009,-2.57,.255,6.477,.151);
  }
  box(deep,0,7.017,-2.52,6.953,6.39,.184);
  for(const y of [5.382,8.622]){
    box(0x306774,-1.733,y,-.162,3.573,3.101,.121);
    pane(-1.733,y,.062,3.535,2.881,0,0x8ad4e2);
    for(let i=0;i<10;i++){
      const u=-3.286+i*.341;
      box(i===6?gold:enamel,u,y,.317,.082,3.073,.57,0,y<6?-.41:.42);
    }
    for(let n=-4;n<=4;n++){
      const u=n*.739;
      box(enamel,u,y,-2.707,.111,2.993,.282,0,.17);
      box(n%2?sea:light,u+.237,y-.862,-2.638,.298,.048,.08);
    }
    for(const h of [-.843,.72]){
      box(deep,-1.73,y+h,-.047,3.39,.152,.043);
      box(h>0?light:sea,1.74,y+h,-1.335,3.124,.059,.132);
    }
  }
  // A full-height glazed atrium exposes the magnet sectors, tie bars
  // and the continuous beam tube. The rear braces read through it obliquely.
  box(enamel,-.014,7.021,.239,.202,6.583,.728);
  box(deep,1.78,7.009,-1.539,3.428,6.527,.193);
  for(let i=0;i<3;i++){
    const x=.576+i*1.163;
    box(iron,x,6.997,-.969,.112,6.355,.16);
    pane(x,7.006,.102,1.171,6.314,0,0x8bd4df);
  }
  for(const d of [-1,1]){
    const u=1.74+d*1.428;
    tube(copper,[u,4.134,-1.1],[1.74-d*1.423,9.875,-1.1],.057,.057,6);
    box(enamel,u,6.98,-.823,.166,6.395,.19);
  }
  const cx=1.728,cy=7.012,z=.396;
  rim(s,deep,cx,cy,z-.071,1.623,.113);
  rim(s,amber,cx,cy,z+.07,1.382,.073);
  rim(s,sea,cx,cy,z,1.197,.04);
  for(let j=0;j<16;j++){
    const a=tau*j/16;
    const x=cx+1.531*Math.cos(a),y=cy+1.531*Math.sin(a);
    box(j%4?teal:amber,x,y,z,.379,.441,.338,0,0,a);
    box(j%4?sea:light,x,y,z+.176,.247,.082,.049,0,0,a);
  }
  // Recessed service roof and a line of glazed sawtooth monitors.
  box(enamel,0,10.379,-1.095,7.453,.219,3.515);
  box(slate,0,10.537,-1.119,7.216,.115,3.16);
  for(let j=0;j<5;j++){
    const u=-2.686+j*1.349;
    box(teal,u,10.903,-1.26,1.267,.709,2.167);
    box(enamel,u,11.205,-1.26,1.358,.083,2.26,0,0,.278);
    box(sea,u-.615,11.023,-1.279,.045,.391,1.978);
  }
  s.lit(()=>{
    rim(s,0xffbc56,cx,cy,z+.087,1.386,.088);
    for(const y of [5.381,8.615])box(0x9ce7e8,-1.68,y+.776,.056,3.232,.167,.079);
  });
}

function science(s){
  const {box,tube,pane}=s;
  labTower(s);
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
    box(0x7dece9,0,3.123,.739,5.096,.058,.044);
  });
}

// A stone portico frames the actual opening. The pediment has a deep
// return, a recessed bronze fan and a standing seam roof on both slopes.
// A low stone portico opens onto a taller round hall. Its continuous
// inclined cornice describes the route between three floors inside.
function lantern(s){
  const {box,face,pane,tube}=s;
  const west=-3.567,east=5.331,back=-7.659,front=-2.79;
  const depth=front-back,width=east-west,mid=(west+east)/2,cz=(front+back)/2;
  const warm=0xffe4b8,clay=0xb45736,blue=0x27545d,wash=0x75b7b3;
  for(const y of [.166,3.787,6.37]){
    box(ivory,mid,y,cz,width+.162,.268,depth+.118);
    box(clay,mid,y+.147,cz,width+.128,.064,depth+.11);
  }
  // Two-storey colonnade around a glazed collection wing. Set back the
  // front edge to keep the eye-level windows in the entrance unobstructed.
  for(const [x,z,a,w] of [[mid,back,Math.PI,width],[west,cz,-half,depth],[east,cz,half,depth],[4.4,front,0,1.832]]){
    s.group(x,0,z,a,()=>{
      box(blue,0,3.202,-.385,w-.08,6.03,.12);
      const bays=Math.round(w/1.241);
      for(let i=0;i<=bays;i++){
        const u=(i/bays-.5)*(w-.259);
        box(tan,u,2.866,-.212,.136,5.58,.332);
        if(i===bays)continue;
        const span=(w-.259)/bays;
        for(const [y,h] of [[2.03,2.455],[5.135,1.993]]){
          pane(u+span/2,y,-.211,span-.059,h,0,wash);
          box(gold,u+span/2,y-.333,-.278,span-.162,.044,.067);
        }
      }
      for(let i=0;i<=Math.ceil(bays/2);i++){
        const u=(i/Math.ceil(bays/2)-.5)*(w-.382);
        pillar(s,warm,u,-.003,.498,5.938,.174,.142);
        for(const y of [.51,3.397,5.941])box(ivory,u,y,-.005,.468,.179,.412);
      }
      box(tan,0,.546,0,w,.379,.112);
    });
  }
  // A deep second row of tall shafts with offset capitals is visible
  // above the original accessible entrance and its central pediment.
  box(blue,.012,5.316,-1.976,7.187,2.736,1.593);
  for(const d of [-1,1]){
    box(tan,d*3.508,5.161,-1.63,.196,2.766,2.413);
    for(const z of [-.747,-1.897,-2.681])box(warm,d*3.588,5.043,z,.258,2.486,.302);
  }
  for(let j=-3;j<=3;j++){
    const u=j*1.105;
    pillar(s,warm,u,-.369,4.002,6.317,.166,.133);
    box(ivory,u,6.168,-.361,.494,.242,.489);
    if(j<3)pane(u+.551,5.094,-.892,1.098,2.26,0,wash);
  }
  box(ivory,0,6.384,-1.626,7.482,.233,3.48);
  box(clay,0,6.488,-1.631,7.348,.103,3.451);
  // Concentric, faceted drum and a copper-framed daylight lantern. The
  // ribbons use four surfaces so side and roof views have real thickness.
  const cx=.464,c=-3.738,N=32;
  const p=(a,r,y)=>[cx+r*Math.sin(a),y,c+r*Math.cos(a)];
  pillar(s,blue,cx,c,6.48,11.323,2.792,3.022,N);
  for(let i=0;i<N;i++){
    const a=tau*i/N,b=tau*(i+1)/N;
    tube(i%4?bronze:gold,p(a,2.884,6.501),p(a,3.126,11.248),.047,.041,6);
    s.glassFace(wash,p(a,2.848,6.512),p(b,2.848,6.512),p(b,3.089,11.297),p(a,3.089,11.297));
    face(i%2?0x9acdc2:0xbddbd3,p(a,3.018,11.46),p(b,3.018,11.46),p(b,.678,12.263),p(a,.678,12.263));
    if(i%2===0)tube(copper,p(a,3.047,11.472),p(a,.653,12.318),.064,.06,6);
  }
  for(const [y,r,h,col] of [[6.641,3.318,.29,warm],[11.319,3.569,.297,warm],[11.479,3.448,.057,gold],[12.314,.72,.174,bronze],[12.435,.579,.104,warm]])
    pillar(s,col,cx,c,y-h/2,y+h/2,r,r,N);
  for(let i=0;i<N*2;i++){
    const edge=(j,h,offset=0)=>{
      const t=j/(2*N);
      return p(.28+j*tau/N,3.218+t*.395+offset,6.434+4.361*t+h);
    };
    for(const [y,h,tint] of [[0,.118,clay],[.118,.931,warm],[.931,1.003,gold]]){
      face(tint,edge(i,y),edge(i+1,y),edge(i+1,h),edge(i,h));
    }
    face(tan,edge(i,0,-.491),edge(i+1,0,-.491),edge(i+1,0),edge(i,0));
    face(ivory,edge(i,1.003),edge(i+1,1.003),edge(i+1,1.003,-.491),edge(i,1.003,-.491));
  }
  s.lit(()=>{for(const d of [-1,1])box(0xffd074,d*2.52,6.184,-.246,1.615,.051,.108);});
}

function museum(s){
  lantern(s);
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

// The services turn up from the footings, around the parapet and back
// into the roof. The diagonal sleeve above the door lights the foyer.
function gallery(s){
  const {box,glassFace,tube,pane}=s;
  const steel=0xfff8e9,ink=0x1c3747,red=0xdc3932,azure=0x0484cc,
    leaf=0x19986e,lemon=0xffbc19,blue=0x8fdaee;
  const elbow=(c,r,x,z,h,dir)=>{
    const turn=.356,y=h-turn;
    let p=[x,y,z];
    tube(c,[x,.248,z],p,r,r,10);
    for(let i=1;i<=5;i++){
      const a=half*i/5,q=[x,y+turn*Math.sin(a),z+dir*turn*(1-Math.cos(a))];
      tube(c,p,q,r,r,10);p=q;
    }
    tube(c,p,[x,h,-1.16],r,r,10);
    for(const v of [.51,2.996,4.768])
      pillar(s,steel,x,z,v-.043,v+.043,r+.021,r+.021,10);
  };
  box(ink,0,3.314,-1.116,7.249,.247,3.312);
  box(steel,0,3.213,-1.117,7.324,.071,3.348);
  // A glazed clerestory with transverse triangular frames. No extra
  // usable storey or speculative rooms above the threshold.
  for(const d of [-1,1]){
    pane(3.019*d,4.395,-1.231,2.403,1.979,d*half,blue);
    const x=d*2.592;
    pane(x,1.826,-.175,1.919,2.698,0,blue);
    box(ink,x,.449,-.062,1.931,.201,.445);
    box(steel,x,.575,.031,1.956,.068,.293);
    for(const h of [1.105,2.607,3.067])
      box(ink,x,h,-.155,1.918,.041,.081);
    for(const z of [.044,-2.483]){
      const front=z>0;
      for(const u of [1.816,3.521]){
        pillar(s,steel,d*u,z,.161,5.475,.08,.08,8);
        for(const h of [.382,3.23,5.343])
          box(steel,d*u,h,z,.238,.137,.272);
      }
      for(const a of [-1,1])
        tube(steel,[d*1.816,1.842+a*1.288,z],[d*3.521,1.842-a*1.288,z],.029,.029,6);
      // Two pairs at different heights turn through the roof fascia.
      for(let j=0;j<2;j++){
        const u=d*(3.289-j*.348);
        const c=((d<0)===front)?[azure,leaf]:[lemon,red];
        elbow(c[j],j?.097:.158,u,front?.083:-2.528,5.594-.311*j,front?-1:1);
        box(ink,u,.27,z,.382,.322,.402);
      }
    }
    // Ribbed fan along each side at high level. Keep the return
    // windows clear at the eye line, including from the street.
    for(const y of [3.551,5.278])
      tube(steel,[d*3.53,y,-2.612],[d*3.53,y,.36],.074,.074,8);
    for(const a of [-1,1])
      tube(steel,[d*3.53,4.415+a*.857,-2.482],[d*3.53,4.415-a*.857,.048],.053,.053,6);
    for(let j=0;j<5;j++)box(ink,d*3.128,3.883+j*.264,-1.241,.178,.104,2.136,0,0,-d*.347);
    box(ink,d*3.181,5.431,-1.158,.628,.157,1.178);
    tube(steel,[d*1.846,3.083,.132],[d*1.846,3.387,.977],.067);
  }
  for(const z of [-2.362,-.116]){
    pane(0,4.37,z,6.101,1.842,0,blue);
    for(let i=-3;i<=3;i++)box(ink,i*.932,4.421,z+.04,.062,2.066,.138);
    for(const y of [3.502,4.483,5.272])box(steel,0,y,z,6.983,.056,.195);
  }
  for(let i=-3;i<=3;i++){
    const x=i*.902;
    pane(x,5.301,-1.221,.889,2.337,0,blue,half);
    for(const z of [-2.296,-.128])
      tube(steel,[x,5.353,z],[x,4.591,-1.236],.042,.042,6);
    box(steel,x,5.387,-1.226,.083,.128,2.644);
    box(ink,x,4.551,-1.222,.058,.058,2.451);
  }
  // A red spine rising inside a ribbed translucent daylight tube.
  const point=(i,j)=>{
    const a=j*tau/10;
    return [-3.45+i*.43125,3.794+1.454*Math.min(1,Math.max(0,(i-2)/12))+.406*Math.sin(a),.548+.413*Math.cos(a)];
  };
  for(let i=0;i<=16;i++){
    for(let j=0;j<10;j++){
      const p=point(i,j),q=point(i,j+1);
      if(i%2===0)tube(steel,p,q,.029,.029,5);
      if(i===16)continue;
      const r=point(i+1,j+1),u=point(i+1,j);
      if(j>=6&&j<=9){
        s.face(red,p,q,r,u);s.face(red,p,u,r,q);
      }else glassFace(blue,p,q,r,u);
      if(j===0||j===5||j===8)tube(j===0?red:steel,p,u,.039,.039,6);
    }
  }
  for(const i of [0,16]){
    const [x,y,z]=point(i,0);
    tube(ink,[x-.055,y,z-.413],[x+.055,y,z-.413],.397,.397,10);
    tube(steel,[x-.069,y,z-.413],[x+.069,y,z-.413],.277,.277,10);
    tube(red,[x-.073,y,z-.413],[x+.073,y,z-.413],.212,.212,10);
  }
  // The west / east stripes are visible beyond the recessed doorway.
  for(let i=0;i<4;i++){
    const c=[azure,leaf,lemon,red][i];
    for(const z of [-2.756,-2.197]){
      const x=(i-1.5)*.487;
      box(steel,x,1.709,z,.367,1.724,.063,0,0,-.326);
      box(c,x,1.709,z+(z<-2.6?-.048:.048),.304,1.666,.065,0,0,-.326);
    }
  }
  box(ink,0,3.414,.516,4.364,.118,.993);
  s.lit(()=>{
    box(0xffd191,0,3.352,.994,4.337,.037,.041);
    for(let i=0;i<16;i++)tube(0xff973f,point(i,0),point(i+1,0),.042,.042,5);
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
