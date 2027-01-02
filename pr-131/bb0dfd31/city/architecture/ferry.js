// A double-ended harbour shuttle, moored alongside the public pier.
// Keep the small teaching wheel on shore separate from the ship's controls.
import {seaLevel} from '../terrain.js?v=city-seabed-2';
import {ferryPose} from '../passenger-service.js?v=city-passenger-service-1';
import {exhibitRig} from './transport-studio.js';
import {ferryHull,breadth} from './ferry-rim.js';

const ink=0x152f44,hull=0x223948,blue=0x155575,glass=0x7ebecb,teal=0x218280,
  paint=0xf56c24,sun=0xff9e37,red=0xd84d22,cream=0xffefc7,white=0xfffaf1,
  timber=0xa55b37,steel=0x95a8a7,rubber=0x162532,half=Math.PI/2;

function handrail({tube},path,levels=[.203,.402]){
  for(let i=0;i<path.length;i++){
    const at=(j,y)=>[path[j][0],path[j][1]+y,path[j][2]];
    tube(cream,at(i,0),at(i,levels[1]),.019,.019,6);
    if(i)for(const h of levels)tube(h===levels[1]?cream:steel,at(i-1,h),at(i,h),.016,.016,6);
  }
}

function mainDeck(s){
  const {box,tube,oval,ring}=s;
  for(const a of [-1,1]){
    for(const d of [-1,1]){
      // These heads coincide with the eyes of the two actual pier lines.
      const x=a*1.084,z=d*4.691;
      tube(ink,[x,1.051,z],[x,1.59,z],.069,.056,8);
      box(steel,x,1.589,z,.096,.048,.263);
      const coaming=breadth.slice(2).map(([v,b])=>[a*(b-.086),1.054,d*v]);
      handrail(s,coaming);
    }
    for(const z of [-2.79,-1.382,1.382,2.79]){
      const x=a*2.135;
      tube(steel,[a*1.962,1.463,z],[x,.936,z],.017,.017,5);
      oval(rubber,x,.638,z,.089,.377,.116,.063);
      tube(cream,[x,.817,z],[x,.899,z],.084,.077,7);
    }
    for(const z of [-3.817,-1.926,-.642,.642,1.926,3.817]){
      const x=Math.abs(z)>3?1.903:2.022;
      tube(steel,[a*(x-.113),.484,z],[a*(x+.035),.484,z],.115,.116,12);
      tube(ink,[a*(x+.032),.484,z],[a*(x+.044),.484,z],.086,.086,12);
    }
    for(const z of [-2.754,2.754]){
      box(cream,a*1.816,1.492,z,.232,.165,.049);
      ring(cream,a*1.874,1.47,z,.226,.057,0,half);
      for(let i=0;i<4;i++){
        const r=i*half+.391;
        box(red,1.882*a,1.47+.225*Math.sin(r),z+.225*Math.cos(r),.125,.1,.134,-r);
      }
    }
  }
}

// Each end has a landing gate and a short stair beside it. They are
// ship fittings only. No collision or visit path leads off the jetty.
function landing(s){
  const {box,tube}=s;
  box(ink,0,1.076,4.84,1.52,.051,.664);
  for(let j=0;j<9;j++)box(steel,j*.156-.624,1.11,4.84,.084,.024,.633);
  for(const a of [-1,1]){
    box(ink,a*.807,1.38,5.088,.094,.654,.129);
    tube(cream,[a*.807,1.619,5.085],[a*.807,1.733,5.085],.074,.087,7);
    for(const y of [1.239,1.565])box(sun,a*.387,y,5.098,.735,.067,.063);
    box(paint,a*.026,1.418,5.096,.045,.337,.055);
    box(cream,a*.381,1.404,5.098,.447,.043,.067,0,0,a*.701);
    box(cream,a*.381,1.404,5.098,.447,.043,.067,0,0,-a*.701);
  }
  // Companionway on the port cheek of this landing.
  const x=1.027;
  for(let i=0;i<9;i++)box(i%2?timber:paint,x,1.169+i*.159,4.521-i*.12,.581,.066,.166);
  for(const a of [-1,1]){
    const v=x+a*.3;
    tube(ink,[v,1.044,4.547],[v,2.486,3.456],.044,.044,6);
    handrail(s,[[v,1.191,4.528],[v,1.817,4.031],[v,2.494,3.495]]);
  }
  for(const a of [-1,1])box(ink,a*.968,.551,5.156,.209,.716,.118);
}

