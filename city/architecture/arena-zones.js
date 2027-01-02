// Same local coordinates as the original workshop. Water and seating steps
// remain under its physics. The service bays stand between the turnstiles
// and the changing rooms; visitors reach them from the end nearest the door.
import {fitInterior} from './interior-plan.js';
import {concourse,turnstile,dryApproach,hallTurns,poolTurns,showerTurns,returnTurns,showerExits} from './arena-kit.js';
import {programme} from './sports-program.js';

// The first bay clears the foyer rail, with a full reach in front of both.
// The spare stands behind the service desk and faces the court.
const practice=[['east-inner',6.5,0,22.956,0],['east-centre',11.62,0,22.956,0],
  ['east-outer',-12.9,0,23.6,Math.PI]];
const bench=27.81;
export const arenaZones=[
  {id:'entrance',bays:[],via:[[0,31.06],[0,27.723],turnstile.stop,turnstile.inner,[0,concourse]]},
  {id:'fitness',bays:[],via:[[-14.1,17.66],[-14.1,11.553],[-17.6,11.62],[-17.6,17.8],[-17.6,24.2],[-17.6,2.1]]},
  {id:'badminton',bays:[],via:[[-10.46,-9.5],[-14.1,-9.5],[-17.65,-9.5],[-17.65,-4.9],[-22,-4.9],[-17.65,-15.2]]},
  {id:'basketball',bays:[],via:[[-8.4,17.55],[-5,15.9],[8.4,17.55],[11.659,17.66],[11.659,0]]},
  {id:'changing',bays:[],via:[...dryApproach,...hallTurns,...poolTurns,...showerTurns,...returnTurns,...showerExits]},
  {id:'pool',bays:[],via:[[24.55,11.6],[19.56,11.2],[19.56,-15.37],[24.5,-15.37],[32.5,-15.37],[32.5,10.5]]},
  {id:'east',via:[[15.25,concourse],[15.25,bench],...practice.map(([,x,,,yaw])=>[x,yaw?concourse-.4:bench])],bays:practice}
];
export const mountSports=(zones,modules)=>fitInterior(zones,modules,{lookAt:true});
export const sportsPlan=mountSports(arenaZones,programme);
