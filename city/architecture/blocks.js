import {skyDeck,spaceCentre} from './sites.js';
import {doors} from '../places.js?v=island-streets-1';
import {units} from './fire-plan.js';
import {school,library,gym,fire,mall,civic,marketSite,airfield,harbour,clinic,farm,gridHall,waferLab,metroLine,busLine,stationSite} from './sites.js';
import {vehicles,section} from '../airport-landside.js?v=city-airport-landside-1';
import {ferryPose} from '../passenger-service.js?v=city-passenger-service-1';
import {pierPlane} from '../passenger-pier.js?v=city-passenger-service-1';
import {platforms} from './metro-plan.js';
import {railFrame} from '../station-line.js';
import {canopyHeight,canopyEdge,canopyFeet} from '../island-station.js';
import {addWaymarks,signLayer} from './waymarks.js';
import {besideBus,stops,canopies} from './shuttle-plan.js';
import {buildForecourtRest} from '../forecourt-rest.js?v=city-forecourt-rest-1';
import {buildMetroStation} from '../metro.js';
import {mallRooms} from '../mall-layout.js';
import {builder} from '../district-world.js?v=island-streets-1';
import {batchMeshes} from '../world.js?v=island-streets-1';
import {limits,sceneBytes,disposeBlock,duringBuild} from './resources.js';

// Outdoor shells and their low-resolution signs belong to the same block.
// Detailed furniture, teaching equipment and vehicles remain lazy.
function fireSilhouette(b){
  b.box(0xdfcfb7,-27.33,1.794,33.099,14.06,3.588,7.801);
  b.box(0xa82c2e,-27.33,3.164,37.411,14.06,1.059,.86);
  b.box(0x3e4955,-27.33,3.715,33.446,14.23,.216,8.756);
  b.box(0xdfcfb7,-30.975,5.294,33.295,6.741,3.203,8.472);
  b.box(0x34485b,-30.975,5.676,37.57,6.556,1.902,.202);
  b.box(0x9b3232,-30.975,6.931,33.476,6.857,.441,8.665);
  for(const unit of units){
    b.box(0x34485b,unit.x,1.348,37.062,2.56,2.685,.132);
    b.box(unit.id==='medical'?0xe8dec6:0xb03330,unit.x,.931,37.145,1.854,1.812,.127);
    b.box(0x34485b,unit.x,1.422,37.222,1.699,.712,.055);
  }
}
function mallSilhouette(b){
  b.box(0xdad1ba,-2.55,2.886,33.74,27.7,5.772,8.08);
  b.box(0x385b64,-2.55,4.14,37.916,27.702,2.86,.312);
  b.box(0x253445,-2.55,5.92,33.85,28.02,.273,8.62);
  b.box(0x3f7c79,-12.43,6.147,33.815,4.877,.294,6.05);
  for(const {x,w,color} of mallRooms){
    b.box(0x385b64,x,1.275,37.794,w-.544,2.441,.216);
    b.box(color,x,2.57,38.253,w-.281,.286,1.449);
    for(let i=-2;i<=2;i++)b.box(0xe2c294,x+i*(w-.35)*.2,4.14,38.12,.131,2.865,.206);
  }
}

function civicSilhouette(b){
  b.box(0xe5e5da,-38.17,1.86,34.5,6.4,3.72,5.7);
  b.box(0xd5e0da,-38.17,1.781,30.019,6.4,3.562,3.346);
  b.box(0x285b78,-38.17,3.59,30.019,6.62,.222,3.546);
  b.box(0x1d4c72,-38.17,1.5,37.36,5.867,2.19,.088);
  b.box(0x265486,-38.17,2.907,37.59,6.617,.551,1.35);
  b.box(0x224668,-38.17,3.959,34.5,6.63,.311,5.72);
  b.box(0xe1dfca,-42.98,2.66,34.535,3.332,.188,4.876);
  b.box(0x27578a,-42.96,.515,34.56,1.619,.79,3.579);
  b.box(0x315769,-42.96,1.128,34.5,1.496,.628,1.87);
}
function marketSilhouette(b){
  b.box(0x347268,12.852,2.929,34.921,3.003,.263,5.179);
  b.box(0xf4cf90,12.852,2.621,37.188,2.191,.359,.139);
  for(const [x,z] of marketSite.posts)b.box(0x654637,x,1.381,z,.09,2.739,.102);
  for(const [l,r,n,f] of marketSite.stalls){
    const x=(l+r)/2,z=(n+f)/2;
    b.box(0x79583c,x,.458,z,r-l,.922,f-n);
    b.box(x<marketSite.origin[0]?0x27765d:0xdc7d2d,x,2.26,z,.993,.16,f-n+.104);
  }
}