function saloon(s){
  const {box,pane,sign,tube}=s;
  for(const a of [-1,1]){
    const x=1.655*a;
    box(paint,x,1.349,0,.118,.612,6.541);
    box(red,1.722*a,1.161,0,.039,.063,6.541);
    box(cream,x,1.646,0,.186,.063,6.566);
    box(ink,x,1.686,0,.158,.052,6.561);
    box(paint,x,2.354,0,.129,.135,6.564);
    box(ink,x,2.284,0,.145,.056,6.554);
    pane(x,1.989,0,6.446,.612,a*half,glass);
    for(let i=-4;i<=4;i++){
      const z=i*.806;
      box(ink,x,1.997,z,.109,.609,.071);
      box(sun,a*1.722,1.997,z,.041,.622,.043);
    }
    // A name board fastened outboard of the rails, clear of the handrail line.
    box(ink,1.976*a,1.362,0,.055,.349,1.541);
    box(cream,2.008*a,1.362,0,.016,.306,1.481);
    sign('島際渡輪',a*2.023,1.362,0,1.411,.276,half*a,'#143750');
    for(const d of [-1,1]){
      const z=d*3.213;
      // Solid skirt below the end windows, opposed sliding leaves in the middle.
      box(paint,a*1.093,1.352,z,1.021,.599,.109);
      box(cream,a*1.093,1.633,z,1.021,.053,.131);
      pane(a*1.093,1.99,z,1.052,.714,0,glass);
      box(ink,a*.583,1.738,z,.076,1.369,.132);
      box(blue,a*.283,1.278,z,.525,.432,.069);
      pane(a*.28,1.914,z,.502,.866,0,glass);
      box(ink,a*.023,1.899,z,.042,.829,.087);
      box(cream,a*.134,1.748,z+d*.056,.029,.262,.037);
    }
    box(paint,0,2.378,a*3.213,3.304,.111,.112);
    for(let i=-2;i<=2;i++){
      const z=i*1.182;
      const c=i%2?blue:teal;
      box(ink,a*1.026,1.214,z,.568,.337,.164);
      box(c,a*1.026,1.382,z,.842,.095,.461);
      box(c,a*1.026,1.552,z-.206,.834,.359,.077,.098);
      box(cream,a*1.026,1.726,z-.219,.772,.062,.085);
      for(const d of [-1,1]){
        const x=a*1.026+d*.382;
        box(ink,x,1.454,z-.018,.046,.137,.059);
        box(cream,x,1.533,z-.036,.053,.044,.275);
      }
      box(blue,a*1.026,1.55,z-.157,.014,.249,.013,.098);
    }
    // Place the grab poles in line with the window posts.
    for(const z of [-2.418,-.806,0,.806,2.418]){
      tube(steel,[a*.491,1.055,z],[a*.491,2.397,z],.019,.019,6);
      tube(sun,[a*.491,1.579,z],[a*.491,1.719,z],.023,.023,6);
    }
    for(const z of [-2.196,0,2.196]){
      box(cream,a*.673,2.371,z,.103,.082,1.712);
      box(white,a*.673,2.324,z,.072,.017,1.65);
    }
    box(sun,a*.407,1.082,0,.027,.016,6.148);
    handrail(s,[-3.383,-2.534,-1.688,-.844,0,.844,1.688,2.534,3.383].map(z=>[a*1.94,1.054,z]));
  }
  box(timber,0,1.063,0,3.243,.025,6.419);
  box(cream,0,2.417,0,3.55,.087,6.712);
}

