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
import {waferStations,waferStationById,waferStationAt,staffDesk,gownRack,monitor,waferStop,vestibule,inShower} from './wafer-plan.js';
import {gownNote} from './wafer-collection.js';
import {buildLocker} from './wafer-locker.js';

import {hoistPort,filterCeiling,changeRoom,monitorBase,renderReadout} from './wafer-plant.js';

const benches=waferStations.map(t=>t.bench).concat(staffDesk);
const c=waferPlan.x,n=site.front,pi=Math.PI;
export const duty=benches.flatMap(t=>t.ports).concat([
  ['entry',c,.106,n-.442],['overhead',...hoistPort],['air',c,1.61,(vestibule.outer+vestibule.clean)/2],
  ['yield',monitor.position[0],1.61,monitor.position[1]]
]);
export function* build(list){
  let s=studio(list);
  galleryShell(s,site,waferHall.name,benches,filterCeiling);s.finish();yield;
  s=studio(list);cleanProfile(s,site,true);buildLocker(s,gownRack);s.finish();yield;
  s=studio(list);
  changeRoom(s,site);monitorBase(s);s.finish();yield;
  s=studio(list);faculty(s,staffDesk,false);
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
  if(token.phase==='qualified'||token.qc){
    const readout=studio(list,0,0,0,45);renderReadout(readout,token.workId,token.qc);readout.finish();
  }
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

export function fixtureAt(place,values,slides){
  const p=site.locate(place);
  if(gownRack.reach('take',p.x,p.z)&&inSight(p,gownRack.position))
    return [gownRack.id,'穿上無塵衣','已穿好・放回衣櫃'];
  if(!contains(p.x,p.z,site.enclosure))return null;
  if(inShower(p.x,p.z)){
    if(slides?.has('waferAir'))return ['waferAir','風淋中','風淋中'];
    if(!values?.get('waferGown'))return ['studyDress','先去穿無塵衣'];
    if(!values.get('waferAir'))return ['waferAir','啟動風淋'];
    return null;
  }
  if(monitor.reach('read',p.x,p.z)&&inSight(p,monitor.position,.55))
    return ['studyYield','操作良率監控台'];
  if(staffDesk.within(p.x,p.z,[-.822,.752,.563,1.98])&&inSight(p,staffDesk.position,.58)){
    if(values?.get('waferResult'))return ['studyHandover',values.get('waferCall')?'重看交班紀錄':'回想並交班'];
    return ['waferCall','確認交接單','放回交接單'];
  }
  const t=waferStationById.get(waferStationAt(place.x,place.z));
  if(!t||!inSight(p,t.bench.position,.46))return null;
  if(t.id==='load'&&values){
    if(!values.get('waferGown')||!values.get('waferAir'))return ['studyDress',values.get('waferGown')?'先去風淋':'先去穿無塵衣'];
    if(!values.get('waferBox')||slides?.has('waferBox'))return ['waferBox','叫送晶圓盒','晶圓盒進站中'];
  }
  return ['studyWafer','操作 '+t.i+'・'+t.name];
}
const {outer,clean,bypass,office}=vestibule;
const mid=([a,b])=>(a+b)/2;
const change='進更衣室穿無塵衣',air='進風淋室',qc='進良率監控室';
const steps=[
  [change,...gownRack.views[0]],[air,c,outer+.414,pi+.574,-.045],
  ...waferStations.map(t=>['到 '+t.i+'・'+t.name,...t.bench.views[0]]),
  [qc,...monitor.views[0]],['看交接臺',...staffDesk.views[0]],
  ['循金黃線出館',c,n+1.175,0,-.083],
  ['從街上回望正門',...site.entrances['wafer-hall']]
];
export const walks=[withWing(site,{
  observations:new Map([[change,gownNote],
    [air,'觀察噴嘴吹落微粒，等門升起再去進料。'],[qc,'用終測後的批號做良率挑戰，留意合格顆數。'],
    [steps[waferStop.load][0],'吊具送達後按「操作」，從進料開始。']]),
  id:'wafer-hall',clearance:.064,lessonStops:waferStations.map(t=>waferStop.load+t.i-1),
  near:({x,z})=>contains(x,z,site.approach),
  freeStep(place,step,guided){
    const {x,z}=site.locate(place);
    if(inShower(x,z))return waferStop.load;
    if(step===waferStop.load&&waferStationAt(place.x,place.z)==='load')return step+1;
    if(!guided&&gownRack.reach('take',x,z))return waferStop.air;
    if(!guided&&monitor.reach('read',x,z))return waferStop.desk;
    return step;
  },
  via:[[c,n-.691],[c,n+.64],[c,outer-.42],[c,clean+.572],[c,site.back-3.303],[c,site.back-.835],
    ...waferStations.map(t=>[t.ax,t.az]),
    ...[outer-.529,(outer+clean)/2,clean+.41,clean+1.507].map(z=>[mid(bypass),z]),
    ...[clean+.715,clean-.409,clean-1.309].map(z=>[mid(office),z])],
  stops:steps
})];