function airSilhouette(b){
  const [l,r,n,f]=airfield.terminal;
  b.box(0x618f94,(l+r)/2,1.951,(n+f)/2,r-l,3.9,f-n);
  b.box(0xf7edd3,(l+r)/2,4.147,(n+f)/2-.42,r-l+1.3,.362,f-n+1.8);
  b.box(0x4c867e,(l+r)/2,3.103,n-.396,r-l-.2,.542,.895);
  b.box(0xefedda,section.position[0],1.494,section.position[1],4.68,2.991,5.29);
  const {x,z}=vehicles.plane;
  b.box(0xf7edcf,x,1.379,z,1.419,1.342,9.948);
  b.box(0x356068,x,1.192,z,9.86,.218,1.44);
  b.box(0x306958,x,2.307,z+4.31,.271,2.34,1.246);
}
function portSilhouette(b){
  const {z,deckY,deck,end,half}=pierPlane;
  b.box(0xc09a71,(deck+end)/2,deckY-.089,z,end-deck,.176,half*2);
  for(const a of [-1,1])b.box(0x2c655f,(deck+end)/2,deckY+.76,z+a*half,end-deck,.12,.102);
  b.box(0x436b6c,92.34,3.11,58.047,7.9,.412,8.08);
  b.box(0xecd4ac,91.59,1.471,55.739,6.247,2.878,1.433);
  b.box(0x205168,ferryPose.x,.26,ferryPose.z,9.92,1.69,3.684);
  b.box(0xf6edd5,ferryPose.x,1.742,ferryPose.z,6.525,1.744,3.358);
  b.box(0x427e8f,ferryPose.x+.38,2.127,ferryPose.z,5.963,.767,3.464);
}

function clinicSilhouette(b){
  b.box(0xdddccf,0,1.944,-2.827,10.34,3.935,7.608);
  b.box(0x417373,0,2.183,.997,9.442,2.847,.097);
  b.box(0x286661,0,3.338,1.603,10.547,.587,1.533);
  b.box(0x163f4d,0,4.111,-2.795,10.633,.283,7.79);
  b.box(0xe6eee3,0,4.413,-2.476,3.902,.547,5.649);
  for(const [w,h] of [[.798,.232],[.232,.798]])b.box(0xa43d38,0,3.727,2.404,w,h,.06);
}
function farmSilhouette(b){
  const [l,r,n,f]=farm.footprint;
  b.box(0xe6dabc,(l+r)/2,.021,(n+f)/2,r-l,.211,f-n);
  b.box(0x287b6a,.19,2.63,-4.139,11.086,.281,1.746);
  for(const [x,z] of farm.trellis)b.box(0x66887a,x,1.372,z,.076,2.556,.076);
  for(const [a,bx,c,d] of farm.beds){
    const x=(a+bx)/2;
    b.box(0xaf6e45,x,.336,0,bx-a,.409,d-c);
    for(let j=0;j<5;j++){
      const z=c+(j+.5)*(d-c)/5;
      b.rod(0x806348,x,1.146,z,.031,1.61,.031);
      b.ball(j%2?0x588847:0x4b784c,x,1.121,z,.392,.596,.383);
      b.ball(0xdf6141,x+(j%2?-.27:.27),1.044,z+.202,.134,.142,.134);
    }
  }
}

