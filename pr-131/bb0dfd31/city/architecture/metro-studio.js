import {metroLine as line} from './sites.js';
import {platforms,subwayY as y} from './metro-plan.js';
import {metroStations,boardingAt} from '../metro.js';
import {inSight} from './fixtures.js';
import {studio} from './studio.js';
import {workPoints} from './transport-studio.js';
import {concourse,stationFurniture,platformSigns,gate,trackside} from './metro-stop.js';
import {trainModel} from './metro-train.js';

const half=Math.PI/2;
export const duty=platforms.flatMap(p=>[...p.fixtures.flatMap(b=>b.ports),
  [p.tag+'-wait',line.platformX,.145,p.z],[p.tag+'-threshold',20.14,.313,p.z],
  [p.tag+'-service',p.stair.entry[0],.125-y,p.stair.entry[1]]]);
export function* build(list){
  for(const [i,p] of platforms.entries()){
    let s=studio(list);
    concourse(s,p);
    gate(s,p,metroStations[i]);
    s.finish();yield;
    s=studio(list);
    stationFurniture(s,p,metroStations[i],metroStations[1-i]);
    s.finish();yield;
    s=studio(list);
    platformSigns(s,p,metroStations[i],metroStations[1-i]);
    s.finish();yield;
  }
  const landscape=studio(list);
  trackside(landscape);landscape.finish();yield;
  yield* trainModel(list);
  workPoints(list,'metro-duty',duty);
}

// The distant vehicle is hidden only once this independent, movable model
// is installed. Both views use the one teaching line's real-time state.
export function present(group,rail){
  const car=group.getObjectByName('metro-coach');
  car.rig.sync(rail);
  for(const panel of group.children){
    const {dock,slide,signal}=panel.userData;
    if(!dock)continue;
    const stopped=dock===rail.z;
    if(slide)panel.position.z=(stopped?rail.open:0)*slide;
    if(signal)panel.visible=signal===(stopped&&!rail.moving()?'here':rail.moving()?'moving':'away');
  }
}

const devices=[
  ['desk','確認站務交接','放回交接單'],
  ['ticket','取示範票','收回示範票'],
  ['reader','試刷票卡','取回票卡'],
  ['map','找下一站','看全線']
];
export function fixtureAt(place){
  if(place.elevation!==y||boardingAt(place.x,place.z,y))return null;
  const local=line.locate(place);
  for(const p of platforms){
    for(const [name,...labels] of devices){
      const b=p[name],range=name==='map'?2.696:2.371;
      if(b.within(local.x,local.z,[-1.348,1.348,.36,range])&&inSight(local,b.position,.755))
        return [b.id,...labels];
    }
  }
  return null;
}
export const walks=platforms.map(p=>{
  const {z,id,campus,approach,ticket,desk,reader,map,stair:s}=p;
  const start=[...s.point(s.top-.14),0],bottom=[...s.point(s.end+.122),y];
  const via=[start,bottom,...[15.56,16.697,17.503,17.881,line.platformX].map(x=>[x,z,y]),
    [15.55,z-1.01,y],[14.46,z,y],[17.45,z+1.5,y]];
  const stops=[
    ...(campus?[['過藍色校門',...s.point(s.top-.276),Math.PI,-.494]]:[]),
    [campus?'下樓進校園站':'下樓進站廳',campus?15.56:14.279,campus?z-1.832:z,campus?Math.PI:-half,-.051,y],
    ['到站務臺',...desk.views[0],y],['看售票機',...ticket.views[0],y],
    ['試感應讀卡機',...reader.views[0],y],['看路線圖',...map.views[0],y],
    ['到候車區',line.platformX,z,-half,.016,y],
    [campus?'往校園出口':'往街道出口',campus?15.577:15.069,z,campus?0:half,.186,y],
    [campus?'上樓回校園':'上樓回市政街',...line.entrances[id]]
  ];
  return line.route({id,via,stops,clearance:.055,
    freeStep(place,current){
      if(place.elevation!==y)return current===stops.length-1?current:current===1&&campus?1:0;
      if(boardingAt(place.x,place.z,y)?.id===id)return stops.length-2;
      if(!current)return campus?2:1;
      return current;
    },
    near:({x,z,elevation})=>{
      if(elevation===y)return x>=approach[0]-.15&&x<=line.track[0]&&Math.abs(z-p.z)<2.58;
      const d=s.axis?z:x;
      return d>=s.top-s.run-.47&&d<s.end&&Math.abs((s.axis?x:z)-s.at)<=s.half+.07;
    }
  });
});