// An oval walk around the pilot houses. The two companionway mouths
// break the rail at opposite ends without leaving holes in the promenade.
function upper(s){
  const {face,box,tube}=s;
  const port=[[.683,3.49],[0,3.518],[-.68,3.49],[-1.154,3.433],[-1.498,3.309],
    [-1.773,3.043],[-1.904,2.631],[-1.904,1.732],[-1.904,.868],[-1.904,0],
    [-1.904,-.868],[-1.904,-1.732],[-1.904,-2.631],[-1.773,-3.043],[-1.518,-3.311],[-1.363,-3.388]];
  const walk=[...port,...port.map(([x,z])=>[-x,-z])];
  const row=(i,y,f=1)=>[walk[i][0]*f,y,walk[i][1]*f];
  for(let i=0;i<walk.length;i++){
    const j=(i+1)%walk.length;
    // Counterclockwise perimeter seen on the X-Z drawing. Face both decks.
    face(teal,[0,2.548,0],row(j,2.548),row(i,2.548));
    face(cream,[0,2.371,0],row(i,2.371),row(j,2.371));
    for(const [a,b,t] of [[2.371,2.435,ink],[2.435,2.548,paint]]){
      face(t,row(i,a),row(i,b),row(j,b),row(j,a));
    }
    face(sun,row(i,2.552,.923),row(i,2.552,.885),row(j,2.552,.885),row(j,2.552,.923));
  }
  for(const a of [-1,1]){
    handrail(s,port.map(([x,z])=>[a*x,2.548,a*z]));
    box(paint,0,2.643,a*3.464,1.327,.167,.047);
    box(ink,0,2.576,a*3.46,1.346,.036,.063);
    const x=a*.667;
    // Two exhaust stacks in the central well, with vent slats and a black cap.
    tube(paint,[x,2.548,0],[x,4.329,0],.326,.273,12);
    tube(ink,[x,4.309,0],[x,4.567,0],.302,.329,12);
    tube(hull,[x,4.563,0],[x,4.612,0],.337,.337,12);
    tube(rubber,[x,4.611,0],[x,4.622,0],.217,.219,12);
    tube(cream,[x,4.211,0],[x,4.295,0],.291,.29,12);
    for(let j=0;j<4;j++)box(hull,x+a*.27,3.206+j*.083,0,.081,.041,.316);
  }
}

