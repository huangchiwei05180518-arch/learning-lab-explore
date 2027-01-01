import {paving,lawn} from './ground-finish.js';
import {buildCampRoom,buildCourt} from './architecture/camp-hall.js';
import {campRooms,campEntry,campOrigin,post,campDistance,covers,courtTrees} from './camp-exhibition.js?v=city-camp-indoors-1';
import {airfield,bodyRect,waferLab,gridHall} from './architecture/sites.js';
import {airportWalls,vehicles} from './airport-landside.js?v=city-airport-landside-1';
// Original, static demonstration geometry. Coordinates use the city's ground
// plane (x,z), y up; measurements are stylized display units, not real plans.
export const transportPlaces = [
  {
    id: 'aviation-terminal', name: '航空交通區', kind: 'urban',
    districtGroup: '交通展示', x: airfield.position[0], z: airfield.position[1],
    entry: airfield.pose(airfield.entrances['aviation-terminal']), radius: 12,
    summary: '沿青綠色地面箭頭，從步道入口經等候框走進航廈的公共等候室；從原門出去，再循橘色箭頭回入口。',
    footprint: airfield.bounds(airfield.terminal),
    fallbackPoster: 'city/airport-landside.svg',
  },
  {
    id: 'camp-visitor', name: '軍營', kind: 'urban',
    districtGroup: '營區勤務', x: 1, z: 67,
    entry:campEntry, radius:12, distanceFrom:campDistance,
    summary: '先到營門左邊的哨所報到。進營舍領裝備，到操場集合、出操，值勤後回指揮所交班。也能沿中庭參觀兩間展室。島上班務為虛構情境。',
    footprint: campRooms[0]?.bounds,
    fallbackPoster: 'city/camp-visitor.svg',
  }
];

// Each link is an axis-aligned pedestrian segment for simple walk and drawing adapters.
// Keep the public crossing on the actual terrace. The street-facing
// shortcut in the gap between the workshops stays open during a lab run.
const wing=waferLab.extension;
const crossing=wing?waferLab.world(wing.x,wing.aisle)
  :waferLab.world(waferLab.footprint[0]-2.25,waferLab.back+1.6);
const lane=(waferLab.bounds(waferLab.footprint)[1]+gridHall.bounds(gridHall.footprint)[0])/2;
export const transportLinks = [
  {id:'south-neck', points:[[-18,40.5],[-18,52]], halfWidth:2},
  {id:'aviation-link', points:[[-18,52],[-31,52],[-31,56.8],[-31,68.3]], halfWidth:1.15},
  {id:'camp-link', points:[[-18,52],[crossing[0],52],crossing,[lane,crossing[1]],[lane,52],[1,52],[1,58.5],[1,73.8]], halfWidth:1.15},
  {id:'workshop-walk',points:[[lane,43.12],[lane,52]],halfWidth:1.195}
];
// Use this same surface both for the painted approach and the walk test.
// The central campus path and the public aisle meet without a dead strip.
const west=gridHall.extension?.sideDoor;
if(west){
  const [x,z]=gridHall.world(west.x,west.z);
  transportLinks.push({id:'slope-walk',points:[[campEntry[0],z],[x,z]],halfWidth:west.g*gridHall.scale});
}
export const transportSolids = [
  ...airportWalls.map((wall,i)=>({district:'aviation-terminal',
    type:'terminal-'+(['front-west','front-east','side-west','side-east','rear'][i]||'gallery-'+i),bounds:airfield.bounds(wall)})),
  ...Object.entries(vehicles).map(([id,vehicle])=>({district:'aviation-terminal',
    type:id==='scooter'?'motorcycle':id,bounds:airfield.bounds(bodyRect(vehicle))})),
  ...[-2.278,2.278].flatMap(x=>[10.65,13.3].map(z=>({
    district:'camp-visitor',type:'shelter-post',bounds:[x+.914,x+1.086,z+66.914,z+67.086]
  }))),
  ...[-1.435,1.435].map(x=>({
    district:'camp-visitor',type:'shelter-seat',bounds:[x+.192,x+1.808,79.03,79.49]
  }))
];

const P={
  pale:0xf2ebe0, glass:0x4b8d9d, glassLight:0x83b6be, asphalt:0x4b575f,
  warmPath:paving, ground:lawn, turf:lawn, grass:0x778f58,
  ink:0x34454c, tire:0x252c30, steel:0x99a7ab, pearl:0xf4eee2,
  teal:0x318075, saffron:0xe0a350, amber:0xefbe6b, rust:0xa45348,
  beige:0xd8c4a4, clay:0xa56c53, shade:0x69734e, stem:0x856349
};

