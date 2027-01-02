// Read-only view of the shipping island. Layout here consists of adapters,
// never another editable copy of a venue, address, link or coordinate.
import {blocks,createBlocks,approachRange} from '../../../city/architecture/blocks.js';
import {siteFor,street,frontage,healthLane,stationSite as rail,metroLine as metro,busLine as bus,
  fire,mall,gym,airfield,spaceCentre,skyDeck,harbour} from '../../../city/architecture/sites.js';
import {streetWings,northPassages,rear} from '../../../city/architecture/annex-plan.js';
import {canopies} from '../../../city/architecture/shuttle-plan.js';
import {trainingStair,units,waterPoints,incidentStaging,vehicleSections,wheelFrame} from '../../../city/architecture/fire-plan.js';
import {mallRooms,mallStreetDoorHalf} from '../../../city/mall-layout.js';
import {courtside,rinseBay,rinseArea,teamSeats} from '../../../city/architecture/arena-kit.js';
import {sportsFrontPaving,worldSports,stand} from '../../../city/sports-integration.mjs';
import {barriers,postBarriers,inner,outer} from '../../../packages/sports-hall/v2/layout.mjs';
import {apron,airPoles} from '../../../city/architecture/air-plan.js';
import {drillHeight} from '../../../city/architecture/drill-plan.js';
import {lift,mezzanine,screenBase,projectorBase,wideScreen,eastHall,southDeck,wideBank} from '../../../city/architecture/mall-plan.js';
import {belt,cinemaStair} from '../../../city/mall-stairs.js';
import {campRooms,post} from '../../../city/camp-exhibition.js';
import {landmarks} from '../../../city/landmarks.js';
import {rainGate} from '../../../city/power-hall.js';
import {districts,districtById} from '../../../city/districts.js';
import {plazaStart,doors,outsideDoor} from '../../../city/places.js';
import {azimuthFromYaw} from '../../../city/sky-frame.js';
import {shuttleLegs} from '../../../city/shuttle.js';
import {railFrame,islandPlatforms,railLanding} from '../../../city/station-line.js';
import {stationPath} from '../../../city/island-station.js';
import {platforms,subwayY} from '../../../city/architecture/metro-plan.js';
import {transportLinks} from '../../../city/transport-districts.js';
import {plazaCivicApproach,civicCrossing} from '../../../city/urban-walkway.js';
import {shoreRoute} from '../../../city/shore-route.js';
import {northWalk,waterWalk,grove,tower,postOffice,postWalk} from '../../../city/architecture/z01-ground.js';
import {lots,sewer,feed} from '../../../city/architecture/reserves.js';
import {responseUnit,emergencyApron,notch,traceLine,responseRoute,returnRoute,refugeX} from '../../../city/architecture/priority-lane.js';
import {landscape,habitatTrails,coastline,terrainHeight,eyeHeight} from '../../../city/terrain.js';
import {streetStep} from '../../../city/walk.js';
import {limits} from '../../../city/architecture/resources.js';

