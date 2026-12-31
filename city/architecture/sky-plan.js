// A westward approach, an accessible brass meridian and a north-pointing
// instrument offset to the east. Positions also drive the exported rig.
import {skyDeck as site} from './sites.js';
import {fixture} from './fixtures.js';
import {groundOffset,azimuthFromYaw,RAD} from '../sky-frame.js';

const [u,v]=site.instrument;
export const north=Math.PI/2-site.heading;
export const along=(az,distance)=>groundOffset(az,distance,site.heading);
export const moonDeck=Object.freeze({
  x:site.position[0],z:site.position[1],y:site.floor,
  walkway:site.walkway,entry:site.pose(site.entrances.observatory),azimuth:azimuthFromYaw(north+site.heading-Math.PI/2),
  elevation:site.altitude
});
export const pier={height:1.988,tilt:site.altitude*RAD,length:1.566};
export const axis=(d,h=0,z=0)=>[
  d*Math.cos(pier.tilt)-h*Math.sin(pier.tilt),
  pier.height+d*Math.sin(pier.tilt)+h*Math.cos(pier.tilt),z
];
export const telescope=fixture('skyAxis',[u,0,v,north],[-1.29,1.46,-.545,.545],{
  ports:{'sky-eye':axis(-1.395),'sky-objective':axis(pier.length),
    'sky-drive':[0,1.031,.349],'sky-finder':axis(-.967,.33,.171)},
  views:[[2.63,.37,1.431,.507],[.051,1.99,0,.195],[-2.48,.019,-Math.PI/2,-.388]]
});
const [a,b,c]=site.desk;
export const log=fixture('skyLight',[a,site.floor,b,c],[-1.242,1.242,-.949,.414],{
  ports:{'sky-log':[-.667,1.09,.26],'sky-red':[.749,1.267,.12]},
  actions:{skyLight:[-1.48,1.48,.44,2.621]},views:[[.019,1.89,.003,-.165]]
});
// The instrument occupies its own plinth on the north side of the west
// approach. The paved entry separates it from the rain court. The
// mounting pins, label, reach and collision all follow the same plinth.
export const orrery=fixture('studySolar',[-5.44,site.floor,-2.991,0],[-.898,.898,-.898,.898],{
  ports:{'orrery-sun':[0,1.352,0],'orrery-dial':[0,.887,.862]},
  actions:{studySolar:[-1.678,1.678,.944,3.298]},views:[[0,2.19,0,-.23]]
});
export const bench=fixture('skySeat',[-2.369,0,2.49,Math.PI-.742],[-.8,.8,-.25,.249]);
export const column=[[-3.837,-1.706],[-3.218,-2.612],[-1.847,-3.703],[-.929,-4.035]];
export const posts=site.westSigns.map(({x,z})=>[x,z]);
// Reuse the north post of the western approach. Its face, touch target
// and physical envelope follow the same local plate when the site moves.
const west=site.westSigns[0];
export const meter={x:west.x,z:west.z+west.meterOffset,y:west.y-.937,width:west.width-.113,height:.787,depth:.147};
export const ends=[along(0,site.arc),along(180,site.arc)];
export const ring=site.radius-.133;
export const gap=.372;
export function onDeck(x,z){
  return Math.hypot(x,z)<site.radius+.18||
    x>=site.lane[0]&&x<=site.lane[1]&&Math.abs(z)<=site.lane[3];
}
export function deckDecision(x,z){
  if(!site.within(x,z,site.approach,.214))return null;
  const [p,q]=site.local(x,z);
  if(Math.abs(Math.hypot(p,q)-ring)<.201&&Math.abs(q)>ring*Math.sin(gap)-.112)return false;
  if(Math.abs(meter.x-p)<meter.depth/2+.195&&Math.abs(meter.z-q)<meter.width/2+.151)return false;
  for(const [a,b] of posts)if(Math.hypot(a-p,b-q)<.25)return false;
  for(const [a,b] of column)if(Math.hypot(a-p,b-q)<.238)return false;
  for(const [a,b] of ends)if(Math.hypot(a-p,b-q)<.521)return false;
  if(orrery.within(p,q,orrery.footprint,.131))return false;
  if(log.within(p,q,log.footprint,.16)||bench.within(p,q,bench.footprint,.165))return false;
  const [t,r]=telescope.local(p,q);
  if(Math.hypot(t,r)<.718||(t>=-1.413&&t<.33&&Math.abs(r)<.442))return false;
  return onDeck(p,q)?true:null;
}
