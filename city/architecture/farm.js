import {farm as site} from './sites.js';
import {studio} from './studio.js';
import {contains} from './mall-plan.js';
import {facingControl,inSight} from './fixtures.js';
import {workPoints} from './transport-studio.js';
import {tables,nursery,dripper,rinsing,packing,centers,cartPose,trolleyHome,pickAt,lensAt} from './farm-plan.js';
import {shelter,plot,fruiting} from './greenhouse.js';
import {nurseryBench,irrigation,washBench,packBench,farmCart} from './garden-tools.js';

// The two greenhouse aisles turn sharply at the benches. Limit a slow
// frame to 27.2 cm at 2.72 m/s. Looking up from the low pipe while
// turning towards the wash bench also needs room to finish the tilt.
export const frameLimit=(_place,guided)=>guided ? .1 : undefined;

const half=Math.PI/2,aisle=(centers[2]-centers[1])/2;
const cart=trolleyHome;
export const duty=[
  ...tables.flatMap(t=>t.ports),['lens',lensAt.x-.51,1.594,lensAt.z],
  ['pick',pickAt.x-.35,1.256,pickAt.z],['load',cart.x,1.035,cart.z-.76],
  ['exit',cart.x,.136,3.741]
];
export function* build(list){
  for(const draw of [shelter,plot,...centers.map((_,i)=>s=>fruiting(s,i)),
                    nurseryBench,irrigation,washBench,packBench]){
    const s=studio(list);draw(s);s.finish();
    yield;
  }
  list.push(farmCart().root);
  workPoints(list,'farm-duty',duty);
}
const controls=[
  [nursery,'seedling','取出一株苗','放回苗盤'],
  [dripper,'drip','打開滴灌','關閉滴灌'],
  [rinsing,'rinse','開水清洗','關水'],
  [rinsing,'studyWash','讀蔬果清洗'],
  [packing,'pack','把番茄裝箱','放回分選臺']
];
const leaves=['studyLeaf','看番茄葉上的線索'];
export function fixtureAt(place){
  const p=site.locate(place),{x,z}=p;
  if(!contains(x,z,site.approach))return null;
  const station=facingControl(controls.filter(([unit])=>inSight(p,unit.position)),p);
  if(station)return station;
  if(Math.abs(x-cartPose.x)<1.37&&z>cartPose.z+.82&&z<cartPose.z+2.962&&inSight(p,[cartPose.x,cartPose.z]))
    return ['cartLight','開搬運車燈','關搬運車燈'];
  if(x>centers[1]&&x<centers[2]-.89&&Math.abs(z-1.112)<.718&&inSight(p,[centers[1]+.534,1.112]))
    return ['drip','看滴灌出水','關閉滴灌'];
  if(x<centers[1]&&x>centers[0]+.89){
    if(Math.abs(z-lensAt.z)<.702&&inSight(p,[lensAt.x-.48,lensAt.z]))return ['studyInsects','看田間的天敵'];
    if(Math.abs(z-pickAt.z)<.773&&inSight(p,[pickAt.x-.46,pickAt.z]))return ['harvest','摘一顆進籃','放回枝頭'];
  }
  if(z>2.47&&Math.abs(x)<3.87&&inSight(p,[centers[1],2]))return leaves;
  for(const cx of centers)if(Math.abs(x-cx)<1.982&&Math.abs(z)<2.57&&inSight(p,[cx,z]))return leaves;
  return null;
}
export const walks=[site.route({
  id:'garden',near:({x,z})=>contains(x,z,site.approach),
  via:[-aisle,aisle].flatMap(x=>[[x,3.388],[x,2.33],[x,-2.032],[x,-3.072]])
    .concat([[-3.811,-3.072],[3.845,-3.072],[cart.x,-3.072],[cart.x,1.817],[cart.x,3.377],[0,3.388]]),
  stops:[
    ['看整座番茄田',...site.views.rows],
    ['沿左側走道入棚',-aisle,3.41,0,-.09],
    ['到育苗臺',...nursery.views[0]],
    ['看滴灌設備',...dripper.views[0]],
    ['找葉片上的線索',-aisle,-1.989,half,-.151],
    ['到放大鏡旁',-aisle,lensAt.z,-half,-.131],
    ['看成熟的番茄',-aisle,pickAt.z,-half,-.31],
    ['從架間看水管',aisle,1.112,half,-.664],
    ['到清洗臺',...rinsing.views[0]],
    ['看清洗臺旁的圖卡',...rinsing.views[1]],
    ['到分選臺裝箱',...packing.views[0]],
    ['走到搬運車旁',cart.x,cart.z+2.722,0,-.211],
    ['回田間入口',...site.entrances.garden]
  ]
})];
