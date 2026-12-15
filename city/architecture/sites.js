// Spatial parameters for the island renderer, independent of the learning
// catalogue. Each plan retains its original drawing coordinates. To move the
// whole group edit only position, heading (radians about +Y) and scale. The
// plan origin is fixed. Scale affects horizontal distances, not floor heights.
export function defineSite({id,origin,position,heading=0,scale=1,parent,...plan}){
  // Nested placements use the same basis. Moving a street moves its shops,
  // apron, entries, sidewalks and fixed service ports in one edit.
  if(parent){
    position=parent.world(...position);
    heading+=parent.heading;
    scale*=parent.scale;
  }
  if(!(scale>0)||![...origin,...position,heading,scale].every(Number.isFinite)){
    throw new TypeError('Invalid placement '+id);
  }
  const [ox,oz]=origin,[px,pz]=position;
  const c=Math.cos(heading),s=Math.sin(heading);
  const shifted=heading!==0||scale!==1||ox!==px||oz!==pz;
  function world(x,z){
    if(!shifted)return [x,z];
    return [px+scale*((x-ox)*c+(z-oz)*s),pz+scale*((z-oz)*c-(x-ox)*s)];
  }
  function local(x,z){
    if(!shifted)return [x,z];
    return [ox+((x-px)*c-(z-pz)*s)/scale,oz+((z-pz)*c+(x-px)*s)/scale];
  }
  function locate(place){
    if(!shifted)return place;
    const [x,z]=local(place.x,place.z);
    return {...place,x,z,yaw:(place.yaw||0)-heading};
  }
  function pose([x,z,yaw,...rest]){return [...world(x,z),yaw+heading,...rest];}
  function bounds([l,r,n,f]){
    if(!shifted)return [l,r,n,f];
    const [x,z]=world((l+r)/2,(n+f)/2);
    const dx=scale*(Math.abs(c)*(r-l)+Math.abs(s)*(f-n))/2;
    const dz=scale*(Math.abs(s)*(r-l)+Math.abs(c)*(f-n))/2;
    return [x-dx,x+dx,z-dz,z+dz];
  }
  function within(x,z,rect=plan.footprint,pad=0){
    const [l,r,n,f]=rect;
    if(shifted)[x,z]=local(x,z);
    return x>=l-pad&&x<=r+pad&&z>=n-pad&&z<=f+pad;
  }
  function distance({x,z,lift}){
    if(shifted)[x,z]=local(x,z);
    // A long, narrow link between two buildings must not claim neighbouring
    // blocks inside its rectangular map bounds.
    const over=Math.max(0,(lift||0)-8);
    if(plan.zones){
      let best=Infinity;
      for(const [l,r,n,f] of plan.zones){
        const a=Math.max(l-x,0,x-r),b=Math.max(n-z,0,z-f);
        best=Math.min(best,a*a+b*b);
      }
      return Math.sqrt(best*scale*scale+over*over);
    }
    const [l,r,n,f]=plan.footprint;
    return Math.hypot(Math.max(l-x,0,x-r)*scale,Math.max(n-z,0,z-f)*scale,over);
  }
  // The same parent transform moves the detailed object, low LOD,
  // staff, wheeled vehicle rigs, driver cameras and equipment mounts.
  function place(group){
    if(shifted){
      const [x,z]=world(0,0);
      group.position.set(x,0,z);
      group.rotation.y=heading;
      group.scale.set(scale,1,scale);
      group.traverse(mesh=>{if(mesh.isMesh)mesh.userData.localGeometry=true;});
      group.updateMatrixWorld(true);
    }
    return group;
  }
  function route({near,via,stops,...other}){
    return {...other,near:p=>near(locate(p)),
      via:via.map(([x,z,...rest])=>[...world(x,z),...rest]),
      stops:stops.map(([name,...point])=>[name,...pose(point)])};
  }
  function portals(makeBox){
    return plan.openings.map(([a,y,b,d,h,e])=>{
      const [l,r,n,f]=bounds([a,d,b,e]);
      return makeBox(l,y,n,r,h,f);
    });
  }
  function roof(x,z){
    if(!within(x,z,plan.footprint,.26))return 0;
    if(shifted)[x,z]=local(x,z);
    return plan.roofs.find(([l,r,n,f])=>x>=l&&x<r&&z>=n&&z<f)?.[4]??plan.roof;
  }
  return {id,parent,origin,position,heading,scale,shifted,...plan,world,local,locate,pose,bounds,
    within,distance,place,route,portals,roofAt:roof};
}

