import {roofWalk} from './rain-garden.js';
export {present} from './rain-garden.js';
import {greenSlope} from './slope-forms.js';
import {buildTeachingWing} from './teaching-cases.js';
import {withWing} from './teaching-wing.js';
import {gridHall as site} from './sites.js';
import {studio} from './studio.js';
import {contains} from './mall-plan.js';
import {inSight} from './fixtures.js';
import {workPoints} from './transport-studio.js';
import {galleryShell,faculty} from './gallery-shell.js';
import {powerHall,powerPlan as plan,powerBenches,briefing,powerStage,powerIndex} from '../power-hall.js?v=city-power-hall-1';
import {benchModel,selectedModel} from './power-models.js';

const pi=Math.PI,c=plan.x,z=plan.observationZ;
export const duty=[...powerBenches,briefing].flatMap(b=>b.ports).concat([
  ['lamp-mark',c,.12,z],['entry',c,.097,plan.front-.417]
]);
function marks(s){
  const {tube,box,ring}=s;
  tube(0x7c4028,[c,.104,z],[c,.122,z],.507,.507,24);
  ring(0xffc354,c,.133,z,.46,.016,pi/2);
  tube(0xffdd65,[c,.128,z+.062],[c,.139,z+.062],.196,.196,20);
  box(0xffdd65,c,.131,z-.159,.145,.018,.151);
  for(let i=0;i<3;i++)box(0xffeeb6,c,.145,z-.181-i*.057,.154,.008,.034);
  for(const [i,b] of powerBenches.entries()){
    const [u,v]=b.views[0];
    tube(0x814429,[u,.106,v],[u,.121,v],.273,.273,20);
    s.art('stop-'+i,u,.128,v,.341,.342,b.heading,70,70,(ctx,w,h)=>{
      ctx.fillStyle='#814429';ctx.fillRect(-3,-3,w+6,h+6);
      ctx.font='bold 55px sans-serif';ctx.fillStyle='#fff3c3';
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(i+1,w/2,h/2);
    },0x814429,-pi/2);
  }
}
export function* build(list){
  let s=studio(list);
  galleryShell(s,site,powerHall.name,powerBenches.concat(briefing));s.finish();yield;
  s=studio(list);
  greenSlope(s,site,true);s.finish();yield;
  s=studio(list);marks(s);faculty(s,briefing,true);s.finish();yield;
  yield* buildTeachingWing(list,site);
  yield* roofWalk(list,site.extension?.garden);
  for(const [i,b] of powerBenches.entries()){
    s=studio(list);benchModel(s,b,i,powerBenches.length);s.finish();yield;
  }
  workPoints(list,'grid-duty',duty);
}
export function display(list,{index}){
  const bench=powerBenches[index];
  if(!bench)return;
  const s=studio(list);selectedModel(s,bench,index);s.finish();
}
export function fixtureAt(place){
  const p=site.locate(place);
  if(!contains(p.x,p.z,site.enclosure))return null;
  if(briefing.within(p.x,p.z,[-.683,.637,.604,1.822])&&inSight(p,briefing.position,.8))
    return ['gridCall','確認交接單','放回交接單'];
  const i=powerIndex(place.x,place.z);
  if(i>=0&&inSight(p,powerBenches[i].position))
    return ['studyGrid/'+i,'看'+powerBenches[i].label+'展示'];
  if(powerStage(place.x,place.z)==='observation')return ['studyGrid','看電力展示'];
  return null;
}
const stop=i=>['到第 '+(i+1)+' 站・'+powerBenches[i].label,...powerBenches[i].views[0]];
const course=powerBenches.flatMap((b,i)=>b.id==='substation'?[['看展示臺交接',...briefing.views[0]],stop(i)]:[stop(i)]);
export const walks=[withWing(site,{
  id:'power-hall',clearance:.064,lessonStops:powerBenches.map((_,i)=>course.findIndex(s=>s[0]===stop(i)[0])+2),near:({x,z})=>contains(x,z,site.approach),
  via:[[c,44.821],[c,46.063],[c,z],[c,48.362],[6.444,47.314],[3.967,47.314]],
  stops:[
    ['從正門進展示廳',c,45.982,pi,-.289],
    ['走到燈形標記',c,z,Math.atan2(c-powerBenches[0].position[0],z-powerBenches[0].position[1]),-.112],
    ...course,
    ['循金黃線回街道',c,46.451,0,-.16],['回望教學站',...site.entrances['power-hall']]
  ]
})];
