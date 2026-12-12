import {paving,lawn} from './ground-finish.js';
import {campRooms,buildCampRoom} from './camp-exhibition.js?v=city-camp-indoors-1';
import {buildAirportLandside} from './airport-landside.js?v=city-airport-landside-1';
// Original, static demonstration geometry. Coordinates use the city's ground
// plane (x,z), y up; measurements are stylized display units, not real plans.
export const transportPlaces = [
  {
    id: 'aviation-terminal', name: '航空交通區', kind: 'urban',
    districtGroup: '交通展示', x: -31, z: 65,
    entry: [-31, 56.8, Math.PI, -.08], radius: 12,
    summary: '沿青綠色地面箭頭，從步道入口經等候框走進航廈的公共等候室；從原門出去，再循橘色箭頭回入口。',
    footprint: [-42.1,-32.85,62.9,69.9],
    fallbackPoster: 'city/airport-landside.svg',
  },
  {
    id: 'camp-visitor', name: '軍營展示區', kind: 'urban',
    districtGroup: '營區展示', x: 1, z: 67,
    entry: [1, 58.5, Math.PI, -.08], radius: 12,
    summary: '由開放入口沿中庭步道，從現有兩扇門走進場地轉型與公共空間展室。兩個展室是虛構的民用展示，由原門出來回中庭。',
    footprint: [-10, -1.7, 67.5, 74.3],
    fallbackPoster: 'city/camp-visitor.svg',
  }
];

// Each link is an axis-aligned pedestrian segment for simple walk and drawing adapters.
export const transportLinks = [
  {id:'south-neck', points:[[-18,40.5],[-18,52]], halfWidth:2},
  {id:'aviation-link', points:[[-18,52],[-31,52],[-31,56.8],[-31,68.3]], halfWidth:1.15},
  {id:'camp-link', points:[[-18,52],[1,52],[1,58.5],[1,73.8]], halfWidth:1.15}
];
export const transportSolids = [
  {district:'aviation-terminal', type:'terminal-front-west', bounds:[-42.1,-38.29,62.90,63.37]},
  {district:'aviation-terminal', type:'terminal-front-east', bounds:[-36.61,-32.85,62.90,63.37]},
  {district:'aviation-terminal', type:'terminal-side-west', bounds:[-42.1,-41.47,63.37,69.40]},
  {district:'aviation-terminal', type:'terminal-side-east', bounds:[-33.42,-32.85,63.37,69.40]},
  {district:'aviation-terminal', type:'terminal-rear', bounds:[-42.1,-32.85,69.40,69.9]},
  {district:'aviation-terminal', type:'car', bounds:[-38.4,-36.1,57.1,60.8]},
  {district:'aviation-terminal', type:'motorcycle', bounds:[-40.9,-39.2,58.1,61]},
  {district:'aviation-terminal', type:'plane', bounds:[-27.8,-19.4,65.5,74.7]},
  {district:'camp-visitor', type:'shelter', bounds:[-2.2,4.2,77.1,80.7]}
];

const P={
  pale:0xf2ebe0, glass:0x4b8d9d, glassLight:0x83b6be, asphalt:0x4b575f,
  warmPath:paving, ground:lawn, turf:lawn, grass:0x778f58,
  ink:0x34454c, tire:0x252c30, steel:0x99a7ab, pearl:0xf4eee2,
  teal:0x318075, saffron:0xe0a350, amber:0xefbe6b, rust:0xa45348,
  beige:0xd8c4a4, clay:0xa56c53, shade:0x69734e, stem:0x856349
};

// Small asset functions share builder geometry/materials with existing districts.
function shifted(b,x,y,z){
  return Object.fromEntries(['box','ball','cone','rod'].map(key=>[key,(c,dx,dy,dz,...shape)=>b[key](c,x+dx,y+dy,z+dz,...shape)]));
}
function wheel(b,x,y,z,r,w) {
  b.rod(P.tire,x,y,z,r,w,r,0,0,Math.PI/2);
  b.rod(P.steel,x,y,z,r*.58,w+.018,r*.58,0,0,Math.PI/2);
}
function tree(b,x,z,h){
  b.rod(P.stem,x,h*.27,z,.10,h*.54,.10);
  b.ball(P.grass,x,h*.71,z,h*.32,h*.32,h*.32);
  b.ball(0xa7b486,x+.19,h*.91,z-.11,h*.22,h*.20,h*.22);
}
function light(b,x,z){
  b.rod(P.ink,x,.69,z,.035,1.38,.035);
  b.ball(P.amber,x,1.35,z,.10,.10,.10);
}

