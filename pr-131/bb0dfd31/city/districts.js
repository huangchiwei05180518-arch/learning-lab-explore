import {northGround,westGround} from './architecture/z01-ground.js';
import {apronAt} from './architecture/priority-lane.js';
import {gardenBlocked,gardenEntry} from './architecture/farm-plan.js';
import {campusPlaces,atCampus} from './architecture/learning-plan.js';
import {mall,civic,marketSite,airfield,clinic,farm,healthLane} from './architecture/sites.js';
import {civicOutsideBlocked} from './architecture/civic-plan.js';
import {fireStreet} from './architecture/fire-plan.js';
import {fireLookoutAt} from './fire-lookout.js?v=island-streets-1';
import {hospitalLobby,hospitalBlocked} from './hospital-lobby.js?v=city-hospital-lobby-1';
import {readingAt} from './campus-reading.js?v=city-campus-reading-1-sign-1';
import {campWalkDecision,campIndoorAt,atPost} from './camp-exhibition.js?v=city-camp-indoors-1';
import {courtBlocked} from './rain-court.js?v=city-rain-court-1';
import {marketBlocked} from './neighborhood-market.js?v=city-neighborhood-market-1';
import {forecourtRestBlocked} from './forecourt-rest.js?v=city-forecourt-rest-1';
import {serviceObstacle} from './passenger-service.js?v=city-passenger-service-1';
import {landsideDecision} from './airport-landside.js?v=city-airport-landside-1';
import {powerHall,powerNearby,powerWalkDecision} from './power-hall.js?v=city-power-hall-1';
import {waferHall,waferNearby,waferWalkDecision} from './wafer-hall.js?v=v322-three-way-1';
import {passengerPier,pierNearby} from './passenger-pier.js?v=city-passenger-service-1';
import {surfaceMetroAt,stairAt} from './architecture/metro-plan.js';
import {metroStations} from './metro.js';
import {curbs,shuttleStopAt} from './shuttle.js?v=city-shuttle-1';
import {islandStation,sportsStation,atSportsStation,stationWalkDecision,stationZoneAt} from './island-station.js';
import {pictureFloor} from './architecture/mall-plan.js';
import {mallRoomAt,mallRoomById,mallWalkDecision} from './mall-layout.js';
import {transportPlaces,transportLinks,transportSolids} from './transport-districts.js?v=city-airport-landside-1-public-interiors-1';
import {civicPlaces,canWalkCivic} from './civic-district.js?v=island-streets-1';
import {civicRoomById,civicRoomWalkDecision} from './civic-rooms.js?v=island-streets-1';
import {OBSERVATIONS, SCENES} from '../ecology-profile-data.js';
import {canWalkLandscape,habitatTrails,walkingHeight} from './terrain.js?v=city-seabed-2';

// Look along the marked path from this trailhead. At the last turn
// (no uphill continuation) face the vegetation just beyond the path.
function trailView(x,z){
  let yaw=0;
  for(const route of habitatTrails){
    const i=route.findIndex(([a,b],k)=>route[k+1]?.[1]<z&&Math.hypot(x-a,z-b)<=2);
    if(i<0)continue;
    const [a,b]=route[i+1];
    yaw=Math.atan2(x-a,z-b);
    break;
  }
  const rise=walkingHeight(x-5*Math.sin(yaw),z-5*Math.cos(yaw))-walkingHeight(x,z);
  return [x,z,yaw,Math.atan2(rise-.6,5)];
}

