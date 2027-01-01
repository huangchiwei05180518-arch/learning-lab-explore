import {gardenWalk} from './health-garden.js';
import {clinicRoute} from './health-plan.js';
import {clinic as site} from './sites.js';
import {contains} from './mall-plan.js';
import {facingControl,inSight} from './fixtures.js';
import {clinicDesk,torso,bed,imaging,wash,clinicSeats,chair,clinicPoints,healthFocus} from '../hospital-lobby.js?v=city-hospital-lobby-1';
import {workPoints} from './transport-studio.js';
import {terminalBatches,terminalSheet} from './terminal-batches.js';
import {studio} from './studio.js';
import {caseTags} from './civic-landmarks/care-plan.js';
import {roomAsset} from './interior-plan.js';
import {hospitalPlan as plan} from './civic-landmarks/hospital-plan.js';
import {units} from './civic-landmarks/hospital-units.js';
import {passageFrame,positionDoors} from './civic-landmarks/hospital-threshold.js';
import {carePavilion} from './civic-landmarks/clinic.js';

export const duty=[
  ...clinicPoints.flatMap(device=>device.ports),
  ['drop-off',.87,.171,3.467],['dispatch-lane',-1.536,.146,1.943]
];
export function* build(list){
  yield* terminalBatches(list,pavilion(list));
}
function* pavilion(list){
  const s=studio(list);
  carePavilion(s);
  s.finish(terminalSheet);
  yield;
  yield* gardenWalk(list,site);
  workPoints(list,'clinic-duty',duty);
}
// Sample both doors and the tight turn from the chair to the bed.
export const frameLimit=(place,guided)=>passageFrame(site,place,guided);
export const interior={
  name:'教學醫院衛教大廳',positionDoors,
  load:roomAsset('./civic-landmarks/hospital-inside.js'),
  entries:[...(plan.services?[{left:plan.services.door.lock[0],right:plan.services.door.lock[1],
    sill:plan.outer,inward:-1,reach:3.015}]:[]),...(plan.gardenDoor?[{left:-plan.gardenDoor.gap,right:plan.gardenDoor.gap,
    sill:plan.gardenDoor.outer,inward:1,reach:3.947}]:[]),
    // A trip to the west door crosses the apron at a slight angle.
    // Leave that strip clear of the main door's preload volume.
    {left:-plan.entry,right:plan.entry,sill:plan.outer,inward:-1,
      reach:site.entrances.hospital[1]-plan.outer-.24}],
  contains(p){
    const {x,z}=site.locate(p);
    return !p.elevation&&(contains(x,z,plan.lock)||!!plan.space(x,z)||
      (plan.services&&contains(x,z,plan.services.door.lock))||
      (plan.gardenDoor&&Math.abs(x)<plan.gardenDoor.gap&&z>=plan.gardenDoor.outer&&z<plan.site.gallery.room.bounds[2]));
  }
};
const study=['studyBody','操作人體模型'];
const controls=[
  [clinicDesk,'checkIn','報到取 '+caseTags.queue,'收回 '+caseTags.queue+' 號碼單'],
  [bed,'tracing','看監視器示範','收起示範'],
  [imaging,'film','點亮觀片燈箱','關閉燈箱'],
  [wash,'soap','按壓洗手乳','沖淨泡沫'],
  [chair,'wheelchair','展開腳踏板','收合腳踏板'],
  [torso,...study]
];
export function fixtureAt(place){
  const bench=healthFocus(place);
  if(bench)return [bench.input,...bench.control];
  const local=site.locate(place);
  if(!contains(local.x,local.z,site.approach))return null;
  const nearby=controls.filter(([d])=>inSight(local,d.position));
  const direct=facingControl(nearby,local);
  if(direct)return direct;
  // The doorway has a preview shortcut, not an interaction through a wall.
  return Math.abs(local.x)<site.door[1]&&local.z>-.992&&
    inSight(local,[0,site.enclosure[2]],.81)?['studyBody','預覽人體模型']:null;
}
export const walks=[clinicRoute(site,{
  backAt:['走回醫院正門',...site.pose(site.entrances.hospital)],
  id:'hospital',near:({x,z})=>contains(x,z,site.approach)||
    !!site.annexes?.some(r=>contains(x,z,r)),
  observations:new Map([
    ...(!site.gallery?[['沿青綠線進大廳','人體模型在大廳中央。']]:[]),
    ['從街上回望大廳','兩道自動門依序關閉，從街道看不見室內的病床和衛教站。'],
    ...units.map(({room})=>[room.caption,room.note])
  ]),
  via:[...units.flatMap(({room})=>room.via),...plan.via],
  stops:[
    ['退到街邊看正門',.108,5.482,.022,.149],
    ['沿青綠線進大廳',0,-.515,0,.017],
    ['走到報到櫃台',...clinicDesk.views[0]],
    ['看候診區與叫號',...clinicSeats.views[0]],
    ['到輪椅停放處',...chair.views[0]],
    ['進診間看病床',...bed.views[0]],
    ['近看床邊監視器',...bed.views[1]],
    ['到觀片台',...imaging.views[0]],
    ['觀察洗手台',...wash.views[0]],
    ['從側面看人體',...torso.views[1]],
    ['正面看人體模型',...torso.views[0]],
    ...units.map(unit=>unit.stop),
    ['循金黃箭頭出門',0,-1.277,Math.PI,-.208],
    ['從街上回望大廳',...site.entrances.hospital]
  ]
},healthFocus)];
