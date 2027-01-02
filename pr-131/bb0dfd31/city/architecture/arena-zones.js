// Same local coordinates as the original workshop. Level changes, water
// and stairs remain under its physics. The three unobstructed service
// bays are reached from the east aisle, not across the foot of the stairs.
import {gym} from './sites.js';
import {height} from '../../packages/sports-hall/v2/layout.mjs';
import {fitInterior} from './interior-plan.js';
import {dryApproach,hallTurns,poolTurns,showerTurns,returnTurns,showerExits} from './arena-kit.js';
import {programme} from './sports-program.js';

const h=height*gym.scale;
const practice=[
  ['east-inner',4.875,0,22.956,0],['east-centre',9.895,0,22.956,0],['east-outer',14.915,0,22.956,0]
];
export const arenaZones=[
  {id:'entrance',bays:[],via:[[0,31.06],[0,27.723],[-4.538,27.618],[-4.314,20.052],[-12.64,27.677],[-16.664,26.55]]},
  {id:'fitness',bays:[],via:[[-16.613,16.66],[-16.534,11.553],[-19.69,11.62],[-19.37,17.68],[-25.51,11.77],[-34.756,10.772]]},
  {id:'badminton',bays:[],via:[[-16.515,-9.237],[-19.43,-9.582],[-34.872,-9.668],[-33.954,-20.49],[-25.072,-20.956],[-19.685,-19.523]]},
  {id:'basketball',bays:[],via:[[-13.05,17.63],[-13.39,-9.808],[0,17.555],[5.813,15.78],[4.96,25.301]]},
  {id:'track',bays:[],via:[[0,19.755,h],[13.618,19.187,h],[13.509,-18.174,h],[-13.494,-18.38,h],[-13.565,19.244,h]]},
  {id:'changing',bays:[],via:[...dryApproach,...hallTurns,...poolTurns,...showerTurns,...returnTurns,...showerExits]},
  {id:'pool',bays:[],via:[[24.55,11.6],[20.426,9.301],[20.429,-18.764],[24.418,-18.731],[34.672,-18.233],[34.971,10.352]]},
  {id:'east',via:practice.map(([,x])=>[x,dryApproach[0][1]]),bays:practice}
];
export const mountSports=(zones,modules)=>fitInterior(zones,modules,{lookAt:true});
export const sportsPlan=mountSports(arenaZones,programme);
