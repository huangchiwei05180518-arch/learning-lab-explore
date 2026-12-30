import {facingControl,inSight} from './fixtures.js';
import {contains} from './mall-plan.js';
import {airfield as site} from './sites.js';
import {airCounter,airBelt,airBoard,section,vehicles,landsideIndoor} from '../airport-landside.js?v=city-airport-landside-1';
import {aviationRoute} from '../aviation-walk.js?v=city-aviation-walk-2';
import {terminalBatches,terminalSheet} from './terminal-batches.js';
import {studio} from './studio.js';
import {workPoints} from './transport-studio.js';
import {concourse,firstStripeZ} from './air-hall.js';
import {roomAsset} from './interior-plan.js';
import {aviationWing,aviationTour} from './air-plan.js';
import {airPlan} from './air-zones.js';
import {displayAircraft,cabin} from './aircraft.js';
import {parkedCar,scooter,tug,trolley} from './ground-service.js';

const pi=Math.PI,half=pi/2;
const cart=vehicles.tug;
export const duty=[
  ...airCounter.ports,...airBoard.ports,...airBelt.ports,...section.ports,...airPlan.ports,
  ['kerb',-31,.14,57.8],['handoff',cart.x-.21,.301,cart.z-.87],
  ['stand',vehicles.plane.x-2.016,.142,vehicles.plane.z-3.563]
];
export function* build(list){
  yield* terminalBatches(list,airside(list));
}
function* airside(list){
  for(const draw of [concourse,cabin]){
    const s=studio(list);
    draw(s);s.finish(terminalSheet);
    yield;
  }
  list.push(displayAircraft().root);
  yield;
  list.push(parkedCar().root,scooter().root);
  yield;
  list.push(tug().root,trolley().root);
  workPoints(list,'air-duty',duty);
}
const controls=[
  [airCounter,'airDesk','領取示範票','放回示範票'],
  [airBelt,'airBelt','送行李上帶','重置行李'],
  [airBoard,'airBoard','核對班次','看全部班次'],
  [section,'cabinBin','收好手提行李','取出手提行李']
];
export function fixtureAt(place,values,slides){
  const local=site.locate(place);
  const {x,z,elevation}=local;
  if(elevation!==0)return null;
  const stop=airPlan.at(local,values,slides);
  if(stop)return stop;
  const control=facingControl(controls,local);
  if(control&&(control[0]!=='airBelt'||inSight(local,airBelt.position)))return control;
  if(Math.abs(x-cart.x)<2.13&&z>cart.z+.664&&z<cart.z+2.728)return ['tug','確認拖車連接','放開連接'];
  return null;
}

// The same camera, ground, roof and plane stay in the scene. Passenger
// devices load on the final approach. Only the inside can use them.
const displays=roomAsset('./air-gallery.js');
const hall=roomAsset('./air-interior.js'),garden=roomAsset('./cloud-garden.js'),
  fittings=roomAsset('./finishes.js'),people=roomAsset('./people.js');
const [left,right]=site.door,sill=site.envelope[2];
export const interior={
  name:'航廈內部',
  // A straight approach has fewer frames to prepare the hall. Only extend
  // the door's own lane to the first stripe. Keep angled approaches short.
  entries:[
    {left,right,sill,inward:1,reach:sill-firstStripeZ},
    {left:left-1.15,right:right+1.15,sill,inward:1,reach:1.72}
  ],
  contains:p=>p.elevation===0&&landsideIndoor(p.x,p.z),
  area:p=>{
    const {x,z}=site.locate(p);
    const e=site.gallery;
    if(aviationWing(e,x,z))return e.items.find(t=>z>=t.at&&z<t.end)?.work.name||e.flags;
    return airPlan.zones.find(r=>contains(x,z,r.bounds))?.name;
  },
  async load(){
    const [room,{cloudGarden},surfaces,staff,devices,wing]=await Promise.all([
      hall(),garden(),fittings(),people(),airPlan.renderer(),site.gallery&&displays()
    ]);
    function* inside(list){
      yield* room.arrange(list,devices,{cloudGarden,...surfaces,...staff});
      if(wing)yield* wing.aviationGallery(list,site.gallery);
    }
    return {fixtureAt,*build(list){yield* terminalBatches(list,inside(list));}};
  }
};
// Look between the two bays from the original spot outside arrivals.
const lot=[-38.37,62.362];
const centre=k=>(vehicles.car[k]+vehicles.scooter[k])/2;
const lotYaw=Math.atan2(lot[0]-centre('x'),lot[1]-centre('z'));
export const walks=[site.route({
  id:'aviation-terminal',
  near:({x,z})=>contains(x,z,site.approach)&&!aviationWing(site.gallery,x,z),
  observations:airPlan.observations,
  clearance:.073,
  via:[...aviationRoute,...airPlan.via,[-37.449,64.189],[-36.316,64.074],[-34.452,64.257],
    [-31.672,61.71],[-31.45,59.061],[-29.066,56.972],[section.position[0],56.814],
    section.position,[section.position[0],62.984],[-27.634,63.419],[-27.641,65.03],[-30.367,65.017],
    [-30.351,65.663],[-32.21,65.393],[-32.182,61.796],[-41.67,61.56]],
  stops:[
    ['走到等候框',...site.views.waiting],
    ['循箭頭到航廈',-35.194,61.525,2.243,.251],
    ['由正門進入',-37.451,64.22,2.831,.149],
    ['到服務台領票',...airCounter.views[0]],
    ['觀察行李輸送',...airBelt.views[0]],
    ['看航班看板',...airBoard.views[0]],
    ...airPlan.stops,
    ['坐席旁看窗外',...site.views.window],
    ['出正門到前庭',-37.445,61.844,-half,-.059],
    ['看展示車位',...lot,lotYaw,-.19],
    ['看客艙剖面',...section.views[0]],
    ['進入展示走道',...section.views[1]],
    ['看整架民航機',...section.views[2]],
    ['去行李拖車旁',cart.x-.917,cart.z+2.388,-.168,-.293],
    ['側看機翼和引擎',-31.498,68.033,-1.778,-.075],
    ['循橘線回步道',...site.entrances['aviation-terminal']]
  ]
}),...aviationTour(site)];
if(site.gallery){
  const main=walks[0],exit=walks[1].stops.at(-1);
  const resume=main.stops.findIndex(s=>s[0]==='坐席旁看窗外');
  // Free walking hands back to the concourse as soon as the visitor
  // clears the threshold, even when they keep to one side of the aisle.
  const [left,right,threshold]=site.gallery.link;
  const [,returnZ]=site.local(exit[1],exit[2]);
  const landing=[left,right,returnZ-.456,threshold];
  main.freeStep=(p,i)=>!i&&site.within(p.x,p.z,landing)?resume:i;
}