const habitatLayout = [
  ['estuary','河口',65,19,'estuary',[61,26,-.24,-.16]], ['coast','岩岸潮間帶',104,26,'rock',[102,30,-.685,-.29]],
  ['nearshore','近岸淺海',123,43,'reef',[117,43,-Math.PI/2,-.18]],
  ['ocean','海面到深海',146,43,'ocean',[138,43,-Math.PI/2,-.24]],
  ['freshwater','溪流',55,-36,'stream',[52,-29,-.25,-.25]], ['lake','湖泊與池塘',82,-23,'lake'],
  ['dune','草坡與沙丘',95,5,'dune'], ['forest','森林',35,-39,'mixed'],
  ['broadleaf','闊葉林',34,-18,'broadleaf'], ['mixed','針闊混合林',40,-62,'mixed'],
  ['conifer','冷杉林',54,-81,'conifer',[54,-74,.22,.11]], ['alpine','高山',51,-103,'alpine',[55,-99,.8,.74]],
  ['grass','箭竹草坡',69,-91,'grass'], ['ridge','岩稜',36,-99,'ridge']
];
const bands = [
  ['rong','榕楠林帶','broadleaf',26,-26], ['nan-oak','楠櫧／櫟林帶','broadleaf',27,-48],
  ['mixed','針闊混合林帶','mixed',29,-66], ['tsuga','鐵杉雲杉林帶','conifer',31,-81],
  ['fir','冷杉林帶','conifer',45,-91], ['alpine','高山植群','alpine',60,-114]
];

const habitats = habitatLayout.map(([key,name,x,z,terrain,entry]) => {
  const id = 'ecosystem-' + key;
  const scene = SCENES.find(item => item.id === id);
  return {id, name, x, z, terrain, kind:'ecology', summary:scene.summary,
    observations:OBSERVATIONS.filter(item => item.scene === id), neighbors:scene.next ?? [],
    parent:scene.parent, entry:entry||(key==='forest'?trailView(x,z+7):[x,z+7,0,-.2])};
});
const mountain = bands.map(([key,name,terrain,x,z]) => {
  return {id:'mountain-band-'+key,name,x,z,terrain,kind:'ecology',band:true,
    observations:[], entry:trailView(x,z+5)};
});
import {moonDeck,deckDecision} from './architecture/sky-plan.js';
import {skyDeck,spaceCentre} from './architecture/sites.js';
import {portDecision} from './architecture/port-plan.js';
export {moonDeck};
const landmarks = [
  {id:'hospital', name:'教學醫院', kind:'human', x:hospitalLobby.x,z:hospitalLobby.z, entry:hospitalLobby.entry,
    summary:'正門左側報到，直走到衛教操作區看人體模型，跟著血液或食物走一趟。'},
  {id:'observatory', name:'觀月台', kind:'space', x:moonDeck.x,z:moonDeck.z, entry:moonDeck.entry,
    summary:'從西側步道走上觀月台，沿金色子午線朝北或朝南。也能從望遠鏡飛到地月軌道和太陽系。'},
  {id:'spaceport',name:'太空中心',kind:'flight',districtGroup:'航太探索',
    x:spaceCentre.position[0],z:spaceCentre.position[1],radius:0,entry:spaceCentre.pose(spaceCentre.entrances.spaceport),
    summary:'從任務大廳穿過發射場，搭登艙電梯。飛越 100 公里的卡門線，在約 400 公里高的太空站回望地球。'},
  {id:'garden', name:'番茄田', kind:'agriculture', x:farm.position[0],z:farm.position[1], entry:gardenEntry,
    summary:'從番茄葉上的線索，閱讀田間管理和蔬果清洗。'}
];

export const districts = [...habitats, ...mountain, ...landmarks.map(place=>({...place,observations:[]})), ...civicPlaces, ...transportPlaces.map(place=>({...place,observations:[]})),islandStation,sportsStation,...metroStations,...curbs,...campusPlaces,passengerPier,waferHall,powerHall];
export const districtById = new Map(districts.map(place => [place.id,place]));
export const featuredDistricts = ['ecosystem-estuary','hospital','observatory','garden'];