export const polygon=([l,r,n,s])=>[[l,n],[r,n],[r,s],[l,s]];
export const project=(site,rect)=>polygon(rect).map(p=>site.world(...p));
export const box=points=>{
  const xs=points.map(p=>p[0]),zs=points.map(p=>p[1]);
  return [Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)];
};
export const centre=([a,b,c,d])=>[(a+b)/2,(c+d)/2];
export const xy=({x,z})=>[x,z];
export const distance=([a,b],[x,z])=>Math.hypot(x-a,z-b);
export const walking=(x,z,yaw=0,elevation=0)=>({x,z,yaw,elevation,mode:'walk',flying:false,lift:0,room:''});
export function sampler(){
  const {targetAt}=createBlocks({});
  return (x,z,yaw=0,y=0)=>targetAt(walking(x,z,yaw,y));
}
const doorsById=new Map(doors.map(d=>[d.id,d]));
const plans=new Map(blocks.map(b=>[b.id,b]));
const addresses=Object.fromEntries(blocks.flatMap(b=>b.places.map(k=>[k,b.id])));
const surface='地面',getLanding=id=>{
  if(id==='plaza')return [plazaStart.x,plazaStart.z,plazaStart.yaw];
  if(doorsById.has(id)){const p=outsideDoor(id);return [p.x,p.z,p.yaw];}
  const site=siteFor.get(id);
  return site?site.pose(site.entrances[id]):districtById.get(id).entry;
};
const related={
  'physics':['physics-lab','量子實驗室'],'sports':['西側體育館'],
  'shopping-centre':['商場','商場中庭'],'cinema':['影城','放映室'],
  'aviation-terminal':['機場','航廈'],'passenger-pier':['港口','碼頭'],'hospital':['醫院'],
  'island-station':['火車站'],'metro-centre':['M1'],'metro-campus':['M2'],
  'camp-visitor':['軍營'],'observatory':['觀測台','望遠鏡'],'spaceport':['發射場']
};
const family=id=>{
  if(['fire','civic','clinic'].includes(id))return '市政與醫療';
  if(['rail','shuttle','metro','port','air'].includes(id))return '交通與轉乘';
  if(['mall','market','farm'].includes(id))return '生活與商業';
  if(['sky','spaceport','grid','wafer'].includes(id))return '科技與航太';
  return '廣場與校園';
};
export function places(){
  const near=sampler();
  const entries=[{id:'plaza',name:'中央廣場'},...landmarks,...districts.filter(p=>p.kind==='ecology')];
  return entries.map(({id,name,path,color,kind,band})=>{
    const room=doorsById.get(id),site=siteFor.get(id)||room?.site;
    const owner=addresses[id],program=plans.get(owner),eco=kind==='ecology';
    const [x,z,yaw]=getLanding(id);
    const group=eco?(band?'山地植群':'自然生態'):family(owner);
    const floor=id==='cinema'?'一樓至影城二樓':owner==='metro'?'地面至 B1':room?'門樓至獨立室內':
      ['fire','mall','gym'].includes(owner)?'地面與上層':id==='ecosystem-ocean'||id==='ecosystem-nearshore'?'海床':surface;
    const align=site?.heading;
    // R2 shares the rail block but visitors approach via the north walk.
    const approach=id==='island-sports'?rail.northWalk:program?.lane||site?.lane||site?.approach;
    return {id,name,path,color,group,floor,owner,point:[x,z],azimuth:azimuthFromYaw(yaw),
      heading:site?azimuthFromYaw(align):undefined,scale:site?.scale,parent:site?.parent?.id,
      terrain:terrainHeight(x,z),aliases:related[id]||[],eco,at:near(x,z,yaw),walking:streetStep(x,z,0,x,z),
      range:program&&!room?approachRange(program):undefined,
      approach:approach?project(site,approach):undefined,
      frontage:site?.approach&&site.approach!==approach?project(site,site.approach):undefined,
      source:room||id==='plaza'?'places.js':eco?'districts.js':id==='camp-visitor'?'camp-exhibition.js':'architecture/sites.js',
      href:'knowledge-city.html?place='+(id==='physics'?'physics-lab':id)};
  });
}

