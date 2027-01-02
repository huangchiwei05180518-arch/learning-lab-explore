import {fireLookoutAt} from '../fire-lookout.js?v=island-streets-1';
import {post,onCampWalk} from '../camp-exhibition.js?v=city-camp-indoors-1';
import {cleanProfile} from './wafer-forms.js';
import {greenSlope,teachingSilhouette} from './slope-forms.js';
import {tower,rise,bollards,postOffice} from './z01-ground.js';
import {roomAsset} from './interior-plan.js';
import {marketSilhouette} from './garden-forms.js';
import {hospitalStreet} from './civic-landmarks/hospital-exterior.js';
import {waitAtDoor} from './civic-landmarks/hospital-threshold.js';
import {libraryCrossing} from './civic-landmarks/library-crossing.js';
import {gymProfile} from './arena-forms.js';
import {schoolProfile,libraryProfile} from './campus-forms.js';
import {skyDeck,spaceCentre} from './sites.js';
import {transferProfile} from './transfer-bay.js';
import {deckProfile} from './sky-housing.js';
import {doors} from '../places.js?v=island-streets-1';
import {policeEmblem} from './precinct-sign.js';
import {fireSilhouette,civicSilhouette,mallSilhouette} from './street-forms.js';
import {school,library,gym,fire,mall,civic,marketSite,airfield,harbour,clinic,farm,gridHall,waferLab,metroLine,busLine,stationSite} from './sites.js';
import {airportStreet} from './civic-landmarks/air-front.js';
import {ferryProfile} from './ferry-rim.js';
import {fieldShelter} from './grow-cover.js';
import {harbourFront} from './pier-vault.js';
import {ferryPose} from '../passenger-service.js?v=city-passenger-service-1';
import {portStreet} from './civic-landmarks/port-front.js';
import {portVerge} from './port-verge.js';
import {pierPlane} from '../passenger-pier.js?v=city-passenger-service-1';
import {platforms} from './metro-plan.js';
import {railFrame} from '../station-line.js';
import {terminalProfile} from './terminal-forms.js';
import {onDrillDeck} from './fire-plan.js';
import {addWaymarks,signLayer} from './waymarks.js';
import {letterPlates} from './sign-legibility.js';
import {besideBus,stops} from './shuttle-plan.js';
import {stopProfile} from './shuttle-crowns.js';
import {buildForecourtRest} from '../forecourt-rest.js?v=city-forecourt-rest-1';
import {buildMetroStation} from '../metro.js';
import {mallRooms} from '../mall-layout.js';
import {builder} from '../district-world.js?v=island-streets-1';
import {batchMeshes} from '../world.js?v=island-streets-1';
import {limits,sceneBytes,disposeBlock,duringBuild} from './resources.js';

// Outdoor shells and their low-resolution signs belong to the same block.
// Detailed furniture, teaching equipment and vehicles remain lazy.
function portSilhouette(b){
  portStreet(b);
  const {z,deckY,deck,end,half}=pierPlane;
  b.box(0xc09a71,(deck+end)/2,deckY-.089,z,end-deck,.176,half*2);
  for(const a of [-1,1])b.box(0x2c655f,(deck+end)/2,deckY+.76,z+a*half,end-deck,.12,.102);
  harbourFront(b);
  ferryProfile(b,ferryPose);
}