export function districtAt(x,z,elevation=0) {
  if(elevation===0&&skyDeck.within(x,z,skyDeck.lane))return districtById.get('observatory');
  if(elevation===0&&spaceCentre.within(x,z,spaceCentre.approach))return districtById.get('spaceport');
  if(elevation===0&&(campIndoorAt(x,z)||atPost(x,z)))return districtById.get('camp-visitor');
  // The public approach remains a city walkway until the shelf deck.
  const nook=elevation===0&&readingAt(x,z);
  if(nook==='read'||nook==='shelves')return districtById.get('library');
  const campus=atCampus(x,z);if(campus)return districtById.get(campus.id);
  const curb=shuttleStopAt(x,z);if(curb>=0)return curbs[curb];
  // Only the lookout's reading strip belongs to the firehouse. The
  // shared pavement and the route from the police door stay unchanged.
  if(elevation===0&&fireLookoutAt(x,z)==='observe')return districtById.get('fire-station');
  if(civic.within(x,z,civic.approach))return districtById.get('police-station');
  if(elevation===0&&(marketSite.within(x,z,marketSite.approach)||
      mall.within(x,z,mall.shopLanding)))return districtById.get('clothing-shop');
  if(atSportsStation(x,z))return sportsStation;
  if(stationZoneAt(x,z))return islandStation;
  if(fireStreet(x,z,elevation))return districtById.get('fire-station');
  if(clinic.within(x,z,clinic.approach))return districtById.get('hospital');
  if(farm.within(x,z,farm.approach))return districtById.get('garden');
  if(pierNearby(x,z))return passengerPier;
  const stairs=stairAt(x,z);if(stairs)return districtById.get(stairs.id);
  const station=metroStations.find(s=>Math.hypot(x-s.entry[0],z-s.entry[1])<2.5);
  if(station)return station;
  if(airfield.within(x,z,airfield.approach)||airfield.gallery&&
    (airfield.within(x,z,airfield.gallery.link)||airfield.within(x,z,airfield.gallery.hall)))
    return districtById.get('aviation-terminal');
  if(waferNearby(x,z))return waferHall;
  if(powerNearby(x,z))return powerHall;
  // The centre street entrance belongs to the mall. The public cinema
  // marker still starts on the cross street, at the foot of the stairs.
  if(mall.within(x,z,mall.approach)){
    const [u,v]=mall.local(x,z);
    if(elevation===0&&u>=-5.7&&u<=1.7&&v>=37.4)return districtById.get('shopping-centre');
    if(pictureFloor(u,v,elevation)||(elevation===2.55&&u>=-11.068&&u<=1.7&&v>=34.74))return districtById.get('cinema');
  }
  const indoors=mallRoomAt(x,z);
  // The shared corridor is part of the mall. At each shop door keep
  // observation and Return to entry linked to that shop's own map ID.
  if(indoors==='mall-passage'){
    const [u]=mall.local(x,z);
    for(const room of mallRoomById.values()){
      if(u>=room.left&&u<=room.right)return districtById.get(room.id);
    }
    return districtById.get('shopping-centre');
  }
  if(indoors)return districtById.get(indoors);
  let active,distance=Infinity;
  for(const place of districts){
    // A path directly above a B1 platform is a street. A visitor needs
    // to reach the gate or descend before it counts as a station visit.
    if(campusPlaces.includes(place)||(place.metro&&elevation>=0)||place===passengerPier||place===waferHall||place===powerHall)continue;
    const d=Math.hypot(x-place.x,z-place.z);
    const radius=place.radius??(place.terrain==='ocean'?15:place.terrain==='reef'?12:place.band?6.5:place.kind==='ecology'?10:7.5);
    if(d<radius&&d<distance){active=place;distance=d;}
  }
  return active;
}

// The city models sit along the descent, using height above the local seabed.
const marineObservations={
  'nearshore-stony-coral':[122,41.2,.05], 'nearshore-coral':[125,45.1,.05],
  'nearshore-diadema':[128,41.6,.05], 'nearshore-sergeant':[130,44.4,1.2],
  'ocean-diatom':[139,40.8,6.1], 'ocean-copepod':[141,44.7,7],
  'ocean-anglerfish':[145,41.5,2.4], 'ocean-tubeworm':[153,44.5,.06]
};

export function observationPosition(place, observation) {
  // Perch on the flat top of ridge rock 4; root the shrub on the lower rock 2.
  if(observation.id==='ridge-accentor'){
    const x=place.x,z=place.z-2.2;
    return [x,walkingHeight(x,z)+.7+.9*.850651-.006,z];
  }
  if(observation.id==='ridge-rhodo'){
    const x=place.x-3,z=place.z-.4;
    return [x,walkingHeight(x,z)+.7+.9*.850651-.14,z];
  }
  if(observation.id==='stream-salmon'){
    const x=place.x-.9,z=place.z+1.2;
    return [x,walkingHeight(x,z)+.08,z];
  }
  const marine=marineObservations[observation.id];
  if(marine){
    const [x,z,height]=marine;
    return [x,walkingHeight(x,z)+height,z];
  }
  const [x,y] = observation.at;
  const px=place.x+(x-.5)*12.2,pz=place.z+(y-.56)*7.8;
  return [px,walkingHeight(px,pz)+.08,pz];
}

