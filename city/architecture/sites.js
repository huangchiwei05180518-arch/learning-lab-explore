import {aviationPlan,apronBounds,apronClearance,reclaimWall} from './air-plan.js';
import {portGallery} from './space-wing-plan.js';
import {drillPlan} from './drill-plan.js';
import {cleanCaps} from './wafer-forms.js';
import {waferEquipment,waferWorks} from './wafer-collection.js';
import {slopeCaps} from './slope-forms.js';
import {gridWorks,gridEquipment,facultyDesk} from './power-collection.js';
import {teachingWing,teachingPlan,workshopBack} from './teaching-wing.js';
import {eastCap,southDeck} from './mall-plan.js';
import {streetWings,northOpenings,wingRoof,campusPaving} from './annex-plan.js';
import {deckElevation} from '../sky-frame.js';
import {hall as gymHall} from '../../packages/sports-hall/v2/layout.mjs';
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
  const shifted=!!plan.datum||heading!==0||scale!==1||ox!==px||oz!==pz;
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
    // A ground annex adds only its actual rectangles to its approach,
    // footprint and indoor hall. Doors and pad use their own rectangles.
    if(plan.annexes&&(rect===plan.footprint||rect===plan.approach||rect===plan.hall)&&
      plan.annexes.some(([a,b,c,d])=>x>=a-pad&&x<=b+pad&&z>=c-pad&&z<=d+pad))return true;
    return x>=l-pad&&x<=r+pad&&z>=n-pad&&z<=f+pad;
  }
  function distance({x,z,lift,elevation}){
    if(shifted)[x,z]=local(x,z);
    // A long, narrow link between two buildings must not claim neighbouring
    // blocks inside its rectangular map bounds.
    const over=Math.max(0,(lift||0)-8);
    // Under an elevated link, load the street at ground level. The
    // gallery still owns its floor, steps and the flight silhouette.
    if(plan.zones&&!(plan.upperZones&&elevation===0)){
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
    // A joined building may have a deep wing behind one end only.
    // Its unbuilt corner must remain free for adjacent inspection cameras.
    if(plan.wingRoof)group.userData.sightZones=[plan.eaves,...plan.wingRoof].map(bounds);
    if(shifted){
      const [x,z]=world(0,0);
      group.position.set(x,plan.datum||0,z);
      group.rotation.y=heading;
      group.scale.set(scale,plan.heightScale??1,scale);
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
  function treeAt(x,z,crown=false){
    if(!plan.trees||!within(x,z,plan.plot||plan.footprint,7))return 0;
    const [u,v]=local(x,z);
    for(const [a,b,h] of plan.trees){
      const radius=crown?h*.334+.12:.584;
      if((a-u)**2+(b-v)**2<radius**2)return h*(plan.heightScale||1)+.19;
    }
    return 0;
  }
  function roof(x,z){
    if(plan.trees){const top=treeAt(x,z,true);if(top)return Math.max(top,within(x,z,plan.eaves,.26)?plan.roof:0);}
    // Where the bridge overlaps the old eave, clear the higher roof.
    const wing=plan.wingRoof?.find(bounds=>within(x,z,bounds))?.[4]??0;
    if(!within(x,z,plan.eaves||plan.footprint,.26))return wing;
    if(shifted)[x,z]=local(x,z);
    return Math.max(wing,plan.roofs.find(([l,r,n,f])=>x>=l&&x<r&&z>=n&&z<f)?.[4]??plan.roof);
  }
  return {id,parent,origin,position,heading,scale,shifted,...plan,world,local,locate,pose,bounds,
    within,distance,place,route,portals,treeAt,roofAt:roof};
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

// Shared centres for the skyline and flight clearance. Moving either
// feature within its plot moves the cap for the camera as well.
const lantern={x:-42.334,z:32.813,deck:10.17,cap:13.16,antenna:15.58};
// The square opening still meets the original walkable balcony. The
// broader clerestory rests on eight ribs above that opening.
const well={x:-12.512,z:34.941,r:3.036,rim:3.714,spring:8.596,crown:12.903,tip:15.369};
const crossing={x:3.2015,z:31.1535,r:1.2825,foot:6.073,spring:7.76,tip:9.788};
const cap=({x,z},r,y)=>[x-r,x+r,z-r,z+r,y];
// Geometry and view-culling use the very same rear openings.
export const fireLight=[-27.44,2.35,29.16,-20.615,3.15,29.36];
export const civicLight=[-41.074,2.58,28.36,-38.435,3.227,28.6];
const drillTower={x:-32.068,z:30.471,platform:15.336,head:18.162,watchX:-22.064,watchZ:32.466};
// Use the same bearings for the truss and the flight envelope. Each
// slice covers its higher end, both handrails and the player's clearance.
const ladderTop=[drillTower.x+.189,drillTower.platform+.05,drillTower.z+2.056];
const ladderFoot=[drillTower.watchX-.394,7.451,drillTower.watchZ];
const ladderSpan=ladderFoot[0]-ladderTop[0];
const ladderRoofs=Array.from({length:5},(_,i)=>[
  ladderTop[0]+ladderSpan*i/5-.22,ladderTop[0]+ladderSpan*(i+1)/5+.22,
  Math.min(ladderTop[2],ladderFoot[2])-.7,Math.max(ladderTop[2],ladderFoot[2])+.7,
  ladderTop[1]+(ladderFoot[1]-ladderTop[1])*i/5+1.34]);
export const fire=defineSite({
  ...drillPlan(),
  id:'fire',parent:frontage,origin:[-24,34.5],position:[-24,34.5],heading:0,scale:1,
  footprint:[-34.36,-20.3,29.16,37.7],approach:[-34.36,-20.3,29.16,44.84],
  enclosure:[-34.115,-20.545,29.405,37.455],front:37.47,
  openings:[[-34.4,0,37.37,-20.25,3.5,37.91],[-20.63,2.43,31.32,-20.22,3.19,37.7],
    fireLight],
  tower:drillTower,ladder:{top:ladderTop,foot:ladderFoot},
  eaves:[-34.716,-19.74,28.746,39.57],roof:4.54,
  roofs:[[drillTower.x-2.61,drillTower.x+2.59,drillTower.z-1.79,drillTower.z+2.697,drillTower.head+1.91],
    ...ladderRoofs,
    [-34.79,-26.866,28.86,39.633,8.64],
    [drillTower.watchX-1.3,drillTower.watchX+1.3,30.987,33.84,8.568],[-25.274,-19.71,34.26,39.28,7.134]],
  entrances:{'fire-station':[-27.448,44.551,0,.357]},
  // Keep the diagram and both hose couplings within the portrait lens.
  views:{pump:[-24.352,33.699,1.601,-.082],roll:[-26.374,36.986,2.121,-.117],
    cab:[-24.526,35.995,1.073,-.201],medical:[-29.327,40.474,0,.072],ladder:[-32.372,40.846,.033,.1],street:[-24,42.034,0,.145]},
  // All front doors open onto the same street apron.
  hall:[-24,7.4,6.4,0xad3a3b],apron:[-34.33,-24.961,37.784,39.345],
  lookout:{x:-35.105,y:1.46,z:37.51,width:1.16,height:.70,margin:.03},
  stripes:[-34.232,-31.004,-27.745,-24.993]
});
// The mall approach ends exactly where the public stop starts. One
// unclaimed step here used to leave a hidden guide and the wrong street LOD.
// The west stop meets the department store at shopCurb. The opposite end
// needs half a stride beyond its map arrival, only under the shop awning.
const shopCurb=42.217,fashionEntry=[8,42.034,0,.145];
export const mall=defineSite({
  id:'mall',parent:frontage,origin:[-2,34.5],position:[-2,34.5],heading:0,scale:1,
  zones:[[-16.4,11.3,29.7,38.12],...streetWings,campusPaving],wingRoof,
  footprint:[-16.4,11.3,29.7,38.12],approach:[-16.4,11.3,29.7,shopCurb],
  enclosure:[-16.29,11.17,29.856,37.166],front:37.1,
  openings:[...northOpenings,[southDeck[0],2.55,southDeck[3]-.22,southDeck[1],6,southDeck[3]+.18],[-16.4,0,36.97,11.4,2.49,38.069],[-16.4,2.6,37.875,-7.71,5.6,38.141]],
  eaves:[-17.062,11.583,29.283,southDeck[3]+.811],roof:8.13,
  vaults:[[-7.52,-5.824,1.248],[1.919,4.484,1.596]],
  well,crossing,roofs:[eastCap,cap(crossing,2.23,crossing.tip+.27),cap(well,1.115,well.tip+.189),cap(well,well.rim+.44,well.crown+.288),
    [-17.076,-7.019,35.871,39.737,10.217]],passage:[-16.4,11.3,29.7,32.45],
  // [y,z,inner width] of the ramp sign on the street side of the mezzanine.
  shopSign:[2.407,southDeck[3]+.326,2.234],
  shopLanding:[fashionEntry[0]-1.513,fashionEntry[0]+1.721,37.381,fashionEntry[1]+.45],
  entrances:{'shopping-centre':[-12,42.034,0,.381],cinema:[-1.369,30.166,2.697,.088],
    'clothing-shop':fashionEntry},
  views:{atrium:[-12.033,37.441,.088,.249],atriumReturn:[-11.671,32.989,2.94,.258]},
  // Original place ID, centre X, plan width, depth, height, finish.
  rooms:[
    ['shopping-centre',-12,8.8,6.8,4.85,0x277d7a],
    ['cinema',-2,7.4,5.8,5.55,0x6c4279],
    ['clothing-shop',8,6.6,5.3,3.8,0xb05337]
  ]
});

export const civic=defineSite({
  id:'civic',parent:frontage,origin:[-38.17,34.5],position:[-40.42,34.5],heading:0,scale:1,
  // A single seam keeps the guide and thumb pad in place between doors.
  footprint:[-44.67,-34.97,28.36,37.35],approach:[-44.676,fire.approach[0],28.36,43.275],
  hall:[-38.17,6.4,5.7,0x32649b],enclosure:[-41.13,-35.21,28.60,37.11],
  entrances:{'police-station':[-38.17,42.886,0,.243]},
  openings:[[-41.38,0,36.95,-34.94,3.43,37.792],[-41.61,0,29.15,-40.97,3,30.85],
    [-41.61,.86,31.62,-40.97,3.1,37.44],[-35.29,.86,31.62,-34.77,3.1,37.44],
    civicLight],
  eaves:[-44.904,-34.781,28.211,38.988],roof:5.148,
  lantern,roofs:[cap(lantern,.98,lantern.antenna+.21),cap(lantern,2.499,lantern.cap+.27),
    [-41.69,-34.635,34.99,39.116,7.57],[-45,-41.56,31.112,37.95,4.97]]
});
civic.approach[1]=civic.local(...fire.world(fire.approach[0],fire.footprint[3]))[0];
// A viewpoint on the existing clothing-shop route, with its own terrain
// and two stalls. No second learning record or standalone scene.
// The queue starts at the east edge of the mall approach. A gap here
// would briefly claim the metro while crossing the shared pavement.
// Extend the streaming lane to the eave on the east. The station stairs
// begin farther south, so turning back at the post keeps the stalls loaded.
const marketCanopy=[11.23,14.67,29.98,32.397,1.995];
// A short walking step before the pin still belongs to the arch. Leave
// the southern end of the lane available for the metro stair prompt.
const marketEntry=[12.865,40.103,0,.186];
export const marketSite=defineSite({
  id:'market',parent:frontage,origin:[12.85,34.3],position:[14.1,34.3],heading:0,scale:1,
  footprint:[11.51,14.35,30.25,37.38],approach:[11.349,14.35,30.25,marketEntry[1]+.45],lane:[11.3,marketCanopy[1],37.21,41.094],
  entrances:{market:marketEntry},roof:4.553,roofs:[marketCanopy],
  plot:[11.57,14.17,32.75,37.38],sign:[14.132,1.688,37.158],
  posts:[11.537,14.214].flatMap(x=>[32.785,35.228,37.233].map(z=>[x,z])),
  baskets:[11.475,11.949,35.519,36.924],planter:[13.826,14.301,35.557,36.897],
  stores:[[11.671,12.109,31.914,32.766],[13.635,14.196,31.981,32.766]],
  stalls:[[11.58,12.101,32.887,34.953],[13.566,14.15,32.909,34.915]]
});
marketSite.lane[0]=marketSite.local(...mall.world(mall.approach[1],mall.front))[0];
// The two ends of the public transport walk use their own plan origins.
const terminalPlan=aviationPlan();
export const airfield=defineSite({
  id:'air',origin:[-31,65],position:[-31,65],heading:0,scale:1,
  ...terminalPlan,footprint:apronBounds,approach:[-43.18,-18.62,54.27,76.28],
  entrances:{'aviation-terminal':[-31,55.524,2.901,.207]},
  views:{waiting:[-31.031,57.87,Math.PI+.138,.029],window:[-34.201,66.221,-1.913,.032]},
  terminal:[-42.10,-32.85,62.90,76.008],front:63.2,door:[-38.29,-36.61],
  envelope:[-41.47,-33.42,63.37,reclaimWall],
  roof:0,roofs:[[-42.89,-32.08,61.68,70.65,8.104],[-27.544,-22.051,56.82,63.48,4.08],
    // The new eave and control cab extend beyond the main roof. Their
    // projections guard takeoff and landing, not the walkable kerb below.
    [-42.80,-33.56,60.74,61.69,4.68],[-33.66,-31.84,61.64,63.41,5.45],
    // Include the swept tip and its walking clearance during the initial rise.
    [-30.69,-18.93,64.42,76,4.34],[-42.592,-32.347,69.311,76.198,4.566],
    ...apronClearance,...(terminalPlan.wingRoof||[])]
});
export const harbour=defineSite({
  id:'port',origin:[95.7,60.3],position:[95.7,60.3],heading:0,scale:1,
  footprint:[88.45,122.68,53.26,62.51],approach:[88,122.77,53.05,62.77],
  // Keep the forward board below the mini-map on arrival and on return.
  entrances:{'passenger-pier':[93.973,60.3,-1.491,.164]},
  views:{shelter:98.948,ship:111.545},
  roof:0,roofs:[
    // The folded passenger roof extends beyond the waiting room. Fit the
    // shore edge and two tapered sections over the ramp before the low deck.
    [88.45,96.16,53.88,62.53,4.69],[96.14,97.48,53.88,58.18,4.19],
    [96.14,99,58.18,62.53,4.02],
    [111.65,122.45,53.23,58.23,5.37],[96.48,118.38,59.3,61.3,1.71]]
});
// North and south ends of the same campus lane. Child coordinates stay
// relative to their own front doors. Plan changes do not edit lesson data.
import {hospitalPlan} from './civic-landmarks/hospital-plan.js';
const clinicMount={id:'clinic',origin:[0,0],position:[0,0],heading:0,scale:1};
// This is the child's transform into the lane, before the lane is placed.
// Cover both edges of the old crossing and the bounding box of each
// relocated return. The sports walk cannot step over a narrow seam.
const localClinic=defineSite(clinicMount);
const gardenLinks=hospitalPlan.paths.map(rect=>{
  const [a,b,c,d]=localClinic.bounds(rect);
  return [Math.min(rect[0],a),Math.max(rect[1],b),Math.min(rect[2],c),Math.max(rect[3],d)];
});
export const healthLane=defineSite({
  id:'health-lane',origin:[0,0],position:[-25,8],heading:0,scale:1,
  footprint:[-6.09,10.5,-6.96,21],paths:[[-1.325,10.5,.6,4],[-1.325,1.325,4,10.875],...gardenLinks]
});
export const clinic=defineSite({
  ...clinicMount,parent:healthLane,...hospitalPlan.site
});
export const farm=defineSite({
  id:'farm',parent:healthLane,origin:[0,0],position:[0,16],heading:0,scale:1,
  footprint:[-5.5,6,-5.125,4.97],approach:[-5.631,6.063,-6.228,5.095],
  // The high edge of the sloping workbench awning projects to z=-5.093.
  // Include its thickness in the takeoff margin, clear of the path behind it.
  roof:0,roofs:[[-4.476,4.447,-3.341,3.2,3.793],[-5.42,5.827,-5.11,-3.221,3.02]],
  entrances:{garden:[0,4.84,0,.038]},views:{rows:[-2.384,4.917,-.47,-.04]},
  beds:[-3.2,0,3.2].map(x=>[x-.867,x+.867,-2.488,2.498]),
  trellis:[-4.253,-1.058,1.058,4.247].flatMap(x=>[-2.648,0,2.648].map(z=>[x,z])),
  canopy:[-5.18,5.628].flatMap(x=>[-4.858,-3.416].map(z=>[x,z]))
});
// The two teaching rooms face north across the same street as the mall.
// Keep their original plan coordinates, including the exposure and lamp marks.
function gallery(id,place,x,radius,door,position){
  const grid=id==='grid',front=45.4,l=x-radius,r=x+radius;
  // Fit the end to the last apparatus including body and masonry.
  const back=grid?workshopBack([...Object.values(gridEquipment),facultyDesk],.713):
    workshopBack(Object.values(waferEquipment),.71);
  const extension=teachingWing(id,grid?gridWorks:waferWorks,back);
  const extra=teachingPlan([l,r,front,back],extension,!grid);
  return defineSite({id,parent:frontage,origin:[x,front],position,heading:0,scale:1,
    ...extra,footprint:[l,r,front,back],approach:[l,r,42.83,back],
    enclosure:[l+.18,r-.18,front+.106,back-.18],
    front,back,door:[x-door,x+door],roof:grid?6.916:5.721,
    roofs:grid?slopeCaps(l,r,front,back):cleanCaps(l,r,front,back),
    openings:[[l+.15,.88,front-.086,r-.15,2.655,front+.102],
      [x-door,0,front-.281,x+door,2.611,front+.102],...(extension?[extra.rearOpening]:[])],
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
const track=[20.15,25,campusZ-4.8,centreZ+4.8];
// The top edge, bottom edge, half-width and axis define both the visible
// opening in the street and a continuous flight down to B1. Coordinates of
// the coach and station equipment stay in the platform frame throughout.
const stairs=[
  {id:'metro-centre',axis:0,at:centreZ,top:8.12,end:platform[0],half:1.05,run:2.12},
  {id:'metro-campus',axis:1,at:15.56,top:12.72,end:campus[2],half:.79,run:1.93}
].map(s=>{
  const {at,axis,top,end,half,run}=s;
  const point=(d,c=0)=>axis?[at+c,d]:[d,at+c];
  const rect=(a,b,w)=>axis?[at-w,at+w,a,b]:[a,b,at-w,at+w];
  return {...s,point,rect,steps:24,opening:rect(top,end,half),shell:rect(top-.36,end+.14,half+.23),
    entry:[...point(top-run),axis?Math.PI:-Math.PI/2,axis?.074:.025]};
});
export const metroLine=defineSite({
  id:'metro',origin:[22.5,32],position:[29.5,32],heading:0,scale:1,datum:-4.32,
  footprint:[5.72,25,10.4,track[3]],zones:[platform,campus,track,...stairs.map(s=>s.rect(s.top-s.run-.17,s.end,s.half+.23))],
  roof:0,roofs:stairs.map(s=>[...s.shell,3.43]),
  platform,campus,stairs,track,platformX:18.6,trackX:22.5,centreZ,campusZ,
  entrances:Object.fromEntries(stairs.map(s=>[s.id,s.entry]))
});
// Fictional neighbourhood service. Keep the seats and stop markers local
// to the route. The three tiny curb areas do not claim the shops between.
const stops=[
  ['old','車站前',-48.62,43.28,-2.32,[-46.205,45.47],.112],
  ['plaza','中央廣場',-18.15,11.22,-.392,[-19.708,11.89],.15],
  ['shops','商圈',-10.45,43.55,2.707,[-10.257,42.105],.0875]
];
export const busLine=defineSite({
  id:'shuttle',origin:[-45.9,44.05],position:[-45.9,44.05],heading:0,scale:1,stops,
  footprint:[-51.38,-8.8,8.97,51.34],roof:0,
  zones:[[-51.38,-44.84,42.042,51.34],[-19.078,-16.63,9.2,12.122],[-12.118,-9.606,shopCurb,44.569]],
  apron:[[-47.889,44.222],[-45.123,43.566],[-42.635,42.018],[-40.753,41.185],
    [-39.516,41.189],[-39.516,43.475],[-42.189,45.473],[-43.882,46.411],[-47.889,46.501]],
  laneX:-18.014,crossZ:39.33,
  entrances:Object.fromEntries(stops.map(([id,,x,z,yaw])=>['shuttle-'+id,[x,z,yaw,-.119]])),
  roofs:[[-51.18,-46.42,48.05,51.18,3.059],[-51.436,-44.922,41.551,43.951,4.105],
    [-19.136,-15.443,8.923,10.886,3.783],[-12.465,-9.414,43.329,45.361,3.373]]
});
// Both endpoints are ordinary street landings. The transfer never
// resolves to the underground station centre or a vehicle interior.
export const shopTransfer=[
  busLine.pose(busLine.entrances['shuttle-shops']),
  metroLine.pose(metroLine.entrances['metro-centre'])
];
// Ground railway. Distances increase eastward from the hall centre, then
// north around the quarter circle. A second stop opens on the gym forecourt.
// Keep the actual corridor separate from its overall bounding rectangle.
const stationSquare=[-11.15,11.15,3.59,21.61];
const trackZ=-7.945,bend=14.41,radius=9.79,stopZ=-42.61,railX=bend+radius;
const sportsPlatform=[railX+1.62,railX+5.239,stopZ-5.671,stopZ+5.671];
const spur=[railX-1.79,railX+1.62,stopZ-6.29,trackZ-radius];
// Use a chain of short annular sectors. The outer corner of a single
// enclosing rectangle includes the bus pavement, where a train never goes.
const arc=Array.from({length:12},(_,i)=>{
  const a=i*Math.PI/24,b=(i+1)*Math.PI/24,inner=radius-1.81,outer=radius+1.91;
  return [bend+inner*Math.sin(a)-.04,bend+outer*Math.sin(b)+.04,
    trackZ-radius+inner*Math.cos(b)-.04,trackZ-radius+outer*Math.cos(a)+.04];
});
const northWalk=[railX+1.813,railX+4.203,stopZ-12.414,stopZ];
const gymDistance=bend+Math.PI*radius/2+trackZ-radius-stopZ;
// Keep the visible canopy and the flight surface on the same folds.
// Allow for the end ribs without widening the pedestrian platform.
export const platformEave={
  start:-36.92,bays:36,pitch:1.275,
  sections:[[-6.808,4.281],[-4.262,3.936],[-2.572,4.083]]
};
const rimPad=.06;
const platformEnd=platformEave.start+platformEave.bays*platformEave.pitch;
const platformFront=platformEave.sections.at(-1)[0];
const sportsEaves=sportsPlatform.map((edge,i)=>edge+(i%2?rimPad:-rimPad));
export const stationSite=defineSite({
  id:'rail',origin:[0,0],position:[-72.4,46.8],heading:0,scale:1,
  footprint:[-37.5,sportsPlatform[1],northWalk[2],7.56],roof:0,
  terminal:[-37.5,10.36,-10.3,7.56],bend,radius,railX,stopZ,spur,arc,sportsPlatform,northWalk,
  roofs:[[-10.56,10.56,-3.98,7.58,9.36],[-37.5,platformEnd+rimPad,-9.98,platformFront+rimPad,4.37],
    [...sportsEaves,3.93],[...spur,3.46],...arc.map(rect=>[...rect,3.46])],
  zones:[[-37.5,bend,-9.94,-6.53],[-37.5,9.85,-9.94,-3],[-9.88,9.85,-3,4.7],stationSquare,[9.43,11.36,-3.68,5.6],sportsPlatform,spur,...arc,northWalk],
  // Both side panels belong to the same reading area as the central clock.
  serviceSigns:[-1,1].map(dir=>[dir*3.62,2.316,3.712,1.454,.672]),
  lane:[-6.86,4.98,4,21.6],hall:[-9.28,9.28,-2.6,3.62],platform:[-36.47,8.58,-6.31,-2.46],
  entrances:{'island-station':[.155,16.61,.011,.134],'island-sports':[railX+3.015,stopZ-7.6,Math.PI,.041]},
  stops:[[0,'大廳月台','isle-hall'],[-31,'西側月台','isle-west'],[gymDistance,'體育館站','island-sports']],track:trackZ,edge:-6.64,
  link:[[0,7.2],[10.685,7.2],[10.685,-2.976]],square:stationSquare
});
// Two teaching buildings facing north onto the existing campus paths.
// Coordinates here are local to the front wall. The outdoor A/B shelves,
// public telescope and shopping street remain outside both footprints.
export const school=defineSite({
  id:'school',origin:[0,0],position:[-7.62,21.88],heading:0,scale:1,
  footprint:[-6,6,0,6.84],door:[-1.09,1.09],front:0,eaves:[-6.84,6.84,-1.775,7.535],
  approach:[-6,6,-5.32,6.84],lane:[-2,2,-5.32,0],
  trees:[[-4.612,-4.866,4.45],[4.92,-4.845,4.207],[-7.903,3.667,4.892]],
  entrances:{school:[0,-5.06,Math.PI,.158]},
  roofs:[],roof:5.08
});
export const library=defineSite({
  id:'library',origin:[0,0],position:[8,16.68],heading:0,scale:1,
  footprint:[-6.19,6.19,0,5.76],door:[-4.77,-2.59],front:0,eaves:[-6.64,6.64,-1.587,6.293],
  approach:[-6.19,6.19,-.852,5.76],lane:[-5.52,-2.16,-3.85,.01],
  trees:[[3.693,-3.206,4.381],[7.985,2.376,4.548]],
  entrances:{library:[-3.68,-3.49,Math.PI,.173]},
  roofs:[],roof:5.82
});
// The workshop's existing local +Z points out the front door. Its vertical
// scale, court, pool and shooting geometry must stay in the same proportion.
const rimScale=3.05/2.90;
export const gymSign=Object.freeze([0,4.19,30.38]);
// Option A is off centre: the door keeps its place on the street, the dry
// wing and the pool wing have different widths. Roof spans use the middle.
const {x1:gymL,x2:gymR,z1:gymN,z2:gymS}=gymHall;
export const gymSpan=Object.freeze({middle:(gymL+gymR)/2,reach:(gymR-gymL)/2+.2,rear:gymN});
export const gym=defineSite({
  id:'gym',origin:[0,gymS],position:[-52,-8.35],heading:Math.PI/2,scale:rimScale,heightScale:rimScale,
  footprint:[gymL,gymR,gymN,gymS],entrances:{sports:[0,38.4,0,.094]},
  // The lot keeps its surveyed size. Ground released by the smaller hall
  // stays lawn around it, with the same boundary trees and flight edge.
  plot:[-37.1,37.1,-23.75,29.55],
  lane:[-2.83,2.83,29.4,38.7],zones:[[gymL,gymR,gymN,gymS],[-2.83,2.83,29.4,38.7]],
  // Keep the eastbound rail approach and the public entrance clear.
  trees:[[-9.81,33.64,5.661],[-18.68,33.783,6.838],[-29.245,34.2,6.384],
    [-40.828,20.8,6.61],[-40.1,3.311,6.036],[-40.2,-14.56,6.192],
    [-23.51,-27.473,5.992],[0,-27.582,6.316],[24.363,-27.627,6.873]],
  // The crest shifts across the playing floor and falls away over the pool.
  // Both exterior profiles and the teaching trusses sample this surface.
  ceiling(x,z=2.8){
    const t=(x-gymSpan.middle)/gymSpan.reach,w=37.2*t,v=(z-2.8)/28.6;
    return 10.18+3.26*Math.cos(w*.11)+.62*Math.sin(w*.201)
      +(1.42*v*v+.93*v)*(1-.48*t*t)+2.23*Math.sin(3.91*t+.33)*v;
  },
  eaves:[gymL-.65,gymR+.65,gymN-1.7,31.58],canopy:[-7.88,7.88,gymS,32.64],
  roofs:[],roof:18.12*rimScale
});
// The meridian is a survey reference. The open instrument terrace sits
// clear of the library eaves, shop backs and the two underground platforms.
const deckRadius=4.4;
// Two suspended signs span the edges of the west approach. Keep the
// walkway beneath them clear and reserve only their footprints for flight.
const westSigns=[
  {x:-4.021,z:-1.599,y:2.51,width:1.565,height:.675,meterOffset:-.463},
  {x:-4.021,z:1.594,y:2.51,width:1.938,height:.495}
];
// The 24-hour dial sits above the entry board and the edge of the curved awning.
export const gateClockHeight=board=>board.y+board.height/2+1.061;
export const gateClockRadius=.588;
// roofAt returns the first matching span. Include each sign and its
// support in one span so the lower posts cannot hide the board above.
const westRoof=({x,z,y,width,height,meterOffset=0},i)=>[
  x-.277,x+.3,z-width/2-.105+meterOffset,z+width/2+.105,
  i===0?gateClockHeight({y,height})+gateClockRadius+.086:y+height/2+.12
];
export const skyDeck=defineSite({
  id:'sky',origin:[0,0],position:[20.1,27.96],heading:0,scale:1,
  radius:deckRadius,floor:.095,altitude:deckElevation,westSigns,
  footprint:[-deckRadius,deckRadius,-deckRadius,deckRadius],
  // Derive the bend from the open strip between the rear wall of the
  // library and the two north-facing shops. Guide and ground share it.
  walkway:{axis:0,half:1.125,turn:20,edgeHalf:.627,apron:mall.bounds(campusPaving),
    bend:(library.bounds(library.footprint)[3]+Math.min(...streetWings.map(w=>mall.bounds(w)[2])))/2},
  lane:[-9.12,-3.75,-1.135,1.135],approach:[-9.12,4.56,-4.56,4.56],
  entrances:{observatory:[-8.26,0,-Math.PI/2,.031]},
  instrument:[1.906,-.279],arc:3.716,desk:[-2.268,-2.339,.704],
  // Cover the physical crown, hangers and both supports during takeoff.
  roof:0,roofs:[[-.336,.336,-3.99,3.99,4.968],[.336,3.54,-1.988,1.413,4.911],
    [2.535,3.741,-2.574,2.574,2.992],...westSigns.map(westRoof),
    // Cover the low awning as well as the wider rotated street model.
    // Its eastern tip meets the meridian. The centre lane stays open.
    [-4.36,-.322,-4.56,-.679,3.493]]
});
// East end of the meridian walk. All dimensions below are island drawing
// units. The visitor centre, tower, capsule eye and chase camera use one pad.
const mast=[6.26,-4.39],pad=[mast[0],-.62],hall=[-10.08,-1.78,-5.1,5.1];
const [west,east,back,front]=hall,[px,pz]=pad,[mx,mz]=mast;
const apron=[-10.27,10.58,-5.87,5.7],flightWing=portGallery(back);
export const spaceCentre=defineSite({
  id:'spaceport',origin:[0,0],parent:skyDeck,position:[22.4,0],pad,mast,hall,
  footprint:apron,...flightWing,zones:[apron,...(flightWing.annexes||[])],
  approach:[-14.89,10.83,-6.11,6.08],
  lane:[-14.89,-9.9,-1.19,1.19],eaves:[-11.79,10.63,-6.12,6.08],
  entrances:{spaceport:[-13.39,0,-Math.PI/2,.127]},
  padFloor:.614,returnPad:[7.387,3.643],bridge:11.58,leg:[1.43,3.53],floor:.083,
  roof:0,roofs:[[west-.58,east+.58,-2.47,2.47,7.56],
    [west-.52,east+.52,back-.51,front+.51,3.81],
    ...(flightWing.wingRoof||[]),
    [px-1.37,px+1.37,pz-1.37,pz+1.37,14.82],
    [mx-1.05,mx+1.05,mz-1.21,mz+1.18,16.05],
    [mx-.89,mx+.89,mz+1,pz-.7,14.03],
    [-.09,2.99,2.03,5.16,3.96]]
});
export const sites=[school,library,skyDeck,spaceCentre,fire,mall,civic,marketSite,airfield,harbour,clinic,farm,gridHall,waferLab,metroLine,stationSite];
export const siteFor=new Map([...sites,busLine,gym].flatMap(s=>Object.keys(s.entrances).map(id=>[id,s])));
// The public passages are defined in the street's frame. Keep their ends
// on the actual door aprons, even when a whole street moves as one unit.
const alongStreet=(site,u,v)=>frontage.local(...site.world(u,v));
const [left,policeBack]=alongStreet(civic,civic.footprint[1],civic.footprint[2]);
const [right]=alongStreet(fire,fire.lookout.x-fire.lookout.width/2-fire.lookout.margin,fire.lookout.z);
const [garden]=alongStreet(farm,farm.footprint[0],farm.footprint[3]);
const [shop]=alongStreet(mall,mall.footprint[1],mall.front);
const [stall]=alongStreet(marketSite,marketCanopy[0],marketCanopy[2]);
const [,deck]=alongStreet(skyDeck,...skyDeck.entrances.observatory);
const curb=frontage.sidewalks[0];
curb[0]=Math.min(curb[0],alongStreet(civic,civic.eaves[0],civic.footprint[3])[0]);
curb[1]=Math.max(curb[1],alongStreet(marketSite,marketCanopy[1],marketCanopy[3])[0]);
// Pave the west garage turn only up to the edge of the bus shelter.
const [stopLeft,,stopEdge]=busLine.roofs[1];
const [,shelter]=alongStreet(busLine,stopLeft,stopEdge);
const bay=[curb[0],frontage.road[0][0],frontage.road[0][2],shelter];
const passages={
  watch:[left,right,policeBack,curb[2]],
  turn:[left,garden,policeBack-1.62,policeBack],
  sky:[shop,stall,deck+skyDeck.walkway.half,curb[2]]
};
const sidewalks=[...frontage.sidewalks,...Object.values(passages)];
frontage.footprint.splice(0,3,curb[0],curb[1],passages.turn[2]);
export const street={
  road:[...frontage.road,bay],sidewalks,passages,
  walkable:[...frontage.plots,bay,...frontage.road,...sidewalks],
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