// Keep built volumes, walkable landings and larger operating envelopes
// separate. A train or a highway doesn't own its axis-aligned bounding box.
function planShapes(){
  const parts=[],zones=[];
  function add(id,site,rect,layer='ground',label='',type='building'){
    const poly=site?project(site,rect):polygon(rect);
    parts.push({id,poly,layer,label,type});
  }
  for(const door of doors){
    add(door.id,door.site,door.site.footprint);
    if(door.annex)add(door.id,door.site,door.annex);
  }
  for(const b of blocks){
    const s=b.site;
    const id=b.places[0]||(s===postOffice?s.id:'');
    if(!s||!id)continue;
    const draw=(rect,label='',type='building')=>add(id,s,rect,'ground',label,type);
    const area=(rect,kind)=>zones.push({id,poly:project(s,rect),kind});
    if(s===rail){
      add('island-station',s,s.hall);
      draw(s.platform,'月台','platform');
      add('island-sports',s,s.sportsPlatform,'ground','月台','platform');
      area(s.square,'站前廣場');
    }else if(s===bus){
      for(const [i,[x,,z,w,d]] of canopies.entries()){
        add('shuttle-'+s.stops[i][0],s,[x-w/2,x+w/2,z-d/2,z+d/2],'ground','候車棚','shelter');
      }
    }else if(s===metro){
      for(const p of platforms){
        add(p.id,s,p.stair.shell,'ground','地面梯口','shelter');
        add(p.id,s,p.stair.opening,'basement','樓梯','stair');
        add(p.id,s,p.edge,'basement',p.code,'platform');
      }
    }else if(s===mall){
      draw(s.footprint);
      for(const r of streetWings)draw(r,'北翼');
      for(const r of mezzanine)add('cinema',s,r,'upper',r===eastHall?'2 廳':r===southDeck?'窗邊長廊':'迴廊','deck');
      add('cinema',s,wideScreen,'upper','2 廳銀幕','object');
      add('cinema',s,wideBank,'upper','2 廳座席','object');
      add('cinema',s,lift,'upper','電梯','stair');
      const {right,bottom,top}=cinemaStair;
      add('cinema',s,[belt.left,right,bottom,top],'upper','梯道','stair');
      add('cinema',s,screenBase,'upper','銀幕','object');
      add('cinema',s,projectorBase,'upper','放映機','object');
    }else if(s===gym){
      draw(s.footprint);
      draw(courtside.desk,'記分臺','object');
      draw(courtside.board,'場邊記分板','object');
      for(const row of teamSeats)draw(row,'球員席','object');
      draw(rinseBay.cabinet,'置物櫃','object');
      draw(rinseBay.bench,'更衣長椅','object');
      area(rinseArea,'淋浴間');
      const {front,depth,rows,end,aisle}=stand;
      for(const [a,b] of [[-end,-aisle],[aisle,end]])draw([-front-depth*rows,-front,a,b],'觀眾席','object');
    }else if(s===fire){
      draw(s.footprint);
      for(const r of s.upperZones||[])add(id,s,r,'upper','二樓展廊','deck');
      const {top,bottom,n,s:south}=trainingStair;
      add(id,s,[top,bottom,n,south],'upper','樓梯','stair');
    }else if(s===airfield||s===spaceCentre){
      area(s.footprint,s===airfield?'停機坪與前庭':'發射場範圍');
      draw(s===airfield?s.terminal:s.hall);
      for(const r of s.zones.slice(1))draw(r,'展廊');
    }else if(s===harbour){
      area(s.footprint,'港區及船席');
      // The roof envelope extends over the water, not a rectangle of land.
      for(const r of s.roofs)draw(r,'上蓋投影','cover');
    }else if(s===skyDeck){
      const poly=Array.from({length:48},(_,i)=>s.world(s.radius*Math.cos(i*Math.PI/24),s.radius*Math.sin(i*Math.PI/24)));
      parts.push({id,poly,type:'platform',label:'觀測平台',layer:'ground'});
    }else if(s.id==='farm'){
      area(s.footprint,'田區');
      for(const bed of s.beds)draw(bed,'栽培畦','plot');
    }else if(s.extension||s.id==='clinic'){
      if(s.id==='clinic'&&s.gallery)area(s.gallery.room.bounds,s.gallery.flags);
      for(const r of s.zones||[s.footprint]){
        const a=s.extension?.garden;
        if(s.services&&r===s.services.street){
          draw(r,'醫院西翼');
          for(const room of s.services.rooms)area(room.bounds,room.name);
        }else if(s.id==='clinic'&&r===s.gallery?.terrace){
          // The public path and water garden are open to the sky.
          area(r,'水池花園與橫向步道');
          for(const [a,b,n,f] of s.gallery.beds)draw([-b,-a,-f,-n],'水池與座椅','plot');
        }else if(r===s.extension?.terrace)area(r,'展廊前庭');
        else if(a&&r===a.yard){
          area(r,'試雨步道');
          draw(a.tray,'植栽屋頂','plot');
          draw(a.ramp,'屋頂步道','deck');
          draw(a.bed,'雨水花園','plot');
        }else if(a&&r===a.mini)draw(r,'步道模型','object');
        else draw(r);
      }
    }else if(s===postOffice){
      draw(s.footprint,s.name);
      if(s.eaves)draw(s.eaves,'南側雨遮','cover');
    }else draw(s.footprint);
  }
  for(const room of campRooms)add('camp-visitor',null,room.bounds);
  for(const r of post.buildings)add('camp-visitor',null,r.bounds,'ground',r.title);
  add('camp-visitor',null,post.shade,'ground','警戒棚','cover');
  for(const [p,kind] of [[post.yard,'操場'],[post.lanes,'訓練場']])
    zones.push({id:'camp-visitor',poly:polygon(p),kind});
  return {parts,zones};
}