// A block owns scenery only. Place IDs, visits, running experiments, door
// positions and player collision stay available independently of its LOD.
function gallerySilhouette(b,site,accent){
  const [l,r,f,z]=site.footprint,m=(l+r)/2,w=r-l;
  b.box(0xe2d9bb,m,1.78,(f+z)*.5+.018,w,3.56,z-f-.036);
  b.box(0x416471,m,1.473,f-.005,w-.31,2.318,.059);
  b.box(accent,m,2.889,f-.14,w+.07,.47,.381);
  b.box(0x354555,m,3.681,(z+f)*.5,w+.21,.252,z-f+.28);
  b.box(0x22434b,m,1.365,f-.102,2.26,2.581,.165);
  for(const x of [l+.165,r-.165])b.box(0xdfc693,x,1.61,f-.072,.249,3.2,.221);
  b.box(accent,m,2.78,f-.388,3.61,.151,1.036);
  if(site===gridHall)b.ball(0xffde74,m,3.335,f-.319,.269,.269,.181);
  else b.rod(0x99cbcf,m,3.344,f-.32,.61,.08,.61,Math.PI/2);
}
function stationSilhouette(b){
  const {railX:x,stopZ:z,sportsPlatform:[,,lo,hi],bend,radius,track}=stationSite;
  // Show a continuous track without boarding hardware at street distance.
  const end=bend+radius*Math.PI/2;
  const step=(end-bend)/8;
  b.box(0x756c60,(bend-37)/2,-.017,track,bend+37,.065,2.43);
  b.box(0x756c60,x,-.017,(track-radius+lo)/2,2.43,.065,track-radius-lo);
  for(let i=0;i<8;i++){
    const [a,bz,t]=railFrame(bend+(i+.5)*step);
    b.box(0x756c60,a,-.016+(i%2)*.002,bz,step+.226,.065,2.43,0,t);
  }
  b.box(0x09686a,x+3.29,3.43,z,4.27,.224,hi-lo+.74);
  b.box(0xe8ddbb,x+3.29,.036,z,3.93,.152,hi-lo);
  for(const d of [-4.52,4.52])b.box(0x21454a,x+4.78,1.721,z+d,.21,3.429,.21);
  b.box(0x517479,0,1.79,.42,18.53,3.54,6.42);
  b.box(0xd1ba8b,0,.053,.42,18.55,.106,6.47);
  b.box(0x364651,0,1.57,3.655,5.12,3.1,.09);
  // Keep the alternating timber soffit, white rolling edge and branching
  // columns visible before the ticket hall, coach or platform props stream in.
  const span=20.68/16;
  for(let j=0;j<16;j++){
    const l=j*span-10.34,r=l+span,u=(l+r)*.5,f=canopyEdge(u);
    const y=(canopyHeight(l)+canopyHeight(r))*.5;
    const slope=Math.atan2(canopyHeight(r)-canopyHeight(l),span);
    const width=span/Math.cos(slope)+.08;
    b.box(0x147678,u,y,(f-3.63)/2,width,.297,f+3.63,0,0,slope);
    b.box(0xffefcf,u,y-.033,f,width,.368,.154,0,0,slope);
    b.box(j%2?0xce935f:0xddac71,u,y-.204,(f+2.75)/2,width,.126,f-2.75,0,0,slope);
  }
  for(const [u,f] of canopyFeet){
    const h=canopyHeight(u)-1.55;
    b.box(0xf6efd6,u,h/2,f,.199,h,.257);
    for(const side of [-1,1])b.box(0xf6efd6,u+.386*side,h+.634,f,.151,1.59,.214,0,0,-side*.54);
  }
  for(const side of [-1,1])for(let i=0;i<6;i++)
    b.box(0xc98e56,side*(5.421+i*.669),1.81,3.72,.149,3.62,.25);
  b.box(0x246270,-13.65,3.979,-4.76,45.39,.251,3.6);
  b.box(0xd3cab1,-13.9,.01,-4.83,45.28,.18,3.65);
  for(let x=-35.68;x<=8.5;x+=6.16)b.box(0xb88658,x,2.05,-3.25,.215,3.94,.215);
}
function shuttleSilhouette(b){
  buildForecourtRest(b);
  for(const p of stops){
    const [x,y,z,w,d]=canopies[p.i];
    b.box(0x146161,x,y,z,w,.187,d);
    b.box(0xe59822,x,y-.166,z,w,.146,d);
    const [a,h,c]=p.map.mount();
    b.box(0x193443,a,h+1.453,c,1.777,1.41,.167);
    for(const side of [-1,1])b.box(0x3a535d,a+side*.783,1.36,c,.1,2.72,.114);
    const [u,,v]=p.pole.mount();
    b.box(0x193443,u,1.372,v,.141,2.744,.137);
    b.box(0xe59822,u,2.082,v,.434,.731,.135);
  }
}
// The public paths still see the roof profile after private rooms and
// lettering are freed. No high-resolution shell is part of the plaza.
function schoolProfile({box}){
  box(0xb65b3f,0,1.48,3.44,11.99,2.96,6.79);
  box(0x345863,0,1.48,-.018,10.76,1.87,.117);
  for(const sign of [-1,1]){
    box(0xce8252,4.94*sign,1.754,-.162,1.16,3.508,.661);
    box(0x873e30,4.94*sign,3.507,-.162,1.27,.177,.855);
    box(0xb86b47,.803*sign,3.856,-.329,1.93,.228,.761,0,0,-sign*.48);
    box(0x1e5860,3.265*sign,3.86,3.1,6.64,.206,8.143,0,0,-sign*.132);
  }
  box(0x18414b,0,1.318,-.183,2.2,2.64,.192);
}
function libraryProfile({box}){
  box(0x355966,0,1.565,2.88,12.328,3.13,5.761);
  box(0x246554,0,3.519,2.49,13.21,.299,7.08,-.06);
  box(0xd29453,0,3.233,-.671,13,.41,1.214);
  box(0x173d46,-3.68,1.2,-.067,2.14,2.401,.145);
  for(let i=0;i<13;i++)box(0xd49e62,-1.865+i*.627,1.535,-.143,.152,3.069,.277,0,.452);
}
function gymProfile({box}){
  box(0x29576a,0,3.19,2.8,73.96,6.38,53.29);
  for(let i=0;i<12;i++){
    const x=(i-5.5)*6.19,h=gym.ceiling(x);
    const slope=Math.atan2(gym.ceiling(x+3.095)-gym.ceiling(x-3.095),6.19);
    box(0x3d737d,x,(h+6.08)/2,2.8,6.214,h-6.08,53.25);
    box(0xe6e5da,x,h,2.81,6.31/Math.cos(slope),.61,54.139,0,0,slope);
  }
  box(0xa34128,0,5.24,29.616,73.935,1.077,.371);
  box(0x153e58,0,2.254,29.701,6.67,4.51,.304);
  box(0xdf7535,0,4.978,30.53,10.76,.356,2.513);
}
function skyProfile(b){
  // Keep the meridian recognizable from the library and in flight.
  const {arc,radius,instrument:[x,z],floor,altitude}=skyDeck;
  const entry=skyDeck.entrances.observatory[0];
  b.box(0xe4d6b8,(entry-3.73)/2,.005,0,-entry-3.73,.155,2.25);
  b.rod(0xdad1af,0,floor/2,0,radius,floor,radius);
  b.box(0xdaaf5d,0,floor+.006,0,.14,.014,arc*2);
  const phi=altitude*Math.PI/180;
  b.rod(0x245260,x,.926,z,.26,1.81,.26);
  b.rod(0xebeedc,x,1.988,z,.234,2.88,.234,phi-Math.PI/2);
  b.rod(0x1f505b,x,1.988+1.265*Math.sin(phi),z-1.265*Math.cos(phi),.309,.414,.309,phi-Math.PI/2);
  for(const side of [-1,1])b.rod(0x1d4b54,0,.57,side*arc,.285,1.07,.285);
  for(let i=0;i<12;i++){
    const a=(i+.5)*Math.PI/12;
    b.box(0xba873d,0,.968+arc*Math.sin(a),arc*Math.cos(a),.149,.996,.153,-a);
  }
  b.box(0x20545c,-2.328,3.038,-2.684,3.84,.245,1.584,0,.69);
  for(const d of [-1,1])b.box(0x224f56,-2.328+d*1.39,1.531,-2.684-d*.89,.165,3.036,.165);
}
function launchProfile({box,rod,ball}){
  const [w,e,n,s]=spaceCentre.hall,[x,z]=spaceCentre.pad,[u,v]=spaceCentre.mast;
  const dark=0x164253,porcelain=0xececdf,orange=0xe65b26;
  box(0xc2c7be,.089,.022,0,20.78,.11,11.442);
  for(const side of [-1,1]){
    box(0x43808c,(w+e)/2,1.833,side*3.25,e-w,3.59,3.41);
    box(porcelain,(w+e)/2,3.636,side*2.701,e-w+2,.295,5.723,side*.192);
  }
  box(dark,w-.461,3.175,0,.737,.814,9.541);
  box(orange,w-.866,3.62,0,.062,.165,9.534);
  box(orange,u,7.35,v,1.53,14.71,1.58);
  box(porcelain,u,12.42,(v+z)/2,1.4,1.87,z-v);
  for(let i=1;i<=6;i++)box(dark,u,2.26*i,v,1.811,.207,1.77);
  rod(0x778588,x,.291,z,2.056,.571,2.056);
  rod(porcelain,x,6.421,z,.965,11.59,.965);
  rod(dark,x,7.311,z,.986,1.03,.986);
  rod(orange,x,10.051,z,.982,.427,.982);
  ball(porcelain,x,12.11,z,.943,1.98,.943);
  rod(dark,x,12.34,z,.931,.37,.931);
}
export const blocks=[
  {id:spaceCentre.id,site:spaceCentre,places:['spaceport'],range:5.81,frontDoor:true,
    preview:launchProfile,load:()=>import('./spaceport.js')},
  {id:skyDeck.id,site:skyDeck,places:['observatory'],range:4.96,frontDoor:true,
    preview:skyProfile,load:()=>import('./sky-studio.js')},
  {id:school.id,site:school,places:['school'],range:6.82,frontDoor:true,
    preview:schoolProfile,load:()=>import('./school.js')},
  {id:library.id,site:library,places:['library'],range:5.25,frontDoor:true,
    preview:libraryProfile,load:()=>import('./library.js')},
  {id:gym.id,site:gym,places:['sports'],range:5.7,frontDoor:true,tile:22,
    preview:gymProfile,load:()=>import('./gym.js')},
  // A campus interior is chosen by its door. It has no street radius
  // and shares the same exclusive owner and release accounting as a block.
  ...doors.map(({id})=>({id,room:true,places:[id],
    load:()=>import('./campus-room.js').then(m=>m.room(id))})),
  {id:fire.id,site:fire,places:Object.keys(fire.entrances),preview:fireSilhouette,
    load:()=>import('./firehouse.js').then(m=>m.firehouse)},
  {id:mall.id,site:mall,places:Object.keys(mall.entrances),lane:mall.approach,preview:mallSilhouette,
    load:()=>import('./mall.js').then(m=>m.mall)},
  {id:civic.id,site:civic,places:Object.keys(civic.entrances),preview:civicSilhouette,
    load:()=>import('./civic.js')},
  {id:marketSite.id,site:marketSite,places:Object.keys(marketSite.entrances),preview:marketSilhouette,range:4.35,
    load:()=>import('./market.js')},
  {id:airfield.id,site:airfield,places:Object.keys(airfield.entrances),preview:airSilhouette,
    load:()=>import('./terminal.js')},
  {id:harbour.id,site:harbour,places:Object.keys(harbour.entrances),preview:portSilhouette,
    load:()=>import('./harbour.js')},
  {id:clinic.id,site:clinic,places:Object.keys(clinic.entrances),preview:clinicSilhouette,
    load:()=>import('./clinic.js')},
  {id:farm.id,site:farm,places:Object.keys(farm.entrances),preview:farmSilhouette,
    load:()=>import('./farm.js')},
  // These exhibits face the shopping street. They need no geometry
  // download for visitors continuing on the far pavement to the pier.
  {id:gridHall.id,site:gridHall,places:Object.keys(gridHall.entrances),lane:gridHall.approach,range:4.12,
    preview:b=>gallerySilhouette(b,gridHall,0x9b5735),load:()=>import('./power-studio.js')},
  {id:waferLab.id,site:waferLab,places:Object.keys(waferLab.entrances),lane:waferLab.approach,range:4.12,
    preview:b=>gallerySilhouette(b,waferLab,0x226274),load:()=>import('./wafer-studio.js')},
  {id:metroLine.id,site:metroLine,places:Object.keys(metroLine.entrances),range:3.36,
    preview:b=>platforms.forEach(p=>buildMetroStation(b,p)),load:()=>import('./metro-studio.js')},
  {id:busLine.id,site:busLine,places:Object.keys(busLine.entrances),range:.31,preview:shuttleSilhouette,
    load:()=>import('./shuttle-studio.js')},
  {id:stationSite.id,site:stationSite,places:Object.keys(stationSite.entrances),range:5.6,
    preview:stationSilhouette,load:()=>import('./station-studio.js')}
];
const shuttleBlock=blocks.find(b=>b.site===busLine);
export const streamedPlaces=new Set(blocks.flatMap(b=>b.places));
function distance(place,block){
  if(block.room)return place.room===block.id?0:Infinity;
  if(block.site)return block.site.distance(place);
  const {x,z,lift}=place,[l,r,n,s]=block.bounds;
  return Math.hypot(Math.max(l-x,0,x-r),Math.max(n-z,0,z-s),Math.max(0,(lift||0)-8));
}
function inApproach(place,block){
  const lane=block.lane||block.site?.lane;
  return lane&&block.site.within(place.x,place.z,lane);
}
const paint=()=>new Promise(resolve=>requestAnimationFrame(resolve));

