import {busLine as line,stationSite} from './sites.js';
import {studio} from './studio.js';
import {workPoints} from './transport-studio.js';
import {inSight} from './fixtures.js';
import {stops,dutyDesk} from './shuttle-plan.js';
import {shuttleStopAt} from '../shuttle.js?v=city-shuttle-1';
import {dispatch,restArea,stopFurniture} from './shuttle-stop.js';
import {makeShuttle} from './shuttle-coach.js';

export const duty=stops.flatMap(p=>[
  ...p.parts.flatMap(item=>item.ports),
  [p.id+'-wait',p.u,p.y+.017,p.v],[p.id+'-bay',p.car[0],p.y,p.car[1]]
]);
export function* build(list){
  const rest=studio(list,0,0,0,44);
  restArea(rest);
  rest.finish();yield;
  for(const stop of stops){
    const kit=studio(list,0,0,0,44);
    stopFurniture(kit,stop);
    if(stop.i===0)dispatch(kit);
    kit.finish();yield;
  }
  list.push(makeShuttle());
  workPoints(list,'shuttle-duty',duty);
}

export function present(group,shuttle){
  group.getObjectByName('teaching-shuttle').rig.sync(shuttle);
}

const controls=[
  [dutyDesk,'核對行車單','放回行車單'],
  ...stops.flatMap(p=>[[p.map,p.i===2?'找起站':'找下一站','看本站'],[p.pole,'點亮站牌','關閉站燈']])
];
export function fixtureAt(place){
  if(shuttleStopAt(place.x,place.z)>=0)return null;
  const local=line.locate(place);
  let best=.68,answer=null;
  for(const [item,...copy] of controls){
    const reach=item===dutyDesk?1.16:.867;
    if(!item.within(local.x,local.z,[-reach,reach,.297,2.61])||!inSight(local,item.position,.696))continue;
    const [x,z]=item.position;
    const dx=local.x-x,dz=local.z-z;
    const score=(dx*Math.sin(local.yaw)+dz*Math.cos(local.yaw))/Math.hypot(dx,dz);
    if(score>best){answer=[item.id,...copy];best=score;}
  }
  return answer;
}

const half=Math.PI/2;
export const walks=stops.map(p=>{
  const {id,i,u,v,map,pole}=p;
  const points=[
    ['看接駁路線',...map.views[0]],
    ['試站牌燈',...pole.views[0]]
  ];
  if(i===0)points.push(['到橘色地標',...line.entrances['shuttle-old']]);
  if(i===1)points.push(['到橘色地標',u,v,half,-.18]);
  if(i===0)points.unshift(['進休息棚',-48.833,48.369,Math.PI,-.141],
    ['到接駁值班臺',...dutyDesk.views[0]]);
  const back=stationSite.world(3.69,7.12);
  const last=[['回車站前',...line.local(...back),.728+stationSite.heading-line.heading,.246],
    ['走回中央廣場',-6.8,7.6,.156,.015],
    ['往購物中心',-12,41.991,0,.152]][i];
  const via=[
    [[-48.83,47.636],[-48.833,44.066],[-48.41,43.649],[-50.013,43.868],[u,v],[-47.537,43.855],[-51.14,43.871],...stationSite.link.slice(1).map(p=>line.local(...stationSite.world(...p))) ],
    [[-18,11.51],[-17.12,11.245],[-15.641,11.162],[-10.824,10.754],[-7.976,10.683]],
    [[-11.957,43.55],[-10.451,43.55],[-10.081,43.239]]
  ][i];
  return line.route({
    id:'shuttle-'+id,start:[...line.world(u,v),0],clearance:.048,via,stops:[...points,last],
    near:({x,z})=>{
      const [l,r,n,f]=line.zones[i];
      return x>=l&&x<=r&&z>=n&&z<=f;
    }
  });
});