function transport(){
  const ends=islandPlatforms.map(p=>p.z),start=Math.min(...ends),end=Math.max(...ends);
  const track=Array.from({length:96},(_,i)=>rail.world(...railFrame(start+(end-start)*i/95)));
  const stations=islandPlatforms.map(({id,name})=>({id,name,point:xy(railLanding(id))}));
  const subway=platforms.map(p=>({id:p.id,code:p.code,boarding:metro.world(metro.platformX,p.z),
    train:metro.world(metro.trackX,p.z),stair:metro.world(...p.stair.point(p.stair.top)),
    end:metro.world(...p.stair.point(p.stair.end)),fixtures:p.fixtures.map(q=>polygon(q.footprint).map(a=>metro.world(...q.world(...a))))}));
  return {track,stations,subway,bus:shuttleLegs,tunnel:project(metro,metro.track)};
}

function details(){
  const sportsPart=({x1,x2,z1,z2})=>polygon([x1,x2,z1,z2]).map(([u,v])=>{
    const [x,,z]=worldSports(u,0,v);
    return [x,z];
  });
  const {x,z,width:w,length:h}=apron;
  return {
    walls:[...barriers,...postBarriers].map(sportsPart),loop:[outer,inner].map(sportsPart),
    paving:project(airfield,[x-w/2,x+w/2,z-h/2,z+h/2]),
    poles:airPoles.map(p=>airfield.world(...p)),
    trees:[...grove.map(([x,z,h])=>[x,z,h]),
      ...blocks.flatMap(b=>(b.site?.trees||[]).map(([u,v,h])=>[...b.site.world(u,v),h*b.site.scale]))],
    pad:spaceCentre.world(...spaceCentre.pad),well:[...mall.world(mall.well.x,mall.well.z),mall.well.r*mall.scale],
    street:mallRooms.map(r=>project(mall,[r.left,r.right,r.z-r.d/2,r.front])),
    sign:landmarks.filter(p=>p.mount).map(p=>[p.id,p.x,p.z])
  };
}

export function source(){
  const entries=places();
  const {west,east,north,south}=landscape;
  const {parts,zones}=planShapes(),transit=transport();
  const ext=box([[west,north],[east,south],...parts.flatMap(f=>f.poly),...entries.map(p=>p.point)]);
  const extent=ext.map((x,i)=>i%2?Math.ceil(x)+2:Math.floor(x)-2);
  // Z01 reuses the engineering plan and its layers. The two curves are
  // axle traces for checking the turns, not playable dispatch missions.
  const course=legs=>traceLine(legs,.22).filter((p,i)=>p.m||!i).map(p=>[p.x,p.z,p.yaw]);
  const body=vehicleSections(responseUnit).map(([w,a,b])=>
    [w,a+wheelFrame.rear,b+wheelFrame.rear].map(n=>n*responseUnit.scale));
  const postMeta={id:postOffice.id,name:postOffice.name,x:postOffice.position[0],z:postOffice.position[1],
    south:postOffice.position[1]+postOffice.front,door:postOffice.door,top:postOffice.top};
  const z01={body,lots,sewer,feed,northWalk,waterWalk,tower,postOffice:postMeta,postWalk,red:course(responseRoute),back:course(returnRoute),refugeX,
    anchors:['plaza','physics','museum','power-hall']};
  return {entries,parts,zones,extent,transit,z01,details:details(),
    services:{waterPoints,incidentStaging,vehicles:units.map(u=>({id:u.id,name:u.name,point:fire.world(u.x,u.z)}))},
    doors:doors.map(d=>({id:d.id,point:d.site.world(0,0),edge:[d.site.world(-d.half,0),d.site.world(d.half,0)]})),
    clearance:{eyeHeight,subwayY,mall:cinemaStair.level,fire:drillHeight,limits},
    street:street.road.map(r=>project(frontage,r)),
    paving:[polygon([emergencyApron[0],emergencyApron[1],emergencyApron[2],notch[1]]),
      polygon([emergencyApron[0],notch[0],notch[1],emergencyApron[3]]),...sportsFrontPaving.map(polygon),...street.sidewalks.map(r=>project(frontage,r)),...healthLane.paths.map(r=>project(healthLane,r)),
      project(rail,rail.square),project(rail,rail.northWalk),project(skyDeck,skyDeck.lane),project(spaceCentre,spaceCentre.lane)],
    paths:[northWalk,waterWalk,postWalk,plazaCivicApproach,civicCrossing,stationPath,shoreRoute.points,...transportLinks.map(t=>t.points),...habitatTrails],
    coast:Array.from({length:south-north+1},(_,i)=>[coastline(north+i),north+i]),landscape};
}