export function buildDisplayCar(b){
  b.box(P.teal,0,.48,0,1.67,.48,3.13);
  b.box(P.teal,0,.58,-1.07,1.60,.36,.91);
  b.box(P.glass,0,.88,.10,1.40,.37,1.44);
  b.box(P.teal,0,1.08,.12,1.44,.10,1.44);
  for(const x of [-.68,.68]){
    for(const z of [-.98,.98])wheel(b,x,.31,z,.31,.19);
    b.box(P.pearl,x,.56,-1.575,.37,.13,.08);
    b.box(P.rust,x,.55,1.575,.32,.11,.08);
  }
  b.box(P.ink,0,.31,-1.59,1.73,.08,.08);
  b.box(P.ink,0,.32,1.59,1.73,.08,.08);
}
export function buildDisplayMotorcycle(b){
  for(const z of [-.87,.87])wheel(b,0,.31,z,.31,.16);
  b.box(P.steel,0,.47,.12,.25,.20,1.03);
  b.box(P.ink,0,.72,.36,.38,.10,.72);
  b.ball(P.saffron,0,.69,-.17,.26,.19,.42);
  for(const x of [-.16,.16])b.rod(P.steel,x,.56,-.65,.034,.62,.034,-.26,0,0);
  b.rod(P.ink,0,.91,-.49,.032,.64,.032,0,0,Math.PI/2);
  b.ball(P.pearl,0,.83,-.66,.105,.09,.105);
  b.cone(P.saffron,0,.50,.63,.37,.12,.58,0,.28,0);
}
export function buildDisplayAirplane(b){
  // Civil display aircraft, in an apron. No movement system or functional equipment.
  b.ball(P.pearl,0,.88,0,.59,.57,4);
  b.ball(P.glass,0,1.22,-2.56,.47,.24,.61);
  b.ball(P.teal,0,.88,-2.93,.52,.29,.47);
  for(const x of [-1,1]){
    b.box(P.pearl,x*2.10,.86,.22,3.76,.17,1.12,0,-x*.21,0);
    b.box(P.teal,x*3.77,.91,.57,.35,.12,.64,0,-x*.21,0);
    b.box(P.teal,x*1.05,1.04,2.74,1.62,.11,.55,0,-x*.24,0);
    b.rod(P.pearl,x*1.38,.58,-.31,.38,.91,.38,Math.PI/2,0,0);
    b.rod(P.glass,x*1.38,.58,-.78,.24,.025,.24,Math.PI/2,0,0);
    for(let j=0;j<6;j++)b.box(P.glass,x*.553,1.04,-1.6+j*.48,.06,.19,.16);
    b.rod(P.tire,x*.76,.24,.42,.19,.16,.19,0,0,Math.PI/2);
  }
  b.box(P.teal,0,1.50,2.85,.12,.95,.66,.19,0,0);
  b.rod(P.tire,0,.22,-2.15,.17,.13,.17,0,0,Math.PI/2);
}

function airport(b){
  b.box(P.ground,0,-.055,2.7,24.5,.14,21.9);
  b.box(P.warmPath,0,.035,-2.9,2.7,.045,13.7);
  b.box(P.warmPath,-3.2,.041,-1.8,7.4,.04,2.6);
  b.box(P.asphalt,7.15,.017,4.7,9.6,.06,17.2);
  // Dashed area marking sits off the pedestrian centerline, not a running lane.
  for(let i=0;i<5;i++)b.box(P.pale,11.15,.051,-.3+i*2.7,.065,.014,.9);
  b.box(P.amber,2.53,.055,4.7,.052,.012,16.7);
  buildAirportLandside(b);
  b.box(P.pale,-6.45,3.39,1.38,9.0,.29,6.8);
  b.box(P.pale,-9.0,3.70,2.61,1.28,.43,1.25);
  b.box(P.glass,-9.00,3.98,2.61,1.29,.18,1.27);
  b.box(P.amber,-9.0,4.11,2.61,1.35,.11,1.32);
  b.box(P.pale,-6.26,.025,-6.05,2.5,.045,3.55);
  b.box(P.pale,-9.05,.025,-5.6,1.55,.045,2.85);
  buildDisplayCar(shifted(b,-6.26,.05,-6.05));
  buildDisplayMotorcycle(shifted(b,-9.05,.05,-5.6));
  buildDisplayAirplane(shifted(b,7.18,.05,5.18));
  for(const z of [-6.2,1.9,7.4])light(b,1.7,z);
}
function campus(b){
  b.box(P.turf,0,-.055,3.9,23.8,.14,20.6);
  b.box(P.warmPath,0,.033,-1.1,2.65,.045,14.9);
  b.box(P.warmPath,0,.038,-.60,17.5,.04,2.0);
  for(const x of [-2.04,2.04]){
    b.box(P.beige,x,.97,-6.22,.34,1.94,.38);
    b.box(P.clay,x,2.00,-6.22,.49,.18,.52);
  }
  b.box(P.teal,0,2.19,-6.22,4.51,.26,.26);
  for(const room of campRooms)buildCampRoom(b,room);
  // Open shade structure for a public exhibit, with no enclosure or control gate.
  for(const x of [-2.65,2.65])for(const z of [10.65,13.3])b.box(P.stem,x,1.14,z,.14,2.28,.14);
  b.box(P.clay,0,2.34,12.0,6.08,.22,3.23);
  b.box(P.beige,0,.045,11.95,6.27,.08,3.31);
  for(const x of [-1.78,1.78]) {
    b.box(P.stem,x,.45,12.26,1.61,.15,.43);
    b.box(P.shade,x,.21,12.26,1.35,.42,.31);
  }
  for(const [x,z,h] of [[-8.6,-5.1,1.7],[-6.4,-6.4,2.1],[8.6,-5.2,2],[6,-6.5,1.5]])tree(b,x,z,h);
  light(b,-1.74,-2.65);light(b,1.74,4.8);
}

export function buildTransport(place,b){
  if(place.id==='aviation-terminal'){airport(b);return true;}
  if(place.id==='camp-visitor'){campus(b);return true;}
  return false;
}
