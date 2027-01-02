import {telescope as skyScope,log as skyLog,orrery,ends as meridianEnds,pier,meter} from './architecture/sky-plan.js';
import {tables as farmTables,rowSigns} from './architecture/farm-plan.js';
import {school,library,gym,clinic,skyDeck,spaceCentre,fire,mall,civic,marketSite,sites,waferLab,gridHall,metroLine,busLine,stationSite,farm,airfield,harbour} from './architecture/sites.js';
import {vergeBlocked} from './architecture/port-verge.js';
import {cycleAccess,rackWalk,rackBlocked} from './architecture/cycle-plan.js';
import {skateWalk,skateBlocked,boardInReach} from './architecture/skate-plan.js';
import {fireFloorValid,fireLevelAt,onDrillDeck} from './architecture/fire-plan.js';
import {contains,inLift,eastDoor,promenade} from './architecture/mall-plan.js';
import {atCampus,schoolEquipment,libraryEquipment,board} from './architecture/learning-plan.js';
import {createEquipment} from './architecture/equipment.js';
import {createIslandLine,railLanding} from './station-line.js';
import {devices as portEquipment,walks as portWalks} from './architecture/port-plan.js';
import {labKeys,benchStop,plateHit,labZone,labDevice,labLens,comparisonMonitor,tallies,labEyeHeight,nearLabSteps,labTread} from './architecture/quantum-layout.js';
import {artZone,artWork,artLens} from './architecture/art-layout.js';
import {model as shadowModel,measure as readShadow} from './shadow/model.mjs';
import {galleryAt,galleryDevice,galleryLens,exhibits,museumFloor} from './architecture/museum-layout.js';
import {createVisit,pathTo,indoorFloor,toShuttle,toMarket,interchange,guideSpeed,mallExit} from './architecture/visits.js';
import {apronAt} from './architecture/priority-lane.js';
import {fieldRoof,vergeAt,tower} from './architecture/z01-ground.js';
import {lawn} from './ground-finish.js';
import {biaStation} from './body-composition-data.mjs';
import {shotFor,positionInFlight} from '../packages/sports-hall/v2/activity.mjs';
import {chargePower,shootingWindow} from '../packages/sports-hall/v2/shot-controls.mjs';
import {stationIndoorAt,stationZoneAt,stationFlightArea} from './island-station.js';
import {hospitalPlan} from './architecture/civic-landmarks/hospital-plan.js';
import {hospitalAreaAt,hospitalInteriorAt,clinicDesk,bed,torso,healthFocus} from './hospital-lobby.js?v=city-hospital-lobby-1';
import {createCampShift} from './camp-shift.js';
import {inGarden,atRainWing} from './architecture/rain-plan.js';
import {createCareVisit} from './care-visit.js';
import {till,sewingBench,reception} from './architecture/fixtures.js';
import {createCounterVisit} from './counter-visit.js';
import {createRainVisit} from './rain-visit.js';
import {campAirspace,campAir,atPost,campIndoorAt,campRoof,campRooms,campEntry,campOrigin} from './camp-exhibition.js?v=city-camp-indoors-1';
import {civicViews,civicLintel} from './architecture/civic-plan.js';
import {civicRoomAt,civicInteriorLabel} from './civic-rooms.js?v=island-streets-1';
import {waferStationAt,waferStationById,waferAreaAt,betweenAirDoors,closedAirDoor} from './architecture/wafer-plan.js';
import {museumShadowEntry,museumShadowStage} from './museum-shadow.js?v=city-museum-shadow-1';
import {fireLookoutAt,fireLookout} from './fire-lookout.js?v=island-streets-1';
import {readingAt,readingNook} from './campus-reading.js?v=city-campus-reading-1-sign-1';
import {plazaParallaxAt} from './plaza-parallax.js?v=city-plaza-parallax-1-copy-1';
import {courtAt,courtCrosses} from './rain-court.js?v=city-rain-court-1';
import {isMarketLocation,marketAt} from './neighborhood-market.js?v=city-neighborhood-market-1';
import {createShuttle,curbs} from './shuttle.js?v=city-shuttle-1';
import {forecourtRestAt,forecourtRestCovered} from './forecourt-rest.js?v=city-forecourt-rest-1';
import {centerWayAt} from './center-wayfinding.js?v=city-ground-1';
import {campusWayAt} from './campus-wayfinding.js?v=city-campus-way-1';
import {landsideIndoor,section,airBelt,airBoard} from './airport-landside.js?v=city-airport-landside-1';
import {shoreRouteStage} from './shore-route.js?v=city-shore-route-1';
import {rainGate,powerInteriorAt,powerStage,powerIndex,powerBenches} from './power-hall.js?v=city-power-hall-1';
import {waferInteriorAt,waferStage} from './wafer-hall.js?v=v322-three-way-1';
import {pierHeight,pierIn,pierStage} from './passenger-pier.js?v=city-passenger-service-1';
import {ferryCounter,passageChart,helm} from './passenger-service.js?v=city-passenger-service-1';
import {airPlan} from './architecture/air-zones.js';
import {aviationCheckpoint} from './aviation-walk.js?v=city-aviation-walk-2';
import {platforms,subwayY,metroLevel,stairAt,gateBoard} from './architecture/metro-plan.js';
import {createMetro,metroFloor,metroStations} from './metro.js';
import {cinemaVerticalZone,validMallElevation,stairEyeLevel,atStair,belt} from './mall-stairs.js';
import {mallRoomAt} from './mall-layout.js';
import * as T from '../vendor/three.module.js';
import {sportsPlan} from './architecture/arena-zones.js';
import {stand,standLens,lobbyLift,onStandSteps,sportsAdvance,sportsFoot,sportsZone,sportsAction,sportsWater,waterPose,swimLimits,returnSwimFrame,sportsFrom,worldSports,sportsAirspace,sportsFlightArea,sportsGroundAt,sportsSkyFloor,CITY_SPORTS_SCALE} from './sports-integration.mjs?v=city-bia-visible-4';
import {batchMeshes, batchedCampus, overview} from './world.js?v=island-streets-1';
import {canWalk,halls,hallAt,plazaTargets,plazaStart,sportsDoor,doors,enterRoom,outsideDoor,roomWalkable,roomAdvance,roomStep,pavilionRoof,facingDoor} from './places.js?v=island-streets-1';
import {skiSeal,droneSeal,fieldDesks} from './challenge-labels.js?v=1';
import {districts, districtAt, districtById, observationPosition} from './districts.js?v=island-streets-1';
import {districtMeshes, trailMeshes, streetMeshes, metroMeshes, shuttleMeshes} from './district-world.js?v=island-streets-1';
import {canFlyAt,coastline,seaLevel,eyeHeight,oceanDepth,oceanStage,walkingHeight,terrainHeight} from './terrain.js?v=city-seabed-2';

import {buildWavePulse} from './wave-pulse.js';
import {buildSlitParts,slitView,turnPanel,detector} from './slit-apparatus.js';
import {createBlocks,streamedPlaces} from './architecture/blocks.js';
import {addWaymarks,signLayer} from './architecture/waymarks.js';
import {hudRects,fits} from './path-hud.js';
import {readSigns,tagFade,solids} from './architecture/sign-legibility.js';
import {createSkyTags,arrivalFocus,ownWall} from './sky-tags.js';
import {buildingById} from './landmarks.js';
import {mapPath} from './map-path.js';
import {disposeBlock,sceneBytes,reportBudget,templateBytes,limits} from './architecture/resources.js';
import {dusk,lightLayer} from './architecture/shell.js';
import {frameClock,light,hideStreetSigns,nightPreview,motionDetail} from './display.js';
import {softwareRenderer} from './software.js?v=island-streets-1';

// Derive the wide-angle stops from each site's pose, including rotation.
const dockZ=harbour.entrances['passenger-pier'][1];
// Size the entrance shot from the angled row plaques. Only widen a
// landscape view that would crop the outer letters in fullscreen.
const [gateX,gateZ]=farm.entrances.garden;
const farmSpan=Math.max(...rowSigns.map(([,x,,z,w,,a])=>
  (Math.abs(x-gateX)+w/2+.12)/(gateZ-z-w/2*Math.abs(Math.sin(a)))));
const wideViews=[
  [spaceCentre,spaceCentre.entrances.spaceport,.98,2.292],
  [spaceCentre,[-5.97,-.81],.45,1.35],[spaceCentre,[.012,-.31],.611,1.9],
  [school,school.entrances.school,.7,4.3],[library,library.entrances.library,.7,3.24],
  [gym,gym.entrances.sports,1.84,6.3],
  [metroLine,metroLine.entrances['metro-campus'],.42,2.4],
  [farm,farm.entrances.garden,1.12,2.09,farmSpan],[farm,farm.views.rows,.659,1.47],
  [civic,civic.entrances['police-station'],.64,2.55],
  [mall,mall.entrances['shopping-centre'],1,3.15],[mall,mall.views.atrium,.591,2.416],
  [mall,mall.views.atriumReturn,.48,1.575],[mall,[-4.104,31.35],.685,1.997],
  [mall,[(belt.left+belt.right)/2,36.78],.36,1.18],
  [airfield,airfield.entrances['aviation-terminal'],1.101,2.892],[airfield,airfield.views.window,.348,1.487],
  [harbour,harbour.entrances['passenger-pier'],2.684,4.46],
  [harbour,[harbour.views.shelter,dockZ],.693,2.595],
  [harbour,[harbour.views.ship,dockZ],1.73,4.1]
].map(([site,[x,z],reach,fade,span=0])=>[...site.world(x,z),reach*site.scale,fade*site.scale,span]);

// Roof projections can overlap at a street edge. The rail shelter, for
// example, continues under the gym eaves. Clear the highest surface first.
export function roofAt(x,z){
  let roof=Math.max(fieldRoof(x,z),campRoof(x,z),pavilionRoof(x,z),busLine.roofAt(x,z),sportsSkyFloor(x,z));
  for(const site of sites)roof=Math.max(roof,site.roofAt(x,z));
  if(!roof||roof>=eyeHeight+5)return roof;
  // Invert the five-unit camera blend once, after selecting the obstacle.
  const ground=walkingHeight(x,z);
  return ground<0?eyeHeight+(roof-eyeHeight-ground)/(1-ground/5):roof;
}

// These queries are shared with the offline island plan. Moving vehicles,
// entry prefetch, room transitions and the animated camera stay in the walk.
export function streetStep(x,z,elevation,tx,tz){
  if(courtCrosses(x,z,tx,tz)||skateBlocked(tx,tz)||rackBlocked(tx,tz)||vergeBlocked(tx,tz))return null;
  const sports=sportsAdvance(x,z,elevation,tx,tz);
  if(sports!==undefined)return sports;
  const h=indoorFloor(x,z,elevation,tx,tz);
  return h===0&&!canWalk(tx,tz)?null:h;
}

export function flightClear(x,z,lift){
  const roof=roofAt(x,z);
  return roof?lift+eyeHeight>=roof-.0001:canFlyAt(x,z)||campAir(x,z)||sportsFlightArea(x,z)||stationFlightArea(x,z);
}

// In a short phone viewport the two banks of controls share the ends
// of the frame with the physical placards. Ease back around the exhibits
// without changing the saved pose, the walking route or the touch layout.
const shortViews=portEquipment.map(([d])=>{
  const [x,z,yaw,pitch]=spaceCentre.pose(d.views[0]);
  const tilt={missionBoard:0,crewSeal:.137,crewWindow:-.184,recovery:-.035,studyFlight:.277};
  return {x,z,yaw,pitch,offset:tilt[d.id]||0};
});
const rainDeck=gridHall.extension?.garden;
const rainViews=(rainDeck?.benches||[]).map(t=>gridHall.pose(t.slice(2)));
const atGarden=(x,z)=>inGarden(rainDeck,...gridHall.local(x,z));
const gridViews=powerBenches.map(b=>gridHall.pose(b.views[0]));
// Keep the eye on the street side of the teaching plate. Ease to a
// reading distance on the open paving instead of an extreme fish-eye
// angle at arm's length. The walking pose, the turn back and the saved
// place do not move when the inset opens or the visitor looks away.
function frameLookout(camera,place,height){
  const {x,z,width,y,height:h}=fireLookout;
  const dx=place.x-x,dz=place.z-z;
  const sn=Math.sin(fire.heading),cs=Math.cos(fire.heading);
  const offset=dx*cs-dz*sn,depth=dx*sn+dz*cs-.08*fire.scale;
  const {smoothstep,clamp}=T.MathUtils;
  const turn=place.yaw-fire.heading,face=Math.cos(turn);
  const weight=smoothstep(face,.74,.997)*(1-smoothstep(Math.abs(offset)/width,.24,.5))*
    (1-smoothstep(depth/fire.scale,1.46,2.5))*(1-smoothstep(Math.abs(place.pitch+.28),.3,.81));
  if(!weight)return 0;
  const {aspect}=camera;
  const gap=width*clamp(.57/aspect,.84,1.12)-depth;
  const back=.5*(gap+Math.hypot(gap,.14))*weight;
  camera.position.x+=sn*back;
  camera.position.z+=cs*back;
  // The outer top corner is nearest the eye while looking down.
  const side=Math.sin(turn);
  const span=width/2*face+Math.abs(offset*face-(depth+back)*side);
  const near=(depth+back)*face-(width/2+Math.abs(offset))*Math.abs(side);
  const upper=y+h/2-camera.position.y;
  const reach=Math.max(.15,near*Math.cos(place.pitch)+upper*Math.sin(place.pitch));
  const limit=aspect>1.1?.46+.06*smoothstep(height,390,520):.9;
  // In a short portrait view a centred board can fit horizontally yet
  // touch the up arrow. Fit its height between the expanded map and
  // the two rows of large controls with a little breathing space.
  const headroom=Math.min(191,height*(.408+.047*smoothstep(height,390,416)));
  const band=Math.max(.25,1-(headroom+114)/height);
  const vertical=aspect>1.1?0:h/(2*Math.max(.15,near)*band);
  const fov=Math.min(111,2*Math.atan(Math.max(vertical,span/(reach*aspect*limit)))*180/Math.PI);
  camera.fov+=weight*Math.max(0,fov-camera.fov);
  const pitch=Math.atan2(upper,Math.max(.1,near))-
    Math.atan((1-2*headroom/height)*Math.tan(camera.fov*Math.PI/360));
  // Keep drag responsive even on the smallest screen. Ease toward the
  // reading angle without clamping the player's manual downward look.
  return weight*clamp(pitch+.45,0,.36)*smoothstep(-place.pitch,-.16,.46);
}
// The police lintel is high above the crosswalk. Keep its upper edge
// below the two HUD rows in a short embedded view. The adjustment
// fades out as the visitor looks away or passes under the arch.
function frameArch(camera,place,height){
  const {x,z,yaw,pitch}=civic.locate(place);
  const [dx,y,v,w,h]=civicLintel;
  const distance=(z-civic.origin[1]-v)*civic.scale;
  const offset=(x-civic.hall[0]-dx)*civic.scale;
  const {smoothstep,clamp}=T.MathUtils;
  const weight=smoothstep(distance,.24,1.19)*(1-smoothstep(distance,2.52,3.86))*
    (1-smoothstep(Math.abs(offset),.37,1.31))*smoothstep(Math.cos(yaw),.78,.99)*
    (1-smoothstep(Math.abs(pitch+.07),.15,.69));
  if(!weight)return 0;
  // Allow for the lower corners projecting wider while looking down.
  // In a wide embedded view the flight key reaches into the lower
  // corner of the number plate when walking back from the lookout.
  const width=height*camera.aspect;
  const widePage=smoothstep(width,844,1024)*smoothstep(camera.aspect,1.55,1.92);
  const span=T.MathUtils.lerp(.84,clamp(1-536/width,.48,.84),widePage);
  // If a half-step to one side would exceed the lens limit, ease back
  // along the open pavement. Never change the saved pose or the heading.
  const reach=(w*.5*civic.scale+Math.abs(offset))/(camera.aspect*span);
  const lens=132;
  const shortfall=reach/Math.tan(lens*Math.PI/360)-distance;
  const back=.36*weight*smoothstep(shortfall,0,.72);
  camera.position.x+=back*Math.sin(civic.heading);
  camera.position.z+=back*Math.cos(civic.heading);
  const wide=Math.min(lens,2*Math.atan(reach/(distance+back))*180/Math.PI);
  camera.fov+=weight*Math.max(0,wide-camera.fov);
  const top=Math.atan2(y+h/2-camera.position.y,distance+back);
  const edge=Math.atan((1-2*Math.min(112,height*.31)/height)*Math.tan(camera.fov*Math.PI/360));
  // At the last step back from the crossing the sign is directly
  // overhead. Aim just above level while leaving manual tilt available.
  const near=.4*(1-smoothstep(distance,1.22,1.83));
  return weight*clamp(top-edge+.13,near,.52);
}
// Derive the pedestal sightline from the mounted object, on both sides.
// Reserve the thumb row below the two title plates without changing the
// recorded stop, eye height or pointing gesture. Free look fades out the fit.
const plinth=exhibits.mounted.find(m=>m.id==='plinth')?.frame;
function framePlinth(camera,place,height){
  if(!plinth||place.elevation||!height)return 0;
  const {x,z,yaw,pitch}=plinth.locate(museumFloor.locate(place));
  const sin=Math.sin(yaw),cos=Math.cos(yaw),range=x*sin+z*cos;
  const smooth=T.MathUtils.smoothstep;
  const weight=(1-smooth(Math.abs(x),1.24,2.35))*smooth(range,1.86,3.04)*
    (1-smooth(range,4.42,5.46))*(1-smooth(Math.abs(x*cos-z*sin),.18,1.42))*
    (1-smooth(Math.abs(pitch-.139),.09,.49));
  if(!weight)return 0;
  // Nearest lower corner of the real name plate (in mount coordinates).
  const near=range-Math.abs(cos)*.774-Math.abs(sin)*.589;
  const edge=Math.atan2(eyeHeight-.523,near);
  const width=height*camera.aspect;
  const low=1-smooth(height,285,430);
  const clearance=105-46*smooth(width,820,1020)-16*low;
  const gap=Math.max(.27,1-2*clearance/height);
  const field=Math.min(99,360/Math.PI*Math.atan(Math.tan(edge+.05-.09*low)/gap));
  const lens=Math.max(camera.fov,field);
  camera.fov+=weight*(lens-camera.fov);
  return weight*Math.min(0,Math.atan(gap*Math.tan(lens*Math.PI/360))-edge-pitch);
}

