// Existing tomato plot and three planting rows on the lane. Article and
// card IDs continue to belong to the island's reading layer.
import {farm as site,parkedAt} from './sites.js';
import {fixture} from './fixtures.js';
import {contains} from './mall-plan.js';

export const gardenEntry=site.pose(site.entrances.garden);
export const nursery=fixture('nursery',[-3.631,.136,-4.593,0],[-1.129,1.105,-.387,.476],{
  views:[[.151,1.578,.082,-.108]],actions:{seedling:[-1.29,1.211,.439,1.677]},
  ports:{tray:[.105,1.046,.177]}
});
export const dripper=fixture('drip',[-1.467,.136,-4.537,0],[-.714,.752,-.386,.442],{
  views:[[.041,1.561,.022,-.133]],actions:{drip:[-.857,.871,.313,1.821]},
  ports:{irrigation:[.273,1.056,.352]}
});
export const rinsing=fixture('rinsing',[1.693,.136,-4.584,0],[-.917,.926,-.381,.427],{
  views:[[.021,1.547,.042,-.093],[.652,1.354,.063,.068]],actions:{rinse:[-1.152,.381,.421,1.761],studyWash:[.382,1.002,.421,1.761]},
  ports:{tap:[-.255,1.188,.105],washGuide:[.599,1.768,.044]}
});
export const packing=fixture('packing',[3.827,.136,-4.589,0],[-1.061,1.046,-.413,.416],{
  views:[[.07,1.591,.028,-.114]],actions:{pack:[-1.052,1.167,.362,1.752]},
  ports:{crate:[.554,1.029,.127],order:[-.724,1.512,.149]}
});
export const trolleyHome={x:5.131,y:.136,z:-.397,yaw:0,width:1.061,length:2.081};
export const cartPose={...trolleyHome};
export const tables=[nursery,dripper,rinsing,packing];
export const centers=site.beds.map(([l,r])=>(l+r)/2);
// Share the physical sign faces with the street HUD. Coordinates are
// relative to the plot; a row moves with its bed, not with the camera.
export const frontSign=[0,2.635,3.08,1.344,.312];
export const rowSigns=site.beds.map(([,,,end],i)=>{
  // Turn the outer plaques towards the entrance as well as the aisle.
  const inward=1-i;
  return [['育苗','觀察','採收'][i],centers[i]+inward*.17,2.09,end-.246,.804,.444,inward*.44];
});
export const plants=centers.flatMap((x,i)=>Array.from({length:5},(_,j)=>({x,z:j-2,i,j})));
export const pickAt=plants.find(({i,j})=>i===1&&j===3);
export const lensAt=plants.find(({i,j})=>i===1&&j===1);
export function gardenBlocked(x,z){
  if(!site.within(x,z,site.footprint,.176))return false;
  const [u,v]=site.local(x,z);
  return parkedAt(cartPose,u,v)
    ||site.beds.some(b=>contains(u,v,b,.127))
    ||site.trellis.some(([x,z])=>Math.hypot(u-x,v-z)<.162)
    ||site.canopy.some(([x,z])=>Math.hypot(u-x,v-z)<.205)
    ||tables.some(t=>t.within(u,v,t.footprint,.126));
}