function tree(b,x,z,h){
  b.rod(P.stem,x,h*.27,z,.10,h*.54,.10);
  b.ball(P.grass,x,h*.71,z,h*.32,h*.32,h*.32);
  b.ball(0xa7b486,x+.19,h*.91,z-.11,h*.22,h*.20,h*.22);
}
function light(b,x,z){
  b.rod(P.ink,x,.69,z,.035,1.38,.035);
  b.ball(P.amber,x,1.35,z,.10,.10,.10);
}

// Keep the courtyard on the skyline while the shopping block owns the
// close view. No miniatures, text atlases or light layers from this range.
function distantCourt(b){
  const {box}=b;
  const steel=0x244854,brick=0xbc6946;
  box(P.turf,0,-.055,3.9,23.8,.14,20.6);
  box(P.warmPath,0,.033,-1.1,2.65,.045,14.9);
  box(P.warmPath,0,.038,-.6,17.5,.04,2);
  for(const a of [-1,1]){
    box(brick,2.027*a,1.12,-6.22,.38,2.24,.393);
    box(steel,a*covers.gate.offset,2.833,covers.gate.z,covers.gate.width,.162,covers.gate.depth,0,0,-a*.208);
    box(0x965331,.74*a,2.676,covers.gate.z,.957,.322,.157);
  }
  box(steel,0,2.306,-6.17,4.309,.463,.265);
  for(const room of campRooms){
    const {front,back,half,accent}=room,x=room.x-1,m=(front+back)/2,d=back-front;
    box(brick,x,1.566,m,half*2,3.132,d);
    box(P.glass,x,1.665,m,half*2+.03,1.535,d+.031);
    box(accent,x,2.969,m,half*2+.086,.176,d+.101);
    box(steel,x,1.15,front-.025,1.414,2.3,.097);
    box(accent,x,2.6,front-.124,2.653,.52,.25);
    for(let i=-3;i<3;i++){
      const a=i*half/3,q=(i+1)*half/3;
      const h=t=>3.223+1.375*(1-(t/half)**2),dy=h(q)-h(a);
      box(0x9ab7b6,x+(a+q)/2,(h(a)+h(q))/2,m,Math.hypot(q-a,dy)+.029,.184,d+.04,0,0,Math.atan2(dy,q-a));
      box(P.glassLight,x+(a+q)/2,(3.122+h((a+q)/2))/2,m,q-a,h((a+q)/2)-3.122,d);
    }
    for(const [u,v,h] of room.garden)b.ball(P.grass,x+u,h*.674,v,.742,h*.406,.713);
  }
  const [l,r,n,s]=post.booth.bounds,bx=(l+r)/2-1,bz=(n+s)/2-campOrigin;
  box(brick,bx,1.5,bz,r-l,3,s-n);
  box(P.glass,bx,1.61,bz,r-l+.031,1.217,s-n+.034);
  box(steel,bx,3.172,bz,r-l+.345,.26,s-n+.345);
  box(P.clay,0,2.34,covers.shelter.z,covers.shelter.width,.22,covers.shelter.depth);
}

function campus(b){
  b.box(P.turf,0,-.055,3.9,23.8,.14,20.6);
  b.box(P.warmPath,0,.033,-1.1,2.65,.045,14.9);
  b.box(P.warmPath,0,.038,-.60,17.5,.04,2.0);
  buildCourt(b,campRooms);
  for(const room of campRooms)buildCampRoom(b,room);
  // The shared rest shelter fits between the extended halls.
  for(const x of [-2.278,2.278])for(const z of [10.65,13.3])b.box(P.stem,x,1.14,z,.14,2.28,.14);
  b.box(P.clay,0,2.34,covers.shelter.z,covers.shelter.width,.22,covers.shelter.depth);
  b.box(P.beige,0,.045,11.95,5.04,.08,3.31);
  for(const x of [-1.435,1.435]) {
    b.box(P.stem,x,.45,12.26,1.61,.15,.43);
    b.box(P.shade,x,.21,12.26,1.35,.42,.31);
  }
  for(const [x,z,h] of courtTrees)tree(b,x,z,h);
  light(b,-1.74,-2.65);light(b,1.74,4.8);
}

export function buildTransport(place,b){
  if(place.id==='camp-visitor'){
    if(place.distant)distantCourt(b);else campus(b);
    return true;
  }
  return false;
}
