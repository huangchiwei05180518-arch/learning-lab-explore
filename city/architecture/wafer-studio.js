import {cleanModel} from './clean-models.js';
import {cleanProfile} from './wafer-forms.js';
import {withWing} from './teaching-wing.js';
import {buildTeachingWing} from './teaching-cases.js';
import {waferLab as site} from './sites.js';
import {studio} from './studio.js';
import {contains} from './mall-plan.js';
import {inSight} from './fixtures.js';
import {workPoints} from './transport-studio.js';
import {galleryShell,faculty} from './gallery-shell.js';
import {machine} from './wafer-machines.js';
import {waferHall,waferPlan} from '../wafer-hall.js?v=v322-three-way-1';
import {buildWaferWorkpiece} from '../wafer-equipment.js?v=city-wafer-line-1-probe-compact-1';
import {waferStations,waferStationById,waferStationAt,staffDesk,gownRack} from './wafer-plan.js';
import {waferWorks} from './wafer-collection.js';
import {buildLocker} from './wafer-locker.js';

const benches=waferStations.map(t=>t.bench).concat(staffDesk);
const c=waferPlan.x,n=site.front,pi=Math.PI;
export const duty=benches.flatMap(t=>t.ports).concat([
  ['entry',c,.106,n-.442],['overhead',c-1.74,2.801,waferPlan.centerZ-.682]
]);
export function* build(list){
  let s=studio(list);
  galleryShell(s,site,waferHall.name,benches);s.finish();yield;
  s=studio(list);cleanProfile(s,site,true);buildLocker(s,gownRack);s.finish();yield;
  s=studio(list);
  faculty(s,staffDesk,false);
  s.sign(waferHall.name,c,site.extension?3.133:2.926,site.back-.252,2.37,.345,pi,'#183e54');
  for(const x of [c-1.603,c+1.603]){
    for(let j=0;j<5;j++)s.box(0x679da7,x,1.614,site.back-.232-.035*(j%2),.048,2.207,.077,0,0,(j-2)*.12);
  }
  s.finish();yield;
  yield* buildTeachingWing(list,site,cleanModel);
  for(let i=0;i<waferStations.length;i+=2){
    const table=studio(list);
    for(const row of waferStations.slice(i,i+2))machine(table,row);
    table.finish();yield;
  }
  workPoints(list,'wafer-duty',duty);
}
export function display(list,token){
  const station=waferStationById.get(token.station);
  if(!station)return;
  const s=studio(list);
  // Bake the travelling workpiece into one shared finish at arm's length.
  buildWaferWorkpiece({
    box:s.box,
    rod(c,x,y,z,r,h){s.tube(c,[x,y-h/2,z],[x,y+h/2,z],r,r,r>.1?32:8);}
  },token);
  const shade=token.phase.includes('reject')?0xeb793a:token.phase==='qualified'?0x85f79a:0xffd461;
  s.group(...station.bench.mount(),()=>{
    s.box(shade,0,.871,.546,.811,.031,.023);
    s.oval(shade,.417,2.736,-.38,.06,.058,.063);
  });
  s.finish();
}
export function fixtureAt(place){
  const p=site.locate(place);
  if(gownRack.reach('take',p.x,p.z)&&inSight(p,gownRack.position))
    return [gownRack.id,'穿上無塵衣','已穿好・放回衣櫃'];
  if(!contains(p.x,p.z,site.enclosure))return null;
  if(staffDesk.within(p.x,p.z,[-.575,.575,.563,1.784])&&inSight(p,staffDesk.position))
    return ['waferCall','確認交接單','放回交接單'];
  const t=waferStationById.get(waferStationAt(place.x,place.z));
  return t&&inSight(p,t.bench.position,.46)?['studyWafer','操作 '+t.i+'・'+t.name]:null;
}
const change='到門邊換無塵衣';
export const walks=[withWing(site,{
  observations:new Map([[change,waferWorks.find(w=>w.id==='gowns').note]]),
  id:'wafer-hall',clearance:.064,lessonStops:waferStations.map(t=>t.i),near:({x,z})=>contains(x,z,site.approach),
  via:[[c,n-.691],[c,n+.63],[c,47.427],[c,49.895],
    ...waferStations.map(t=>[t.ax,t.az]),[c+1.397,n+.831]],
  stops:[
    [change,...gownRack.views[0]],
    ...waferStations.map(t=>['到 '+t.i+'・'+t.name,...t.bench.views[0]]),
    ['看交接臺',...staffDesk.views[0]],
    ['循金黃線出館',c,n+1.535,0,-.183],
    ['從街上回望正門',...site.entrances['wafer-hall']]
  ]
})];
