import {walkAreas} from './geography-data.js';
import {geoLandmarks,railStations} from '../knowledge-island/world/central-rail-geodata.js?v=landmark-catalog-2';
import {rideAt,tripDuration,mapScale,origin} from '../knowledge-island/world/rail-geography-route.js';

export const walkScale=.17;
export const walkRadius=1.48;
export const stationWalkOrigin={x:-63.4,z:46.8};
export const stationCourt={x:-56.5,z:49.1,yaw:0,pitch:0};
export const stationToLocal=(x,z)=>[stationWalkOrigin.x-x,stationWalkOrigin.z-z];
export function stationToCity(x,z,yaw){
  return {x:stationWalkOrigin.x-x,z:stationWalkOrigin.z-z,yaw:yaw-Math.PI,pitch:0};
}
export const explorationPlaces={
  'old-taichung-station':{area:'taichung',node:'court',name:'舊臺中車站',county:'B',district:'中區'},
  '3300':{area:'taichung',node:'platform',name:'現役臺中車站',county:'B',district:'中區'},
  '3360':{area:'changhua',node:'platform',name:'彰化車站',county:'N',district:'彰化市'},
  'changhua-roundhouse':{area:'changhua',node:'roundhouse',name:'彰化扇形車庫',county:'N',district:'彰化市'}
};
export const districtStops={
  taichung:[['concourse','臺中車站・站前廣場']],
  changhua:[['skybridge','人行天橋'],['green-corridor','後站綠廊'],['park','戶羽機關車園區']]
};
const labels={'old-taichung-station':'舊臺中車站',ntmofa:'國立臺灣美術館',gaomei:'高美濕地',
  'changhua-roundhouse':'彰化扇形車庫'};
export const atlasPlaces=[
  ...geoLandmarks.map(p=>({...p,name:labels[p.id],access:explorationPlaces[p.id]??null})),
  ...railStations.filter(s=>explorationPlaces[s.id]).map(s=>({...explorationPlaces[s.id],id:s.id,point:s.point,access:explorationPlaces[s.id]}))
];
const norm=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

export function makeNetwork(area){
  const {points,paths:streetPaths}=walkAreas[area];
  const base=points[area==='taichung'?'city':'platform'];
  const local=point=>[(point[0]-base[0])*walkScale,(point[1]-base[1])*walkScale];
  const global=point=>[point[0]/walkScale+base[0],point[1]/walkScale+base[1]];
  const nodes=Object.fromEntries(Object.entries(points).map(([id,p])=>[id,local(p)]));
  const paths=area==='taichung'?[[ 'court',...streetPaths[0]],...streetPaths.slice(1)]:streetPaths;
  if(area==='taichung')nodes.court=stationToLocal(stationCourt.x,stationCourt.z);
  const edges=paths.flatMap(path=>path.slice(1).map((b,index)=>{
    const a=path[index];
    return {a,b,length:norm(nodes[a],nodes[b])};
  }));

  function nearest(point){
    let best;
    for(const edge of edges){
      const [x,z]=nodes[edge.a],[endX,endZ]=nodes[edge.b];
      const dx=endX-x,dz=endZ-z;
      const t=Math.max(0,Math.min(1,((point[0]-x)*dx+(point[1]-z)*dz)/(edge.length**2)));
      const projected=[x+t*dx,z+t*dz],distance=norm(point,projected);
      if(!best||distance<best.distance)best={edge,projected,distance,t};
    }
    return best;
  }

  function route(point,target){
    if(!Object.hasOwn(nodes,target))return [];
    const {edge,projected,t}=nearest(point);
    const toVisit=new Set(Object.keys(nodes));
    const distance={[edge.a]:edge.length*t,[edge.b]:edge.length*(1-t)};
    const previous={};
    while(toVisit.size){
      const next=[...toVisit].reduce((a,b)=>(distance[b]??Infinity)<(distance[a]??Infinity)?b:a);
      if(!Number.isFinite(distance[next]))break;
      if(next===target){
        const result=[nodes[next]];
        for(let id=previous[next];id;id=previous[id])result.unshift(nodes[id]);
        return [point,projected,...result];
      }
      toVisit.delete(next);
      for(const e of edges){
        const neighbor=e.a===next?e.b:e.b===next?e.a:null;
        if(!toVisit.has(neighbor))continue;
        const candidate=distance[next]+e.length;
        if(candidate<(distance[neighbor]??Infinity)){
          distance[neighbor]=candidate;
          previous[neighbor]=next;
        }
      }
    }
    return [];
  }
  return {nodes,edges,paths,global,local,nearest,route,canWalk:p=>nearest(p).distance<=walkRadius};
}

export const networks=Object.fromEntries(Object.keys(walkAreas).map(area=>[area,makeNetwork(area)]));

export function stationWalkingArea(x,z){
  return x>=-101&&x<=-52&&z>=41&&z<=56&&networks.taichung.canWalk(stationToLocal(x,z));
}

export function taichungStationStage(x,z){
  const local=stationToLocal(x,z), network=networks.taichung;
  if(norm(local,network.nodes.platform)<=1.85)return 'platform';
  if(x<stationWalkOrigin.x&&stationWalkingArea(x,z))return 'approach';
  return '';
}

export function taichungMapArea(x,z){
  return x>=-67.6&&x<=-48.4&&z>=40.4&&z<=58.25||stationWalkingArea(x,z);
}

export function transferPoint(area,dest){
  const place=explorationPlaces[dest];
  return !place?null:place.area===area?place.node:'platform';
}

export function trainAt(seconds,from){
  const reverse=from==='changhua';
  const time=Math.min(tripDuration,Math.max(0,seconds));
  const ride=rideAt(reverse?tripDuration-time:time);
  const end=time>=tripDuration;
  const station=railStations[ride.station];
  const next=reverse&&!ride.stopped?station:railStations[ride.next];
  return {...ride,end,next,station,yaw:ride.yaw+(reverse?Math.PI:0),
    global:[ride.x/mapScale+origin.x,ride.z/mapScale+origin.z]};
}

export function bearing(from,to){
  const angle=Math.atan2(to[0]-from[0],from[1]-to[1])*180/Math.PI;
  return (angle+360)%360;
}

export function restoreJourney(value){
  if(!value||!Object.hasOwn(networks,value.area)||!['walk','ride','arrived'].includes(value.mode))return null;
  if(![value.x,value.z,value.yaw,value.seconds].every(Number.isFinite))return null;
  const network=networks[value.area];
  if(!network.canWalk([value.x,value.z])){
    const pose=stationToCity(value.x,value.z,value.yaw);
    if(value.area!=='taichung'||value.mode!=='walk'||!taichungMapArea(pose.x,pose.z))return null;
  }
  const destination=Object.hasOwn(explorationPlaces,value.destination)?value.destination:'';
  return {...value,destination,seconds:Math.max(0,Math.min(tripDuration,value.seconds)),showRoute:!!value.showRoute,mapOpen:!!value.mapOpen};
}