export function createBlocks({scene,software,equipment,refresh,measure=()=>0,connecting=()=>false}){
  const active=new Map();
  let revision=0,owner='';
  function abandon(rec){
    rec.iterator?.return?.();
    if(rec.pieces?.length){
      // Before installation nothing has been registered with the controls
      // or uploaded to WebGL. Drop even the partially built room immediately.
      for(const part of rec.pieces)disposeBlock(part);
      rec.pieces.length=0;
    }
    rec.pieces=rec.iterator=rec.partial=null;
  }
  function discard(rec){
    rec.cancelled=true;
    abandon(rec);rec.program=null;rec.insert=null;
    if(rec.model)disposeBlock(rec.model,equipment);
    active.delete(rec.id);
    revision++;
    if(rec.requested)measure(rec.loading?'cancel':'release',rec.id);
  }
  // Only the small state from the existing experiment survives a street
  // change. The movable workpiece is owned and metered with the near room.
  const displays=new Map();
  function replaceDisplay(rec){
    if(!rec?.program?.display||rec.lod!=='near')return;
    const input=displays.get(rec.id)?.value;
    if(!input&&!rec.insert?.length)return;
    for(const part of rec.insert||[])disposeBlock(part);
    rec.insert=[];
    rec.size=sceneBytes(rec.model,software);
    if(input){
      const list=[],meter={bytes:0,peak:0};
      duringBuild(meter,()=>rec.program.display(list,input));
      const group=batchMeshes(list);
      const {total:amount,cpu}=sceneBytes(group,software);
      // While the bench remains in view include the new piece's CPU buffers
      // and the largest temporary allocation. GPU upload is a later event.
      rec.partial={cpu,gpu:0,scratch:meter.peak,total:cpu+meter.peak};
      const building=measure('display-build',rec.id);
      rec.partial=null;
      if(building>limits.active||rec.size.total+amount>limits.resident||
          measure('display-admit',rec.id)+amount>limits.active){
        disposeBlock(group);
        revision++;
        return;
      }
      rec.insert=group.children.slice();
      for(const part of rec.insert){
        if(rec.site.shifted)part.userData.localGeometry=true;
        rec.model.add(part);
      }
      group.clear();
    }
    rec.size=sceneBytes(rec.model,software);
    measure('display',rec.id);
    revision++;
  }
  function setDisplay(id,value){
    const key=value?JSON.stringify(value):'';
    if((displays.get(id)?.key||'')===key)return;
    if(value)displays.set(id,{value,key});
    else displays.delete(id);
    replaceDisplay(active.get(id));
    return true;
  }
  function install(rec,model,lod){
    if(rec.site){
      const signs=[];
      addWaymarks(signs,rec.id,lod);
      for(const sign of signs)model.add(sign);
      rec.site.place(model);
    }
    const size=sceneBytes(model,software);
    if(lod==='near'&&(size.total>limits.resident||measure('admit',rec.id)+size.total>limits.active)){
      disposeBlock(model);
      throw new RangeError(rec.id+' exceeds the remaining scene budget');
    }
    if(rec.model)disposeBlock(rec.model,equipment);
    // Fill the depth buffer with the front walls before the distant campus.
    // Glass remains in the transparent pass and the view beyond stays live.
    if(lod==='near'&&rec.site)model.renderOrder=-1;
    rec.model=model;rec.size=size;rec.lod=lod;
    model.visible=rec.visible;
    model.traverse(mesh=>{
      if(mesh.userData.streetSign)mesh.layers.set(signLayer);
      if(mesh.isMesh||mesh.userData.channel)equipment.register(mesh);
    });
    scene.add(model);
    revision++;
    if(lod==='near')measure('ready',rec.id);
  }
  function checkpoint(rec,parts){
    // Until installation only CPU arrays exist. Add the largest simultaneous
    // scratch allocation to all pieces so far, a conservative upper bound.
    const {cpu}=sceneBytes(parts);
    const scratch=rec.meter.peak;
    rec.partial={cpu,gpu:0,scratch,total:cpu+scratch};
    if(measure('build',rec.id)>limits.active)throw new RangeError(rec.id+' construction budget');
  }
  async function load(block,rec){
    rec.loading=true;
    rec.pieces=[];
    rec.meter={bytes:0,peak:0};
    measure('request',rec.id);
    try{
      const module=await block.load(),build=module.build||module;
      if(rec.cancelled)return;
      const result=duringBuild(rec.meter,()=>build(rec.pieces));
      if(!result?.isGroup){
        rec.iterator=result;
        // Give up ownership synchronously on a street change, even while
        // waiting on import() or the frame between two rooms.
        while(!duringBuild(rec.meter,()=>result.next()).done){
          checkpoint(rec,rec.pieces);
          await paint();
          if(rec.cancelled)return;
        }
      }
      if(rec.cancelled)return;
      const model=result?.isGroup?result:batchMeshes(rec.pieces,block.tile);
      checkpoint(rec,model);
      rec.pieces=rec.iterator=rec.partial=null;
      install(rec,model,'near');
      rec.program=module;
      replaceDisplay(rec);
    }catch(error){
      if(!rec.cancelled){
        abandon(rec);rec.failed=true;
        console.warn('District unavailable',block.id,error);
      }
    }finally{
      rec.loading=false;
      if(!rec.cancelled)refresh();
    }
  }
  function nearest(place){
    if(place.mode!=='walk')return null;
    if(place.room)return blocks.find(b=>b.room&&b.id===place.room);
    if(besideBus(place))return shuttleBlock;
    const changing=connecting();
    let best=null,cost=Infinity;
    for(const block of blocks){
      // The spaceport walk crosses directly over the B1 tracks. A street
      // door must never outrank an underground platform in the same X/Z.
      if(block.site===spaceCentre&&place.elevation<0)continue;
      // Stay with the transit network until the visitor leaves the footpath.
      if(changing&&!(Array.isArray(changing)?changing.includes(block.site):
          block.site===metroLine||block.site===busLine||block.site===stationSite))continue;
      const d=distance(place,block);
      const held=owner===block.id;
      if(d>=(block.range??8.4)+(held?2.05:0))continue;
      // A shallow dead band prevents rebuilding at every step on the seam.
      // Opposite shopfronts can be closer to the other's map landing.
      // Give each entrance its own approach before applying hysteresis.
      const inLane=inApproach(place,block);
      if(inLane&&block.frontDoor)return block;
      // The other side of the lane belongs to the telescope and the mall.
      if(block.site===library||block.site===school){
        const [,z]=block.site.local(place.x,place.z);
        if(z>block.site.footprint[3]+.7)continue;
      }
      const entered=d===0&&block.preview||inLane;
      const score=(inLane?0:d)-(entered?1:0)-(held?.78:0);
      if(score<cost){cost=score;best=block;}
    }
    return best;
  }
  function update(place,inside,camera,vehicle='',inspection=null){
    const eye=place.mode==='overview'?{x:0,z:0}:place;
    const desired=blocks.map(block=>({block,d:distance(eye,block)}));
    // In transit retain the loaded vehicle rather than streaming all
    // the unrelated interiors that pass the window.
    const next=vehicle||nearest(place)?.id||'';
    // Two phases are intentional. Registry order must never affect whether
    // the previous building is still live when its replacement starts.
    if(next!==owner){
      if(owner&&active.has(owner))discard(active.get(owner));
      owner=next;
    }
    for(const {block,d} of desired){
      let rec=active.get(block.id);
      const near=owner===block.id;
      const far=!place.room&&block.preview&&d<(place.flying?67:45);
      let visible=!inside||inside===block.id||(inside==='cinema'&&block.id==='mall');
      if(rec&&!near&&(rec.requested||!far)){discard(rec);rec=null;}
      if(!near&&!far)continue;
      if(!rec){
        rec={id:block.id,site:block.site,visible};
        active.set(block.id,rec);
        if(block.preview){
          const list=[];
          const facade=builder(list);
          block.preview(facade);
          for(const [x,z,h] of block.site?.trees||[]){
            facade.rod(0x71492f,x,h*.32,z,h*.027,h*.64,h*.027);
            facade.ball(0x477455,x,h*.754,z,h*.281,h*.251,h*.281);
          }
          install(rec,batchMeshes(list,64),'far');
        }
      }
      if(inspection&&!near&&rec.model&&inspection.obstructed(rec.model,camera.position))visible=false;
      if(rec.visible!==visible){rec.visible=visible;revision++;}
      if(near&&!rec.requested){rec.requested=true;load(block,rec);}
      if(!rec.model)continue;
      rec.model.visible=visible;
      if(visible&&rec.lod==='near'){
        const {x,z}=block.site?.locate(place)??place;
        const room=block.id==='mall'&&!place.flying&&place.elevation===0&&z>32.73&&z<36.99
          ?mallRooms.find(r=>x>=r.left&&x<=r.right):null;
        for(const mesh of rec.model.children){
          if(mesh.userData.roofPanel)mesh.visible=!inspection?.cutaway;
          // Two shops along the same side of a corridor cannot see
          // each other's fittings through their common rear wall.
          if(mesh.userData.shop){
            if(!mesh.userData.channel)mesh.visible=true;
            if(room&&room.id!==mesh.userData.shop)mesh.visible=false;
            if(!mesh.visible)continue;
          }
          if(mesh.userData.architecture!=='detail')continue;
          const sphere=mesh.geometry.boundingSphere;
          if(block.site?.shifted){
            const [u,v]=block.site.world(sphere.center.x,sphere.center.z);
            const p=camera.position;
            mesh.visible=Math.hypot(p.x-u,p.y-sphere.center.y*(block.site.heightScale??1),p.z-v)<sphere.radius*Math.max(block.site.scale,1)+9;
          }else mesh.visible=camera.position.distanceToSquared(sphere.center)<(sphere.radius+9)**2;
        }
      }
    }
    return revision;
  }
  function status(place){
    if(place.mode!=='walk'||place.flying)return '';
    const target=nearest(place);
    if(target===shuttleBlock){
      if(!besideBus(place))return '';
    }else if(!target?.places.length)return '';
    // A map arrival on the signed approach already belongs to its door.
    // Reserve the guide before the near module arrives, including on the
    // outer part of the lane where passing traffic needs no loading UI.
    else if(distance(place,target)>=(target.range??8.4)-1.42&&
      !(target.frontDoor&&inApproach(place,target)))return '';
    const rec=active.get(target.id);
    return rec?.failed?'failed':rec?.lod==='near'?'':'loading';
  }
  const program=()=>active.get(owner)?.program;
  return {update,status,setDisplay,
    showing:id=>!!active.get(id)?.model?.visible,
    // Live transport reads the existing controller; the block owns only
    // a view. Once released no mesh, event or callback is retained here.
    present(id,state){
      const rec=active.get(id);
      if(!rec?.program?.present||!rec.visible)return false;
      rec.program.present(rec.model,state);
      return true;
    },
    get inspect(){return program()?.inspect;},
    // A temporary camera may borrow the street model only while the walk
    // is paused. Scene ownership and disposal remain here.
    get launchPad(){return active.get('spaceport')?.lod==='near'?active.get('spaceport').model:null;},
    walkAt:place=>program()?.walks?.find(w=>w.near(place)),
    fixtureAt:(place,values)=>program()?.fixtureAt?.(place,values),
    visible(){return [...active.values()].flatMap(r=>r.model?.visible?r.model.children:[]);},
    sizes(){
      const items=[];
      for(const {id,lod,size,partial} of active.values()){
        if(size)items.push({id,lod,...size});
        if(partial)items.push({id,lod:'build',...partial});
      }
      return items;
    },
    close(){for(const rec of active.values())discard(rec);displays.clear();}
  };
}