function farmSilhouette(b){
  fieldShelter(b);
  b.ball(0xdb4124,0,3.067,3.018,.269,.236,.139);
  b.rod(0x276146,0,3.292,3.009,.045,.227,.043);
  b.ball(0x20723e,0,3.257,3.017,.232,.057,.097);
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
  teachingSilhouette(b,site);
  if(site===gridHall){
    b.ball(0xffde74,m,3.335,f-.319,.269,.269,.181);
    greenSlope(b,site);
  }
  else cleanProfile(b,site);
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
  b.box(0xe8ddbb,x+3.29,.036,z,3.93,.152,hi-lo);
  terminalProfile(b,stationSite);
  b.box(0xd3cab1,-13.9,.01,-4.83,45.28,.18,3.65);
}
function shuttleSilhouette(b){
  buildForecourtRest(b);
  for(const p of stops){
    stopProfile(b,p.i);
    const [a,h,c]=p.map.mount();
    b.box(0x193443,a,h+1.453,c,1.777,1.41,.167);
    for(const side of [-1,1])b.box(0x3a535d,a+side*.783,1.36,c,.1,2.72,.114);
    const [u,,v]=p.pole.mount();
    b.box(0x193443,u,1.372,v,.141,2.744,.137);
    b.box(0xe59822,u,2.082,v,.434,.731,.135);
  }
}
function skyProfile(b){
  // Keep the meridian recognizable from the library and in flight.
  const {arc,radius,instrument:[x,z],floor,altitude}=skyDeck;
  const entry=skyDeck.entrances.observatory[0];
  deckProfile(b,skyDeck);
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
function launchProfile(b){
  const {box,rod,ball}=b;
  const [x,z]=spaceCentre.pad,[u,v]=spaceCentre.mast;
  const dark=0x164253,porcelain=0xececdf,orange=0xe65b26;
  box(0xc2c7be,.089,.022,0,20.78,.11,11.442);
  transferProfile(b,spaceCentre);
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
const campusRoom=roomAsset('./campus-room.js');
// The public court stays with the original district at the entrance.
// Only the staffed yard beyond the last garden uses a near-detail slot.
function postProfile(b){
  const rect=(bounds,color,y,h)=>{
    const [l,r,n,s]=bounds;
    b.box(color,(l+r)/2,y,(n+s)/2,r-l,h,s-n);
  };
  rect(post.bounds,0x9caf80,-.075,.131);
  rect(post.lanes,0xac5c42,.01,.026);
  rect(post.yard,0xeadcc3,.012,.022);
  for(const r of [post.dorm,post.ops]){
    rect(r.bounds,0xb1704f,1.51,3.02);
    for(const side of [-1,1]){
      const [l,h,n,s]=r.roof;
      b.box(0x577b79,(l+h)/2+side*(h-l)/4,3.81,(n+s)/2,Math.hypot((h-l)/2,1.52),.185,s-n,0,0,-side*.31);
    }
    const [x,y,n,s]=r.bounds;
    for(const a of [x,y])b.box(0x76999a,a,1.563,(n+s)/2,.03,1.182,s-n-.1);
  }
  for(const u of post.posts)rect(u,0x214353,1.55,3.1);
  rect(post.shade,0x2e5261,3.067,.182);
}
// The same drum, cap, desk and gate stay visible during a slow import.
function towerProfile(b){
  const {x,z,axis,desk,entrance,r}=tower,teal=0x196978,ivory=0xefe9d3;
  b.rod(0x203e46,x,.241,z,1.25,.418,1.25);
  b.rod(ivory,x,1.87,z,.626,2.85,.626);
  b.rod(teal,x,3.29,z,1.24,.31,1.24);
  b.rod(ivory,x,4.77,z,1.32,2.69,1.32);
  b.rod(teal,x,4.98,z,1.337,1.255,1.337);
  b.rod(0x203e46,x,6.12,z,r,.115,r);
  b.cone(teal,x,6.356,z,1.399,.382,1.399);
  b.box(teal,axis,1.226,desk,1.17,.878,.405);
  for(const u of [-.5,.5])b.box(0x203e46,axis+u,.711,desk,.115,.952,.307);
  for(const u of bollards)b.rod(0x203e46,u,rise(u,entrance)+.49,entrance,.116,.98,.116);
}
function postOfficeProfile(b){
  const g=rise(...postOffice.position);
  b.box(0x6f746f,0,g+.06,0,5.2,.18,8.0);
  b.box(0xefe8d6,0,g+1.82,0,5.2,3.48,8.0);
  b.box(0x384b52,0,g+3.64,0,5.34,.22,8.14);
  b.box(0x0f4031,0,g+4.10,-.2,2.7,.86,4.8);
  b.box(0x165a44,0,g+2.88,4.33,5.28,.20,.72);
  b.box(0xc43c2b,-1.88,g+.68,4.24,.34,1.28,.34);
  b.box(0x1c754d,-1.44,g+.68,4.24,.34,1.28,.34);
  b.box(0x165a44,1.74,g+.96,4.24,1.02,1.86,.38);
}
// Use the same lazy request and retry policy for outdoor and indoor
// entries. The district owner alone decides whether a response may mount.
export const blocks=[
  {id:tower.id,places:[],bounds:tower.bounds,range:7,preview:towerProfile,statusName:tower.name,
    load:roomAsset('./water-tower.js')},
  {id:postOffice.id,site:postOffice,places:[],range:7,preview:postOfficeProfile,statusName:postOffice.name,
    load:roomAsset('./post-office.js')},
  {id:'camp-yard',places:[],bounds:post.bounds,statusName:'軍營',range:9.45,preview:postProfile,
    load:roomAsset('./camp-yard.js')},
  {id:spaceCentre.id,site:spaceCentre,places:['spaceport'],range:5.81,frontDoor:true,
    preview:launchProfile,load:roomAsset('./spaceport.js')},
  {id:skyDeck.id,site:skyDeck,places:['observatory'],range:4.96,frontDoor:true,
    preview:skyProfile,load:roomAsset('./sky-studio.js')},
  {id:school.id,site:school,places:['school'],range:6.82,frontDoor:true,
    preview:schoolProfile,load:roomAsset('./civic-landmarks/school-entry.js')},
  {id:library.id,site:library,places:['library'],range:5.25,frontDoor:true,
    preview:libraryProfile,load:roomAsset('./civic-landmarks/library-entry.js')},
  {id:gym.id,site:gym,places:['sports'],range:5.7,frontDoor:true,tile:22,
    preview:gymProfile,load:roomAsset('./gym.js')},
  // A campus interior is chosen by its door. It has no street radius
  // and shares the same exclusive owner and release accounting as a block.
  ...doors.map(({id})=>({id,room:true,places:[id],
    load:()=>campusRoom().then(m=>m.room(id))})),
  {id:fire.id,site:fire,places:Object.keys(fire.entrances),preview:fireSilhouette,
    load:roomAsset('./firehouse.js','firehouse')},
  {id:mall.id,site:mall,places:Object.keys(mall.entrances),lane:mall.approach,preview:mallSilhouette,
    load:roomAsset('./mall.js','mall')},
  {id:civic.id,site:civic,places:Object.keys(civic.entrances),preview:b=>{civicSilhouette(b);policeEmblem(b);},
    load:roomAsset('./civic.js')},
  {id:marketSite.id,site:marketSite,places:Object.keys(marketSite.entrances),preview:marketSilhouette,range:4.35,
    load:roomAsset('./market.js')},
  {id:airfield.id,site:airfield,places:Object.keys(airfield.entrances),preview:airportStreet,
    load:roomAsset('./civic-landmarks/air-entry.js')},
  {id:harbour.id,site:harbour,places:Object.keys(harbour.entrances),preview:portSilhouette,previewReach:24,
    load:roomAsset('./civic-landmarks/port-entry.js')},
  {id:clinic.id,site:clinic,places:Object.keys(clinic.entrances),preview:hospitalStreet,threshold:waitAtDoor,
    load:roomAsset('./clinic.js')},
  {id:farm.id,site:farm,places:Object.keys(farm.entrances),preview:farmSilhouette,
    load:roomAsset('./farm.js')},
  // These exhibits face the shopping street. They need no geometry
  // download for visitors continuing on the far pavement to the pier.
  {id:gridHall.id,site:gridHall,places:Object.keys(gridHall.entrances),lane:gridHall.approach,range:4.12,
    preview:b=>gallerySilhouette(b,gridHall,0x9b5735),load:roomAsset('./power-studio.js')},
  {id:waferLab.id,site:waferLab,places:Object.keys(waferLab.entrances),lane:waferLab.approach,range:4.12,
    preview:b=>gallerySilhouette(b,waferLab,0x226274),load:roomAsset('./wafer-studio.js')},
  {id:metroLine.id,site:metroLine,places:Object.keys(metroLine.entrances),range:3.36,
    preview:b=>platforms.forEach(p=>buildMetroStation(b,p)),load:roomAsset('./metro-studio.js')},
  {id:busLine.id,site:busLine,places:Object.keys(busLine.entrances),range:.31,preview:shuttleSilhouette,
    load:roomAsset('./shuttle-studio.js')},
  {id:stationSite.id,site:stationSite,places:Object.keys(stationSite.entrances),range:5.6,
    preview:stationSilhouette,load:roomAsset('./station-studio.js')}
];
const shuttleBlock=blocks.find(b=>b.site===busLine);
// The centre inherits the deck's orientation. Measure the walkway from
// the east edge of the deck to the west apron in the same local frame.
const toApron=[
  skyDeck.approach[1],skyDeck.local(...spaceCentre.world(spaceCentre.approach[0],0))[0],
  skyDeck.approach[2],skyDeck.approach[3]
];
const lookoutBlock=blocks.find(block=>block.site===fire);
export const streamedPlaces=new Set(blocks.flatMap(b=>b.places));
export const approachRange=block=>block.range??8.4;
function distance(place,block){
  if(block.room)return place.room===block.id?0:Infinity;
  if(block.site)return block.site.distance(place);
  const {x,z,lift}=place,[l,r,n,s]=block.bounds;
  return Math.hypot(Math.max(l-x,0,x-r),Math.max(n-z,0,z-s),Math.max(0,(lift||0)-8));
}
function inApproach(place,block){
  if(block.site===gridHall&&gridHall.extension?.sideDoor&&!place.flying&&!place.elevation&&
      gridHall.within(place.x,place.z,gridHall.extension.sideDoor.lane))return true;
  if(block.site===mall&&!place.elevation&&!place.flying&&mall.within(place.x,place.z,mall.shopLanding))return true;
  const lane=block.lane||block.site?.lane;
  return lane&&block.site.within(place.x,place.z,lane);
}
// A model that fits the limit but not the space left right now. Anything
// larger than the limit itself can never fit and stays a plain failure.
class NoRoom extends RangeError{
  constructor(message,need){super(message);this.need=need;}
}
const refusal=(message,need)=>need>limits.active?new RangeError(message):new NoRoom(message,need);
const unavailable=rec=>!!(rec?.failed||rec?.deferred);
const paint=()=>new Promise(resolve=>requestAnimationFrame(resolve));

// Streets where the boards give way to whatever stands in front of them.
// A room streamed in behind the front door follows its own street.
const lettered=new Set(['fire','civic','farm','market','sky','school','library','clinic','air','port','spaceport','grid','wafer','metro','shuttle','rail',tower.id,'camp-yard']);
const fades=rec=>lettered.has((rec.parent||rec).id);
export function createBlocks({scene,software,equipment,refresh,frameInlay,measure=()=>0,used=()=>measure('usage',''),connecting=()=>false}){
  const active=new Map();
  let revision=0,owner='',aloft=false;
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
  // A streamed room is a child of a single street address. Its memory is
  // metered separately, but the outer building keeps the route and windows.
  const mark=(rec,phase)=>measure(rec.parent?'interior-'+phase:phase,rec.id);
  function setBackdrop(parent,visible){
    for(const mesh of parent.model?.children||[]){
      if(mesh.userData.fromStreet)mesh.visible=visible;
    }
  }
  function discard(rec){
    if(rec.child)discard(rec.child);
    if(rec.parent){
      rec.parent.child=null;
      setBackdrop(rec.parent,true);
    }
    rec.cancelled=true;
    abandon(rec);rec.program=null;rec.insert=null;
    if(rec.model)disposeBlock(rec.model,equipment);
    active.delete(rec.id);
    revision++;
    if(rec.requested)mark(rec,rec.loading?'cancel':'release');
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
      if(!rec.parent)addWaymarks(signs,rec.id,lod);
      for(const sign of signs)model.add(sign);
      rec.site.place(model);
    }
    if(fades(rec))letterPlates(model);
    const size=sceneBytes(model,software);
    const resident=size.total+(rec.parent?.size.total||0);
    // The preview is still drawn while the replacement CPU buffers and
    // atlas are prepared. No new GL upload can happen before scene.add().
    // Check both overlap windows *before* touching the current picture.
    const preview=lod==='near'&&rec.lod==='far'&&rec.size.gpu?rec.size:null;
    if(lod!=='far'){
      const before=mark(rec,preview?'preflight':'admit');
      const preparing=before+size.cpu;
      const installed=before-(preview?.gpu||0)+size.total;
      if(resident>limits.resident||Math.max(preparing,installed)>limits.active){
        disposeBlock(model);
        const need=Math.max(size.cpu,size.total-(preview?.gpu||0));
        throw refusal(rec.id+' exceeds the remaining scene budget',resident>limits.resident?Infinity:need);
      }
    }
    if(rec.model)disposeBlock(rec.model,equipment);
    if(preview){
      // disposeBlock releases the old GL buffers synchronously. Charge the
      // previous CPU arrays as well until the replacement is registered.
      // There is no paint, await or change of camera in this handoff.
      rec.model=rec.size=null;
      rec.partial={cpu:preview.cpu,gpu:0,scratch:preview.scratch,total:preview.total-preview.gpu};
      mark(rec,'admit');
      rec.partial=null;
    }
    // Fill the depth buffer with the front walls before the distant campus.
    // Glass remains in the transparent pass and the view beyond stays live.
    if(lod!=='far'&&rec.site)model.renderOrder=-1;
    rec.model=model;rec.size=size;rec.lod=lod;
    model.visible=rec.visible;
    model.traverse(mesh=>{
      if(mesh.userData.streetSign)mesh.layers.set(signLayer);
      if(mesh.isMesh||mesh.userData.channel)equipment.register(mesh);
    });
    scene.add(model);
    revision++;
    if(rec.parent)setBackdrop(rec.parent,false);
    if(lod!=='far')mark(rec,'ready');
  }
  function checkpoint(rec,parts){
    // Until installation only CPU arrays exist. Add the largest simultaneous
    // scratch allocation to all pieces so far, a conservative upper bound.
    const {cpu}=sceneBytes(parts);
    const scratch=rec.meter.peak;
    rec.partial={cpu,gpu:0,scratch,total:cpu+scratch};
    if(mark(rec,'build')>limits.active)throw refusal(rec.id+' construction budget',rec.partial.total);
  }
  async function load(block,rec,retry=true){
    rec.loading=true;
    rec.pieces=[];
    rec.meter={bytes:0,peak:0};
    mark(rec,'request');
    try{
      let module;
      try{
        module=await block.load();
      }catch(error){
        if(rec.cancelled)return;
        // One retry on a transient import error, never on a model or
        // memory exception. Leaving the street cancels the second fetch.
        if(!retry||block.site!==mall||!(error instanceof TypeError))throw error;
        mark(rec,'retry');
        await paint();
        if(rec.cancelled)return;
        module=await block.load();
      }
      const build=module.build||module;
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
      install(rec,model,rec.parent?'local':'near');
      rec.program=module;
      replaceDisplay(rec);
    }catch(error){
      if(!rec.cancelled){
        abandon(rec);
        if(error instanceof NoRoom){
          // A later stage can need more than the one refused before.
          rec.need=Math.max(rec.need||0,error.need);
          rec.deferred=true;
          mark(rec,'deferred');
          console.warn('District deferred',rec.id,error);
        }else{
          rec.failed=true;
          mark(rec,'failed');
          console.warn('District unavailable',rec.id,error);
        }
      }
    }finally{
      rec.loading=false;
      if(!rec.cancelled)refresh();
    }
  }
  function again(rec,retry){
    rec.failed=rec.deferred=false;
    load(rec.parent?rec.parent.program.interior:blocks.find(b=>b.id===rec.id),rec,retry);
  }
  // Resume a deferred load as soon as its known need fits. Landing always
  // earns one attempt: the wide ring of flight silhouettes has just gone.
  function resume(place){
    const landed=aloft&&!place.flying;
    aloft=!!place.flying;
    const rec=active.get(owner);
    for(const r of [rec,rec?.child]){
      if(!r?.deferred||r.loading||!landed&&used()+r.need>limits.active)continue;
      again(r);
      // Replace the notice once the current frame has been drawn.
      queueMicrotask(()=>{if(!r.cancelled)refresh();});
    }
  }
  function entered(rec,place){
    const room=rec?.program?.interior;
    if(room&&place.mode==='walk'&&!place.room&&!place.flying&&(room.contains(place)||rec.previewRoom))return room;
  }
  // All thresholds are in the building's frame. A passer-by on the
  // pavement can see the hall, but only an approach to a door starts work.
  function approaching(rec,place,walking){
    const entries=rec.program.interior.entries;
    if(!entries)return false;
    const previous=rec.approachZ,previousX=rec.approachX;
    rec.approachZ=undefined;
    if(!walking||place.mode!=='walk'||place.flying||place.room||place.elevation!==0)return false;
    const {x,z,yaw}=rec.site.locate(place);
    rec.approachZ=z;rec.approachX=x;
    return entries.some(({left,right,sill,inward,reach})=>{
      const distance=(sill-z)*inward;
      if(x<left||x>right||distance<=0)return false;
      // A step back over the sill must not fetch the same room again.
      // Keep warm fittings through a brief pause or glance to the side.
      if(rec.child)return distance<(rec.child.crossed ? .25 : reach+.31);
      if(previous===undefined)return false;
      const advance=(z-previous)*inward;
      if(!(advance>.0001&&distance<=reach&&-Math.cos(yaw)*inward>.22))return false;
      if(rec.site!==airfield)return true;
      // Leaving the terminal for the vehicles also brings the walker closer
      // to the facade. Prefetch only if the stride crosses the approach lane.
      const projected=x+(x-previousX)*distance/advance;
      return projected>=left&&projected<=right;
    });
  }
  function syncInterior(rec,place,walking){
    // The sports entrance is an open sight line. Prepare the court before
    // crossing its sill, but don't enable inside controls or a loading
    // overlay in the street. Keep a metre of hysteresis for a turn back.
    const inside=entered(rec,place);
    const preparing=approaching(rec,place,walking);
    let room=inside||(preparing?rec.program.interior:null);
    if(!room&&rec.site===gym&&place.mode==='walk'&&!place.flying&&!place.room&&
        gym.within(place.x,place.z,gym.lane)){
      const [,z]=gym.local(place.x,place.z);
      if(z<gym.footprint[3]+(rec.child?7:6))room=rec.program.interior;
    }
    if(!room&&place.mode==='walk'&&!place.flying&&!place.room&&
        rec.program.interior.prepare?.(place,!!rec.child))room=rec.program.interior;
    if(!room){
      if(rec.child)discard(rec.child);
      return;
    }
    if(!rec.child){
      const child={parent:rec,id:rec.id+'/inside',site:rec.site,visible:rec.visible,requested:true};
      rec.child=child;
      active.set(child.id,child);
      load(room,child);
    }
    const child=rec.child;
    if(inside)child.crossed=true;
    child.visible=rec.visible;
    if(child.model)child.model.visible=child.visible;
  }
  const rooms=new Map(doors.map(door=>[door.id,{door,block:blocks.find(b=>b.id===door.id)}]));
  function nearest(place){
    if(place.mode!=='walk')return null;
    if(place.room)return rooms.get(place.room)?.block;
    // Only one interior can own the renderer. Start on foot facing the
    // approach, never from behind a pavilion, the map or a flyover.
    if(!place.flying&&!place.elevation)for(const {door,block} of rooms.values()){
      const {x,z,yaw}=door.site.locate(place);
      const pad=owner===door.id?.86:0;
      const reach=door.landing+(Math.cos(yaw)<-.55?-.79:2.29);
      if(z>=0&&z<reach+pad&&Math.abs(x)<door.half+1.42+pad)return block;
    }
    if(besideBus(place))return shuttleBlock;
    const changing=connecting();
    // A walk from the police entrance used to keep its old guide here,
    // even after the street caption had changed to the fire station.
    // Only the reading strip overrides the usual hold at the seam.
    if(!changing&&!place.flying&&!place.elevation&&fireLookoutAt(place.x,place.z)==='observe')return lookoutBlock;
    let best=null,cost=Infinity;
    for(const block of blocks){
      // The spaceport walk crosses directly over the B1 tracks. A street
      // door must never outrank an underground platform in the same X/Z.
      if(block.site===spaceCentre&&place.elevation<0)continue;
      // On the apron the tracks are invisible. Stepping sideways to see
      // through the glass must not trade the hall for the B1 station.
      if(block.site===metroLine&&!changing&&!place.elevation&&!place.flying&&
          (spaceCentre.within(place.x,place.z,spaceCentre.approach)||
           skyDeck.within(place.x,place.z,toApron)))continue;
      // Stay with the transit network until the visitor leaves the footpath.
      if(changing&&!(Array.isArray(changing)?changing.includes(block.site):
          block.site===metroLine||block.site===busLine||block.site===stationSite))continue;
      const d=distance(place,block);
      const held=owner===block.id;
      if(d>=approachRange(block)+(held?2.05:0))continue;
      // A shallow dead band prevents rebuilding at every step on the seam.
      // Opposite shopfronts can be closer to the other's map landing.
      // Give each entrance its own approach before applying hysteresis.
      const inLane=inApproach(place,block);
      if(inLane&&block.frontDoor)return block;
      // Extending a rear gallery brings its prefetch radius into the
      // courtyard. Yield to that visit before applying the hold margin.
      if((block.site===gridHall||block.site===waferLab)&&d>0&&!inLane&&onCampWalk(place))continue;
      // The other side of the lane belongs to the telescope and the mall.
      if(block.site===library||block.site===school){
        const [,z]=block.site.local(place.x,place.z);
        if(z>block.site.footprint[3]+.7)continue;
      }
      const entered=d===0&&block.preview||inLane;
      const score=(inLane?0:d)-(entered?1:0)-(held?.78:0);
      if(score<cost){cost=score;best=block;}
    }
    // Beyond the plaza bus shelter the clinic's radius reaches the school
    // path. Keep street models there. Check the winner so the more distant
    // garden doesn't take its place, and preserve the hold margin.
    if(best?.site===clinic&&!place.flying&&!place.elevation&&cost>0&&
        !clinic.within(place.x,place.z,clinic.approach)&&busLine.distance(place)<cost)return null;
    return best;
  }
  // Without an installed owner this is the plan's first-arrival sample.
  // Reading it never starts a build, fetches a module or changes ownership.
  const targetAt=place=>nearest(place)?.id||'';
  function update(place,inside,camera,vehicle='',inspection=null,overhead=false,center=null){
    // During a map flight the line of sight travels across the street.
    // Only the requested destination may own detailed meshes.
    const eye=center||(place.mode==='overview'?{x:0,z:0}:place);
    const desired=blocks.map(block=>({block,d:distance(eye,block)}));
    // In transit retain the loaded vehicle rather than streaming all
    // the unrelated interiors that pass the window.
    const next=vehicle||targetAt(place);
    // Two phases are intentional. Registry order must never affect whether
    // the previous building is still live when its replacement starts.
    if(next!==owner){
      if(owner&&active.has(owner))discard(active.get(owner));
      owner=next;
    }
    for(const {block,d} of desired){
      let rec=active.get(block.id);
      const near=owner===block.id;
      const far=(!place.room||!inside)&&block.preview&&d<(place.flying?67:overhead?46:45)+(block.previewReach||0);
      let visible=!inside||inside===block.id||(inside==='cinema'&&block.id==='mall');
      if(rec&&!near&&(rec.requested||!far)){discard(rec);rec=null;}
      if(!near&&!far)continue;
      if(!rec){
        rec={id:block.id,site:block.site,visible,threshold:block.threshold};
        active.set(block.id,rec);
        if(block.preview){
          const list=[];
          const facade=builder(list);
          block.preview(facade);
          if(block.id===harbour.id)portVerge(list);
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
      if(near&&rec.program?.interior){
        // An explicit cutaway borrows the same fittings as a walk inside.
        // Closing the view outside must release them, even at the door.
        rec.previewRoom=!!(inspection?.cutaway&&rec.program.interior.cutaway);
        syncInterior(rec,place,!vehicle&&!inspection);
        rec.program.interior.positionDoors?.(rec.model,rec.site,place,!!rec.child?.model);
      }
      if(!rec.model)continue;
      rec.model.visible=visible;
      if(visible&&rec.lod==='near'){
        const {x,z}=block.site?.locate(place)??place;
        const openHall=block.site===fire||block.site===civic||block.site===mall;
        const upstairs=block.site===fire&&onDrillDeck(place.x,place.z,place.elevation);
        const outsideHall=openHall&&(place.flying||(!upstairs&&!block.site.within(place.x,place.z,block.site.enclosure)));
        const room=block.id==='mall'&&!place.flying&&place.elevation===0&&z>32.73&&z<36.99
          ?mallRooms.find(r=>x>=r.left&&x<=r.right):null;
        for(const mesh of rec.model.children){
          // Open bays and the glazed public hall expose lettering from the street.
          // In silhouette mode restore those instructions once inside.
          if(openHall&&mesh.userData.architecture==='signs'&&!mesh.userData.streetSign&&!mesh.userData.surface)
            mesh.layers.set(outsideHall?signLayer:0);
          if(mesh.userData.lintel&&(block.id==='camp-yard'||block.site?.extension?.sideDoor))
            frameInlay?.(mesh,!!rec.site?.shifted);
          if(mesh.userData.roofPanel){
            const reveal=mesh.userData.revealFor;
            mesh.visible=!inspection?.cutaway&&(!reveal||!!inspection||!equipment.active(reveal));
          }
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
    resume(place);
    return revision;
  }
  // Shown in the air as well, where status() leaves the controls alone.
  function waiting(place){
    const rec=active.get(owner);
    if(!rec?.deferred&&!rec?.child?.deferred||nearest(place)?.id!==owner)return false;
    return !!rec.deferred||!!entered(rec,place);
  }
  function status(place){
    if(place.mode!=='walk'||place.flying)return '';
    const target=nearest(place);
    if(target?.room&&!place.room){
      const door=rooms.get(target.id).door;
      const [x,z]=door.site.local(place.x,place.z);
      if(Math.abs(x)>door.half||z>=.82)return '';
      const rec=active.get(target.id);
      return unavailable(rec)?'failed':rec?.loading?'loading':'';
    }
    if(target===shuttleBlock){
      if(!besideBus(place))return '';
    }else if(!target?.places.length&&!target?.statusName)return '';
    // A map arrival on the signed approach already belongs to its door.
    // Reserve the guide before the near module arrives, including on the
    // outer part of the lane where passing traffic needs no loading UI.
    // At the west porch this also disarms the camp guide while the
    // neighbouring gallery is still loading. Movement remains enabled.
    else if(distance(place,target)>=approachRange(target)-1.42&&
      !((target.frontDoor||target.site?.extension?.sideDoor)&&inApproach(place,target)))return '';
    const rec=active.get(target.id);
    if(entered(rec,place))return unavailable(rec.child)?'failed':rec.child?.model?'':'loading';
    return unavailable(rec)?'failed':rec?.lod==='near'?'':'loading';
  }
  const program=()=>active.get(owner)?.program;
  function holdStep(place,x,z){
    const rec=active.get(owner);
    return rec?.threshold?.(rec.site,place,rec.lod==='near',!!rec.child?.model,x,z);
  }
  return {update,status,waiting,setDisplay,holdStep,targetAt,
    // A guided retreat must be able to back away from an unloaded room
    // just like a manual step. Only the inward direction needs the lock.
    frameLimit:(place,guided,target)=>guided&&holdStep(place)&&
      (!target||holdStep(place,target[0],target[1]))?0:
      libraryCrossing(connecting())??program()?.frameLimit?.(place,guided),
    interiorAt:place=>entered(active.get(owner),place),
    atMall:()=>owner===mall.id,
    retryHere(place){
      const rec=active.get(owner),room=entered(rec,place);
      if(unavailable(rec)&&!rec.loading){
        const block=blocks.find(b=>b.id===owner);
        if(!block||!rec.requested||nearest(place)!==block)return false;
        again(rec,false);
        return true;
      }
      if(!room||!unavailable(rec.child)||rec.child.loading)return false;
      again(rec.child,false);
      return true;
    },
    statusName:()=>blocks.find(b=>b.id===owner)?.statusName,
    doorway:()=>rooms.get(owner)?.door,
    doorwayModel:()=>rooms.has(owner)?active.get(owner)?.model:null,
    showing:id=>!!active.get(id)?.model?.visible,
    model:id=>active.get(id)?.model||null,
    get lettered(){return [...active.values()].filter(r=>r.model&&r.visible&&fades(r)).map(r=>r.model);},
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
    fixtureAt:(place,values,slides)=>{
      const rec=active.get(owner);
      if(entered(rec,place))return rec.child?.program?.fixtureAt?.(place,values,slides);
      return rec?.program?.fixtureAt?.(place,values,slides);
    },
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