export function layoutObservationPins(placements,width,height) {
  const shown=new Map(), occupied=[];
  const ordered=[...placements].sort((a,b)=>Number(b.featured)-Number(a.featured));
  for(const item of ordered){
    if(!item.inView)continue;
    const half=(item.label.length*12+16)/2;
    const x=Math.max(half+4,Math.min(width-half-4,item.x*width/100)),y=item.y*height/100;
    const box={left:x-half-3,right:x+half+3,top:y-33,bottom:y+5};
    if(occupied.some(other=>box.left<other.right&&box.right>other.left&&box.top<other.bottom&&box.bottom>other.top))continue;
    occupied.push(box);shown.set(item.id,{x,y});
  }
  return shown;
}

function canWalkTransport(x,z){
  return transportLinks.some(({points,halfWidth:w})=>points.slice(1).some(([b,d],i)=>{
    const [a,c]=points[i];
    return x>=Math.min(a,b)-w&&x<=Math.max(a,b)+w&&z>=Math.min(c,d)-w&&z<=Math.max(c,d)+w;
  })) || airfield.within(x,z)
    || (x>=-10.6&&x<=12.6&&z>=59&&z<=80.5);
}
// The nine boulders of ecosystem-alpine only, matching terrain() in district-world.
const alpine=habitats.find(p=>p.id==='ecosystem-alpine');
const alpineRocks=Array.from({length:9},(_,i)=>[alpine.x-6+i*1.5,alpine.z-4+i%3*1.8]);
export function canWalkExtended(x,z) {
  if(Math.abs(x-alpine.x)<8&&Math.abs(z-alpine.z+2.2)<3.5
    &&alpineRocks.some(([cx,cz])=>((x-cx)/1.84)**2+((z-cz)/1.64)**2<=1))return false;
  if(civicOutsideBlocked(x,z)||hospitalBlocked(x,z)||gardenBlocked(x,z)||courtBlocked(x,z)||marketBlocked(x,z)||serviceObstacle(x,z)||forecourtRestBlocked(x,z))return false;
  if(clinic.within(x,z)||farm.within(x,z)||healthLane.paths.some(p=>healthLane.within(x,z,p)))return true;
  const metro=surfaceMetroAt(x,z);if(metro!==null)return metro;
  const wafer=waferWalkDecision(x,z);if(wafer!==null)return wafer;
  const power=powerWalkDecision(x,z);if(power!==null)return power;
  const port=portDecision(x,z);if(port!==null)return port;
  const deck=deckDecision(x,z);if(deck!==null)return deck;
  const station=stationWalkDecision(x,z);
  if(station!==null)return station;
  const indoor=mallWalkDecision(x,z);
  if(indoor!==null)return indoor;
  const civicRoom=civicRoomWalkDecision(x,z);
  if(civicRoom!==null)return civicRoom;
  for(const place of civicPlaces){
    if(mallRoomById.has(place.id)||civicRoomById.has(place.id))continue;
    const [left,right,north,south]=place.footprint;
    if(x>left-.12 && x<right+.12 && z>north-.12 && z<south+.11
      && !(z>south-.88 && Math.abs(x-place.x)<place.accessGap))return false;
  }
  const camp=campWalkDecision(x,z);if(camp!==null)return camp;
  const airport=landsideDecision(x,z);if(airport!==null)return airport;
  for(const {bounds:[left,right,north,south],district} of transportSolids){
    if(district==='aviation-terminal')continue;
    if(x>left-.1&&x<right+.1&&z>north-.1&&z<south+.1)return false;
  }
  return northGround(x,z)||westGround(x,z)||!!apronAt(x,z)
    || canWalkTransport(x,z) || canWalkCivic(x,z) || canWalkLandscape(x,z)
    || (x>=-33 && x<=17 && z>=14 && z<=32)
    || (x>=-33 && x<=-15 && z>=1 && z<=14)
    || (z>=11.8 && z<=17 && Math.abs(x)<=17);
}