// The map overlaps the lintels on short screens. Thumb controls sit below
// the desk and door names. Ease off on manual turns and at the edge of each
// viewing area. Never mutate the walking pose, the tour or the driving camera.
function frameDuty(camera,place,height){
  if(place.room||place.flying)return 0;
  const e=fire.gallery,upper=e&&place.elevation===e.height;
  if(upper){
    if(!onDrillDeck(place.x,place.z,e.height))return 0;
  }else if(place.elevation||!fire.within(place.x,place.z,fire.approach))return 0;
  const {x,z,yaw,pitch}=fire.locate(place),smooth=T.MathUtils.smoothstep;
  const portrait=1-smooth(camera.aspect,1.04,1.22);
  function focus([u,v,a,p],span=1.34){
    return (1-smooth(Math.hypot(u-x,v-z),.18,span))*smooth(Math.cos(yaw-a),.54,.967)*
      (1-smooth(Math.abs(pitch-p),.084,1.29));
  }
  if(upper){
    const w=focus(e.windowView);
    camera.fov+=w*Math.max(0,76-camera.fov);
    return .088*w*portrait*(1-smooth(height,420,539));
  }
  const {medical,ladder,street,cab}=fire.views,desk=focus(reception.views[0]);
  camera.fov+=Math.max(desk,focus(cab))*Math.max(0,77-camera.fov);
  if(!portrait||height>=714)return 0;
  const apron=Math.max(focus(medical,2.15),focus(ladder,2.15))*(1-smooth(height,405,714));
  camera.fov+=portrait*apron*Math.max(0,107-camera.fov);
  return portrait*(.458*apron+.245*focus(street,1.76)*(1-smooth(height,405,582))-
    .173*desk*(1-smooth(height,409,569)));
}
function frameExhibit(camera,place,height){
  const duty=frameDuty(camera,place,height);
  if(duty)return duty;
  const swim=returnSwimFrame(place,camera.aspect,height,T.MathUtils.smoothstep);
  if(swim){
    camera.fov+=swim.extra;
    return swim.tilt;
  }
  const lobby=lobbyLift(place,T.MathUtils.smoothstep);
  if(lobby)return lobby;
  if(!place.room&&!place.flying&&!place.elevation&&fireLookoutAt(place.x,place.z)==='observe')
    return frameLookout(camera,place,height);
  if(!place.room&&!place.flying&&!place.elevation&&civic.within(place.x,place.z,civic.approach))
    return frameArch(camera,place,height);
  // In a short portrait view the top controls cover the word on
  // the exit lintel. Keep both the plate and the floor arrow visible.
  // Fade around the actual sill, leaving saved poses and free look alone.
  if(height<684&&camera.aspect<1.12&&!place.room&&!place.flying&&!place.elevation&&
      clinic.within(place.x,place.z,clinic.base||clinic.footprint)){
    const {x,z,yaw,pitch}=clinic.locate(place);
    const ease=T.MathUtils.smoothstep;
    const weight=(1-ease(height,430,684))*(1-ease(Math.hypot(x,z-hospitalPlan.inner+1.49),.3,1.17))*
      ease(-Math.cos(yaw),.54,.96)*(1-ease(Math.abs(pitch+.208),.07,.57));
    if(weight){
      camera.fov+=weight*Math.max(0,127-camera.fov);
      return .213*weight;
    }
  }
  // Both basket signs must clear the top and bottom controls in the
  // short portrait viewer. Keep drag, the floor and the saved pose intact.
  const level=!place.room&&!place.flying&&!place.elevation;
  const smooth=T.MathUtils.smoothstep;
  if(level&&height<530&&camera.aspect<1.1&&marketSite.within(place.x,place.z)){
    const [l,r,n,s]=marketSite.baskets,{x,z,yaw,pitch}=marketSite.locate(place);
    const distance=Math.hypot(x-r,z-(n+s)/2);
    return -.078*(1-smooth(height,448,530))*(1-smooth(distance,1.26,1.94))*
      smooth(Math.sin(yaw),.74,.96)*(1-smooth(Math.abs(pitch+.285),.06,.51));
  }
  if(level&&mall.within(place.x,place.z,mall.shopLanding,1.15)){
    const {x,z,yaw,pitch}=mall.locate(place);
    const [u,v]=mall.entrances['clothing-shop'];
    // Ease the lintel through the gap below the toolbar. A deliberate
    // look down at the painted arrows is still possible.
    const aim=.183+.225*smooth(-pitch,.04,.51);
    return aim*(1-smooth(height,450,555))*(1-smooth(Math.hypot(x-u,z-v),.78,1.54))*
      smooth(Math.cos(yaw),.7,.974)*(1-smooth(Math.abs(pitch),.52,.94));
  }
  if(level&&mall.within(place.x,place.z,mall.enclosure)){
    // Focus on the sewing foot, not the adjacent rail's edge-on price.
    // Only blend at this end of the shared aisle, facing the machine.
    const {x,z,yaw,pitch}=mall.locate(place),[u,v,a,t]=sewingBench.views[0];
    const focus=(1-smooth(Math.hypot(x-u,z-v),.06,1.13))*smooth(Math.cos(yaw-a),.85,.999)*
      (1-smooth(Math.abs(pitch-t),.05,.39));
    const fov=2*Math.atan(.717/camera.aspect)*180/Math.PI;
    camera.fov+=focus*Math.min(0,Math.max(34,fov)-camera.fov);
  }
  // In portrait fit the feed, both rollers and the two outputs at the
  // marked viewing point, without altering the stored orientation.
  if(place.room==='physics'&&camera.aspect<.94)camera.fov=T.MathUtils.lerp(camera.fov,
    Math.max(camera.fov,labLens(place,camera.aspect)),T.MathUtils.smoothstep(-place.z,0,.91));
  if(place.room==='art-gallery'&&camera.aspect<.94)camera.fov=T.MathUtils.lerp(camera.fov,
    Math.max(camera.fov,artLens(place,camera.aspect)),T.MathUtils.smoothstep(-place.z,0,.91));
  if(place.room==='museum'&&camera.aspect<.94){
    const frame=galleryLens(place,camera.aspect);
    if(frame)camera.fov=T.MathUtils.lerp(camera.fov,Math.max(frame,camera.fov),T.MathUtils.smoothstep(-place.z,0,.91));
  }
  if(place.room==='museum')return framePlinth(camera,place,height);
  // At each desk, keep the physical progress rail inside the frame and
  // above the thumb controls. Fade out on departure or free look without
  // moving the saved pose or shifting the painted floor markers.
  if(!place.room&&!place.flying&&atGarden(place.x,place.z)){
    for(const [x,z,yaw,pitch] of rainViews){
      const d=Math.hypot(x-place.x,z-place.z)/gridHall.scale;
      if(d>=1.56)continue;
      const w=(1-T.MathUtils.smoothstep(d,.23,1.56))*T.MathUtils.smoothstep(Math.cos(place.yaw-yaw),.67,.98);
      const short=1-T.MathUtils.smoothstep(height,380,570);
      camera.fov+=w*Math.max(0,65+19*short-camera.fov);
      return (.057+short*.061)*w*(1-T.MathUtils.smoothstep(Math.abs(place.pitch-pitch),.08,.55));
    }
  }
  if(!place.room&&!place.flying&&!place.elevation&&gridHall.within(place.x,place.z,gridHall.enclosure)){
    for(const [x,z,yaw,pitch] of gridViews){
      const d=Math.hypot(x-place.x,z-place.z)/gridHall.scale;
      if(d>=.74)continue;
      const weight=(1-T.MathUtils.smoothstep(d,.11,.74))*
        T.MathUtils.smoothstep(Math.cos(place.yaw-yaw),.7,.995);
      const portrait=(1-T.MathUtils.smoothstep(camera.aspect,.86,1.54))*
        (1-T.MathUtils.smoothstep(height,442,645));
      // Keep the controls clear in landscape while retaining a large model.
      const low=(1-T.MathUtils.smoothstep(height,320,462))*(1-portrait);
      camera.fov+=weight*Math.max(0,81+26*portrait+13*low-camera.fov);
      return -(.105+.065*low)*weight*(1-T.MathUtils.smoothstep(Math.abs(place.pitch-pitch),.08,.76));
    }
  }
  if(height>=432||place.flying||place.elevation||place.room||
     !spaceCentre.within(place.x,place.z,spaceCentre.approach))return 0;
  for(const shot of shortViews){
    const range=Math.hypot(place.x-shot.x,place.z-shot.z)/spaceCentre.scale;
    if(range>1.24)continue;
    const weight=(1-T.MathUtils.smoothstep(height,318,432))*
      (1-T.MathUtils.smoothstep(range,.21,1.24))*
      T.MathUtils.smoothstep(Math.cos(place.yaw-shot.yaw),.48,.97);
    camera.fov+=weight*Math.max(0,108-camera.fov);
    return weight*shot.offset*(1-T.MathUtils.smoothstep(Math.abs(place.pitch-shot.pitch),.11,.91));
  }
  return 0;
}

// Keep the full lintel legible on the short landings. Ease out of the
// wider lens when turning away or crossing the door. Never affect the
// inside camera, free flight, or other places at these same coordinates.
const metroGates=metroLine.stairs.map(s=>{
  const {width,face}=gateBoard(s);
  const [x,z,yaw]=metroLine.pose(s.entry);
  // Fit the board in five sixths of the horizontal frame at the landing.
  return {x,z,yaw,span:.6*width/(s.run-face)};
});
function doorwayLens(place,aspect,base,height){
  if(place.flying||place.elevation)return base;
  for(const gate of metroGates){
    const dx=place.x-gate.x,dz=place.z-gate.z;
    if(Math.abs(dx)>2||Math.abs(dz)>2)continue;
    const weight=(1-T.MathUtils.smoothstep(Math.hypot(dx,dz),.28,1.68))*
      T.MathUtils.smoothstep(Math.cos(place.yaw-gate.yaw),.58,.98);
    // Frame the crown of the curved glass and the folded red lintel on
    // desktop. The sign width still sets the lens in portrait views.
    const wide=T.MathUtils.clamp(2*Math.atan(gate.span/aspect)*180/Math.PI,86,124);
    // The back of the metro gate shares its pavement with the market.
    // Apply both sight lines instead of stopping at a gate behind the eye.
    base=T.MathUtils.lerp(base,Math.max(base,wide),weight);
  }
  if(aspect>=1.6)return base;
  // Keep the whole courtyard sign and both hangar names inside portrait
  // widths. Ease back to the standard lens before crossing either threshold.
  if(place.z>56&&place.z<68.6&&Math.abs(place.x-1)<9.3){
    const entrance=place.z<62?campEntry:campRooms.find(r=>Math.abs(r.x-place.x)<2)?.entrance;
    if(entrance){
      const d=Math.hypot(place.x-entrance[0],place.z-entrance[1]);
      const weight=(1-T.MathUtils.smoothstep(d,.16,1.482))*T.MathUtils.smoothstep(-Math.cos(place.yaw),.75,.98);
      const wide=Math.min(118,2*Math.atan(.736/aspect)*180/Math.PI);
      return T.MathUtils.lerp(base,Math.max(base,wide),weight);
    }
  }
  // At the terminal, frame the aircraft nose and the entrance together
  // even in portrait fullscreen. Fade before the first turn or a free look.
  if(airfield.within(place.x,place.z,airfield.approach)){
    const {x,z,yaw}=airfield.locate(place);
    const [u,v,heading]=airfield.entrances['aviation-terminal'];
    const weight=(1-T.MathUtils.smoothstep(Math.hypot(x-u,z-v),.38,2.564))*
      T.MathUtils.smoothstep(Math.cos(yaw-heading),.67,.964);
    const wide=Math.min(132,2*Math.atan(1.036/aspect)*180/Math.PI);
    return T.MathUtils.lerp(base,Math.max(base,wide),weight);
  }
  // At the open market and clinic the first view is directly below a
  // high lintel. Make room for the whole sign before the guide appears
  // as well as after selecting the entrance on the map.
  for(const site of [marketSite,clinic]){
    const {x,z,yaw}=site.locate(place);
    const [u,v]=site===marketSite?site.entrances.market:site.entrances.hospital;
    if(Math.abs(x-u)>2.41||z<v-2.4||z>v+3.05)continue;
    const span=site===clinic?.876:.683;
    const weight=(1-T.MathUtils.smoothstep(Math.abs(x-u),.55,2.41))*
      T.MathUtils.smoothstep(z,v-2.4,v-.753)*
      (1-T.MathUtils.smoothstep(z,v+(site===marketSite?1.45:.626),v+3.05))*
      T.MathUtils.smoothstep(Math.cos(yaw),.57,.971);
    const wide=Math.min(124,2*Math.atan(span/aspect)*180/Math.PI);
    return T.MathUtils.lerp(base,Math.max(base,wide),weight);
  }
  for(const {site,landing} of doors){
    const {x,z,yaw}=site.locate(place);
    if(z<=0||z>=landing+2.4||Math.abs(x)>=3.2)continue;
    const weight=(1-T.MathUtils.smoothstep(Math.abs(x),1.04,3.2))*
      T.MathUtils.smoothstep(z,.24,landing-.58)*
      (1-T.MathUtils.smoothstep(z,landing+.19,landing+2.4))*
      T.MathUtils.smoothstep(Math.cos(yaw),.61,.98);
    // On a short portrait screen the last character of 物理實驗樓
    // would sit behind the plaza control. Ease out only on approach.
    const short=1-T.MathUtils.smoothstep(height,570,730);
    const span=site.id==='physics'?.592+.109*short:.592;
    const wide=Math.min(117,2*Math.atan(span/aspect)*180/Math.PI);
    return T.MathUtils.lerp(base,Math.max(base,wide),weight);
  }
  return base;
}

// Frame the whole activity on both a wide canvas and a tall fullscreen
// one. The mount describes its visible size. Turning or stepping away
// eases back to the ordinary lens without moving the visitor.
const courtFrames=sportsPlan.mounted.filter(b=>b.spec.viewSize).map(({frame,spec})=>{
  const [x,z,yaw]=gym.pose(frame.views[0]),[w,h]=spec.viewSize;
  return {x,z,yaw,w,h,d:Math.hypot(...spec.view.slice(0,2))};
});
// The ticket machine and rudder command sit well to the side of the
// overhead titles. Frame both at their existing stops, including in a
// portrait canvas. Half spans are measured per unit of viewing distance.
const signViews=[
  [harbour,ferryCounter,.96,.72],[harbour,passageChart,.952,.746],
  [harbour,helm,1.067,.704],
  // At the four workbenches keep distant badges off the readouts.
  // Include the second washing-table view, beside the tap.
  ...farmTables.flatMap(table=>table.views.map(([u,v],i)=>{
    const [x,z]=table.local(u,v),[l,r]=table.footprint;
    return [farm,table,Math.max(x-l,r-x)/z,.76,i];
  })),
  [school,board,.84,.56],[clinic,clinicDesk,.697,.73],[clinic,bed,.657,.62,1],
  [airfield,airBelt,.687,.73],[airfield,airBoard,.957,.734],
  ...airPlan.mounted.filter(item=>item.id==='tray-belt'||item.id==='claim-1')
    .map(({id,frame})=>[airfield,frame,id==='tray-belt'?.76:.918,.821])
].map(([site,frame,w,h,index=0])=>{
  const [x,z,yaw]=site.pose(frame.views[index]);
  return {x,z,yaw,w,h,r:site.scale};
});
// Keep the whole workstation (including the ticket printer) between
// the thumb controls, even on a tall phone. No change in standing point.
if(hospitalPlan.services){
  const {rooms,door}=hospitalPlan.services;
  for(const r of rooms){
    const [x,z,yaw]=clinic.pose(r.view);
    signViews.push({x,z,yaw,w:r.id==='theatre'?.855:r.fitted?.98:.8,h:r.id==='theatre'?.991:.797,r:.6*clinic.scale,edge:.54});
  }
  const [x,z,yaw]=clinic.pose([door.axis,clinic.entrances.hospital[1]-.733,0]);
  signViews.push({x,z,yaw,w:.989,h:1.179,r:.74*clinic.scale,edge:.56});
}
if(clinic.gallery){
  // Keep the sign above the head and the label below the feet visible
  // together. Reserve the two HUD rows in a short embedded viewer.
  const [x,z,yaw]=clinic.pose(torso.views[0]);
  signViews.push({x,z,yaw,w:.54,h:.82,headroom:109,r:.49*clinic.scale,edge:.66});
}
for(const {view} of clinic.gallery?.items||[]){
  const [x,z,yaw]=clinic.pose(view);
  signViews.push({x,z,yaw,w:.955,h:.915,r:.77*clinic.scale,edge:.556});
}
// On the way back from the garden the exit plates sit just above
// the eye. Keep the floor stripe in view too. Anchor each frame to
// its own sliding door so the guide and the saved pose stay intact.
for(const [sill,w,h] of [[hospitalPlan.gardenDoor?.outer,1.079,1.52],[hospitalPlan.inner,1.254,1.642]]){
  if(sill===undefined)continue;
  const [x,z,yaw]=clinic.pose([0,sill-1.29,Math.PI]);
  signViews.push({x,z,yaw,w,h,r:.8*clinic.scale,edge:.45});
}
// Keep the transom visible from B02 and from the reverse passage.
// The street approach and the two shelf faces keep their own framing.
{
  const x=(readingNook.A[0]+readingNook.B[1])/2;
  const [l,r,n,s]=readingNook.read;
  signViews.push({x:(l+r)/2,z:(n+s)/2,yaw:Math.PI,w:1.02,h:.92,r:1.32,edge:.44});
  signViews.push({x,z:readingNook.B[3]+.606,yaw:0,w:1.08,h:.92,r:.46,edge:.12});
}
// Read the crossing, route board and garage signage without shifting
// the saved stopping points. The short side path needs a narrower
// influence so looking towards the parked car restores the normal view.
for(const [view,w,h,r] of [
  [civicViews.crossing,.719,.683,.56],
  [civicViews.dispatch,.762,.735,.57],
  [[...civicViews.exit.slice(0,2),1.29],1.044,.715,.48],
  [civicViews.bay,.92,1.066,.62]
]){
  const [x,z,yaw]=civic.pose(view);
  signViews.push({x,z,yaw,w,h,r:r*civic.scale,edge:.24});
}
// The two signs share the sightline along the west path. Fit their
// outer edges including the arrow, without moving the saved entrance.
{
  const at=skyDeck.entrances.observatory;
  const [x,z,yaw]=skyDeck.pose(at);
  const w=Math.max(...skyDeck.westSigns.map(s=>
    (Math.abs(s.z-at[1])+s.width/2+.3)/(s.x-at[0]-.09)));
  signViews.push({x,z,yaw,w,h:.5,r:skyDeck.scale,edge:.5});
}
// From the objective and the side, leave room for the instrument's
// own labels and brass leaders. Keep the inset available to navigate.
for(const [i,w] of [[0,.74],[1,.956]]){
  const [x,z,yaw]=skyDeck.pose(skyScope.views[i]);
  signViews.push({x,z,yaw,w,h:.54,r:.46*skyDeck.scale,edge:.46});
}
// Fit both tiers of placards and the return sign from the gallery's
// own stops. Additions inherit the same framing without moving the eye.
if(spaceCentre.gallery){
  const extra=portWalks[1].stops.slice(portWalks[0].stops.length);
  for(const [,x,z,yaw] of extra.slice(0,-2))
    signViews.push({x,z,yaw,w:.53,h:.834,r:.54*spaceCentre.scale,edge:.68});
  const [,x,z,yaw]=extra.at(-2);
  signViews.push({x,z,yaw,w:.735,h:.86,r:.58*spaceCentre.scale,edge:.58});
}
// The desks are closer together than the walking camera's easing
// distance. Keep the widest requested frame through a turn, rather than
// resetting to the street lens between two neighbouring controls.
function frameReadout(camera,place,height){
  if(place.elevation||place.flying)return false;
  const {aspect,fov}=camera;
  let reading=false;
  for(const {x,z,yaw,w,h,r,edge=-.87,headroom} of signViews){
    const dx=place.x-x,dz=place.z-z;
    if(Math.abs(dx)>2.92*r||Math.abs(dz)>2.92*r)continue;
    // Walking backwards puts more of a sign in view. Allow a wider
    // approach from the sides where a neighbouring sign can still clip.
    const back=dx*Math.sin(yaw)+dz*Math.cos(yaw);
    const reach=Math.max(Math.hypot(dx,dz),1.68*back)/r;
    const weight=(1-T.MathUtils.smoothstep(reach,.46,2.92))*
      T.MathUtils.smoothstep(Math.cos(place.yaw-yaw),edge,.9);
    if(!weight)continue;
    const half=headroom&&height>0?h/(1-2*Math.min(.27,headroom/height)):h;
    const angle=Math.min(131,2*Math.atan(Math.max(half,w/aspect))*180/Math.PI);
    camera.fov=Math.max(camera.fov,T.MathUtils.lerp(fov,angle,weight));
    if(weight>.44)reading=true;
  }
  return reading;
}
const ticketViews=till.views.map(v=>mall.pose(v).slice(0,3));
ticketViews.push([...mall.pose([eastDoor,promenade,0]).slice(0,3),.967]);
function activityLens(place,aspect,base){
  if(place.flying)return base;
  if(place.elevation===2.55){
    let widest=base;
    // Frame both till readouts and the sign above the blue entrance.
    // The same camera eases back on the way out.
    for(const [x,z,yaw,span] of ticketViews){
      const d=Math.hypot(place.x-x,place.z-z)/mall.scale;
      if(d>=1.44)continue;
      const weight=(1-T.MathUtils.smoothstep(d,.2,1.44))*
        T.MathUtils.smoothstep(Math.cos(place.yaw-yaw),.7,.99);
      // Portrait: one desk between the side controls. Wider views: both
      // signs, with room below for the print slot and the receipt label.
      const counterSpan=T.MathUtils.lerp(.479,1.161,T.MathUtils.smoothstep(aspect,.595,.782));
      const lens=span?span/aspect:Math.max(.875,counterSpan/aspect);
      const angle=Math.min(125,2*Math.atan(lens)*180/Math.PI);
      widest=Math.max(widest,T.MathUtils.lerp(base,angle,weight));
    }
    return widest;
  }
  if(place.elevation)return base;
  for(const [x,z,yaw] of rainViews){
    const d=Math.hypot(place.x-x,place.z-z)/gridHall.scale;
    if(d>=1.56)continue;
    const weight=(1-T.MathUtils.smoothstep(d,.21,1.56))*
      T.MathUtils.smoothstep(Math.cos(place.yaw-yaw),.68,.98);
    const open=T.MathUtils.clamp(2*Math.atan(.54/aspect)*180/Math.PI,65,104);
    return T.MathUtils.lerp(base,Math.max(base,open),weight);
  }
  for(const {x,z,yaw,w,h,d} of courtFrames){
    if(Math.abs(place.x-x)>1.3||Math.abs(place.z-z)>1.3)continue;
    const weight=(1-T.MathUtils.smoothstep(Math.hypot(place.x-x,place.z-z),.12,1.26))*
      T.MathUtils.smoothstep(Math.cos(place.yaw-yaw),.78,.986);
    const angle=2*Math.atan(Math.max(h,w/aspect)/(2*d))*180/Math.PI;
    return T.MathUtils.lerp(base,T.MathUtils.clamp(angle,34,128),weight);
  }
  return base;
}

// The street still exists when neither entrance owns the guide. Keep the
// camera and the touch pad stable in the gap between the two approaches.
function fireCrossing(place){
  if(place.flying||place.room||place.elevation)return false;
  const street=fire.parent;
  if(!street.road.some(r=>street.within(place.x,place.z,r,.85)))return false;
  const [x]=fire.local(place.x,place.z);
  // At either end the previous block can still be resident while the
  // new one is building. Do not snap back to the plaza lens for a frame.
  // Keep the handover between the two entrances. A fixed one-metre
  // margin is shorter than the loader's retention distance on a diagonal.
  if(x<fire.entrances['fire-station'][0]){
    const [u,v]=civic.local(place.x,place.z);
    if(u>civic.entrances['police-station'][0]&&v<=civic.approach[3])return 'civic';
  }
  return x>fire.approach[1]-1&&mall.local(place.x,place.z)[0]<mall.approach[0]+1&&'mall';
}
function streetLens(place,aspect,base){
  const f=fire.locate(place);
  const [l,r,,edge]=fire.approach;
  const smooth=T.MathUtils.smoothstep;
  let wide=smooth(f.x,l,l+2)*(1-smooth(f.x,r-2,r))*
    smooth(f.z,40.88,fire.entrances['fire-station'][1])*(1-smooth(f.z,edge,edge+1.7));
  // Frame all three appliance doors from the opposite pavement in
  // portrait. Ease back into the normal lens before entering the garage.
  const apron=wide*T.MathUtils.smoothstep(Math.cos(f.yaw),.74,.98);
  let span=0;
  for(const [x,z,reach,fade,width] of wideViews){
    const dx=place.x-x,dz=place.z-z;
    if(Math.abs(dx)>=fade||Math.abs(dz)>=fade)continue;
    const weight=1-smooth(Math.hypot(dx,dz),reach,fade);
    wide=Math.max(wide,weight);
    span=Math.max(span,width*weight);
  }
  const vertical=2*Math.atan(Math.max(.902+wide*.29,span)/aspect)*180/Math.PI;
  const standard=Math.min(98+wide*10,Math.max(base+wide*16,vertical));
  const turnout=Math.min(137,Math.max(84,2*Math.atan(1.195/aspect)*180/Math.PI));
  const entrance=T.MathUtils.lerp(standard,Math.max(standard,turnout),apron);
  const [x,z,yaw]=fire.views.pump;
  const pump=(1-T.MathUtils.smoothstep(Math.hypot(f.x-x,f.z-z),.226,1.107))*
    T.MathUtils.smoothstep(Math.cos(f.yaw-yaw),.51,.974);
  const manifold=Math.min(124,2*Math.atan(.827/aspect)*180/Math.PI);
  return T.MathUtils.lerp(entrance,Math.max(entrance,manifold),pump);
}

