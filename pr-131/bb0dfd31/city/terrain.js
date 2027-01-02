import {rise,northGround,westGround} from './architecture/z01-ground.js';
import {spaceCentre,gridHall} from './architecture/sites.js';
import {gardenHeight,inBox} from './architecture/rain-plan.js';
// A connected landscape. The river descends between two ridges before opening
// onto the coast. Both the mesh and the walking camera sample this surface.
export const landscape={west:16,east:158,north:-125,south:67};
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const smooth=(min,max,value)=>{
  const t=clamp((value-min)/(max-min),0,1);
  return t*t*(3-2*t);
};
const hill=(x,z,cx,cz,sx,sz,h)=>h*Math.exp(-(((x-cx)/sx)**2+((z-cz)/sz)**2));
const channel=[
  [-112,60],[-95,56],[-79,50],[-60,56],[-39,56],[-24,48],[-10,58],[5,61],[19,66],[28,80],[36,116]
];

export function riverX(z){
  const index=channel.findIndex(([depth])=>z<depth);
  if(index===0)return channel[0][1];
  if(index===-1)return channel.at(-1)[1];
  const [za,xa]=channel[index-1],[zb,xb]=channel[index];
  return xa+(xb-xa)*smooth(za,zb,z);
}
export const riverLevel=z=>.14+15*Math.pow(clamp((23-z)/136,0,1),1.63);
export const riverWidth=z=>1.05+3.9*smooth(-14,25,z)+3.2*smooth(25,39,z);
// The sheltered harbour opens south of the intertidal and seabed
// trails. The same shore drives water, slope, supports and walking height.
export const coastline=z=>{
  const beach=111+5*Math.sin(z*.092)+3.4*Math.sin(z*.038)-9*Math.exp(-(((z-34)/13)**2));
  const quay=98.65+.107*(z-60.3)**2;
  return beach+(quay-beach)*smooth(49,56,z)*(1-smooth(67,81,z));
};
export const seaLevel=.04, eyeHeight=1.76;

export function terrainHeight(x,z){
  if(x<16&&(z< -16||z>71))return rise(x,z);
  const shore=x-coastline(z);
  if(shore>=0){
    const shelf=Math.min(16,shore), descent=clamp(shore-16,0,21);
    const bottom=clamp(shore-37,0,6);
    // Ease the slope onto the plain so the path follows the mesh at the foot of the descent.
    return -.18*shelf-.4*(descent+bottom*(1-bottom/12));
  }
  const blend=smooth(18,44,x), upper=smooth(23,107,-z);
  let height=blend*(.22+upper*5.5
    +hill(x,z,41,-91,21,48,14)+hill(x,z,80,-76,20,32,12)
    +hill(x,z,57,-107,17,22,9)
    +hill(x,z,86,-13,18,20,3.8)+hill(x,z,93,4,13,15,2.7)
    +.58*Math.sin(x*.18+z*.075)*Math.sin(z*.15+1.1));
  const pond=Math.hypot((x-82)/6.5,(z+23)/4.1);
  if(pond<1.55){
    const bottom=2.48+.54*Math.min(pond,1);
    const edge=smooth(.55,1.55,pond);
    height=Math.min(height,bottom*(1-edge)+height*edge);
  }
  // Feather the stream bed into the hillside upstream of the first
  // water vertex. A hard cutoff here raised a walker by ~6 m in one step.
  const head=channel[0][0];
  if(z>head-10&&z<37){
    const width=riverWidth(z), d=Math.abs(x-riverX(z));
    if(d<width+11){
      const target=riverLevel(z)+(d<width?-.35:.2+(d-width)*.14);
      const influence=(1-smooth(width*.7,width+11,d))*smooth(head-10,head,z);
      height=Math.min(height,height*(1-influence)+target*influence);
    }
  }
  // Grade the apron and taper back to the original DEM before the river
  // path. Sample here so mesh vertices and walking eyes agree at the edge.
  if(spaceCentre.within(x,z,spaceCentre.footprint,5)){
    const d=spaceCentre.distance({x,z,lift:0});
    height*=smooth(.96,4.51,d);
  }
  return height*(1-smooth(-16,0,shore));
}

export const seaTrail=[[110,38],[115,43],[124,43],[136,43],[149,43],[156,43]];
export const coastWalk=[[96,22],[102,30],...seaTrail];
export const habitatTrails=[
  [[15,11.4],[24,11.2],[35,5],[44,8],[52,17],[58,21],[61,26],[72,29],[84,25],[96,22],...coastWalk.slice(1)],
  [[26,10],[29,-3],[34,-11],[27,-19],[26,-21],[27,-33],[35,-32],[27,-43],[34,-49],[40,-55],[29,-61],[34,-68],[31,-76],[37,-85],[36,-92]],
  [[35,-32],[46,-27],[52,-29],[59,-24],[70,-29],[82,-16],[88,-11],[95,12],[96,22]],
  [[40,-55],[46,-63],[51,-66],[54,-74],[45,-84],[51,-96],[60,-109]],
  [[51,-96],[47,-98],[46,-101]],
  [[45,-84],[56,-85],[69,-84],[71,-75],[59,-65]],
  [[52,-29],[59,-16],[55,-4],[60,7],[61,17],[61,26]]
];

function distanceToPath(x,z,points){
  let closest=Infinity;
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[c,d]=points[i], dx=c-a,dz=d-b;
    const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);
    closest=Math.min(closest,Math.hypot(x-a-t*dx,z-b-t*dz));
  }
  return closest;
}

export function onHabitatTrail(x,z,clearance){
  return habitatTrails.some(route=>distanceToPath(x,z,route)<clearance);
}

export function isLandscape(x,z){
  return x>=landscape.west&&x<=landscape.east&&z>=landscape.north&&z<=landscape.south;
}

export function canWalkLandscape(x,z){
  if(!isLandscape(x,z))return false;
  const marineWidth=3.6+9*smooth(112,147,x);
  return x<coastline(z)||distanceToPath(x,z,coastWalk)<marineWidth;
}

// The raised walk is the top of a closed tank. It follows the same
// continuous ground profile in guide, manual walk and restored camera.
export function walkingHeight(x,z){
  const a=gridHall.extension?.garden;
  if(a){
    const [u,v]=gridHall.local(x,z);
    if(inBox(a.ramp,u,v))return gardenHeight(a,u);
  }
  return terrainHeight(x,z);
}

export function oceanDepth(x,y,z){
  return x>=coastline(z)?Math.max(0,seaLevel-y):0;
}

export function oceanStage(x,z){
  const depth=oceanDepth(x,walkingHeight(x,z)+eyeHeight,z);
  if(!depth)return '';
  if(depth>=10.5)return '海床';
  return depth>=4?'深海斜坡':'水下';
}

export function canFlyAt(x,z){
  return northGround(x,z)||westGround(x,z)||isLandscape(x,z)||(x>=-44&&x<=landscape.west&&z>=-22&&z<=81);
}