// Plan of the shared firehouse and shopping frontage. Connections to the
// older transport network are independent. Moving to a different street
// requires connecting its public approaches as well.
export const frontage=defineSite({
  id:'frontage',origin:[-15,37],position:[-15,37],heading:0,scale:1,
  footprint:[-44.88,14.75,28.36,50.73],
  plots:[[-41.52,14.5,31,44.2]],
  road:[[-44.88,-19.3,38.71,43.79],[-19.3,14.75,38.71,42.905]],
  sidewalks:[[-44.88,14.75,37.465,39.335],[-44.88,-19.3,43.79,45.07],[-19.3,14.75,42.905,44.195],[-12.35,9.45,44.195,45.4]],
  centreline:41,verge:[-41,16,31.8,41.8],crossing:[-19.3,-16.7,30.805,39.245]
});

export const fire=defineSite({
  id:'fire',parent:frontage,origin:[-24,34.5],position:[-24,34.5],heading:0,scale:1,
  footprint:[-34.36,-20.3,29.16,37.7],approach:[-34.36,-20.3,29.16,44.2],
  enclosure:[-34.115,-20.545,29.405,37.455],front:37.47,
  openings:[[-34.4,0,37.37,-20.25,3.5,37.91],[-20.63,2.43,31.32,-20.22,3.19,37.7]],
  roof:4.467,roofs:[[-34.7,-29.87,28.89,31.976,10.83],[-34.7,-27.58,28.89,38,7.313],
    [-27.58,-25.274,28.89,33.814,8.461]],
  entrances:{'fire-station':[-27.448,43.984,0,.227]},
  // All front doors open onto the same street apron.
  hall:[-24,7.4,6.4,0xad3a3b],apron:[-34.33,-24.961,37.784,39.345],
  lookout:{x:-35.105,y:1.46,z:37.51,width:1.16,height:.70},
  stripes:[-34.232,-31.004,-27.745,-24.993]
});
export const mall=defineSite({
  id:'mall',parent:frontage,origin:[-2,34.5],position:[-2,34.5],heading:0,scale:1,
  footprint:[-16.4,11.3,29.7,38.12],approach:[-16.4,11.3,29.7,42.18],
  enclosure:[-16.29,11.17,29.856,37.166],front:37.1,
  openings:[[-16.4,0,36.97,11.4,2.49,38.069],[-16.4,2.6,37.875,-7.71,5.6,38.141]],
  roof:7.312,roofs:[],passage:[-16.4,11.3,29.7,32.45],
  entrances:{'shopping-centre':[-12,42.034,0,.145],cinema:[-1.369,30.166,2.697,.088],
    'clothing-shop':[8,42.034,0,.145]},
  views:{atrium:[-12.033,37.441,.088,.249],atriumReturn:[-11.671,32.989,2.94,.258]},
  // Original place ID, centre X, plan width, depth, height, finish.
  rooms:[
    ['shopping-centre',-12,8.8,6.8,4.85,0x277d7a],
    ['cinema',-2,7.4,5.8,5.55,0x6c4279],
    ['clothing-shop',8,6.6,5.3,3.8,0xb05337]
  ]
});