// Distinguish a map landing, masonry opening and interior prefetch lane.
export async function openings(d){
  const portals=d.doors;
  function opening(id,s,l,r,z,label='門口'){
    portals.push({id,point:s.world((l+r)/2,z),edge:[s.world(l,z),s.world(r,z)],label});
  }
  for(const room of post.buildings){
    const [l,r,,s]=room.bounds;
    for(const [side,[a,b]] of Object.entries(room.entries)){
      const at=u=>side==='south'?[u,s]:[side==='west'?l:r,u];
      portals.push({id:'camp-visitor',point:at((a+b)/2),edge:[at(a),at(b)],label:room.title+({west:'西',east:'東',south:'南'})[side]+'門'});
    }
  }
  const lanes=[];
  for(const b of blocks){
    const site=b.site,id=b.places[0]||(site===postOffice?site.id:'');
    if(b.room||!site||!id)continue;
    const module=await b.load();
    for(const {left,right,sill,inward,reach} of module.interior?.entries||[]){
      const start=sill-inward*reach;
      lanes.push({id,poly:project(site,[left,right,Math.min(start,sill),Math.max(start,sill)])});
    }
    if(site.services){
      const {axis,gap,outer}=site.services.door;
      opening(id,site,...site.door,outer,'衛教大廳正門');
      opening(id,site,axis-gap,axis+gap,outer,'急診入口');
      if(site.gallery){
        const {gap,rear}=site.gallery;
        opening(id,site,-gap,gap,-rear,'醫院北門');
      }
    }else if(site.door&&Number.isFinite(site.front))opening(id,site,...site.door,site.front,site===postOffice?'南門':'門口');
    if(site.extension?.sideDoor){
      const {x,z,lo,hi}=site.extension.sideDoor;
      // This door is a public destination in its own right. It shares
      // a building and approach network, so it is not a second footprint.
      const access=id==='power-hall'&&rainGate?{id:rainGate.id,aliases:rainGate.aliases,
        landing:rainGate.entry.slice(0,2),href:'knowledge-city.html?place='+rainGate.id}:undefined;
      portals.push({id,access,point:site.world(x,z),edge:[site.world(x,lo),site.world(x,hi)],
        label:site.extension.flags+(access?'西門':'側門')});
      if(site.extension.garden){
        const {x,z,lo,hi}=site.extension.garden.door;
        portals.push({id,point:site.world(x,z),edge:[site.world(x,lo),site.world(x,hi)],label:'屋頂步道東門'});
      }
    }
  }
  for(const room of mallRooms){
    const h=mallStreetDoorHalf;
    opening(room.id==='cinema'?'shopping-centre':room.id,mall,room.x-h,room.x+h,room.front,'商場街口');
  }
  for(const [a,b] of northPassages)opening('shopping-centre',mall,a,b,rear,'北翼街口');
  for(const car of units)opening('fire-station',fire,...car.door,fire.front,car.name+'車庫');
  d.prefetch=lanes;
  return d;
}
