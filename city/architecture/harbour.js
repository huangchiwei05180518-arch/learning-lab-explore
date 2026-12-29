import {facingControl} from './fixtures.js';
import {contains} from './mall-plan.js';
import {harbour as site} from './sites.js';
import {studio} from './studio.js';
import {workPoints} from './transport-studio.js';
import {ferryCounter,passageChart,helm} from '../passenger-service.js?v=city-passenger-service-1';
import {pierPlane as p,pierHeight} from '../passenger-pier.js?v=city-passenger-service-1';
import {pierDeck,portico,passageDesk,bridge} from './pier-deck.js';
import {passengerFerry} from './ferry.js';
import {portVerge} from './port-verge.js';
import {cycleRack} from './cycle-rack.js';

const half=Math.PI/2;
const level=(x,z=p.z)=>pierHeight(...site.world(x,z));
const deck=(x,yaw,pitch)=>[x,p.z,yaw,pitch,level(x)];
const point=x=>[x,p.z,level(x)];
export const duty=[
  ...ferryCounter.ports,...passageChart.ports,...helm.ports,
  ['meeting',94.145,.155,p.z],['ramp',p.foot,.49,p.z],['berth',116,p.deckY,p.z-.83]
];
export function* build(list){
  for(const draw of [pierDeck,portico,passageDesk,bridge]){
    const s=studio(list);
    draw(s);s.finish();
    yield;
  }
  portVerge(list,true);
  yield;
  cycleRack(list);
  yield;
  list.push(passengerFerry().root);
  workPoints(list,'port-duty',duty);
}

const controls=[
  [ferryCounter,'ferryTicket','取候船號碼','放回號碼'],
  [passageChart,'ferryMap','找候船位置','收起動線'],
  [helm,'rudder','轉動示範舵輪','回正舵輪']
];
export function fixtureAt(place){
  const local=site.locate(place);
  const {x,z}=local;
  const control=facingControl(controls,local);
  if(control)return control;
  // Facing shore, leave the orange arrow clear. Looking back at
  // the ferry restores the same lamp control and its current state.
  if(x>=111.13&&x<=117.134&&Math.abs(z-p.z)<.72&&Math.sin(local.yaw??0)<.72)return ['deckLight','看船側位置燈','收起右舷綠燈、左舷紅燈'];
  return null;
}
export const walks=[site.route({
  id:'passenger-pier',
  near:({x,z})=>contains(x,z,site.approach),
  via:[[89.97,p.z],[91.863,p.z],[92.173,58.705],[92.572,56.65],[94.118,p.z],
    [96.733,p.z],[96.978,p.z],point(97.076),point(98.27),point(103),point(109),point(116)],
  stops:[
    ['回看候船棚',...deck(site.views.shelter,half-.256,.089)],
    ['走進候船空間',92.062,p.z,.018,.027],
    ['到售票台取號',...ferryCounter.views[0]],
    ['找候船動線',...passageChart.views[0]],
    ['到岸上駕駛台',...helm.views[0]],
    ['回到候船長椅旁',93.523,p.z,-half,.038],
    ['沿原坡道上橋',...deck(101.192,-half,-.086)],
    ['看棧橋和客船',...deck(106.21,-1.173,-.063)],
    ['看客船側面',...deck(site.views.ship,-.786,.025)],
    ['走到末端觀海',...deck(116.821,-1.61,-.113)],
    ['轉身看回岸標線',...deck(114.354,half,-.17)],
    ['走回岸邊入口',...site.entrances['passenger-pier']]
  ]
})];