export const civic=defineSite({
  id:'civic',parent:frontage,origin:[-38.17,34.5],position:[-38.17,34.5],heading:0,scale:1,
  footprint:[-44.67,-34.97,28.36,37.35],approach:[-44.676,-34.468,28.36,43.275],
  hall:[-38.17,6.4,5.7,0x32649b],enclosure:[-41.13,-35.21,28.60,37.11],
  entrances:{'police-station':[-38.17,42.886,0,.115]},
  openings:[[-41.38,0,36.95,-34.94,3.43,37.792],[-41.61,0,29.15,-40.97,3,30.85],
    [-41.61,.86,31.62,-40.97,3.1,37.44],[-35.29,.86,31.62,-34.77,3.1,37.44]],
  roof:5.148,roofs:[[-45,-41.414,31,38,3.29]]
});
// A viewpoint on the existing clothing-shop route, with its own terrain
// and two stalls. No second learning record or standalone scene.
// The queue starts at the east edge of the mall approach. A gap here
// would briefly claim the metro while crossing the shared pavement.
export const marketSite=defineSite({
  id:'market',parent:frontage,origin:[12.85,34.3],position:[12.85,34.3],heading:0,scale:1,
  footprint:[11.51,14.35,30.25,37.38],approach:[11.349,14.35,30.25,40.179],lane:[11.3,13.639,37.21,41.094],
  entrances:{market:[12.865,39.985,0,.068]},roof:3.851,roofs:[[11.23,14.67,29.98,32.625,1.995]],
  plot:[11.57,14.17,32.75,37.38],sign:[14.132,1.688,37.158],
  posts:[11.537,14.214].flatMap(x=>[32.785,35.228,37.233].map(z=>[x,z])),
  baskets:[11.475,11.949,35.519,36.924],planter:[13.826,14.301,35.557,36.897],
  stores:[[11.671,12.109,31.914,32.766],[13.635,14.196,31.981,32.766]],
  stalls:[[11.58,12.101,32.887,34.953],[13.566,14.15,32.909,34.915]]
});
// The two ends of the public transport walk use their own plan origins.
export const airfield=defineSite({
  id:'air',origin:[-31,65],position:[-31,65],heading:0,scale:1,
  footprint:[-43.18,-18.62,55.5,76.28],approach:[-43.18,-18.62,54.27,76.28],
  entrances:{'aviation-terminal':[-31,56.8,Math.PI,.015]},
  views:{waiting:[-31.031,57.87,Math.PI+.138,.029],window:[-34.201,66.582,-2.001,.048]},
  terminal:[-42.10,-32.85,62.90,69.90],front:63.2,door:[-38.29,-36.61],
  envelope:[-41.47,-33.42,63.37,69.40],
  roof:0,roofs:[[-42.89,-32.12,61.68,70.65,5.46],[-27.544,-22.051,56.82,63.48,4.08],
    [-29.95,-18.93,64.42,76,4.34],[-42.11,-38.15,56.52,60.86,2.12]]
});
export const harbour=defineSite({
  id:'port',origin:[95.7,60.3],position:[95.7,60.3],heading:0,scale:1,
  footprint:[88.45,122.68,53.26,62.51],approach:[88,122.77,53.05,62.77],
  entrances:{'passenger-pier':[93.973,60.3,-1.491,-.058]},
  views:{shelter:98.948,ship:111.545},
  roof:0,roofs:[[88.55,96.12,53.98,62.45,4.67],[111.65,122.45,53.23,58.23,5.37],[96.48,118.38,59.3,61.3,1.71]]
});
// North and south ends of the same campus lane. Child coordinates stay
// relative to their own front doors. Plan changes do not edit lesson data.
export const healthLane=defineSite({
  id:'health-lane',origin:[0,0],position:[-25,8],heading:0,scale:1,
  footprint:[-6.09,10.5,-6.96,21],paths:[[-1.325,10.5,.6,4],[-1.325,1.325,4,10.875]]
});
export const clinic=defineSite({
  id:'clinic',parent:healthLane,origin:[0,0],position:[0,0],heading:0,scale:1,
  footprint:[-5.383,5.383,-6.774,2.462],approach:[-5.719,5.721,-6.911,6.141],
  enclosure:[-5.014,5.014,-6.388,.826],front:.82,door:[-1.4,1.4],
  roof:5.032,roofs:[],entrances:{hospital:[0,3,0,.161]},
  openings:[[-5.18,.36,.66,5.18,3.782,1.958],[-5.33,.86,-5.9,-4.944,3.383,-.364],
    [4.944,.86,-5.9,5.33,3.383,-.364],[-3.188,.848,-6.638,3.188,3.787,-6.311]]
});
export const farm=defineSite({
  id:'farm',parent:healthLane,origin:[0,0],position:[0,16],heading:0,scale:1,
  footprint:[-5.5,6,-5.125,4.97],approach:[-5.631,6.063,-6.228,5.095],
  roof:0,roofs:[[-4.476,4.447,-3.341,3.2,3.793],[-5.42,5.827,-5.087,-3.221,3.02]],
  entrances:{garden:[0,4.84,0,.038]},views:{rows:[-1.991,4.917,-.338,-.04]},
  beds:[-3.2,0,3.2].map(x=>[x-.867,x+.867,-2.488,2.498]),
  trellis:[-4.253,-1.058,1.058,4.247].flatMap(x=>[-2.648,0,2.648].map(z=>[x,z])),
  canopy:[-5.18,5.628].flatMap(x=>[-4.858,-3.416].map(z=>[x,z]))
});
// The two teaching rooms face north across the same street as the mall.
// Keep their original plan coordinates, including the exposure and lamp marks.
function gallery(id,place,x,radius,door,position){
  const front=45.4,back=50.73,l=x-radius,r=x+radius;
  return defineSite({id,parent:frontage,origin:[x,front],position,heading:0,scale:1,
    footprint:[l,r,front,back],approach:[l,r,42.83,back],
    enclosure:[l+.18,r-.18,front+.106,back-.18],
    front,back,door:[x-door,x+door],roof:3.956,roofs:[],
    openings:[[l+.15,.88,front-.086,r-.15,2.655,front+.102],
      [x-door,0,front-.281,x+door,2.611,front+.102]],
    entrances:{[place]:[x,43.173,Math.PI,.147]}
  });
}
export const gridHall=gallery('grid','power-hall',5.25,4.048,1.15,[5.25,45.4]);
export const waferLab=gallery('wafer','wafer-hall',-8,4.204,1.13,[-8,45.4]);
// Both platforms and the moving coach share one local railway frame. A
// single owner covers the continuous ride without unloading mid-journey.
const centreZ=43,campusZ=21;
const platform=[13.875,20.15,centreZ-2.56,centreZ+2.56];
const campus=[14.83,20.15,campusZ-2.57,campusZ+2.48];
const link=[14.8,16.4,12,campusZ],track=[20.15,25,campusZ-4.8,centreZ+4.8];
export const metroLine=defineSite({
  id:'metro',origin:[22.5,32],position:[22.5,32],heading:0,scale:1,
  footprint:[12.8,25,12,track[3]],zones:[platform,campus,track,link],
  roof:0,roofs:[[13.826,20.48,platform[2]-.1,platform[3]+.1,3.866],
    [14.63,20.48,campus[2]-.1,campus[3]+.1,3.88],[14.21,16.83,12.25,12.74,2.79],[...track,4.25]],
  platform,campus,link,track,platformX:18.6,trackX:22.5,centreZ,campusZ,
  entrances:{'metro-centre':[13,centreZ,-Math.PI/2,0],'metro-campus':[15.5,12.2,Math.PI,0]}
});
// Fictional neighbourhood service. Keep the seats and stop markers local
// to the route. The three tiny curb areas do not claim the shops between.
const stops=[
  ['old','車站前',-45.90,44.05,-2.97,[-46.205,45.47],.112],
  ['plaza','中央廣場',-18.15,11.22,-.392,[-19.708,11.89],.15],
  ['shops','商圈',-10.45,43.55,2.707,[-10.257,42.105],.0875]
];
export const busLine=defineSite({
  id:'shuttle',origin:[-45.9,44.05],position:[-45.9,44.05],heading:0,scale:1,stops,
  footprint:[-51.38,-8.8,8.97,51.34],roof:0,
  zones:[[-51.38,-44.84,42.042,51.34],[-19.078,-16.63,9.2,12.122],[-12.118,-9.606,42.217,44.569]],
  apron:[[-47.889,44.222],[-45.123,43.566],[-42.635,42.018],[-40.753,41.185],
    [-39.516,41.189],[-39.516,43.475],[-42.189,45.473],[-43.882,46.411],[-47.889,46.501]],
  laneX:-18.014,crossZ:39.33,
  roofs:[[-51.18,-46.42,48.05,51.18,3.059],[-51.35,-44.981,41.61,43.82,3.16],
    [-18.914,-15.625,9.067,10.722,2.98],[-12.338,-9.653,43.413,45.175,2.965]]
});
// Local metres around the centre of the concourse. The two platforms and
// station square are one precinct. The small orange curb belongs to busLine.
const stationSquare=[-11.15,11.15,3.59,21.61];
export const stationSite=defineSite({
  id:'rail',origin:[0,0],position:[-62.5,46.8],heading:0,scale:1,
  footprint:[-37.5,10.36,-10.3,5.1],roof:0,
  roofs:[[-10.38,10.36,-3.98,5.12,7.12],[-37.5,8.94,-9.98,-3.98,4.37]],
  zones:[[-37.5,9.85,-9.94,-3],[-9.88,9.85,-3,4.7],stationSquare,[9.43,11.36,-3.68,5.6]],
  lane:[-6.86,4.98,4,21.6],hall:[-9.28,9.28,-2.6,3.62],platform:[-36.47,8.58,-6.31,-2.46],
  entrances:{'island-station':[.155,16.61,.011,.134]},
  stops:[[0,'大廳月台'],[-31,'西側月台']],track:-7.945,edge:-6.64,
  link:[[0,7.2],[10.685,7.2],[10.685,-2.976]],square:stationSquare
});
export const sites=[fire,mall,civic,marketSite,airfield,harbour,clinic,farm,gridHall,waferLab,metroLine,stationSite];
export const siteFor=new Map(sites.flatMap(s=>Object.keys(s.entrances).map(id=>[id,s])));
export const street={
  road:frontage.road,sidewalks:frontage.sidewalks,
  walkable:[...frontage.plots,...frontage.road,...frontage.sidewalks],
  water:[[fire,-22.72,38.284],[civic,-36.321,38.272],[mall,-14.988,38.318],[mall,4.964,38.399]],
  staging:[[civic,-37.93,39.91],[mall,-12.28,39.965],[mall,7.95,39.938]]
};
export const placedPoint=([site,x,z])=>site?site.world(x,z):[x,z];

// Plan bounds for map picks and inverse, oriented visitor collisions.
export function bodyRect({x,z,width,length,yaw}){
  const c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw));
  const w=(c*width+s*length)/2,d=(s*width+c*length)/2;
  return [x-w,x+w,z-d,z+d];
}
export function parkedAt(car,x,z,extra=.113){
  const {width,length,yaw}=car,c=Math.cos(yaw),s=Math.sin(yaw);
  const dx=x-car.x,dz=z-car.z;
  return Math.abs(c*dx-s*dz)<width*.5+extra&&Math.abs(s*dx+c*dz)<length*.5+extra;
}