function pilothouse(s){
  const {box,tube,face,glassFace}=s;
  // Canted windscreen with narrow corner lights. The eye can see the
  // actual harbour through it and through both side return windows.
  const perimeter=[[-1.069,.456],[-1.069,1.877],[-.747,2.311],[.747,2.311],
    [1.069,1.877],[1.069,.456]];
  const point=(i,y)=>{
    const [x,z]=perimeter[i%perimeter.length];
    const t=Math.max(0,(y-3.187)/.713);
    return [x*(1+t*.083),y,z+(z-.456)*t*.066];
  };
  for(let i=0;i<perimeter.length;i++){
    for(const [a,b,t] of [[2.541,2.661,red],[2.661,3.145,paint],[3.145,3.219,ink],[3.881,3.974,ink]]){
      const p=[point(i,a),point(i+1,a),point(i+1,b),point(i,b)];
      face(t,...p);face(cream,...p.reverse());
    }
    const a=point(i,3.217),b=point(i+1,3.217),c=point(i+1,3.884),d=point(i,3.884);
    glassFace(glass,a,b,c,d);
    tube(ink,a,d,.039,.039,6);
    const fraction=i===2||i===5?[.333,.667]:i===0||i===4?[.5]:[];
    for(const t of fraction){
      const mix=(p,q)=>p.map((v,k)=>v+(q[k]-v)*t);
      tube(ink,mix(a,b),mix(d,c),.026,.026,6);
    }
  }
  // The pilot door reuses the transparent side light over its sill.
  box(blue,-1.079,2.903,1.531,.074,.667,.614);
  for(const z of [1.228,1.839])box(ink,-1.098,2.884,z,.051,.732,.034);
  box(cream,-1.129,3.098,1.348,.067,.032,.171);
  box(steel,-1.142,3.073,1.316,.048,.063,.045);
  box(blue,0,4.006,1.433,2.563,.103,2.174);
  box(cream,0,4.081,1.433,2.617,.066,2.231);
  box(ink,0,3.071,1.962,1.429,.279,.331);
  for(const x of [-.452,0,.452]){
    box(rubber,x,3.276,1.908,.346,.176,.054,.223);
    box(teal,x,3.282,1.873,.273,.126,.019,.223);
  }
  for(const x of [-.452,.452]){
    tube(steel,[x,3.143,1.774],[x,3.247,1.708],.018,.016,6);
    box(red,x,3.256,1.706,.074,.058,.064);
  }
  s.ring(ink,-.441,3.232,1.586,.119,.019,.194);
  tube(steel,[-.441,3.108,1.828],[-.441,3.232,1.586],.026,.025,6);
  for(const x of [-.104,.104])tube(ink,[-.441,3.232,1.586],[x-.441,3.265,1.593],.012,.012,5);
  box(blue,-.441,3.045,.736,.355,.103,.407);
  box(blue,-.441,3.237,.543,.359,.399,.067);
  tube(steel,[-.441,2.548,.726],[-.441,3.02,.726],.072,.052,6);
  // Radar, antenna and running lights stay below the district flight surface.
  tube(ink,[0,4.094,1.576],[0,5.186,1.576],.052,.027,8);
  tube(cream,[0,5.174,1.576],[0,5.257,1.576],.053,.051,6);
  box(ink,0,4.838,1.576,.966,.069,.072);
  box(white,0,4.357,1.992,.671,.072,.089);
  tube(steel,[0,4.106,1.99],[0,4.336,1.99],.065,.046,7);
  for(const a of [-1,1])tube(cream,[a*.429,4.813,1.576],[a*.429,4.979,1.576],.024,.024,5);
}

function positionLights(s){
  const {box,tube,part,sign,ring}=s;
  for(const a of [-1,1]){
    box(ink,a*1.375,3.087,.917,.644,.086,.478);
    tube(ink,[a*1.101,2.868,.938],[a*1.529,3.062,.938],.042,.042,6);
    for(const active of [false,true])part({channel:'deckLight',active},()=>{
      const lamp=active?(a===1?0xff4733:0x23fc92):0x415964;
      tube(lamp,[a*1.52,3.128,.938],[a*1.52,3.39,.938],.112);
      tube(ink,[a*1.52,3.386,.938],[a*1.52,3.414,.938],.119);
      if(active){
        ring(lamp,a*1.647,3.262,.938,.22,.018,0,half);
        sign(a===1?'左舷':'右舷',a*1.944,2.831,.938,.724,.237,half*a,'#12434b');
      }
    });
  }
}

export function passengerFerry(){
  const rig=exhibitRig('passenger-ferry',ferryPose,seaLevel,s=>{
    ferryHull(s,true);
    mainDeck(s);saloon(s);upper(s);
    for(const yaw of [0,Math.PI])s.group(0,0,0,yaw,()=>{
      landing(s);pilothouse(s);
    });
    positionLights(s);
  });
  rig.mount('helm',-.441,3.357,.862);
  rig.eye=rig.mount('eye',-.441,3.62,1.076);rig.eye.rotation.y=Math.PI;
  rig.mount('mooring',-1.084,1.589,-4.691);
  rig.mount('motor',0,-.306,-4.798);
  rig.mount('light',-1.52,3.262,.938);
  return rig;
}