export async function startWalk(canvas, onChange, onLost, {stage,cards=new Map(),onProjection=()=>{},onStudy=()=>{},getLab=()=>null,onLab=()=>{},onTimetable=()=>{},fixedExperiment=false}={}) {
  const campus=batchedCampus(),placards=[];
  addWaymarks(placards,'plaza');
  for(const face of placards)campus.add(face);
  const lintels=placards.filter(m=>m.userData.lintel);
  // Dense displays already sample multiple pixels. Skip redundant MSAA.
  const denseTouch=devicePixelRatio>=1.5&&matchMedia('(pointer: coarse)').matches;
  // Dense WebKit can present an old buffer after the street goes idle.
  // Preserve the last view on that path only, with a lower pixel cap.
  const keepFrame=denseTouch&&navigator.vendor?.startsWith('Apple');
  const context=canvas.getContext('webgl2',{antialias:!denseTouch,alpha:false,
    preserveDrawingBuffer:keepFrame,powerPreference:'low-power'});
  const renderer=context?new T.WebGLRenderer({canvas,context}):softwareRenderer(canvas,campus);
  const restingRatio=Math.min(devicePixelRatio||1,keepFrame?1.5:1.65);
  const motionRatio=denseTouch?.94:Math.max(.79,restingRatio*.65);
  const clock=frameClock('street'),hallDetail=motionDetail(),tripDetail=motionDetail(true);
  let slowFrames=0,reduced=light();
  let streetRatio=reduced?motionRatio:restingRatio;
  if(context){
    renderer.setPixelRatio(streetRatio);
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=denseTouch?T.BasicShadowMap:T.PCFSoftShadowMap;
  }
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(48,1,.08,300);
  const air=new T.Color(0xcadbd2), airFog=new T.Color(0xd3ded4);
  const twilight=new T.Color(0x152742), nightFog=new T.Color(0x294265);
  const shallows=new T.Color(0x4d909b), deepWater=new T.Color(0x193d52);
  scene.background=air.clone();scene.fog=new T.FogExp2(airFog,.006);
  const sky=new T.HemisphereLight(0xfff4df,0xc7d4c3,2.05);
  scene.add(sky);
  const sun=new T.DirectionalLight(0xffebd0,2.65);sun.position.set(-14,24,15);sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,far:85});sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.026;
  scene.add(sun,campus);
  // Yield at the campus / transport boundary, including on background tabs
  // where RAF is suspended. No minimum loading screen duration.
  stage?.('準備交通…');
  if(!document.hidden)await new Promise(resolve=>{
    const guard=setTimeout(resolve,60);
    requestAnimationFrame(()=>{clearTimeout(guard);setTimeout(resolve,0);});
  });
  const islandLine=createIslandLine(),metro=createMetro(), layout=metroMeshes(), car=batchMeshes(layout.car);
  metroLine.place(car);
  if(metroLine.shifted){
    const frame=metroLine.place(new T.Group());
    for(const mesh of layout.ground)mesh.matrix.premultiply(frame.matrixWorld);
  }
  scene.add(car);renderer.setVehicle?.(car.children);
  const shuttle=createShuttle(),van=batchMeshes(shuttleMeshes());
  let onboard=false,alightedAt='';
  if(busLine.scale!==1){
    for(const m of van.children)m.geometry.scale(busLine.scale,1,busLine.scale);
  }
  scene.add(van);renderer.setShuttle?.(van.children);
  const inTransit=()=>metro.busy()||islandLine.busy()||shuttle.aboard();
  const trails=batchMeshes([...trailMeshes(metroLine),...layout.ground],24);
  const readingInlay=trails.children.find(m=>m.userData.architecture==='reading-inlay');
  const street=batchMeshes(streetMeshes(),24);
  scene.add(trails,street);
  const districtGroups=new Map();
  const waterStates=new Map();
  // Cut the lower terrain backing as well as the visible turf. Otherwise
  // a second horizontal floor would run right through both stairwells.
  const base=new T.Shape([[-275,-270],[95,-270],[95,270],[-275,270]].map(([x,y])=>new T.Vector2(x,y)));
  for(const {edge,stair:{opening}} of platforms){
    const a=Math.min(edge[0],opening[0]),b=metroLine.track[1];
    const c=Math.min(edge[2],opening[2]),d=edge[3];
    base.holes.push(new T.Path([[a,c],[b,c],[b,d],[a,d]].map(([u,v])=>{
      const [x,z]=metroLine.world(u,v);
      return new T.Vector2(x,-z);
    })));
  }
  const ground=new T.Mesh(new T.ShapeGeometry(base),new T.MeshStandardMaterial({color:lawn,roughness:1}));
  ground.rotation.x=-Math.PI/2;ground.position.y=-1.35;ground.receiveShadow=true;scene.add(ground);
  const viewer=canvas.parentElement, keys=new Set(), projected=new T.Vector3();
  // Match the local centers of the lake meshes in district-world.
  const lakeHeights=new Map([
    ['lake-duck',.38],['lake-moorhen',.38],['lake-little-egret',.71],
    ['lake-cattail',.36],['lake-quillwort',.36],['lake-pond-lily',.2],
    ['lake-dragonfly',.19],['lake-dragonfly-nymph',.19]
  ]);
  const place={room:'',mode:'overview',...plazaStart,flying:false,lift:0,elevation:0};
  let frame=0,lastTime=0,dirty=true,paused=false,disposed=false,drag=null,dragMoved=false,stopTap=false,labView=null,apparatus=null,pulse=null;
  const biaPin=viewer.querySelector('#bia-machine-pin');
  const ballUI=viewer.querySelector('#city-sports-ball'), meterUI=viewer.querySelector('#city-sports-meter'), resultUI=viewer.querySelector('#city-sports-result');
  const meterShell=viewer.querySelector('#city-sports-meter-shell'),meterNeedle=viewer.querySelector('#city-sports-needle');
  // A finished attempt can stay visible for another try at this station.
  // Do not take a court result upstairs, or a ladder notice into the lobby.
  let shotStart=null,shotInput=null,sportsFlight=null,noticeAt='',swam=false;
  function clearSports(){
    shotStart=null;shotInput=null;sportsFlight=null;noticeAt='';swam=false;
    if(ballUI)ballUI.hidden=true;
    if(meterShell)meterShell.hidden=true;
    if(resultUI)resultUI.hidden=true;
  }
  function drawSports(time){
    if(!ballUI||!meterUI||!resultUI)return;
    if(noticeAt&&sportsAction(place.x,place.z,place.elevation)!==noticeAt){
      clearSports();notify();return;
    }
    if(!sportsFoot(place.x,place.z)||place.flying){clearSports();return;}
    if(place.elevation<0){
      const {z}=sportsFrom(place.x,place.z,place.elevation);
      const end=Math.min(z-swimLimits.z1,swimLimits.z2-z);
      if(end>.65)swam=true;
      if(swam){
        resultUI.hidden=end>.13;
        const line='抵壁後仍在水中，可回游或上岸。';
        if(!resultUI.hidden&&resultUI.textContent!==line)resultUI.textContent=line;
      }
      return;
    }
    if(shotStart!==null&&meterShell&&meterNeedle){
      meterShell.hidden=false;meterUI.value=chargePower(time-shotStart);
      meterNeedle.style.left=(meterUI.value*100)+'%';
      meterShell.classList.toggle('ready',meterUI.value>=shootingWindow[0]&&meterUI.value<=shootingWindow[1]);
    }
    if(!sportsFlight){ballUI.hidden=true;return;}
    const elapsed=(time-sportsFlight.started)/1000;
    if(elapsed>=sportsFlight.targetTime&&!sportsFlight.reported){
      sportsFlight.reported=true;resultUI.hidden=false;resultUI.textContent=sportsFlight.made?'投進了！':'沒進，再試一次。';
    }
    if(elapsed>1.42*sportsFlight.targetTime){sportsFlight=null;ballUI.hidden=true;notify();return;}
    const projectedBall=new T.Vector3(...worldSports(...positionInFlight(sportsFlight,elapsed))).project(camera);
    ballUI.hidden=Math.abs(projectedBall.x)>1||Math.abs(projectedBall.y)>1||projectedBall.z>1||projectedBall.z< -1;
    if(!ballUI.hidden){ballUI.style.left=((projectedBall.x+1)*50)+'%';ballUI.style.top=((1-projectedBall.y)*50)+'%';}
  }
  let districtSignature='',lastSpace=-Infinity,lastForward=-Infinity,sprinting=false,visualLift=0,takeoff=plazaStart;

  const isWalkable=canWalk;

  function indoorAdvance(x,z,elevation,tx,tz){
    if(place.room)return roomAdvance(place.room,x,z,elevation,tx,tz);
    if(elevation===0&&closedAirDoor(x,z,tx,tz,equipment))return null;
    return shuttle.blocks(tx,tz)?null:streetStep(x,z,elevation,tx,tz);
  }
  const useButton=viewer.querySelector('#building-use');
  // Exhibits use the actual public approaches. The original desks and
  // ticket controls always take precedence, even on a shared threshold.
  const fieldStops=fieldDesks.map(d=>({...d,entry:districtById.get(d.place).entry}));
  function exhibitAt(p){
    if(p.room||p.elevation)return;
    for(const {place,entry:[x,z],button} of fieldStops){
      if(Math.abs(p.x-x)>1.47||p.z<z-1.17||p.z>(place==='camp-visitor'?campOrigin+3:z+2.62))continue;
      if(districtAt(p.x,p.z,p.elevation)?.id===place)return ['studyField',button];
    }
  }
  let arenaRound=null;
  const duty=createCampShift(),rain=createRainVisit(),care=createCareVisit(),sale=createCounterVisit();
  let movie=null;
  const equipment=createEquipment(place,useButton,refresh,(p,v,s)=>arenaRound?arenaRound.fixture(p):duty.fixture(p)||rain.fixture(p)||care.fixture(p)||sale.fixture(p)||blocks.fixtureAt(p,v,s)||exhibitAt(p));
  const common=sceneBytes([campus,car,van,trails,street,ground],!context);
  let studyBudget=null,photoBytes=0,overlayBytes=0;
  // An observation can run on top of an open telescope. Never overwrite
  // the instrument's existing reservation with the smaller overlay.
  function overlayMemory(bytes){
    if(disposed)return false;
    if(bytes>overlayBytes&&measure('overlay-check','twinkle')+bytes-overlayBytes>limits.active)return false;
    overlayBytes=bytes;
    measure(bytes?'overlay':'overlay-close','twinkle');
    return true;
  }
  // Only numbers cross into the residency report, never the JPEG or canvas.
  function photoMemory(bytes,minimum=bytes){
    if(disposed)return 0;
    if(bytes===photoBytes)return bytes;
    if(bytes>photoBytes){
      const space=limits.active-measure('photo-check','camera')+photoBytes;
      // Leave at least a third of the remaining space for other work.
      bytes=Math.min(bytes,Math.floor(2*space/3));
      if(bytes<minimum)return 0;
    }
    photoBytes=bytes;
    measure(bytes?'photo':'photo-close','camera');
    return bytes;
  }
  function residents(){
    const detail=[{id:'island',lod:'base',...common},...blocks.sizes()];
    for(const [key,g] of districtGroups){
      g.userData.budget??=sceneBytes(g,!context);
      detail.push({id:key,lod:'local',...g.userData.budget});
    }
    for(const extra of [apparatus,pulse]){
      if(!extra)continue;
      extra.userData.budget??=sceneBytes(extra,!context);
      detail.push({id:extra.uuid,lod:'local',...extra.userData.budget});
    }
    if(studyBudget)detail.push(studyBudget);
    if(movie)detail.push({id:'cinema-frame',lod:'local',cpu:0,gpu:0,scratch:movie.bytes,total:movie.bytes});
    if(overlayBytes)detail.push({id:'twinkle',lod:'local',cpu:0,gpu:0,scratch:overlayBytes,total:overlayBytes});
    if(photoBytes)detail.push({id:'field-camera',lod:'local',cpu:0,gpu:0,scratch:photoBytes,total:photoBytes});
    return detail;
  }
  let lastTotal=0;
  function measure(phase,id){
    const total=reportBudget(place,residents(),phase,id);
    // A deferred district checks for room on the next frame. Without this
    // a still visitor would never draw one after memory is given back.
    if(total<lastTotal&&blocks.waiting(place))refresh();
    lastTotal=total;
    return total;
  }
  // The study replaces the view, but the paused room is still resident.
  // Retain only numbers, so this meter can never pin an inactive 3D view.
  function studyAssets(root,software=false,scratch=0,region='clinic'){
    if(disposed)return;
    studyBudget=null;
    if(root||scratch){
      const size=root?sceneBytes(root):{cpu:0,gpu:0,total:0,scratch:0};
      // The body renderer reports its own canvas working storage.
      if(software){size.gpu=0;size.total=size.cpu;}
      studyBudget={id:region==='clinic'?'human-study':region+'-study',lod:'local',...size,
        scratch:size.scratch+scratch,total:size.total+scratch};
    }
    const total=measure(studyBudget?'study':'study-close',region);
    if(studyBudget&&total>limits.active)throw new RangeError('Study scene budget');
  }
  const blocks=createBlocks({scene,software:!context,equipment,measure,frameInlay,
    used:()=>residents().reduce((sum,r)=>sum+r.total,templateBytes()),connecting:()=>visit.links||visit.connection,refresh(){
    if(disposed)return;
    notify();
    // Draw the paused room once behind a reader opened by a bookmark.
    if(paused&&place.room)draw();else refresh();
  }});
  let inspection=null;
  function inspectBuilding(){
    if(inspection||!blocks.inspect||place.mode!=='walk'||place.flying||visit.moving||
       disposed||paused||inTransit()||equipment.moving||blocks.status(place))return;
    stop();clearSports();
    const redraw=()=>{notify();refresh();};
    inspection=blocks.inspect(canvas,redraw,()=>{
      closeInspection();
      canvas.focus({preventScroll:true});
      redraw();
    });
    redraw();
  }
  function closeInspection(){
    if(!inspection)return;
    inspection.dispose();inspection=null;drag=null;
  }
  const loading=viewer.querySelector('#street-load');
  let landing='',glide;
  const reducedTravel=matchMedia('(prefers-reduced-motion: reduce)');
  // Only ascend at surveyed outdoor landings. A visitor in a room, in
  // a vehicle or below a canopy must never be lifted through its roof.
  const approaches=[...(rainGate?[rainGate.id]:[]),'sports','fire-station','police-station','shopping-centre',
    'passenger-pier','aviation-terminal','school','library','spaceport','island-station']
    .map(id=>{
      const [x,z]=id==='sports'?[sportsDoor.x,sportsDoor.z]:id===rainGate?.id?rainGate.entry:districtById.get(id).entry;
      const point={x,z};
      if(id==='passenger-pier'){
        const [edge]=harbour.roofs[0];
        const [x,z]=harbour.world(edge-1.65,harbour.entrances[id][1]);
        point.via={x,z,y:walkingHeight(x,z)+eyeHeight,yaw:harbour.heading-Math.PI/2};
      }
      return point;
    });
  function approach(){
    if(place.mode==='overview')return {x:0,z:0,high:true};
    if(place.room||place.flying||place.elevation||labView||inspection||visit.moving)return;
    return approaches.find(p=>Math.hypot(p.x-place.x,p.z-place.z)<.035);
  }
  const heading=new T.Euler();
  function eye(){
    heading.setFromQuaternion(camera.quaternion,'YXZ');
    const {x,y,z}=camera.position;
    return {x,y,z,yaw:heading.y,pitch:heading.x,fov:camera.fov};
  }
  function setGlide(value){
    glide=value;
    viewer.toggleAttribute('data-glide',!!value);
  }
  // Keep this document, its camera and the selected activity across retries.
  const retry=loading?.querySelector('button');
  retry?.addEventListener('click',()=>{
    if(retry.hidden||loading.hidden)return;
    if(!blocks.retryHere(place))return;
    if(place.room)canvas.hidden=false;
    canvas.focus({preventScroll:true});
    notify();refresh();
  });
  function operate(){
    if(disposed||paused||labView||inTransit()||useButton?.hidden)return;
    const key=useButton.dataset.equipment;
    // A fork can still be in reach after F pauses. Read the saved
    // destination before cancelling it so one E really switches back.
    if(key==='toShuttle'||key==='marketWalk')return switchWalk();
    canvas.focus({preventScroll:true});visit.cancel();
    thumbs?.reset();keys.clear();tapKey='';lastTime=0;
    if((key==='waferAir'||key==='waferBox')&&equipment.pending(key))return;
    if(key==='startRound'){
      arenaRound=blocks.walkAt(place)?.beginRound?.(equipment);
      notify();refresh();return;
    }
    if(key==='roundUse')return useRound();
    if(key==='startCamp')return startCamp(false);
    if(key==='startSale')return startSale(useButton);
    if(key==='studyShelf')return onStudy('studySale',useButton);
    if(key==='startRain'){
      rain.begin(true);notify();refresh();return;
    }
    if(key.startsWith('study'))return onStudy(key,useButton);
    if(key==='labPlate'||key==='labCompare'||key==='labCopy'){
      if(key==='labCopy')recordSlits();
      else if(key==='labPlate'){
        const i=labKeys.indexOf(getLab()?.mode??'double');
        onLab(labKeys[(i+1)%labKeys.length]);
      }else onLab('compare');
      notify();refresh();return;
    }
    if(key==='artRail'){
      const marks=shadowModel.positions;
      shadowDistance=marks[(marks.indexOf(shadowDistance)+1)%marks.length];
      notify();refresh();return;
    }
    if(key==='isleBoard')return onTimetable(useButton);
    equipment.use();
    if(key==='checkIn')care.counter(equipment.active(key));
    if(key==='waferGown')equipment.clearMotion('waferAir','waferBox');
    if(key.startsWith('isle')){
      const active=equipment.active(key);
      if(key==='isleTicket'&&active)equipment.clearSwitches('isleGate0');
      islandLine.ticket.operate(key,active);
      if(key==='isleOffice'&&!active)onTimetable(useButton);
    }
    notify();
    const point=portEquipment.find(([unit])=>unit.id===key);
    if(point){
      const [x]=point[0].local(...spaceCentre.local(place.x,place.z));
      onStudy(key,useButton,x<-.94?0:x>.94?2:1);
    }
  }
  // A tap immediately after a touch pan can end on the button without
  // producing a compatibility click. Handle that same single contact
  // here, suppress its synthetic mouse click and keep native activation
  // for keyboard, assistive technology and mouse.
  function bindAction(button,activate,accept){
    if(!button)return;
    let tap,handled=false;
    const moved=t=>t.identifier!==tap.id||Math.hypot(t.clientX-tap.x,t.clientY-tap.y)>10;
    button.addEventListener('touchstart',e=>{
      handled=!accept||accept();
      if(!handled){tap=null;return;}
      const contacts=thumbs?e.targetTouches:e.touches;
      const t=contacts[0];
      tap=contacts.length===1?{id:t.identifier,x:t.clientX,y:t.clientY,label:button.textContent}:null;
    },{passive:true});
    button.addEventListener('touchmove',e=>{
      const contacts=thumbs?e.targetTouches:e.touches;
      if(tap&&(contacts.length!==1||moved(contacts[0])))tap=null;
    },{passive:true});
    button.addEventListener('touchcancel',()=>{tap=null;handled=false;});
    button.addEventListener('touchend',e=>{
      if(!handled)return;
      const t=e.changedTouches[0];
      const hit=tap&&!(thumbs?e.targetTouches:e.touches).length&&t&&!moved(t)&&tap.label===button.textContent;
      tap=null;
      // Even a rejected gesture can produce a native mouse click, e.g.
      // if the stop changes while the finger is still down.
      if(!e.cancelable||e.defaultPrevented)return;
      e.preventDefault();
      if(hit&&(!accept||accept())&&button.contains(document.elementFromPoint(t.clientX,t.clientY)))button.click();
    },{passive:false});
    if(activate)button.addEventListener('click',activate);
  }
  // Panning can suppress a subsequent native click, including the one
  // to exit fullscreen. Use the same single-touch guard as F / E.
  for(const id of ['city-map-toggle','plaza','return-to-entry','scene-fullscreen'])bindAction(viewer.querySelector('#'+id));
  // The near control also supports press-and-hold basketball. Only
  // translate a touch on a door or an explicit pool entry/exit.
  bindAction(viewer.querySelector('#near-action'),null,()=>!place.room&&!place.flying&&
    (!!facingDoor(place)||/^(north|south)(Entry|Exit)$/.test(sportsAction(place.x,place.z,place.elevation))));
  bindAction(useButton,operate);
  // The next rack is in the cue bar outside the 3D viewport. Panning
  // straight from one shelf to the next can suppress a native click here.
  bindAction(viewer.ownerDocument.getElementById('mall-order'));
  const guide=viewer.querySelector('#building-visit');
  // At a fork, E switches what F points to. Selecting a branch must not
  // advance a step, equip anything or leave the current doorway.
  let choice=null;
  function localWalk(p){
    if(choice&&(choice.x!==p.x||choice.z!==p.z||choice.y!==p.elevation))choice=null;
    return choice?.path||arenaRound?.route(p)||duty.route(p)||rain.route(p)||care.route(p)||sale.itinerary(p)||blocks.walkAt(p);
  }
  const visit=createVisit(place,guide,indoorAdvance,localWalk);
  function switchWalk(){
    if(disposed||paused||labView||visit.moving||inTransit()||blocks.status(place))return;
    const device=!useButton?.hidden&&useButton?.dataset.equipment;
    const path=device==='toShuttle'?toShuttle:device==='marketWalk'?toMarket:interchange(place);
    if(!path)return;
    canvas.focus({preventScroll:true});
    const revert=choice||visit.held===path;
    stop();visit.clearFeedback();
    choice=revert?null:{path,x:place.x,z:place.z,y:place.elevation};
    notify();refresh();
  }
  function walkBack(id){
    if(place.mode!=='walk'||place.flying||place.room)return false;
    // An occupied building may opt in with its own public entrance.
    // Use its full walk, even when a short task currently owns F.
    const local=blocks.walkAt(place);
    const route=blocks.atMall()?mallExit(id):local?.id===id&&local.backAt&&
      {id:'door-return',via:local.via,clearance:.014,stops:[local.backAt]};
    if(!route)return false;
    const retreat=route.id==='door-return'&&blocks.interiorAt(place);
    if(!disposed&&!paused&&!labView&&!inTransit()&&(retreat||!blocks.status(place))){
      canvas.focus({preventScroll:true});
      stop();choice=null;visit.clearFeedback();
      visit.start(route);notify();refresh();
    }
    return true;
  }
  function leaveRound(){
    arenaRound?.leave();arenaRound=null;
  }
  function useRound(other=false,quit=false){
    if(!arenaRound||paused||disposed||visit.moving||inTransit())return;
    stop();canvas.focus({preventScroll:true});
    if(quit)leaveRound();else arenaRound.use(place,other);
    visit.clearFeedback();notify();refresh();
  }
  function followSale(aisle){
    if(paused||disposed||inTransit()||(!aisle&&!sale.itinerary(place)))return;
    canvas.focus({preventScroll:true});stop();notify();
    if(aisle||!sale.ready(place))visit.start(aisle);
    notify();refresh();
  }
  function startSale(origin){
    if(paused||disposed||inTransit()||visit.moving)return;
    const aisle=origin!==useButton&&sale.browse(place);
    if(aisle)return followSale(aisle);
    if(!sale.begin(place,equipment))return;
    notify();refresh();
    if(sale.ready(place))onStudy('studySale',origin);
    else if(origin!==useButton)followSale();
  }
  function followRain(){
    if(paused||disposed||inTransit()||!rain.route(place))return;
    canvas.focus({preventScroll:true});stop();notify();
    if(!rain.fixture(place))visit.start();
    notify();refresh();
  }
  function startCamp(walkNow=true){
    if(paused||disposed||labView||place.flying||inTransit()||
        districtAt(place.x,place.z,place.elevation)?.id!=='camp-visitor')return;
    canvas.focus({preventScroll:true});stop();
    const trip=duty.start();
    if(walkNow&&!duty.workAt(place))visit.start(trip);
    notify();refresh();
  }
  function follow(){
    if(disposed||paused||labView||inTransit()||guide?.hidden||guide?.disabled||equipment.riding)return;
    canvas.focus({preventScroll:true});
    thumbs?.reset();keys.clear();tapKey='';lastTime=0;
    const path=choice?.path;
    choice=null;
    visit.start(path);notify();refresh();
  }
  bindAction(guide,follow);
  // An enclosed view cannot see the rest of the island through solid walls.
  // Keep neighbouring streets alive whenever a real opening is in the frustum.
  const volume=(x,y,z,X,Y,Z)=>new T.Box3(new T.Vector3(x,y,z),new T.Vector3(X,Y,Z));
  const openings={fire:fire.portals(volume),mall:mall.portals(volume),civic:civic.portals(volume)};
  const projection=new T.Matrix4(),frustum=new T.Frustum();
  function seesOpening(frame){
    return frustum.setFromProjectionMatrix(
      projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    ).intersectsBox(frame.bounds);
  }
  function enclosure(){
    if(place.room&&!place.elevation&&!labView&&seesOpening(frames.get(place.room).room))return '';
    if(place.room)return place.room;
    if(metro.busy())return 'metro';
    if(place.mode!=='walk'||place.flying||labView||inTransit())return '';
    const {x,z,elevation}=mall.locate(place);
    if(elevation===2.55&&x>-2.718&&x<1.497&&z<36.488&&z>32.61)return 'cinema';
    const wing=fire.within(place.x,place.z,fire.enclosure)?'fire':civic.within(place.x,place.z,civic.enclosure)?'civic':contains(x,z,mall.enclosure)?'mall':'';
    if(!wing||wing==='fire'&&elevation>0)return '';
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    return openings[wing].some(o=>frustum.intersectsBox(o))?'':wing;
  }
  function districtDistance(d){
    return d.distanceFrom?.(place.x,place.z)??Math.hypot(d.x-place.x,d.z-place.z);
  }
  function updateDistricts(driving=false){
    if(glide?.retain)return;
    const overviewMode=place.mode==='overview';
    // The driving camera sees the street even if the saved visitor
    // faces an interior wall. Keep ownership at the original fire bay.
    const inside=driving?'':enclosure();
    street.visible=van.visible=ground.visible=!inside;
    // The ground-floor bay doors and shop windows open to the south. The
    // campus is behind a solid rear wall throughout these rooms.
    const streetRoom=!driving&&place.mode==='walk'&&!place.flying&&place.elevation===0&&
      (fire.within(place.x,place.z,fire.footprint,-.166)||mall.within(place.x,place.z,mall.enclosure)||civic.within(place.x,place.z,civic.enclosure));
    campus.visible=car.visible=!inside&&!streetRoom;
    trails.visible=inside==='metro'||campus.visible;
    const revision=blocks.update(place,inside,camera,metro.busy()?metroLine.id:shuttle.aboard()?busLine.id:islandLine.busy()?stationSite.id:'',inspection,!!streetMap,glide?.center);
    const nearby=inside?[]:districts.filter(district=>!streamedPlaces.has(district.id)&&(overviewMode
      ?Math.hypot(district.x,district.z)<37
      :districtDistance(district)<(place.flying?52:30)));
    // Full displays are needed at either gate and throughout both rooms.
    // A two-metre margin prevents rebuilding on each step at the boundary.
    const distant=d=>d.id==='camp-visitor'&&districtDistance(d)>
      (districtGroups.has('camp-visitor/low')?13.5:11.5);
    const key=district=>district.id+'/'+(distant(district)?'far':waterStates.get(district.id)||'low');
    const signature=inside+'|'+revision+'|'+nearby.map(key).join(',');
    const unchanged=signature===districtSignature;
    if(unchanged&&districtGroups.size===nearby.length)return;
    districtSignature=signature;
    // Crossing the outer edge of the buffer need not change the visible
    // list. Evict hidden groups there too, without rebuilding the renderer.
    const visible=unchanged?null:new Set(nearby.map(key));
    const owned=districtGroups.size;
    for(const [id,models] of districtGroups){
      if(visible)models.visible=visible.has(id);
      if(models.visible)continue;
      const district=districtById.get(id.split('/')[0]);
      // Turning towards an interior wall is not leaving the street. Keep a
      // short margin around the visibility cut to avoid allocation thrashing.
      const keep=!place.room&&place.mode==='walk'&&key(district)===id&&
        districtDistance(district)<(place.flying?56:34);
      if(!keep){
        disposeBlock(models,equipment);
        districtGroups.delete(id);
      }
    }
    if(unchanged){
      if(districtGroups.size!==owned)measure('scene','');
      return;
    }
    for(const district of nearby){
      if(districtGroups.has(key(district)))continue;
      const source=distant(district)?{...district,distant:true}:district;
      const parts=districtMeshes(source,cards,waterStates.get(district.id));
      if(district.id==='camp-visitor')addWaymarks(parts,district.id);
      const models=batchMeshes(parts,32);
      districtGroups.set(key(district),models);
      scene.add(models);
    }
    renderer.setDistricts?.([...trails.children,...street.children,...blocks.visible(),
      ...nearby.flatMap(district=>districtGroups.get(key(district)).children)]);
    measure('scene','');
  }
  let readingBoard=false,benchApproach=null,turn=0,turnSlide=null,roomLens=null;
  function blendCamera(track,reverse=false){
    benchApproach=reducedTravel.matches?null:{
      track,reverse,from:reverse?(benchApproach?.along??1):0,
      eye:camera.position.clone(),rotation:camera.quaternion.clone(),fov:camera.fov,start:performance.now()
    };
  }
  function benchView(){
    const comparison=lastExperiment[3];
    // Keep the separate two-window observation instrument and the upper
    // floor's own console. The ground-floor comparison never leaves the desk.
    const desk=labView==='detector'&&!comparison?.monitor&&comparison?.rows?.length===3;
    const target=Number(desk);
    if(!labView||comparison?.monitor||comparison?.rows?.length===2||reducedTravel.matches){
      turnSlide=null;turn=target;
    }else if(target!==(turnSlide?.target??turn)){
      turnSlide={start:performance.now(),from:turn,target};
    }
    if(turnSlide){
      const t=Math.min(1,(performance.now()-turnSlide.start)/360);
      turn=T.MathUtils.lerp(turnSlide.from,target,t*t*(3-2*t));
      if(t===1){turn=target;turnSlide=null;}
    }
    return desk?'apparatus':labView;
  }
  function viewpoint(){
    readingBoard=false;
    if(inspection)inspection.aim(camera);
    else if(labView){
      const view=slitView(benchView(),camera.aspect,lastExperiment[3]?.monitor,viewHeight,turn);
      camera.fov=view.fov;camera.position.fromArray(view.eye);camera.lookAt(...view.at);
    }else if(shuttle.aboard()){
      const {x,y,z,yaw}=shuttle.pose;
      if(onboard){
        camera.fov=camera.aspect<1.1?91:78;
        camera.position.set(x,y+1.529,z);
        camera.rotation.set(place.pitch,yaw+place.yaw,0,'YXZ');
      }else{
        camera.fov=camera.aspect<1.1?64:57;
        // The hospital wall is just behind the outbound cab at the
        // plaza. Start from the open side and ease behind once clear.
        const away=shuttle.pose.v-busLine.stops[1][5][1];
        const lead=shuttle.destination!==1?1-T.MathUtils.smoothstep(away,2.9,7.83):0;
        const angle=yaw+place.yaw+1.776*lead;
        const distance=4.326*busLine.scale;
        camera.position.set(x+distance*Math.sin(angle),y+3.028+place.pitch,z+distance*Math.cos(angle));
        camera.lookAt(x,y+1.171,z);
      }
    }else if(place.mode==='overview'){
      const view=overview(camera.aspect);
      camera.fov=view.fov;camera.position.fromArray(view.eye);camera.lookAt(...view.at);
    }else{
      camera.fov=camera.aspect<1.1?72:64;
      // At the duty post F disappears while E operates the desk. Keep the
      // lens independent of that button so the pass stays in the frame.
      if(!place.room&&guide&&(glide||arenaRound||!guide.hidden||
          !place.flying&&!place.elevation&&atPost(place.x,place.z)||
          fireCrossing(place)||blocks.status(place))){
        camera.fov=streetLens(place,camera.aspect,camera.fov);
        camera.fov=standLens(place,camera.fov);
      }
      if(!place.room)camera.fov=doorwayLens(place,camera.aspect,camera.fov,viewHeight);
      if(viewer.classList.contains('city-demo'))camera.fov=Math.max(camera.fov,81);
      if(!place.room){
        camera.fov=activityLens(place,camera.aspect,camera.fov);
        readingBoard=frameReadout(camera,place,viewHeight);
      }
      camera.rotation.order='YXZ';
      const below=metroLevel(place.x,place.z,place.elevation);
      const floor=place.elevation>0&&mall.within(place.x,place.z)?
        stairEyeLevel(...mall.local(place.x,place.z),place.elevation):place.elevation;
      const indoorHeight=place.room==='physics'?labEyeHeight(place):place.elevation;
      const ground=place.room?.094+indoorHeight:metro.busy()?subwayY+metroFloor:islandLine.busy()?.132:
        below?place.elevation:place.flying?terrainHeight(place.x,place.z):walkingHeight(place.x,place.z)+floor;
      const liftBase=T.MathUtils.lerp(ground,Math.max(0,ground),Math.min(1,visualLift/5));
      camera.position.set(place.x,liftBase+eyeHeight+visualLift+(thumbs?.height||0),place.z);
      let pitch=place.pitch+frameExhibit(camera,place,viewer.clientHeight);
      if(below==='樓梯'&&!visit.moving){
        const stair=stairAt(place.x,place.z);
        const t=place.elevation/subwayY,face=Math.cos(place.yaw-metroLine.heading-stair.entry[2]);
        // Ease the sight line along the stairs while leaving drag and the
        // saved orientation untouched. Turn around to look up the same way.
        const weight=T.MathUtils.smoothstep(Math.min(t,1-t),0,.18);
        pitch=T.MathUtils.clamp(pitch-weight*face*(face>0?.586:.455),-1.08,1.08);
      }
      camera.rotation.set(pitch,place.yaw,0,'YXZ');
    }
    roomLens?.(camera);
    if(benchApproach){
      const {eye,rotation,fov,start,track,reverse,from}=benchApproach;
      const t=Math.min(1,(performance.now()-start)/530),a=1-t*t*(3-2*t);
      camera.position.lerp(eye,a);camera.quaternion.slerp(rotation,a);
      camera.fov+=(fov-camera.fov)*a;
      if(track){
        // Closing halfway through an approach retraces only the travelled part.
        benchApproach.along=reverse?from*a:1-a;
        track(camera.position,benchApproach.along);
      }
      if(t===1)benchApproach=null;
    }
    if(movie)movie.aim(camera,mall);
    if(glide){
      const shot=glide.draw(eye(),performance.now(),blocks.status(place)==='loading');
      camera.position.set(shot.x,shot.y,shot.z);
      camera.rotation.set(shot.pitch,shot.yaw,0,'YXZ');
      camera.fov=shot.fov;
    }
    if(streetMap){
      streetMap.draw(camera,performance.now());
      camera.far=Math.max(300,camera.position.y*1.6);
    }else camera.far=300;
    // The B02 floor plate serves both ends of the same aisle. Turn only
    // its lettering as the eye crosses the plate, never the visitor's view.
    if(readingInlay){
      const offset=camera.position.z-readingInlay.position.z;
      const yaw=offset>0?Math.PI:0;
      if(Math.abs(offset)>.19&&readingInlay.rotation.y!==yaw)readingInlay.rotation.y=yaw;
    }
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    streetMap?.locate(camera);
  }
  // The lesson starts at the last cabin view on the normal apron tour.
  // Look the stop up by its fixture pose, not by a mutable station number.
  const jetPose=airfield.pose(section.views[2]);
  function aircraftAccess(){
    if(place.mode!=='walk'||place.flying||place.room||place.elevation||visit.moving||blocks.status(place))return '';
    const {x,z}=airfield.locate(place);
    const near=([a,b],r)=>Math.hypot(x-a,z-b)<r;
    if(near(section.views[2],.48))return 'stand';
    return near(airfield.entrances['aviation-terminal'],1.18)||near(airfield.views.waiting,1.1)||
      near(section.views[0],1)?'approach':'';
  }
  function state(status){
    const hall=place.flying?'plaza':hallAt(place.x,place.z,place.room);
    const near=place.mode==='walk' && !place.elevation && hall!=='plaza' && hall!=='sports' && Math.hypot(place.x-halls[hall].station[0],place.z-halls[hall].station[1])<4.85;
    if(place.room){
      const gallery=hall==='museum'&&galleryAt(place.x,place.z,place.elevation);
      const art=hall==='art-gallery',physics=hall==='physics';
      const work=physics?labDevice(place)?.[0]:art?artWork(place)?.[0]:gallery&&galleryDevice(place)?.[0];
      const reader=physics?(work==='labBench'||status==='failed'):art?(work==='city-museum-shadow'||status==='failed'):near&&(!gallery||work==='city-museum-ribbon');
      const lab=physics&&!status&&getLab();
      const totals=lab&&tallies(lab);
      const labFeedback=!lab?'':work==='labPlate'?lab.experiments[lab.mode].label+'｜'+
        ({single:'先看亮點集中在哪',double:'多開一道會有條紋嗎？',marked:'還有條紋嗎？'})[lab.mode]
        :work==='labBench'?lab.experiments[lab.mode].label+'，已有 '+lab.experiments[lab.mode].hits.length+' 個落點。'
        :work==='labGraph'?equipment.active(work)?'同量，每組 '+Math.min(...totals)+' 點。':'全部落點，由上到下 '+totals.join('、')+' 點。'
        :work==='labCompare'?'三組可各取 '+Math.min(...totals)+' 點比較。'
        :work==='labCopy'&&labNote?'已抄錄 '+labNote.join('、')+' 點。右欄是現在的點數。':'';
      const artFeedback=!art||status?'':work==='artRail'?'離燈 '+shadowDistance+' 格，影高 '+readShadow(shadowDistance).shadowHeight+' 格。'
        :work==='artCutout'&&equipment.active(work)?'背光亮起。找找剛才的橘色翅膀。'
        :work==='artRulers'&&equipment.active(work)?'同一隻鳥偶，哪個影子高 '+readShadow(shadowModel.positions[0]).shadowHeight+' 格？':'';
      const shadow=work==='city-museum-shadow'?'theatre':museumShadowStage(place.x,place.z);
      return {hall,mode:place.mode,inRoom:place.room,near:reader?hall:null,
        galleryId:gallery?.id,galleryHint:gallery?.hint,insideFront:!!gallery&&!place.elevation&&place.z> -1.4&&Math.cos(place.yaw)>.7,
        artFeedback,labFeedback,atRack:work==='labPlate'&&!!lab,labWall:!!lab&&work==='labCopy',
        roomArea:physics?labZone(place).name:art?artZone(place).name:gallery?.title,museumShadow:gallery&&!place.elevation&&!near?shadow:'',
        guiding:visit.moving,path:visit.progress,arrival:visit.feedback(),
        pressing:work==='qiaotou-sugar-press'&&!status?(equipment.active(work)?'pressed':'ready'):'',
        arriving:status==='loading',roomUnavailable:status==='failed',elevation:place.elevation,
        canTakeOff:false,busStop:-1,gridBench:-1};
    }
    const district=place.mode==='walk'&&!visit.connection&&!shuttle.aboard()&&districtAt(place.x,place.z,place.elevation);
    const atRail=place.mode==='walk'&&!place.flying&&!shuttle.aboard();
    const localRide=atRail&&(!status||islandLine.busy())&&islandLine.read(place.x,place.z);
    const rail=localRide?{...localRide,island:true}:atRail?metro.read(place.x,place.z,place.elevation):null;
    const ride=place.mode==='walk'&&!visit.connection&&!place.flying&&!rail&&(!status||shuttle.aboard())?shuttle.state(place.x,place.z):null;
    if(ride?.aboard)ride.interior=onboard;
    const museumShadow=place.mode==='walk'&&!place.flying&&!near&&!rail?.aboard&&!ride?.aboard&&facingDoor(place)==='museum'
      ?museumShadowStage(place.x,place.z):'';
    const onFoot=place.mode==='walk'&&!place.flying;
    const clinicArea=onFoot&&district?.id==='hospital'?hospitalAreaAt(place.x,place.z):'';
    const [mx,mz]=mall.local(place.x,place.z);
    const connecting=onFoot&&!inTransit()&&!visit.moving&&!status;
    const bench=connecting&&clinicArea&&healthFocus(place);
    const portWalk=connecting&&interchange(place,'port',blocks.walkAt(place));
    const sideTrip=connecting&&interchange(place,'sky');
    const connection=connecting&&interchange(place),backPath=connecting&&interchange(place,true);
    return {verge:onFoot&&!place.room&&!district&&!status?vergeAt(place.x,place.z)||apronAt(place.x,place.z):undefined,
      ski:connecting&&district?.id===skiSeal.place,drone:connecting&&district?.id===droneSeal.place,
      aircraft:connecting&&district?.id==='aviation-terminal'?aircraftAccess():'',
      cycle:connecting?cycleAccess(place):'',skate:onFoot&&!status&&boardInReach(place),entrance:onFoot&&!inTransit()?arrivalFocus(place)?.id:'',inspection:inspection?.caption,canInspect:onFoot&&!status&&!visit.moving&&!!blocks.inspect,
      portWalk:portWalk?portWalk.stops[0][0]:'',
      trainTicket:onFoot&&(localRide||stationIndoorAt(place.x,place.z))?islandLine.ticket:null,
      railwayDevice:useButton&&!useButton.hidden?useButton.dataset.equipment:'',
      changing:visit.connection,sideTrip:sideTrip?sideTrip.stops[0][0]:'',backPath:backPath?backPath.stops[0][0]:'',connection:connection?connection.stops[0][0]:'',door:onFoot&&!inTransit()?facingDoor(place):'',sportsCharging:shotStart!==null,sportsInAir:!!sportsFlight,sports:onFoot?sportsZone(place.x,place.z,place.elevation):'',sportsAction:onFoot&&!arenaRound&&!visit.moving&&!status?sportsAction(place.x,place.z,place.elevation):'',rail,shuttle:ride,museumShadow,waferArea:district?.id==='wafer-hall'&&onFoot?waferAreaAt(place.x,place.z):'',waferStation:district?.id==='wafer-hall'&&!place.flying?waferStationAt(place.x,place.z):'',stationIndoor:onFoot&&stationIndoorAt(place.x,place.z),hospital:onFoot&&hospitalInteriorAt(place.x,place.z),campIndoor:onFoot?(atPost(place.x,place.z)||campIndoorAt(place.x,place.z)):'',fireLookout:place.mode==='walk'&&!place.flying&&!rail?.aboard&&!ride?.aboard?fireLookoutAt(place.x,place.z):'',readingNook:place.mode==='walk'&&!place.flying&&!rail?.aboard&&!ride?.aboard?readingAt(place.x,place.z):'',parallax:place.mode==='walk'&&!place.flying&&!rail?.aboard&&!ride?.aboard?plazaParallaxAt(place.x,place.z):'',court:place.mode==='walk'&&!place.flying&&!rail?.aboard&&!ride?.aboard?courtAt(place.x,place.z):'',market:place.mode==='walk'&&!place.flying&&!rail?.aboard&&!ride?.aboard?marketAt(place.x,place.z,place.elevation):'',publicRest:place.mode==='walk'&&!place.flying&&!rail?.aboard&&!ride?.aboard?forecourtRestAt(place.x,place.z):'',centerWay:place.mode==='walk'&&!place.flying&&!rail?.aboard&&!ride?.aboard?centerWayAt(place.x,place.z):'',campusWay:place.mode==='walk'&&!place.flying&&!rail?.aboard&&!ride?.aboard?campusWayAt(place.x,place.z):'',shoreRoute:place.mode==='walk'&&!place.flying?shoreRouteStage(place.x,place.z):'',power:place.mode==='walk'&&!place.flying?powerStage(place.x,place.z):'',wafer:place.mode==='walk'&&!place.flying?waferStage(place.x,place.z):'',pier:place.mode==='walk'&&!place.flying?pierStage(place.x,place.z):'',aviation:district?.id==='aviation-terminal'&&!place.flying?(landsideIndoor(place.x,place.z)?'landside':aviationCheckpoint(place.x,place.z)):'',hall:place.mode==='overview'?'plaza':hall,near:near?hall:null,mode:place.mode,district:localRide?(localRide.at==='island-sports'?'island-sports':'island-station'):rail?.aboard?(rail.phase==='arrived'?rail.to:rail.at):district?.id,
      subway:onFoot?metroLevel(place.x,place.z,place.elevation):'',
      busStop:onFoot&&!inTransit()?busLine.zones.findIndex(r=>busLine.within(place.x,place.z,r)):-1,
      arenaRound:arenaRound&&(connecting?arenaRound.prompt(place):{}),
      sale:connecting?sale.prompt(place):null,
      clinicalEntry:district?.id==='hospital'&&onFoot&&!status&&!visit.moving&&!inTransit()&&care.entry?.(place),
      travelling:visit.travelling,
      fireCrossing:onFoot&&!inTransit()&&fireCrossing(place),
      arriving:status==='loading'||visit.moving,
      guiding:visit.moving,path:visit.progress,gate:visit.gate,
      arrival:bench?(equipment.active(bench.input)&&bench.change||bench.work.note)
        :onFoot&&!inTransit()?duty.feedback(place,visit.feedback()):'',
      marketSite:onFoot&&!place.elevation&&marketSite.within(place.x,place.z,marketSite.approach),
      roomUnavailable:status==='failed',
      gridBench:district?.id==='power-hall'&&onFoot?powerIndex(place.x,place.z):-1,
      civicRoom:onFoot?civicRoomAt(place.x,place.z,place.elevation):'',
      civicZone:onFoot?civicInteriorLabel(place.x,place.z):'',
      fireZone:onFoot?fireLevelAt(...fire.local(place.x,place.z),place.elevation):'',
      liftStop:onFoot&&inLift(mx,mz),
      indoors:place.mode==='walk'&&!place.flying?(cinemaVerticalZone(mx,mz,place.elevation)||mallRoomAt(place.x,place.z)):null,
      elevation:place.elevation,
      indoorArea:clinicArea||(onFoot?blocks.interiorAt(place)?.area?.(place):''),
      stationZone:onFoot&&!inTransit()?stationZoneAt(place.x,place.z):'',
      flying:place.flying,canTakeOff:canTakeOff(),holdOverPost:postHold(),ocean:onFoot&&!pierIn(place.x,place.z)?oceanStage(place.x,place.z):''};
  }
  let waitingForWing=false;
  function loadingName(room){
    if(waitingForWing)return gridHall.extension.flags;
    if(room)return room.name;
    if(place.room==='physics')return labZone(place).name;
    if(place.room==='art-gallery')return artZone(place).name;
    if(place.room==='museum')return galleryAt(place.x,place.z,place.elevation)?.title||halls.museum.room;
    if(place.room)return halls[place.room].room;
    const door=blocks.doorway();
    if(door)return halls[door.id].name;
    if(landing==='sports')return '體育館';
    return blocks.statusName()||districtById.get(landing)?.name||districtAt(place.x,place.z,place.elevation)?.name;
  }
  function showLoading(status,room){
    if(loading){
      loading.hidden=!status||!!labView||paused||disposed||inTransit();
      if(!status)landing='';
      const pending=!loading.hidden&&status==='loading';
      loading.classList.toggle('pending',pending);
      // Only detached interiors lack a useful view while building. Leave
      // the actual street, approach and walking controls in sight.
      loading.classList.toggle('landing',pending&&!glide&&!room&&!!(landing||place.room)&&!visit.moving);
      loading.classList.toggle('room-entry',pending&&!!place.room);
      loading.classList.toggle('recover',status==='failed');
      loading.classList.toggle('aloft',status==='waiting');
      if(canvas.getAttribute('aria-busy')!==String(pending))canvas.setAttribute('aria-busy',String(pending));
      waitingForWing=!loading.hidden&&!room&&!place.room&&
        ['gallery','sideDoor'].includes(powerStage(place.x,place.z));
      const target=status&&loadingName(room)||'街區';
      const street=(blocks.atMall()&&!target.startsWith('商場')?'商場・':'')+target;
      const copy=status==='waiting'
        ?street+'先顯示外觀，記憶體騰出或降落後自動載入。'
        :status==='failed'&&blocks.waiting(place)
        ?(room?target+'｜室內設備等候載入，記憶體騰出後自動補上。'
          :place.room?target+' 3D 等候載入，可先看圖文。'
          :street+'等候載入，記憶體騰出後自動補上，可沿路繼續走。')
        :status==='failed'
        ?(room?target+'｜室內設備未載入，可回門口。'
          :place.room?target+' 3D 未載入，可先看圖文。'
          :street+'尚未載入，可沿路繼續走。')
        :'正在載入'+(/^\d/.test(target)?' ':'')+target+'…';
      const label=loading.querySelector('span');
      if(status&&label.textContent!==copy)label.textContent=copy;
      retry.hidden=status!=='failed';
      if(!retry.hidden&&retry.textContent!=='原地重試')retry.textContent='原地重試';
    }
  }
  let insetStop,thumbs=null;
  function notify(){
    const status=blocks.status(place);
    if(arenaRound&&!inspection&&!visit.moving&&!arenaRound.contains(place))leaveRound();
    const ready=!glide&&(!place.room||!!blocks.walkAt(place))&&!fixedExperiment&&!labView&&!inTransit()&&!disposed&&!paused&&!status;
    const interior=status&&blocks.interiorAt(place);
    showLoading(status||(place.flying&&!glide&&blocks.waiting(place)?'waiting':''),interior);
    // Retain the active itinerary at a doorway even on a slow connection.
    // Free walking and stopping a guided move must remain possible.
    if(guide)guide.disabled=!!interior&&!visit.moving;
    const crossing=status==='loading'&&(visit.moving||!!visit.held)&&!paused&&!disposed&&!inTransit()&&!labView;
    // The close-up borrows the same bench. Hide its walking controls
    // without throwing away the next stop on the visitor's route.
    if(labView&&!disposed&&guide)guide.hidden=true;
    else if(!paused||disposed)visit.sync((ready||crossing||!!interior)&&!equipment.riding);
    const alternative=choice?.path||visit.held;
    equipment.sync(ready&&place.mode==='walk'&&!place.flying,visit.moving,alternative===toMarket||alternative===toShuttle);
    // Never offer a route through a closed leaf during a cycle. Free
    // visitors can back out before starting, or take the marked bypass.
    if(guide&&!visit.moving&&betweenAirDoors(place)&&
        (!equipment.active('waferAir')||equipment.pending('waferAir')))guide.hidden=true;
    if(guide&&!visit.moving&&!visit.held&&!useButton?.hidden&&
       (['studyCampDuty','startCamp','studyRain','studySale','roundUse'].includes(useButton?.dataset.equipment)||
        care.working&&(useButton.dataset.equipment==='studyCare'||
          useButton.dataset.equipment==='checkIn'&&!equipment.active('checkIn'))||
        useButton?.dataset.equipment==='startRain'&&powerStage(place.x,place.z)==='roofGarden'))guide.hidden=true;
    const next=state(status);
    if(choice||visit.held&&visit.held===interchange(place))next.selectedWalk=alternative.stops[0][0];
    if(visit.held)next.pausedWalk=true;
    // Use the same place as the visit and Return buttons. Market stalls
    // share a reading source with the boutique, but have their own map ID.
    const here=districtById.get(next.district);
    const facade=buildingById.get(halls[next.hall]?next.hall:isMarketLocation(next)?'market':atRainWing(next.power)?rainGate.id:next.district);
    // Directory-only entries (e.g. the upstairs cinema) have no street
    // coordinates. A station uses its curb, never the directory icon.
    insetStop=next.verge||curbs[next.busStop]||(here?.kind==='ecology'?here:facade?.mount?facade:null);
    // Alighting and waiting share the same boarding zone. Keep the exit
    // direction until the passenger surfaces, switches stops or reboards.
    if(!next.subway||next.rail?.aboard||next.district!==alightedAt)alightedAt='';
    if(next.subway&&(alightedAt||visit.toStreet))next.metroExit=true;
    if(glide)next.arriving=true;
    if(next.district==='police-station'||next.district==='fire-station')skyTags.syncLookout(place);
    onChange(next);
  }
  // Resizing a WebGL drawing buffer clears it. A paused walk keeps its
  // previous image while another scene loads or owns the same canvas.
  let resizePending=true,viewWidth,viewHeight;
  const skyTags=createSkyTags(viewer,refresh);
  // The compass is mounted by createSkyTags, after the fixed HUD keys.
  // Keep its first tap after a pan, without turning a drag into a click.
  bindAction(viewer.querySelector('#nearby-map'));
  const inSight=owner=>owner==='plaza'?campus.visible:owner==='camp-visitor'?
    (districtGroups.get('camp-visitor/low')?.visible||districtGroups.get('camp-visitor/far')?.visible):blocks.showing(owner);
  function streetside({x,z}){
    if(place.mode!=='walk'||place.room||labView||inspection||inTransit()||fixedExperiment)return false;
    if(place.flying)return true;
    if(place.elevation||newInteriorAt(x,z)||mallRoomAt(x,z)||landsideIndoor(x,z)||
       waferInteriorAt(x,z)||powerInteriorAt(x,z)||atGarden(x,z)||metroLevel(x,z)||sportsFoot(x,z)||
       spaceCentre.within(x,z,spaceCentre.hall)||oceanDepth(x,camera.position.y,z))return false;
    return ![school,library,fire,civic,clinic].some(s=>s.within(x,z));
  }
  // What the eye can meet in this view, by owner. Collected once per
  // drawing and only when a label or a board asks for it.
  let solid=null;
  const standing=()=>solid??=scene.children.filter(o=>o.visible).map(o=>{
    o.updateMatrixWorld();
    return [o,solids([o])];
  });
  const tagCover=(d,box,roof)=>{
    const own=blocks.model(d.owner)||districtGroups.get(d.owner+'/low')||districtGroups.get(d.owner+'/far');
    return tagFade(camera,viewWidth,viewHeight,box,[d.x,roof,d.z],
      standing().flatMap(([o,list])=>o===own?[]:list),ownWall(camera.position,d));
  };
  let routeFrame,streetMap;
  const projectTarget=(x,y,z)=>projected.set(x,y,z).project(camera);
  // Time spent studying a street or room counts before opening a photo.
  // No extra animation loop. Looking around in place is fine. Relocating,
  // loading, changing floors or travelling starts a fresh observation.
  let still=null,watched=0,from=null,visible=false,free=false;
  function countLook(){
    const now=performance.now();
    if(from!==null)watched=Math.min(60,watched+(now-from)/1000);
    from=still&&visible&&free&&!document.hidden&&document.hasFocus()&&!paused?now:null;
  }
  function overlays(){
    free=!document.querySelector('dialog[open],#city-map:not([hidden]),#city-place-controls:not([hidden])');
    if(!free&&thumbs){thumbs.reset();drag=null;}
    countLook();
  }
  const exposure=new IntersectionObserver(list=>{
    visible=list.at(-1).intersectionRatio>=.4;
    countLook();
  },{threshold:[0,.4]});
  exposure.observe(canvas);
  const drawers=new MutationObserver(overlays);
  for(const menu of document.querySelectorAll('#city-map,#city-place-controls,#exhibit')){
    drawers.observe(menu,{attributes:true,attributeFilter:['hidden','open']});
  }
  drawers.observe(viewer.parentElement,{childList:true});
  window.addEventListener('focus',countLook);
  window.addEventListener('blur',countLook);
  document.addEventListener('visibilitychange',countLook);
  overlays();
  function photoStop(){
    const here=camera.position;
    if(glide||place.mode!=='walk'||visit.moving||inTransit()||equipment.riding||labView||blocks.status(place)){
      still=null;watched=0;from=null;
    }else if(!still||still.distanceToSquared(here)>.16){
      still=here.clone();watched=0;from=null;countLook();
    }
  }
  // The room and the street deliberately occupy some of the same ground.
  // Keep the walk camera fixed and admit the opposite view only through the
  // four edges of the opening. No second canvas, screenshot or render target.
  function frameAt(door,street){
    const top=door.id==='physics'?2.442:2.347;
    const opening=[[-1,.098],[1,.098],[1,top],[-1,top]].map(([side,y])=>{
      const dx=side*door.half;
      const [x,z]=street?door.site.world(dx,0):[door.hall.x+dx,0];
      return new T.Vector3(x,y,z);
    });
    const angle=street?door.site.heading:0;
    return {opening,middle:new T.Vector3().lerpVectors(opening[0],opening[2],.5),
      bounds:new T.Box3().setFromPoints(opening).expandByScalar(.126),
      outside:new T.Vector3(Math.sin(angle),0,Math.cos(angle))};
  }
  const frames=new Map(doors.map(d=>[d.id,{street:frameAt(d,true),room:frameAt(d,false)}]));
  const clip=Array.from({length:5},()=>new T.Plane());
  const inlayCorner=new T.Vector3();
  function frameInlay(ink,local=false){
    if(!ink)return;
    // Test the four actual corners, including off-centre and upward looks.
    // Leave the top controls clear without ever moving the visitor's eye.
    const corners=ink.geometry.attributes.position;
    // Only the enamel insert changes size, around its own centre. The frame,
    // rail, street and lens remain stationary. The fallback uses this same
    // matrix. Cap magnification even in a very narrow portrait view.
    const {center:centre,radius}=ink.geometry.boundingSphere;
    inlayCorner.copy(centre);
    if(local)inlayCorner.applyMatrix4(ink.parent.matrixWorld);
    const depth=-inlayCorner.applyMatrix4(camera.matrixWorldInverse).z;
    // On a 320 × 568 viewport the first unobstructed line is between
    // the exit controls. Fit the insert to that gap while facing the door.
    const compact=place.room?1-T.MathUtils.smoothstep(viewHeight,570,746):0;
    const gap=T.MathUtils.clamp(1-196/viewWidth,.35,1/1.27);
    const span=T.MathUtils.lerp(1/1.27,gap,compact);
    const k=T.MathUtils.clamp(depth*span/(camera.projectionMatrix.elements[0]*radius),.20,1);
    ink.scale.setScalar(k);
    ink.position.copy(centre).multiplyScalar(1-k);
    // Outside the centre gap, fade the whole insert before either edge
    // touches a button. Keep the first row reserved, even in the gap.
    const header=2*Math.min(.28,108/viewHeight);
    const lower=ink.userData.plinth?Math.min(.57,1-2*151/viewHeight):.57;
    let space=1;
    for(let i=0;i<corners.count;i++){
      const p=inlayCorner.fromBufferAttribute(corners,i).lerp(centre,1-k);
      if(local)p.applyMatrix4(ink.parent.matrixWorld);
      p.project(camera);
      if(p.z>=1||p.z<=-1){space=0;break;}
      const side=1-Math.abs(p.x);
      const margin=side*viewWidth*.5;
      const between=compact*T.MathUtils.smoothstep(margin,87,97);
      const top=1-header*(1-T.MathUtils.smoothstep(margin,185,226))*(1-.45*between);
      space=Math.min(space,side,top-p.y,p.y+lower);
    }
    ink.material.opacity=T.MathUtils.smoothstep(space,.016,.092);
    ink.visible=ink.material.opacity>0;
  }
  function paintView(){
    const room=blocks.doorwayModel();
    if(!room||labView){renderer.render(scene,camera);return;}
    const door=blocks.doorway(),indoors=place.room===door.id;
    if(indoors&&!roomLens&&door.id!=='physics')frameInlay(room.children.find(m=>m.userData.lintel));
    const {street,room:inner}=frames.get(door.id);
    const visible=(!indoors||!place.elevation)&&seesOpening(indoors?inner:street);
    const {opening,middle,outside}=indoors?street:inner;
    const eye=camera.position;
    const {x,z}=eye,yaw=camera.rotation.y;
    const previous=scene.children.map(c=>c.visible);
    const background=scene.background;
    const local=c=>c===room||c===apparatus||c===pulse;
    function select(lab){
      scene.children.forEach((c,i)=>{
        if(!c.isLight)c.visible=previous[i]&&local(c)===lab;
      });
    }
    try{
      select(indoors);
      renderer.render(scene,camera);
      if(!visible)return;
      // Only the second pass changes coordinate systems. In particular
      // the gallery is recessed from the street by its own forecourt.
      if(indoors){
        [eye.x,eye.z,camera.rotation.y]=door.site.pose([x-door.hall.x,z,yaw]);
      }else{
        const at=door.site.locate({x,z,yaw});
        eye.x=at.x+door.hall.x;eye.z=at.z;camera.rotation.y=at.yaw;
      }
      camera.updateMatrixWorld();
      clip[4].setFromNormalAndCoplanarPoint(outside,middle);
      if(!indoors)clip[4].negate();
      for(let i=0;i<4;i++){
        const plane=clip[i];
        if(Math.abs(clip[4].distanceToPoint(eye))<.001)plane.copy(clip[4]);
        else{
          plane.setFromCoplanarPoints(eye,opening[i],opening[(i+1)%4]);
          if(plane.distanceToPoint(middle)<0)plane.negate();
        }
      }
      select(!indoors);
      // The gallery's wings share the entrance frustum. Its two cameras
      // differ by a rigid transform, so the interior depth is still valid
      // and blocks the plaza behind the theatre screen and solid walls.
      const keepDepth=indoors&&door.id==='art-gallery';
      if(!context){renderer.render(scene,camera,clip,null,keepDepth);return;}
      const shadows=renderer.shadowMap.autoUpdate;
      try{
        renderer.shadowMap.autoUpdate=false;
        renderer.autoClear=false;
        if(!keepDepth)renderer.clearDepth();
        scene.background=null;
        renderer.clippingPlanes=clip;
        renderer.render(scene,camera);
      }finally{
        renderer.autoClear=true;
        renderer.clippingPlanes=[];
        renderer.shadowMap.autoUpdate=shadows;
      }
    }finally{
      eye.x=x;eye.z=z;camera.rotation.y=yaw;
      camera.updateMatrixWorld();
      scene.background=background;
      scene.children.forEach((c,i)=>{c.visible=previous[i];});
    }
  }
  function draw(){
    if(resizePending){
      const surface=roomLens?canvas:viewer;
      const w=surface.clientWidth,h=surface.clientHeight;
      camera.aspect=w/Math.max(1,h);
      // The portal and its drawing ratio can change in the same frame.
      // Allocate the final buffer once, before drawing anything into it.
      if(!context)renderer.setSize(w,h,false);
      else if(viewWidth!==w||viewHeight!==h||renderer.getPixelRatio()!==streetRatio||
          canvas.width!==Math.floor(w*streetRatio)||canvas.height!==Math.floor(h*streetRatio))
        renderer.setDrawingBufferSize(w,h,streetRatio);
      viewWidth=w;viewHeight=h;
      resizePending=false;
    }
    viewpoint();equipment.apply();updateDistricts();photoStop();
    routeFrame?.(place,projectTarget,indoorAdvance);
    for(const ink of lintels){
      if(place.room||place.mode!=='walk'||place.flying){
        ink.scale.setScalar(1);ink.position.setScalar(0);
        ink.visible=true;ink.material.opacity=1;
      }else frameInlay(ink);
    }
    if(hideStreetSigns||roomLens)camera.layers.disable(signLayer);
    else camera.layers.enable(signLayer);
    if(!glide&&!waitingForWing&&streetside(place))skyTags.update(place,camera,projectTarget,inSight,viewWidth,viewHeight,hideStreetSigns,insetStop,readingBoard,tagCover);
    else skyTags.hide();
    // A block may be released before the next drawing. Keep no mesh of it.
    solid=null;
    if(blocks.doorway()?.id!=='physics'||!blocks.doorwayModel())releaseLab();
    else{
      if(!apparatus)buildExperiment();
      turnPanel(blocks.doorwayModel(),apparatus,turn,!!labView&&!lastExperiment[3]?.monitor);
      if(!labView)blocks.present('physics',{session:getLab(),visitor:place,note:labNote,equal:equipment.active('labGraph')});
    }
    if(place.room==='art-gallery'||place.room==='museum')blocks.present(place.room,shadowDistance);
    const court=districtGroups.get('camp-visitor/low');
    if(court?.visible)for(const item of court.children){
      if(item.userData.lintel)frameInlay(item);
      else duty.showPass(item);
    }
    if(blocks.showing(tower.id))blocks.present(tower.id,arenaRound?.waterLevel??0);
    if(blocks.showing('camp-yard'))blocks.present('camp-yard',duty.journal);
    if(!movie&&blocks.showing('mall/inside'))blocks.present('mall/inside',sale);
    if(blocks.showing('grid'))blocks.present('grid',rain.log.sample);
    blocks.present('rail',islandLine);
    if(blocks.showing('rail/inside'))blocks.present('rail/inside',{ticket:islandLine.ticket,printing:equipment.active('isleTicket')});
    if(blocks.present('metro',metro))car.visible=false;
    if(metroLine.shifted){
      const [x,z]=metroLine.world(0,metro.z);
      car.position.set(x,subwayY,z);
    }else{car.position.z=metro.z;renderer.setVehicleZ?.(metro.z);}
    if(blocks.present('shuttle',shuttle))van.visible=false;
    const pose=shuttle.pose;van.position.set(pose.x,pose.y,pose.z);van.rotation.y=pose.yaw;renderer.setShuttlePose?.(pose);
    // After the tags, so the inset and the buttons are where they will be
    // painted, and after every vehicle, door and changing board has taken
    // its place. A stop may not be drawn again. Same eye and lens.
    if(place.mode==='walk'&&!place.room){
      const models=blocks.lettered;
      if(models.length)readSigns(models,camera,viewWidth,viewHeight,hudRects(viewer,'#nearby-map'),null,standing().flatMap(([,list])=>list));
      solid=null;
    }
    const {x,y,z}=camera.position, depth=oceanDepth(x,y,z);
    scene.userData.oceanDepth=depth;
    const night=nightPreview&&!depth&&!place.room;
    scene.userData.night=night;
    if(night)camera.layers.enable(lightLayer);
    else camera.layers.disable(lightLayer);
    sky.color.setHex(night?0x92b2ed:0xfff4df);
    sky.intensity=night?.69:2.05;
    sun.color.setHex(night?0xc5d3ff:0xffebd0);
    if(depth){
      const t=Math.min(1,depth/10);
      scene.background.copy(shallows).lerp(deepWater,t);
      scene.fog.color.copy(scene.background);
      scene.fog.density=.045+t*.022;
      sun.intensity=1.95-t*.8;
    }else if(night){
      scene.background.copy(twilight);scene.fog.color.copy(nightFog);scene.fog.density=.012;
      sun.intensity=.394;
    }else{
      scene.background.copy(air);scene.fog.color.copy(airFog);scene.fog.density=.006;
      sun.intensity=2.65;
    }
    if(streetMap)scene.fog.density*=Math.min(1,43/Math.max(1,camera.position.y));
    // Refresh the shadow pass for a retained full-quality frame even with
    // a guide open, or WebKit can clear the street and leave only the sky.
    // Still reuse shadows in transit and during low-resolution walks.
    if(context)renderer.shadowMap.autoUpdate=!sun.shadow.map||
      (!glide&&!streetMap?.moving()&&!inTransit()&&(keepFrame||!guide||guide.hidden)&&!(reduced&&(keys.size||visit.moving)));
    if(night){
      // Other views can use the same materials. Never leave a telescope
      // or an experiment tinted after the visitor switches cameras.
      dusk(true);
      try{paintView();}finally{dusk(false);}
    }else paintView();
    clock.paint(reduced);
    drawSports(performance.now());
    if(biaPin){
      const inGym=!inspection&&!visit.moving&&!blocks.status(place)&&place.mode==='walk'&&!place.flying&&!labView&&sportsZone(place.x,place.z,place.elevation).includes('健身房');
      projected.fromArray(worldSports(biaStation.x,2.03,biaStation.z)).project(camera);
      const close=sportsAction(place.x,place.z,place.elevation)==='bia';
      const inView=inGym&&Math.abs(projected.x)<.82&&Math.abs(projected.y)<.83&&projected.z>=-1&&projected.z<=1;
      biaPin.hidden=!inView;
      if(inView){
        biaPin.style.left=((projected.x+1)*50)+'%';
        biaPin.style.top=((1-projected.y)*50)+'%';
        biaPin.dataset.near=close?'yes':'no';
        biaPin.title=close?'試測身體組成':'看向分析儀，走近後可試測';
        const name=close?'身體組成分析儀 · 試測':'身體組成分析儀';
        if(biaPin.textContent!==name)biaPin.textContent=name;
        const r=biaPin.getBoundingClientRect(),box=viewer.getBoundingClientRect();
        const bounds=[r.left-box.left,r.top-box.top,r.right-box.left,r.bottom-box.top];
        biaPin.hidden=!fits(bounds,viewWidth,viewHeight,hudRects(viewer,'.trail-pin'));
      }
    }
    const fallback=!!place.room&&blocks.status(place)==='failed';
    canvas.hidden=fallback;
    viewer.querySelector('.poster').hidden=!fallback;
    const district=!place.room&&place.mode==='walk'&&!place.flying?districtAt(place.x,place.z,place.elevation):null;
    onProjection(district?.observations.map(item=>{
      const position=observationPosition(district,item);
      projected.fromArray(position);projected.y+=.65;projected.project(camera);
      const inView=Math.abs(projected.x)<.97&&Math.abs(projected.y)<.91&&projected.z>=-1&&projected.z<=1;
      const point={id:item.id,x:(projected.x*.5+.5)*100,y:(.5-projected.y*.5)*100,inView};
      if(inView&&(item.id==='ridge-accentor'||item.id==='ridge-rhodo')){
        projected.fromArray(position);projected.y+=.4;projected.project(camera);
        // Compensate for the shared 66px leader offset and leave the narrow toolbar clear.
        const narrowBird=item.id==='ridge-accentor'&&canvas.clientWidth<440;
        point.y+=(narrowBird?64:43)*100/canvas.clientHeight;
        if(narrowBird)point.x-=45*100/canvas.clientWidth;
        point.target={x:projected.x*.5+.5,y:.5-projected.y*.5};
      }else if(inView&&item.id==='conifer-fir'){
        // Point to the visible crown of the marked fir, above the foreground slope.
        projected.fromArray(position);projected.y+=1.52;projected.project(camera);
        point.y=(.5-projected.y*.5)*100+42*100/canvas.clientHeight;
        point.target={x:projected.x*.5+.5,y:.5-projected.y*.5};
      }else if(inView&&item.id==='coast-barnacle'){
        point.target={x:point.x/100,y:point.y/100};
      }else if(inView&&(lakeHeights.has(item.id)||item.id==='estuary-mudskipper')){
        projected.fromArray(position);projected.y+=item.id==='estuary-mudskipper' ? .36 : lakeHeights.get(item.id);projected.project(camera);
        point.inView=Math.abs(projected.x)<1&&Math.abs(projected.y)<1&&projected.z>=-1&&projected.z<=1;
        point.target={x:projected.x*.5+.5,y:.5-projected.y*.5};
      }
      return point;
    })??[]);
  }
  function pickHall(clientX,clientY){
    if(place.mode!=='overview')return null;
    const r=viewer.getBoundingClientRect();
    const x=(clientX-r.left)/r.width,y=(clientY-r.top)/r.height;
    const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(x*2-1,1-y*2),camera);
    let nearest=null,distance=Infinity;
    for(const [id,hall] of Object.entries(plazaTargets)){
      const [l,r,n,s,h]=hall.pickBounds??[hall.x-5.8,hall.x+5.8,-11,.8,5];
      const footprint=new T.Box3(new T.Vector3(l,0,n),new T.Vector3(r,h,s));
      const point=ray.ray.intersectBox(footprint,new T.Vector3());
      if(point && ray.ray.origin.distanceTo(point)<distance){nearest=id;distance=ray.ray.origin.distanceTo(point);}
    }
    return nearest;
  }
  function pickObservation(clientX,clientY){
    const district=!place.room&&place.mode==='walk'&&districtAt(place.x,place.z,place.elevation);
    if(!district||dragMoved||paused||place.flying)return null;
    const rect=canvas.getBoundingClientRect();
    const ray=new T.Raycaster();
    ray.setFromCamera(new T.Vector2((clientX-rect.left)/rect.width*2-1,1-(clientY-rect.top)/rect.height*2),camera);
    let nearest=null,distance=Infinity;
    for(const observation of district.observations){
      const center=new T.Vector3(...observationPosition(district,observation));center.y+=.44;
      const point=ray.ray.intersectSphere(new T.Sphere(center,.64),new T.Vector3());
      if(!point)continue;
      const depth=ray.ray.origin.distanceTo(point);
      if(depth<distance){distance=depth;nearest=observation;}
    }
    return nearest;
  }
  // From the opposite pavement, a tap on the west sign or opening
  // walks to the doorstep. At the doorstep it enters via the tour.
  // Side glazing is never a target and the same collision checks apply.
  function pickWestDoor(clientX,clientY){
    const d=gridHall.extension.sideDoor,[x,z]=gridHall.local(place.x,place.z);
    if(x>=d.x||x<gridHall.local(...campEntry)[0]-.35||z<d.lane[2]||z>d.lane[3])return false;
    const r=canvas.getBoundingClientRect(),cast=new T.Raycaster();
    cast.setFromCamera(new T.Vector2((clientX-r.left)/r.width*2-1,1-(clientY-r.top)/r.height*2),camera);
    const a=cast.ray.origin,b=cast.ray.at(1,new T.Vector3());
    const [u,v]=gridHall.local(b.x,b.z);
    if(u<=x)return false;
    const t=(d.x-x)/(u-x),y=a.y+t*(b.y-a.y);
    const near=powerStage(place.x,place.z)==='sideDoor';
    const tag=viewer.querySelector('.sky-tag[data-id="'+rainGate.id+'"]')?.getBoundingClientRect();
    const badge=tag?.width&&clientX>=tag.left&&clientX<=tag.right&&clientY>=tag.top&&clientY<=tag.bottom;
    const [sx,sy,sz,,sw]=buildingById.get(rainGate.id).mount;
    const k=(sx-x)/(u-x);
    const sign=!near&&Math.abs(z+k*(v-z)-sz)<sw/2&&Math.abs(a.y+k*(b.y-a.y)-sy)<.42;
    if(!badge&&!sign&&!(y>=0&&y<3.12&&Math.abs(z+t*(v-z)-d.z)<d.g))return false;
    if(near){
      if(guide.hidden||guide.disabled)return false;
      follow();
    }else{
      stop();canvas.focus({preventScroll:true});
      visit.start({id:'rain-approach',via:[],clearance:.064,stops:[['走到'+rainGate.name+'西門',...rainGate.entry]]});
      notify();refresh();
    }
    return true;
  }
  function pickEquipment(clientX,clientY,doorOnly=false){
    if(dragMoved||paused||place.flying||inTransit())return false;
    if(rainGate&&place.mode==='walk'&&!place.room&&!place.elevation&&!visit.moving&&
        pickWestDoor(clientX,clientY))return true;
    // Shelf activation comes from a click or the end of a single touch.
    // A pointerup reserved for a doorway cannot open a purchase dialog.
    // The tap that stops a walk only stops it. What it uncovers waits for the next.
    if(stopTap||!useButton||useButton.hidden)return false;
    if(useButton.dataset.equipment==='labPlate'&&!visit.moving&&!labView&&place.room==='physics'){
      const r=canvas.getBoundingClientRect(),cast=new T.Raycaster();
      cast.setFromCamera(new T.Vector2((clientX-r.left)/r.width*2-1,1-2*(clientY-r.top)/r.height),camera);
      const key=plateHit(cast.ray.origin,cast.ray.at(1,new T.Vector3()));
      if(!key)return false;
      onLab(key,true);return true;
    }
    if(doorOnly)return false;
    if(useButton.dataset.equipment==='studyShelf'&&!visit.moving){
      const item=sale.shelf(place);
      if(!item)return false;
      const r=canvas.getBoundingClientRect(),cast=new T.Raycaster();
      cast.setFromCamera(new T.Vector2((clientX-r.left)/r.width*2-1,1-(clientY-r.top)/r.height*2),camera);
      const local=p=>{const [x,z]=mall.local(p.x,p.z);return new T.Vector3(x,p.y,z);};
      const a=local(cast.ray.origin),b=local(cast.ray.at(1,new T.Vector3()));
      const [l,h,n,f]=item.box;
      if(!new T.Ray(a,b.sub(a).normalize()).intersectsBox(new T.Box3(
        new T.Vector3(l-.1,.1,n-.1),new T.Vector3(h+.1,item.height,f+.1))))return false;
      operate();return true;
    }
    // Let a visitor tap only a device already in reach. The loan desk can
    // hold a borrowed copy of C03 and the return slot doubles as a book cart.
    const deck=skyDeck.within(place.x,place.z,skyDeck.approach)&&!place.elevation;
    const site=deck?skyDeck:!place.elevation&&spaceCentre.within(place.x,place.z,spaceCentre.approach)?spaceCentre:atCampus(place.x,place.z)||metroLine;
    const devices=site===spaceCentre?portEquipment.map(([d])=>d):site===skyDeck?[skyLog,orrery]:site===library?libraryEquipment:site===school?schoolEquipment:platforms.flatMap(p=>p.fixtures);
    const key=useButton.dataset.equipment;
    const localPlace=site.locate(place);
    const device=devices.find(f=>(f.id===key||f.id==='scanLoan'&&key==='studyC03'||f.id==='bookReturn'&&key==='sortBooks')&&
      (site===metroLine||f.reach(f.id,localPlace.x,localPlace.z)));
    if(!device)return false;
    const r=canvas.getBoundingClientRect();
    const ray=new T.Raycaster();
    ray.setFromCamera(new T.Vector2((clientX-r.left)/r.width*2-1,1-(clientY-r.top)/r.height*2),camera);
    const local=p=>{
      const [x,z]=device.local(...site.local(p.x,p.z));
      return new T.Vector3(x,p.y-(site===metroLine?subwayY:0),z);
    };
    const start=local(ray.ray.origin),end=local(ray.ray.at(1,new T.Vector3()));
    const [l,h,n,f]=device.footprint;
    const height=site===spaceCentre?3:site===skyDeck?1.763:device.id.endsWith('Reader')?2.02:site!==metroLine&&['bookQuery','bookReturn','scanLoan','classWeigh'].includes(device.id)?1.862:2.71;
    const bounds=new T.Box3(new T.Vector3(l-.045,.093,n-.044),new T.Vector3(h+.045,height,f+.044));
    if(!new T.Ray(start,end.sub(start).normalize()).intersectsBox(bounds))return false;
    operate();
    return true;
  }
  function pickLandmark(clientX,clientY){
    const district=!place.room&&place.mode==='walk'&&districtAt(place.x,place.z,place.elevation);
    if(!district||district.kind==='ecology'||dragMoved||paused||place.flying)return false;
    const r=canvas.getBoundingClientRect();
    const ray=new T.Raycaster();
    ray.setFromCamera(new T.Vector2((clientX-r.left)/r.width*2-1,1-(clientY-r.top)/r.height*2),camera);
    if(district.id==='observatory'){
      // Resolve the optical tube independently of the ground line. Taps
      // through the open centre must not hit a generic building box.
      const point=([u,y,v])=>{
        const [x,z]=skyDeck.world(u,v);
        return new T.Vector3(x,y,z);
      };
      // Only the west face opens the activity. Intersect in site space
      // so that a rotation cannot expand the hit box into the clear path.
      const origin=ray.ray.origin,[a,b]=skyDeck.local(origin.x,origin.z);
      if(a<meter.x&&a>meter.x-8){
        const p=ray.ray.at(1,new T.Vector3()),[x,z]=skyDeck.local(p.x,p.z);
        const distance=(meter.x-meter.depth/2-a)/(x-a);
        if(distance>=0&&Math.abs(b+(z-b)*distance-meter.z)<meter.width/2+.077&&
          Math.abs((origin.y+(p.y-origin.y)*distance)/skyDeck.scale-meter.y)<meter.height/2+.127)return 'studyTwinkle';
      }
      const [eye,objective]=skyScope.ports.map(port=>point(port.slice(1)));
      const [u,v]=skyScope.position;
      const hit=(a,b,r)=>ray.ray.distanceSqToSegment(a,b)<r*r;
      if(hit(eye,objective,.377)||hit(point([u,.13,v]),point([u,pier.height,v]),.351))return 'studySky';
      for(const [i,[x,z]] of meridianEnds.entries()){
        if(hit(point([x,.14,z]),point([x,1.24,z]),.48))return i?'studySouth':'studyNorth';
      }
      return false;
    }
    if(atCampus(place.x,place.z))return false;
    if(district.id==='spaceport'){
      if(stopTap)return false;
      const [u,v]=spaceCentre.pad;
      const local=p=>{const [x,z]=spaceCentre.local(p.x,p.z);return new T.Vector3(x,p.y,z);};
      const start=local(ray.ray.origin),to=local(ray.ray.at(40,new T.Vector3()));
      const pad=new T.Box3(new T.Vector3(u-1,.19,v-1),new T.Vector3(u+1,14,v+1));
      return new T.Ray(start,to.sub(start).normalize()).intersectsBox(pad);
    }
    if(district.id==='wafer-hall'||district.id==='power-hall'){
      const wafer=district.id==='wafer-hall';
      const bench=wafer?waferStationById.get(waferStationAt(place.x,place.z))?.bench
        :powerBenches[powerIndex(place.x,place.z)];
      if(!bench)return false;
      const [l,r,n,s]=(wafer?waferLab:gridHall).bounds(bench.bounds(bench.footprint));
      return !!ray.ray.intersectBox(new T.Box3(new T.Vector3(l,0,n),new T.Vector3(r,2.526,s)),new T.Vector3());
    }
    const span=district.kind==='agriculture'?4.5:district.kind==='urban'?(district.accessGap??1.5):1.6;
    if(district.kind==='urban'&&!district.threshold)return false;
    const front=district.kind==='urban'?district.footprint[3]:null;
    const target=new T.Box3(new T.Vector3(district.x-span,.18,front===null?district.z-3.8:front-1.1),
      new T.Vector3(district.x+span,district.pickHeight??2.4,front===null?district.z+span:front+.3));
    return !!ray.ray.intersectBox(target,new T.Vector3());
  }
  function lookAtBia(){
    if(!sportsUsable()||!sportsZone(place.x,place.z,place.elevation).includes('健身房'))return false;
    const [tx,ty,tz]=worldSports(biaStation.x,1.22,biaStation.z);
    stop();
    place.yaw=Math.atan2(place.x-tx,place.z-tz);
    place.pitch=Math.atan2(ty-eyeHeight-place.elevation,Math.hypot(place.x-tx,place.z-tz));
    refresh();return true;
  }
  function pickBia(clientX,clientY){
    if(dragMoved||!sportsUsable()||sportsAction(place.x,place.z,place.elevation)!=='bia')return false;
    const r=canvas.getBoundingClientRect(),ray=new T.Raycaster();
    if(!r.width||!r.height)return false;
    ray.setFromCamera(new T.Vector2((clientX-r.left)/r.width*2-1,1-(clientY-r.top)/r.height*2),camera);
    const a=new T.Vector3(...worldSports(biaStation.x-.7,0,biaStation.z-.73));
    const b=new T.Vector3(...worldSports(biaStation.x+.78,1.9,biaStation.z+.73));
    const bounds=new T.Box3().setFromPoints([a,b]);
    return !!ray.ray.intersectBox(bounds,new T.Vector3());
  }
  function pickLab(clientX,clientY){
    if(!labView||paused||lastExperiment[3]?.monitor||lastExperiment[3]?.rows?.length===2)return null;
    const r=canvas.getBoundingClientRect();
    const ray=new T.Raycaster();
    ray.setFromCamera(new T.Vector2((clientX-r.left)/r.width*2-1,1-(clientY-r.top)/r.height*2),camera);
    // Hit the actual face after the swivel, not its former footprint.
    const screen=blocks.doorwayModel()?.children.find(m=>m.userData.slitPanel);
    const x=halls.physics.x,z=detector.z;
    const components=[
      ['fire',[x-1.78,.92,z-.32],[x-.82,1.48,z+.32]],
      ['mode',[x-.10,.90,z-.68],[x+.23,1.98,z+.68]]
    ];
    for(const [id,center] of [['fire',-1.25],['mode',0],['detector',1.30]])
      components.push([id,[x+center-.46,.58,z+.88],[x+center+.46,.823,z+.97]]);
    let best=Infinity,action=null;
    for(const [id,a,b] of components){
      const p=ray.ray.intersectBox(new T.Box3(new T.Vector3(...a),new T.Vector3(...b)),new T.Vector3());
      if(p&&ray.ray.origin.distanceTo(p)<best){best=ray.ray.origin.distanceTo(p);action=id;}
    }
    if(screen){
      screen.updateWorldMatrix(true,false);
      const panel=new T.Box3(new T.Vector3(detector.x-.02,.81,z-.87),new T.Vector3(detector.x+.17,2.24,z+.87));
      const local=ray.ray.clone().applyMatrix4(screen.matrixWorld.clone().invert());
      const p=local.intersectBox(panel,new T.Vector3());
      if(p&&local.origin.distanceTo(p)<best)return 'detector';
    }
    return action;
  }
  // Credit only the part of one walking step not already drawn by the frame loop.
  // One short tap keeps its own credit. A delayed frame may spend at
  // most half a metre on foot, including a manual retreat through a door.
  const footFrame=.128;
  let tapKey='',stepLeft=0,leavingLab=false;
  function moveStep(dt){
    if(inTransit())return;
    landing='';
    if(tapKey)stepLeft-=dt;
    const axis=(pos,neg)=>Number(keys.has(pos))-Number(keys.has(neg));
    place.yaw+=axis('left','right')*1.65*dt;
    const stick=keys.has('stick')&&thumbs;
    const forward=axis('up','down')+(stick?stick.z:0),strafe=axis('d','a')+(stick?stick.x:0);
    const length=Math.max(1,Math.hypot(forward,strafe));
    const interior=!place.flying&&sportsFoot(place.x,place.z);
    const steps=interior&&onStandSteps(place.x,place.z,place.elevation);
    const labSteps=nearLabSteps(place);
    const escalator=!place.flying&&!place.room&&mall.within(place.x,place.z)&&atStair(...mall.local(place.x,place.z));
    const walking=escalator?belt.tread/footFrame:labSteps?labTread/footFrame:steps?Math.min(2.1,stand.tread*CITY_SPORTS_SCALE/footFrame):3.9;
    const speed=(place.flying?12.5:interior&&place.elevation<-.08?2.35:walking)*(!interior&&!labSteps&&!escalator&&sprinting&&forward>0?1.6:1);
    const dx=(-Math.sin(place.yaw)*forward+Math.cos(place.yaw)*strafe)*dt*speed/length;
    const dz=(-Math.cos(place.yaw)*forward-Math.sin(place.yaw)*strafe)*dt*speed/length;
    if((place.flying&&landingZone())||(!place.room&&!place.flying&&rainDeck&&gridHall.within(place.x,place.z,rainDeck.yard,1.11))){
      const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.128));
      for(let i=0;i<n;i++)translate(dx/n,dz/n);
    }else if(interior||sportsFoot(place.x+dx,place.z+dz)){
      const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/(.12*CITY_SPORTS_SCALE)));
      for(let i=0;i<n;i++)translate(dx/n,dz/n);
    }else translate(dx,dz);
    if(place.flying){
      const lift=axis('rise','sink');
      const over=landingZone();
      const floor=over?Math.max(.06,roofAt(place.x,place.z)-eyeHeight):Math.max(3,roofAt(place.x,place.z)-eyeHeight);
      place.lift=T.MathUtils.clamp(place.lift+lift*dt*10,floor,48);
      if(over&&lift<0&&place.lift<=.06&&!postHold())toggleFlight();
    }
  }
  // Resolve short collision steps even on a tap, then update the DOM once.
  function move(seconds){
    if(!keys.size||inTransit())return;
    seconds=Math.min(seconds,blocks.frameLimit(place,false)??seconds);
    while(seconds>.0001){
      const step=Math.min(seconds,sprinting?.025:.045);
      moveStep(step);seconds-=step;
    }
    notify();
  }
  function flyHere(x,z){
    return flightClear(x,z,Math.min(place.lift,visualLift));
  }
  function translate(dx,dz){
    const allowed=place.flying?flyHere:(x,z)=>{
      const h=indoorAdvance(place.x,place.z,place.elevation,x,z);
      if(h===null)return false;
      place.elevation=h;
      return true;
    };
    const attempt=(x,z)=>{
      if(!place.flying){
        if(blocks.holdStep(place,x,z))return;
        const step=roomStep(place,x,z);
        if(step!==undefined){
          if(step?.room&&blocks.status(place)==='loading')return;
          if(step)Object.assign(place,step);
          return;
        }
      }
      if(allowed(x,z))Object.assign(place,{x,z});
    };
    if(dx)attempt(place.x+dx,place.z);
    if(dz)attempt(place.x,place.z+dz);
  }
  function tick(time){
    frame=0;if(paused||disposed||document.hidden)return;
    if(clock.skip(time)){frame=requestAnimationFrame(tick);return;}
    const elapsed=Math.min((time-(lastTime||time-16))/1000,.25);
    if(glide||streetMap?.moving())dirty=true;
    const previousAngle=islandLine.angle;
    for(const line of [metro,islandLine])if(line.step(elapsed)){
      if(line.busy()){
        if(line===islandLine)place.yaw+=line.angle-previousAngle;
        [place.x,place.z]=line.position;
        if(!line.moving())measure('ride-arrive',line===metro?'metro':'rail');
      }
      // Waiting and riding have no new controls until arrival. Movement
      // keys already notify on foot. Keep updating the actual car each frame.
      if(!line.moving())notify();
      dirty=true;
    }
    if(shuttle.step(elapsed)){
      if(shuttle.aboard()){
        const {x,z}=shuttle.pose;
        place.x=x;place.z=z;
      }
      if(!shuttle.riding()){measure('bus-arrive','shuttle');notify();}
      dirty=true;
    }
    if(equipment.moving){
      equipment.update(elapsed);notify();dirty=true;
    }
    if(visit.moving){
      // Keep sharp indoor turns legible on a slow frame. No catch-up jump.
      const limit=nearLabSteps(place)?labTread/guideSpeed:.16;
      let dt=visit.corridor?Math.min(elapsed,limit):elapsed;
      dt=Math.min(dt,blocks.frameLimit(place,true,visit.waypoint)??dt);
      while(dt>.0001&&visit.moving){const step=Math.min(dt,.024);visit.update(step);dt-=step;}
      notify();dirty=true;
    }
    if(leavingLab){
      // Walk through the same threshold as a manual move, preserving yaw
      // and the door animation. A turn or any walking input cancels it.
      const d=Math.min(elapsed,.095)*3.6,{x,z}=place;
      if(keys.size||drag||inTransit())leavingLab=false;
      else{
        landing='';
        translate(-Math.sin(place.yaw)*d,-Math.cos(place.yaw)*d);
        const outside=!place.room&&leavingLab.local(place.x,place.z)[1]>=1.45;
        if(Math.hypot(place.x-x,place.z-z)<.00001||outside)leavingLab=false;
        notify();dirty=true;
      }
    }
    if(keys.size && place.mode==='walk'&&!inTransit()){
      move(place.flying?elapsed:Math.min(elapsed,sprinting?footFrame/1.6:footFrame));dirty=true;
    }
    if(thumbs?.step(elapsed))dirty=true;
    if(visualLift!==place.lift){
      const k=landingZone()?Math.min(.28,elapsed*6):Math.min(1,elapsed*10);
      visualLift=Math.abs(visualLift-place.lift)<.05?place.lift:T.MathUtils.lerp(visualLift,place.lift,k);
      dirty=true;
    }
    lastTime=time;
    if(sportsFlight||shotStart!==null)dirty=true;
    // Adapt only the drawing buffer on a sustained slow walk. The DOM,
    // controls, collision and camera aspect never resize. Stop at full detail.
    let resized=resizePending;
    if(context){
      const motion=!labView&&(!!glide||streetMap?.moving()||visit.moving||keys.size>0||equipment.riding||metro.moving()||islandLine.moving()||shuttle.riding());
      if(!motion)slowFrames=0;
      else if(elapsed>.038)slowFrames=Math.min(4,slowFrames+1);
      else if(!reduced)slowFrames=Math.max(0,slowFrames-1);
      const next=light()||motion&&(reduced||slowFrames>=3||!!glide||denseTouch&&inTransit());
      const movingInHall=motion&&!place.room&&!place.flying&&place.mode==='walk'&&sportsFoot(place.x,place.z);
      // Start moving at the travel ratio. Remember slow map frames on
      // the return leg, then recover the resting detail at the door.
      const walkingRatio=hallDetail(movingInHall&&!glide,next?motionRatio:restingRatio,viewWidth,viewHeight,time);
      const travelRatio=glide?Math.min(.72,walkingRatio):walkingRatio;
      const ratio=tripDetail(!!glide,travelRatio,viewWidth,viewHeight,time);
      if(next!==reduced||ratio!==streetRatio){
        reduced=next;
        streetRatio=ratio;
        resizePending=true;
        resized=true;
        dirty=true;
      }
    }
    if(dirty||benchApproach||turnSlide){
      draw();dirty=false;
      if(glide?.done){setGlide(null);notify();refresh();}
      // WebKit can composite a cleared canvas even after a successful draw
      // at a new size. Present once more at that size before going idle.
      if(context&&resized)refresh();
    }
    if(!frame&&(benchApproach||turnSlide||leavingLab||(glide&&!glide.waiting)||streetMap?.moving()||equipment.moving||visit.moving||keys.size||thumbs?.height||visualLift!==place.lift||metro.moving()||
        islandLine.moving()||shuttle.riding()||sportsFlight||shotStart!==null))frame=requestAnimationFrame(tick);
  }
  window.addEventListener('island-display',refresh);
  window.addEventListener('island-learned',refresh);
  function refresh(){dirty=true;if(!frame && !paused && !disposed)frame=requestAnimationFrame(tick);}
  function resize(){
    if(disposed)return;
    resizePending=true;refresh();
  }
  function go(id,travel=false){
    if(inTransit())return false;
    const redirect=!!glide;
    const from=travel&&!paused&&!disposed&&!fixedExperiment&&!streetMap&&!reducedTravel.matches?
      (glide?.center||approach()):null;
    setGlide(null);
    choice=null;closeInspection();clearSports();stop();sale.leave();leaveRound();equipment.reset();visit.clearFeedback();visit.sync(false);labView=benchApproach=turnSlide=null;turn=0;place.flying=false;place.lift=0;visualLift=0;place.elevation=0;
    landing=id;place.room='';
    if(id==='plaza'){place.mode='overview';}
    else if(id==='walk'){Object.assign(place,{mode:'walk',...plazaStart});}
    else if(id==='museum-shadow'){Object.assign(place,{mode:'walk',room:'museum',...museumShadowEntry});}
    else if(id==='sports'){Object.assign(place,{mode:'walk',...sportsDoor});}
    else if(halls[id]){Object.assign(place,{mode:'walk',...enterRoom(id)});}
    else if(id==='market'){
      const [x,z,yaw,pitch]=marketSite.pose(marketSite.entrances.market);
      Object.assign(place,{mode:'walk',x,z,yaw,pitch});
    }else if(id===rainGate?.id||districtById.has(id)){
      const [x,z,yaw,pitch]=(id===rainGate?.id?rainGate:districtById.get(id)).entry;Object.assign(place,{mode:'walk',x,z,yaw,pitch});
    }
    if(from){
      const to=approach(),start=eye();
      const same=to&&(to===from||to.high&&from.high||!to.high&&Math.hypot(start.x-to.x,start.z-to.z)<.25);
      if(to&&(!same||redirect))setGlide(mapPath(start,from,to));
    }
    canvas.hidden=false;
    viewer.querySelector('.poster').hidden=true;
    notify();resize();
  }
  function newInteriorAt(x,z){return stationIndoorAt(x,z)||hospitalInteriorAt(x,z)||campIndoorAt(x,z)||civicRoomAt(x,z);}
  function canTakeOff(){
    if(roofAt(place.x,place.z)||metroLevel(place.x,place.z,place.elevation))return false;
    if(fixedExperiment)return false;
    const {x,z}=place;
    return !inTransit()&&(place.mode==='overview'||((canFlyAt(x,z)||campAir(x,z)||sportsGroundAt(x,z)||stationFlightArea(x,z))&&(hallAt(x,z,place.room)==='plaza'||sportsZone(x,z)==='入口外')
      &&!newInteriorAt(x,z)&&!forecourtRestCovered(x,z)&&pierStage(x,z)!=='service'
      &&!landsideIndoor(x,z)&&!waferInteriorAt(x,z)&&!powerInteriorAt(x,z)&&!mallRoomAt(x,z)));
  }
  // Refuse an obstructed landing over the camp, sports hall or planted roof.
  // Stay above that point so the visitor can move to the adjacent grass.
  function landingZone(){
    return campAirspace(place.x,place.z)||sportsAirspace(place.x,place.z)||!!rainDeck&&gridHall.within(place.x,place.z,rainDeck.yard,2);
  }
  function postHold(){
    return place.flying&&landingZone()&&
      (!canTakeOff()||!isWalkable(place.x,place.z)||shuttle.blocks(place.x,place.z));
  }
  function toggleFlight(){
    if(glide||paused||disposed||labView||inTransit()||postHold()||(!place.flying&&!canTakeOff()))return false;
    if(place.flying){
      if(!canTakeOff()||shuttle.blocks(place.x,place.z)||pierIn(place.x,place.z)
        ||!isWalkable(place.x,place.z)
        ||(takeoff.x===place.x&&takeoff.z===place.z)){
        Object.assign(place,takeoff);
      }else place.elevation=0;
      place.flying=false;place.lift=0;
    }else{
      if(place.mode==='overview')Object.assign(place,{mode:'walk',...plazaStart});
      if((hallAt(place.x,place.z,place.room)!=='plaza'&&sportsZone(place.x,place.z)!=='入口外')||mallRoomAt(place.x,place.z))return false;
      takeoff={x:place.x,z:place.z,elevation:place.elevation,pitch:place.pitch,yaw:place.yaw};
      place.elevation=0;
      place.flying=true;place.lift=5;place.pitch=Math.min(place.pitch,-.21);
    }
    choice=null;stop();notify();refresh();return true;
  }
  const names={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',ArrowRight:'right',a:'a',d:'d',' ':'rise',Shift:'sink'};
  const keyName=e=>names[e.key]||names[e.key.toLowerCase()];
  function press(k,time=-Infinity){if(glide||equipment.riding||inTransit()||!k||place.mode!=='walk'||labView||paused||disposed||(!place.flying&&['rise','sink'].includes(k)))return;
    visit.cancel();tapKey='';
    if(k==='up'&&!keys.has(k)&&Number.isFinite(time)){sprinting=time-lastForward<300;lastForward=time;}
    keys.add(k);lastTime=0;refresh();}
  const namesTouch=k=>'pad-'+k;
  function release(k){if(tapKey&&(tapKey===k||tapKey===namesTouch(k)))tapKey='';keys.delete(k);if(k==='up')sprinting=false;if(reduced)refresh();}
  function walkFocused(target=canvas){
    return document.activeElement===target&&!canvas.inert&&!canvas.hidden&&!document.hidden
      &&!document.querySelector('#city-map:not([hidden]),#city-place-controls:not([hidden]),dialog[open]');
  }
  function walkingKey(e){
    if(fixedExperiment||!walkFocused(e.currentTarget)||e.defaultPrevented)return;
    if(glide)return;
    if(inspection){inspection.key(e);return;}
    if(shuttle.aboard()&&e.code==='KeyV'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
      e.preventDefault();if(!e.repeat)toggleShuttleView();return;
    }
    if(inTransit()&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
      e.preventDefault();
      if(e.key==='ArrowLeft'||e.key==='ArrowRight')place.yaw+=e.key==='ArrowLeft'?.147:-.147;
      else place.pitch=T.MathUtils.clamp(place.pitch+(e.key==='ArrowUp'?.099:-.099),-1.08,1.08);
      refresh();return;
    }
    if(!useButton?.hidden&&useButton?.dataset.equipment==='labPlate'&&/^[1-3]$/.test(e.key)&&
        !visit.moving&&!labView&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
      e.preventDefault();if(!e.repeat)onLab(labKeys[Number(e.key)-1],true);
      return;
    }
    const k=keyName(e);
    if(!k||k==='rise'||k==='sink'&&!place.flying||e.altKey||e.ctrlKey||e.metaKey)return;
    e.preventDefault();
    if(e.repeat)return;
    const single=!keys.size&&!place.flying&&(k==='up'||k==='down');
    press(k,e.timeStamp);
    if(single&&keys.has(k)){tapKey=k;stepLeft=sprinting?footFrame/1.6:footFrame;}
  }
  canvas.addEventListener('keydown',walkingKey);
  document.addEventListener('keydown',e=>{
    if(inspection||e.code!=='Space'||e.defaultPrevented||paused||disposed||labView||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.target!==canvas&&e.target!==document.body)return;
    if(!place.flying&&!canTakeOff()){
      // A blocked takeoff is still a movement key while the visitor owns
      // the canvas. Do not page past the controls in the hall or on a train.
      if(e.target===canvas&&walkFocused())e.preventDefault();
      lastSpace=-Infinity;
      return;
    }
    e.preventDefault();
    if(e.repeat)return;
    if(e.timeStamp-lastSpace<350){
      if(toggleFlight()){
        if(e.target!==canvas)canvas.scrollIntoView({block:'nearest'});
        canvas.focus({preventScroll:true});
      }
    }
    else{lastSpace=e.timeStamp;press('rise');}
  });
  window.addEventListener('keyup',e=>{
    const k=keyName(e);
    if(tapKey===k&&keys.size===1&&keys.has(k)&&walkFocused()&&place.mode==='walk'
        &&!place.flying&&!labView&&!paused&&!disposed&&!inTransit()){
      if(stepLeft>.0001)move(stepLeft);
      refresh();
    }
    release(k);
  });
  // A tablet can also have a trackpad. Use its touch capability, even
  // with a fine primary pointer, and leave the pad until the stick mounts.
  const landscape=matchMedia('(orientation: landscape) and (min-width: 540px)');
  const touchPointer=matchMedia('(any-pointer: coarse), (pointer: coarse)');
  const useThumbs=()=>landscape.matches&&(navigator.maxTouchPoints>0||touchPointer.matches);
  function syncThumbs(){
    if(disposed||fixedExperiment)return;
    if(!useThumbs()){
      if(!thumbs)return;
      thumbs.dispose();thumbs=null;drag=null;
      notify();refresh();return;
    }
    if(thumbs)return;
    import('./handset.min.js?v=2').then(({handset})=>{
      if(!useThumbs()||disposed||thumbs)return;
      thumbs=handset(viewer,canvas,{
        begin(){
          if(!keys.has('stick'))press('stick');
          return keys.has('stick');
        },
        end(){if(keys.has('stick'))release('stick');},
        canJump:()=>!glide&&!paused&&!disposed&&!labView&&!inspection&&!visit.moving&&!equipment.riding&&
          !place.flying&&place.mode==='walk'&&!inTransit(),
        wake(){lastTime=0;refresh();}
      });
      notify();refresh();
    },()=>{}); // On a failed request keep the original controls.
  }
  for(const query of [landscape,touchPointer])query.addEventListener('change',syncThumbs);
  syncThumbs();
  function stop(){leavingLab=false;thumbs?.reset();visit.cancel();tapKey='';keys.clear();drag=null;lastTime=0;lastSpace=-Infinity;lastForward=-Infinity;sprinting=false;}
  window.addEventListener('blur',()=>{stop();equipment.quiet();notify();refresh();});canvas.addEventListener('blur',event=>{
    // Activating the stop button must not first cancel the walk on blur,
    // otherwise its click immediately starts a fresh trip.
    if(event.relatedTarget!==guide&&event.relatedTarget?.id!=='recall-go'){
      const walking=visit.moving||visit.held;stop();
      // Focus can also move from inside an update. Let that one finish first.
      if(walking)queueMicrotask(()=>{if(!disposed)notify();});
    }
  });
  document.addEventListener('visibilitychange',()=>{stop();equipment.quiet();if(!document.hidden){notify();refresh();}});
  canvas.addEventListener('pointerdown',e=>{
    // In either vehicle, dragging changes only the passenger view.
    if(glide||fixedExperiment||place.mode!=='walk'||labView||paused||e.button!==0||drag||
       (!e.isPrimary&&!(thumbs&&e.pointerType==='touch')))return;
    const walking=visit.moving||visit.held;
    stopTap=visit.moving&&!visit.travelling;
    visit.cancel();
    // Offer E and the next stop again wherever the walk was broken off.
    if(walking)notify();
    dragMoved=false;
    canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY};
  });
  canvas.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId||!canvas.hasPointerCapture(e.pointerId))return;
    if(!dragMoved&&Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<=3)return;
    dragMoved=true;
    if(inspection)inspection.drag(e.clientX-drag.x,e.clientY-drag.y);
    else{
      place.yaw-=(e.clientX-drag.x)*.0065;
      place.pitch=T.MathUtils.clamp(place.pitch-(e.clientY-drag.y)*.005,-1.08,1.08);
    }
    drag.x=e.clientX;drag.y=e.clientY;refresh();
  });
  // Chromium flings a dragged canvas even though it cannot scroll. The next
  // tap then only stops the fling, and the button under it gets no click.
  canvas.addEventListener('touchmove',e=>{
    if(e.cancelable&&viewer.classList.contains('walking'))e.preventDefault();
  },{passive:false});
  canvas.addEventListener('lostpointercapture',e=>{
    if(drag?.id!==e.pointerId)return;
    const turned=dragMoved;
    drag=null;
    if(turned&&!disposed&&!paused)notify();
  });
  for(const button of viewer.querySelectorAll('[data-key]')){
    const k=button.dataset.key;let started=0;
    button.addEventListener('pointerdown',e=>{
      if(e.button!==0||(!e.isPrimary&&!(thumbs&&e.pointerType==='touch')))return;
      e.preventDefault();button.setPointerCapture(e.pointerId);
      started=performance.now();press(k,e.timeStamp);
      if(keys.size===1&&keys.has(k)){
        tapKey=namesTouch(k);stepLeft=sprinting?.08:.1;
      }
    });
    button.addEventListener('pointerup',()=>{
      if(started&&tapKey===namesTouch(k)&&stepLeft>.0001&&!labView&&!paused&&!disposed){
        move(stepLeft);refresh();
      }
      release(k);started=0;
    });
    button.addEventListener('lostpointercapture',()=>{release(k);started=0;});
    button.addEventListener('click',e=>{if(e.detail===0&&!labView){press(k);move(place.flying?.16:footFrame);release(k);refresh();}});
  }
  const observer=new ResizeObserver(resize);observer.observe(viewer);
  canvas.addEventListener('webglcontextlost',e=>{
    window.removeEventListener('island-learned',refresh);
    for(const sign of placards){
      if(sign.userData.architecture==='learning-rail'||sign.userData.lintel)sign.geometry.dispose();
      if(sign.userData.lintel)sign.material.dispose();
    }
    e.preventDefault();skyTags.hide();closeInspection();disposed=true;observer.disconnect();
    drawers.disconnect();exposure.disconnect();
    for(const query of [landscape,touchPointer])query.removeEventListener('change',syncThumbs);
    thumbs?.dispose();thumbs=null;
    window.removeEventListener('focus',countLook);window.removeEventListener('blur',countLook);
    document.removeEventListener('visibilitychange',countLook);
    cancelAnimationFrame(frame);stop();equipment.reset();visit.sync(false);releaseLab();blocks.close();if(loading)loading.hidden=true;onLost(state());renderer.dispose?.();
  },{once:true});
  // Keep the small numeric run, never meshes from an unmounted lab.
  let lastExperiment=['double',[]],shadowDistance=3,labNote=null;
  function recordSlits(copy=true){
    if(copy){labNote=tallies(getLab());refresh();}
    return labNote?.slice()??null;
  }
  function releaseLab(){
    if(apparatus){disposeBlock(apparatus);apparatus=null;renderer.setDynamic?.([]);}
    if(pulse){disposeBlock(pulse);pulse=null;renderer.setPulse?.([]);}
  }
  function buildExperiment(){
    if(apparatus)disposeBlock(apparatus);
    apparatus=buildSlitParts(...lastExperiment);
    scene.add(apparatus);
    renderer.setDynamic?.(apparatus.children);
    measure('experiment','physics');
  }
  function showExperiment(...settings){
    if(settings[3]?.rows||settings[3]?.waiting){
      const monitor=comparisonMonitor(place);
      if(monitor)settings[3]={...settings[3],monitor};
    }
    lastExperiment=settings;
    if(place.room!=='physics'||blocks.status(place))return;
    buildExperiment();refresh();
  }
  function showPulse(mode,progress){
    if(pulse)disposeBlock(pulse);
    pulse=progress==null||place.room!=='physics'?null:buildWavePulse(mode,progress);
    if(pulse)scene.add(pulse);
    renderer.setPulse?.(pulse?.children??[]);
    if(pulse)measure('wave','physics');
    refresh();
  }

  resize();draw();
  function startMetroLesson(){
    if(paused||disposed||inTransit())return false;
    metro.resetForLesson();
    go('metro-centre');
    return true;
  }
  function operateMetro(){
    if(place.mode!=='walk'||place.flying||labView||paused||disposed)return false;
    if(shuttle.aboard())return false;
    const line=islandLine.read(place.x,place.z)?islandLine:metro;
    if(line===islandLine&&!islandLine.busy()&&blocks.status(place))return false;
    const state=line.read(place.x,place.z,place.elevation);
    const result=line.act(place.x,place.z,place.elevation);if(result===false)return false;
    if(result)Object.assign(place,result,{elevation:line===metro?subwayY:0});
    const stage={ready:'board',boarded:'depart',arrived:'exit'}[state?.phase];
    if(line===metro&&stage==='exit')alightedAt=state.at;
    if(stage)measure('ride-'+stage,line===metro?'metro':'rail');
    stop();notify();refresh();return true;
  }
  function operateShuttle(alternate=false){
    if(place.mode!=='walk'||place.flying||labView||paused||disposed||metro.busy()||islandLine.busy())return false;
    const result=shuttle.action(place.x,place.z,alternate);if(result===false)return false;
    if(result)Object.assign(place,result);
    else if(shuttle.aboard())Object.assign(place,{x:shuttle.pose.x,z:shuttle.pose.z,elevation:0,yaw:0,pitch:0});
    measure(result?'bus-exit':shuttle.aboard()?'bus-board':'bus-call','shuttle');
    stop();notify();refresh();return true;
  }
  function toggleShuttleView(){
    if(!shuttle.aboard()||disposed||paused)return;
    onboard=!onboard;place.yaw=0;place.pitch=onboard?-.075:0;
    notify();refresh();
  }
  const sportsUsable=()=>!paused&&!disposed&&place.mode==='walk'&&!place.flying&&!inTransit();
  function beginSportsShot(input){
    if(!sportsUsable()||shotStart!==null||sportsFlight||sportsAction(place.x,place.z,place.elevation)!=='basket')return false;
    const current=sportsFrom(place.x,place.z,place.elevation);
    const aimed=shotFor(current,.64),[tx,,tz]=worldSports(0,2.9,aimed.targetZ);
    place.yaw=Math.atan2(place.x-tx,place.z-tz);place.pitch=.16;
    shotStart=performance.now();shotInput=input;noticeAt='basket';
    if(resultUI){resultUI.hidden=false;resultUI.textContent='進綠色區就放開';}
    stop();notify();refresh();return true;
  }
  function releaseSportsShot(input,override){
    if(shotStart===null||shotInput!==input)return false;
    if(!sportsUsable()||sportsAction(place.x,place.z,place.elevation)!=='basket'){clearSports();notify();refresh();return false;}
    const now=performance.now(),current=sportsFrom(place.x,place.z,place.elevation);
    sportsFlight={...shotFor(current,override??chargePower(now-shotStart)),started:now,reported:false};
    shotStart=null;shotInput=null;if(meterShell)meterShell.hidden=true;
    if(resultUI)resultUI.textContent='出手！';
    notify();refresh();return true;
  }
  function cancelSportsShot(input){
    if(shotStart!==null&&input===shotInput){clearSports();notify();refresh();}
  }
  return {go,state,switchWalk,walkBack,
    streetMap(controller){
      if(controller&&(disposed||paused||place.mode!=='overview'))return false;
      if(controller&&glide){setGlide(null);notify();}
      streetMap=controller;
      stop();refresh();return true;
    },
    showRoute(fn){routeFrame=fn;refresh();},inspectBuilding,beginSportsShot,releaseSportsShot,cancelSportsShot,operateSports(){
      if(!sportsUsable())return false;
      const action=sportsAction(place.x,place.z,place.elevation);
      if(action==='basket')return false;
      const next=sportsWater(place.x,place.z,place.elevation,action);
      if(!next)return false;
      Object.assign(place,next);
      swam=false;
      if(next.elevation<-.015){
       // Stay parallel to this lane, wherever the visitor got in.
       place.yaw=gym.heading+(action==='southEntry'?0:-Math.PI);
       place.pitch=-.12;
      }
      noticeAt=next.elevation<-.015?'':sportsAction(place.x,place.z,place.elevation);
      if(resultUI){resultUI.hidden=false;resultUI.textContent=next.elevation<-.015?'已下水。可游到另一端，靠梯上岸。':'已上岸';}
      stop();notify();refresh();return true;
    },chooseTrain(id){
      if(disposed||inTransit()||!stationIndoorAt(place.x,place.z))return false;
      if(!islandLine.ticket.select(id))return false;
      equipment.clearSwitches('isleTicket','isleGate0');
      if(!paused){notify();refresh();}
      return true;
    },changeTrain(){
      if(paused||disposed||!islandLine.busy())return false;
      const pose=islandLine.changeDirection();
      if(!pose)return false;
      Object.assign(place,pose);
      notify();refresh();return true;
    },startMetroLesson,operateMetro,operateShuttle,toggleShuttleView,toggleFlight,pickHall,pickLab,pickBia,lookAtBia,pickEquipment,pickObservation,pickLandmark,showExperiment,showPulse,
    walkConnection(back=false){
      const path=interchange(place,back,blocks.walkAt(place));
      if(!path||disposed||paused||inTransit()||visit.moving||labView||blocks.status(place))return;
      stop();canvas.focus({preventScroll:true});visit.start(path);notify();refresh();
    },
    leaveRoom(){
      if(!place.room||labView||paused||disposed)return false;
      stop();Object.assign(place,outsideDoor(place.room));canvas.hidden=false;notify();refresh();return true;
    },
    getShadowDistance(){return shadowDistance;},
    setShadowDistance(value){shadowDistance=value;refresh();},
    setWaferWorkpiece(token){
      if(token?.qc)equipment.setSwitch('waferResult');
      if(blocks.setDisplay('wafer',token))refresh();
    },
    waferReady(){return equipment.active('waferBox')&&!equipment.pending('waferBox');},
    waferAirDone(){return equipment.active('waferAir')&&!equipment.pending('waferAir');},
    waferStroke(id){equipment.pulse('tool-'+id);},
    waferChecked(signed){equipment.setSwitch('waferCall',signed);notify();refresh();},
    startCamp,
    nextDuty:follow,
    startSale,
    useRound,
    saleDesk(){
      if(disposed)return;
      const desk=sale.deskAt(place,equipment,followSale,()=>{
        if(paused&&!disposed)draw();
      });
      if(!desk)return;
      desk.show=frame=>{
        if(disposed||!paused)return false;
        if(!frame){
          if(!movie)return true;
          blocks.present('mall/inside',{index:movie.index,film:movie.film,ctx:movie.ctx,phase:null});
          movie=null;measure('close','cinema-frame');draw();return true;
        }
        if(!movie){
          if(measure('check','cinema-frame')+frame.bytes>limits.active)return false;
          movie=frame;measure('play','cinema-frame');
        }
        if(!blocks.present('mall/inside',frame))return false;
        draw();return true;
      };
      return desk;
    },
    careDesk(){
      if(disposed)return;
      const desk=care.desk(place,equipment,()=>{
        if(disposed||paused||inTransit()||!care.route(place))return;
        canvas.focus({preventScroll:true});stop();notify();
        if(!care.fixture(place))visit.start();
        notify();refresh();
      },()=>{
        if(!disposed&&paused&&blocks.showing('clinic'))draw();
      });
      // Both choices use the actual hospital tour. Reaching the stand
      // does not open a study or download any anatomy models.
      const route=desk?.id==='entry'&&blocks.walkAt(place);
      if(route?.id==='hospital'){
        for(const key of ['education','model']){
          const index=route[key+'Step'];
          if(Number.isInteger(index)&&index>=0)desk[key]=()=>this.toStation(route.id,index,null,true);
        }
      }
      return desk;
    },
    rainDesk(){
      if(disposed||rain.fixture(place)?.[0]!=='studyRain')return;
      rain.begin();
      // Input remains suspended during the brief shower. Repaint in
      // place without moving the visitor or creating a second renderer.
      return {log:rain.log,follow:followRain,paint(){
        if(!disposed&&paused&&blocks.showing('grid'))draw();
      }};
    },
    get onShift(){return duty.journal.at>=0&&duty.journal.at<6;},
    get visitCampCourt(){
      if(!duty.publicTour(place))return;
      return ()=>{
        const trip=duty.publicTour(place);
        if(!trip||paused||disposed||labView||inTransit())return;
        canvas.focus({preventScroll:true});stop();visit.start(trip);
        notify();refresh();
      };
    },
    dutyDesk(){
      if(disposed||!duty.workAt(place))return;
      duty.start();
      return duty.journal;
    },
    wearingGown(){return equipment.active('waferGown');},
    bindAction,
    toStation(id,index,arrive,waypoint=false){
      if(disposed||paused||labView||place.flying||!visit.toStation(id,index,arrive,waypoint))return false;
      thumbs?.reset();keys.clear();tapKey='';lastTime=0;notify();refresh();return true;
    },
    stopAtStation(){
      if(!visit.travelling)return;
      visit.cancel();refresh();
      queueMicrotask(()=>{if(!disposed)notify();});
    },
    showPowerStage(index){if(blocks.setDisplay('grid',{index}))refresh();},
    getWater:id=>waterStates.get(id)||'low',
    setWater(id,value){
      if((waterStates.get(id)||'low')===value)return;
      waterStates.set(id,value);refresh();
    },
    studyAssets,overlayMemory,
    walkToGreenRoof(){
      const walk=blocks.walkAt(place);
      if(walk?.id!=='power-hall'||!Number.isInteger(walk.roofStep))return false;
      canvas.focus({preventScroll:true});
      return this.toStation(walk.id,walk.roofStep,null,true);
    },
    walkToSkate(){
      if(disposed||paused||labView||place.flying||place.room||visit.moving||blocks.status(place)||
         sportsZone(place.x,place.z,place.elevation)!=='入口外')return;
      stop();canvas.focus({preventScroll:true});
      visit.start(skateWalk);notify();refresh();
    },
    walkToCycle(){
      if(disposed||paused||labView||visit.moving||blocks.status(place)||cycleAccess(place)!=='pier')return;
      stop();canvas.focus({preventScroll:true});
      visit.start(rackWalk);notify();refresh();
    },
    walkToAircraft(arrive){
      if(disposed||paused||labView||aircraftAccess()!=='approach')return false;
      const route=blocks.walkAt(place);
      if(route?.id!=='aviation-terminal')return false;
      const index=route.stops.findIndex(([,x,z])=>Math.hypot(x-jetPose[0],z-jetPose[1])<.001);
      return index>=0&&this.toStation(route.id,index,arrive,true);
    },
    driveHost(){
      if(!paused||disposed||place.mode!=='walk'||place.flying||place.room||place.elevation||
        visit.moving||inTransit()||useButton?.hidden||useButton?.dataset.equipment!=='studyDrive')return null;
      updateDistricts(true);
      const rig=blocks.visible().find(m=>m.name==='water'&&m.rig)?.rig;
      return rig?{renderer,scene,canvas,camera:camera.clone(),rig,apply:equipment.apply}:null;
    },
    droneHost(){
      if(!paused||disposed||place.mode!=='walk'||place.flying||visit.moving||inTransit()||
         districtAt(place.x,place.z,place.elevation)?.id!==droneSeal.place)return null;
      return {renderer,scene,canvas,camera:camera.clone(),site:districtById.get(droneSeal.place),coastline,seaLevel};
    },
    skiHost(){
      if(!paused||disposed||place.mode!=='walk'||place.flying||visit.moving||inTransit()||
         districtAt(place.x,place.z,place.elevation)?.id!==skiSeal.place)return null;
      return {renderer,scene,canvas,camera:camera.clone(),districtById,walkingHeight};
    },
    aircraftHost(){
      if(!paused||disposed||aircraftAccess()!=='stand')return null;
      const plane=scene.getObjectByName('civil-aircraft');
      return plane?{plane,renderer,scene,canvas,camera:camera.clone()}:null;
    },
    cycleHost(){
      if(!paused||disposed||cycleAccess(place)!=='rack')return null;
      const bike=scene.getObjectByName('pier-cycle');
      return bike?{bike,renderer,scene,canvas,camera:camera.clone()}:null;
    },
    courtHost(outside=false){
      if(!paused||disposed||!(outside?boardInReach(place):sportsFoot(place.x,place.z)))return null;
      return {renderer,scene,canvas,camera:camera.clone()};
    },
    flightHost(){
      if(!paused||disposed||!context||!blocks.launchPad)return null;
      return {renderer,scene,canvas,pad:blocks.launchPad,camera:camera.clone()};
    },
    resumeStreet(){fixedExperiment=false;},
    recordSlits,
    compareColumns(){
      if(place.room!=='physics'||labDevice(place)?.[0]!=='labGraph')return null;
      if(!equipment.active('labGraph'))equipment.use();
      if(!equipment.active('labGraph'))return null;
      refresh();return Math.min(...tallies(getLab()));
    },
    walkThroughLabDoor({x,z,yaw}){
      if(paused||disposed||place.room!=='physics'||place.elevation||
         Math.hypot(x-place.x,z-place.z)>.38||Math.cos(place.yaw-yaw)<.82)return;
      stop();canvas.focus({preventScroll:true});
      leavingLab=doors.find(d=>d.id===place.room).site;refresh();
    },
    benchStop,
    labCamera(value,approach=false){
      const atDesk=place.room==='physics'&&!place.elevation&&place.z>detector.z+1.1;
      if(approach||atDesk&&!!labView!==!!value){
        blendCamera();
      }
      if(!value){turn=0;turnSlide=null;}
      labView=value;stop();notify();refresh();
    },
    // A stationary exhibit borrows the current renderer and room. Project
    // cues against this same camera. Walking coordinates never change.
    roomView(){
      // The room-ready callback can run before the next animation frame.
      // Commit its actual eye and actor transforms before borrowing them.
      if(paused&&place.room&&!disposed&&dirty&&!roomLens)draw();
      const model=blocks.doorwayModel();
      if(!model||!place.room||disposed||!paused)return null;
      let track;
      return {model,camera,
        // A view across two bays must use the same doorways as a visitor.
        approach(goal,follow){
          const walk=blocks.walkAt(place);
          const steps=walk&&pathTo(place,walk,['',goal.x,goal.z],indoorAdvance);
          if(!steps?.length)return false;
          track=follow([[place.x,place.z],...steps]);
          return true;
        },
        paint(aim){
          if(disposed||!paused||model!==blocks.doorwayModel())return false;
          if(!roomLens)blendCamera(track);
          roomLens=aim;resizePending=true;draw();
          return !!benchApproach;
        },
        release(){
          if(roomLens&&!disposed)blendCamera(track,true);
          roomLens=null;resizePending=true;
        }};
    },
    pause(value,repaint=false){
      if(value&&!paused&&place.room&&blocks.status(place)==='loading')draw();
      paused=value;countLook();stop();
      if(value){
        equipment.quiet();
        // A bookmarked instrument can pause before the first street frame.
        showLoading(blocks.status(place));
      }else{
        notify();
        // Flight has just restored the street pixel ratio. Paint before
        // the browser can present the newly cleared drawing buffer.
        if(repaint&&!disposed){resizePending=true;draw();}
        refresh();
      }
    },
    // Read inside this render call before presentation can clear the GPU
    // buffer. The camera needs no change to the existing WebKit policy.
    photoMemory,
    fieldFrame(copy){
      if(disposed||paused||labView||inTransit()||visit.moving||equipment.riding||
        blocks.status(place)||canvas.hidden||!canvas.width||!canvas.height)return;
      draw();
      if(canvas.hidden||context?.isContextLost()||blocks.status(place))return;
      const {x,z}=camera.getWorldDirection(new T.Vector3());
      countLook();
      return copy(canvas,{watched,yaw:Math.atan2(-x,-z),room:place.room,night:scene.userData.night,depth:scene.userData.oceanDepth});
    },
    captureLabFrame(){
      if(!labView||disposed||!canvas.width||!canvas.height)return null;
      draw(); // Copy the WebGL frame before the drawing buffer is discarded.
      return canvas.toDataURL('image/png');
    },
    snapshot(){
      if(equipment.riding)return {...place,elevation:equipment.departure};
      if(shuttle.aboard()){const {x,z,yaw}=shuttle.sidewalk;return {...place,x,z,yaw,pitch:0};}
      if(islandLine.busy()){
        const {at}=islandLine.read(place.x,place.z);
        return {...place,...railLanding(at)};
      }
      if(!metro.busy())return {...place};
      const rail=metro.read(place.x,place.z,place.elevation), station=metroStations.find(item=>item.id===rail.at);
      return {...place,x:station.x,z:station.z,yaw:Math.PI/2+metroLine.heading,pitch:-.078};
    },
    restore(saved){
      if(inTransit()||saved?.mode!=='walk' || ![saved.x,saved.z,saved.pitch,saved.yaw].every(Number.isFinite))return false;
      if(shuttle.blocks(saved.x,saved.z))return false;
      const elevation=saved.elevation??0;
      const previous=saved.room??hallAt(saved.x,saved.z);
      const room=doors.some(d=>d.id===previous)?previous:'';
      if(room){
        if(!roomWalkable(room,saved.x,saved.z,elevation))return false;
      }else if(sportsFoot(saved.x,saved.z)){
        if(elevation<0){
          // Bring an old waterline save inside the new shoulder clearance.
          const wet=waterPose(saved.x,saved.z,elevation);
          if(!wet)return false;
          saved={...saved,...wet};
          swam=true;
        }
        if(sportsAdvance(saved.x,saved.z,elevation,saved.x,saved.z)===null)return false;
      }else if(pierIn(saved.x,saved.z)){
        if(!Number.isFinite(elevation)||Math.abs(elevation-pierHeight(saved.x,saved.z))>.001)return false;
      }else if(fire.within(saved.x,saved.z)||onDrillDeck(saved.x,saved.z,elevation)){
        if(!fireFloorValid(...fire.local(saved.x,saved.z),elevation)||(elevation===0&&!isWalkable(saved.x,saved.z)))return false;
      }else if(elevation<0&&metroLine.within(saved.x,saved.z)){
        if(!metroLevel(saved.x,saved.z,elevation))return false;
      }else if(!validMallElevation(...mall.local(saved.x,saved.z),elevation)||(elevation===0&&!isWalkable(saved.x,saved.z)))return false;
      closeInspection();
      Object.assign(place,{mode:'walk',room,x:saved.x,z:saved.z,elevation,yaw:saved.yaw,pitch:T.MathUtils.clamp(saved.pitch,-1.08,1.08)});notify();resize();return true;
    }};
}
