import {paving,lawn,cityMaterial} from './ground-finish.js';
import {sportsYard} from './sports-integration.mjs?v=city-bia-visible-4';
import {buildHospitalLobby} from './hospital-lobby.js?v=city-hospital-lobby-1';
import {buildFireLookout} from './fire-lookout.js?v=island-streets-1';
import {buildCampusReading} from './campus-reading.js?v=city-campus-reading-1-sign-1';
import {drawPlazaParallax} from './plaza-parallax.js?v=city-plaza-parallax-1-copy-1';
import {buildRainCourt,rainCourt} from './rain-court.js?v=city-rain-court-1';
import {buildNeighborhoodMarket} from './neighborhood-market.js?v=city-neighborhood-market-1';
import {buildShuttle,buildShuttleStops} from './shuttle.js?v=city-shuttle-1';
import {buildForecourtRest} from './forecourt-rest.js?v=city-forecourt-rest-1';
import {drawCenterWay} from './center-wayfinding.js?v=city-ground-1';
import {drawCampusWay} from './campus-wayfinding.js?v=city-campus-way-1';
import {buildPassengerService} from './passenger-service.js?v=city-passenger-service-1';
import {drawShoreRoute} from './shore-route.js?v=city-shore-route-1';
import {buildPowerHall} from './power-hall.js?v=city-power-hall-1';
import {buildWaferWorkpiece} from './wafer-equipment.js?v=city-wafer-line-1-probe-compact-1';
import {buildWaferHall} from './wafer-hall.js?v=v322-three-way-1';
import {buildPassengerPier} from './passenger-pier.js?v=city-passenger-service-1';
import {drawAviationWalk} from './aviation-walk.js?v=city-aviation-walk-2';
import {buildMetroGround,buildMetroStation,buildMetroCar} from './metro.js';
import {buildOldTaichungStation,buildStationGround} from './taichung-station.js?v=city-taichung-2-public-interiors-1';
import {urbanWalkwaySurfaces} from './urban-walkway.js?v=city-ground-1';
import {buildTransport,transportLinks} from './transport-districts.js?v=city-airport-landside-1-public-interiors-1';
import {civicGround} from './civic-district.js?v=island-streets-1';
import * as T from '../vendor/three.module.js';
import {template} from './architecture/resources.js';
import {marketSite} from './architecture/sites.js';
import {moonDeck,observationPosition} from './districts.js?v=island-streets-1';
import {coastline,habitatTrails,landscape,riverLevel,riverWidth,riverX,seaLevel,seaTrail,terrainHeight,walkingHeight} from './terrain.js?v=city-seabed-2';

const wood=0x8b684b, reed=0x83985b, foliage=0x496e4b, moss=0x678452, rock=0x807f75;
const sand=0xc7aa7b, mud=0x9a7857, path=0xe4d6b8, water=0x50a6ac;
const cube=new T.BoxGeometry(1,1,1), ball=new T.IcosahedronGeometry(1,0);
const cone=new T.ConeGeometry(1,1,7), cylinder=new T.CylinderGeometry(1,1,1,8);
for(const g of [cube,ball,cone,cylinder])template(g);
const materials=new Map();

function mesh(list,geometry,color,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0) {
  if(!materials.has(color)){
    const material=cityMaterial(T,color,.82);
    material.userData.shared=true;
    materials.set(color,material);
  }
  const object=new T.Mesh(geometry,materials.get(color));
  object.position.set(x,y,z);
  object.scale.set(sx,sy,sz);
  object.rotation.set(rx,ry,rz);
  object.updateMatrix();
  list.push(object);
}
export function builder(list,x=0,y=0,z=0) {
  const shape=(geometry)=>(c,dx,dy,dz,w,h,d,rx,ry,rz)=>mesh(list,geometry,c,x+dx,y+dy,z+dz,w,h,d,rx,ry,rz);
  return {box:shape(cube),ball:shape(ball),cone:shape(cone),rod:shape(cylinder)};
}

function tree(b,x,z,height,needle=false,y=0){
  b.rod(wood,x,y+height*.32,z,.13,height*.64,.13);
  if(needle){
    for(let i=0;i<3;i++)b.cone(i===2?reed:foliage,x,y+height*(.53+i*.19),z,height*(.26-i*.052),height*.49,height*(.26-i*.052));
  }else{
    b.ball(foliage,x,y+height*.75,z,height*.33,height*.28,height*.34);
    b.ball(moss,x+.27,y+height*.91,z-.27,height*.22,height*.26,height*.23);
  }
}
function grass(b,x,z,y,color=reed){
  for(let s=-1;s<=1;s++)b.cone(color,x+s*.12,y+.36,z+Math.abs(s)*.15,.13,.77,.13,0,0,-s*.36);
}
function terrain(list,place,waterState){
  const {x,z,terrain:type}=place;
  const base=walkingHeight(x,z), b=builder(list,x,base,z);
  const offset=(dx,dz)=>walkingHeight(x+dx,z+dz)-base;
  if(type==='ocean'||type==='reef'){
    for(let j=0;j<13;j++){
      const dx=-7+j*1.26,dz=(j%2?1:-1)*(2.8+Math.cos(j*1.8)*1.26);
      b.ball(j%2?0x678f87:0x385b66,dx,offset(dx,dz)+.08,dz,.68+(j%3)*.17,.45,.81);
    }
    if(type==='ocean'){
      const dx=6.2,dz=2.35,y=offset(dx,dz);
      for(const [ox,oz,h] of [[0,0,1.45],[1.04,.42,.81],[-.42,1.03,1.02]]){
        b.cone(0x36475a,dx+ox,y+h*.46,dz+oz,.63,h,.67);
        b.rod(0x6e737c,dx+ox,y+h*.91,dz+oz,.23,h*.23,.23);
      }
    }
    return;
  }
  if(type==='estuary'){
    if(waterState==='high'){
      const outline=Array.from({length:37},(_,i)=>{
        const theta=i*Math.PI/18, skew=1+.17*Math.sin(3*theta)+.08*Math.cos(5*theta);
        return [x+1.8+Math.cos(theta)*7.7*skew,riverLevel(z)+.24,z+Math.sin(theta)*5.15*skew];
      });
      const flat=[];
      for(let i=0;i<outline.length-1;i++)flat.push(x+1.8,riverLevel(z)+.24,z,...outline[i+1],...outline[i]);
      surface(list,flat,0x5da8a7);
    }
    for(let i=0;i<10;i++){
      const dx=-7+(i%5)*1.15,dz=-4.4+Math.floor(i/5)*2.1;
      tree(b,dx,dz,1.55+(i%3)*.23,false,offset(dx,dz));
      for(let k=-1;k<=1;k++)b.rod(wood,dx+k*.25,offset(dx,dz)+.10,dz+.14,.045,.52,.04,0,0,k*.62);
    }
    for(let i=0;i<8;i++){
      const dx=-4+i*.94,dz=3.7+Math.sin(i*2)*.64;
      grass(b,dx,dz,offset(dx,dz),0xa2a064);
    }
    return;
  }
  if(type==='lake'){
    const high=waterState==='high';
    b.rod(water,.15,high?.53:.2,-.25,high?6.6:5.85,.08,high?4.1:3.3);
    for(let i=0;i<8;i++){
      const dx=-5.8+i*.43,dz=.65-(i%2)*1.9;
      grass(b,dx,dz,offset(dx,dz));
    }
    return;
  }
  if(type==='stream'||type==='rock'){
    for(let i=0;i<13;i++){
      const dx=-6+i*.98,dz=-2.1+(i%4)*1.28;
      b.ball(i%2?0xaba99b:rock,dx,offset(dx,dz)+.35,dz,.72+(i%3)*.23,.44,.67);
    }
    if(type==='rock'){
      const dx=1.1,dz=.2;
      b.rod(water,dx,offset(dx,dz)+.24,dz,2.4,.06,1.47);
    }
    return;
  }
  if(['dune','alpine','grass','ridge'].includes(type)){
    const upland=type==='alpine'||type==='ridge';
    if(upland){
      for(let i=0;i<9;i++){
        const dx=-6+i*1.5,dz=-4+(i%3)*1.8;
        b.ball(i%2?rock:0xa7a48a,dx,offset(dx,dz)+.7,dz,1.6,.9+i%2*.48,1.4);
      }
    }
    for(let i=0;i<16;i++){
      const dx=-6.7+(i%8)*1.71,dz=1.1-Math.floor(i/8)*3.1;
      grass(b,dx,dz,offset(dx,dz),i%2?reed:moss);
    }
    return;
  }
  for(let i=0;i<16;i++){
    const dx=-7.8+(i%5)*3.4+Math.sin(i*2)*.6,dz=-6.2+Math.floor(i/5)*3.6;
    tree(b,dx,dz,2.9+(i%4)*.76,type==='conifer'||(type==='mixed'&&i%2===0),offset(dx,dz));
  }
}

function animal(list,place,item,card){
  const [x,y,z]=observationPosition(place,item), b=builder(list,x,y,z);
  const art=item.art, group=card?.organismGroup;
  if(item.id==='coast-barnacle'){
    // The rock face crosses this axis at y + .391. Embed the flared base.
    mesh(list,new T.CylinderGeometry(.145,.32,.42,9),0xfff7d9,x,y+.52,z,1,1,1);
    b.rod(0x413b33,0,.735,0,.092,.018,.092);
    return;
  }
  if(group==='bird'){
    const wader=/spoonbill|egret/.test(art), pale=wader||art==='kentish-plover';
    const h=wader?.55:.22, color=pale?0xf3edde:/gold|lark/.test(art)?0xa28752:0x46554f;
    if(!/duck|moorhen/.test(art))for(const dz of [-.12,.12])b.rod(0x615b50,-.03,h*.51,dz,.023,h*.96,.023);
    b.ball(color,-.1,h+.16,0,wader?.44:.34,.25,.26);
    const neck=wader?.49:.13;
    b.rod(color,.18,h+.27+neck*.38,0,.084,neck,.082,0,0,-.35);
    b.ball(color,.28,h+.32+neck*.68,0,.15,.126,.13);
    b.ball(0x302e2a,.44,h+.31+neck*.63,0,wader?.23:.09,.036,.035);
    if(art==='spoonbill')b.ball(0x242d2c,.66,h+.31+neck*.63,0,.105,.032,.09);
    return;
  }
  if(group==='plant'||group==='algae'){
    if(/kandelia|alder|camphor|oak|fir|cypress|maple/.test(art)){
      tree(b,0,0,1.7,/fir|cypress/.test(art));
      if(art==='kandelia')for(let i=-1;i<=1;i++){
        b.rod(wood,i*.2,.16,0,.045,.49,.04,0,0,i*.65);
        b.rod(0x75955c,i*.29,1.14,.16,.04,.39,.033,0,0,-i*.2);
      }
    }else if(/rhodo|juniper|fern/.test(art)){
      for(let i=-1;i<=1;i++)b.ball(art==='rhodo'?0xa56f86:moss,i*.27,.36,0,.34,.29,.39);
    }else if(art==='pond-lily'){
      for(let i=-1;i<=1;i++)b.ball(0x618947,i*.25,.12,i*.16,.29,.027,.29);
      b.ball(0xeab45a,0,.2,0,.11,.12,.11);
    }else grass(b,0,0,0,art==='ulva'?0x438967:moss);
    return;
  }
  if(group==='mammal'){
    b.ball(0x836b50,0,.38,0,.42,.33,.28);
    b.ball(0x997957,.28,.58,0,.23,.23,.2);
    b.ball(0xa9875b,-.5,.52,0,.31,.13,.10,0,0,-.5);
    for(const dx of [-.27,.21])for(const dz of [-.15,.15])b.rod(0x745840,dx,.18,dz,.056,.32,.064);
    return;
  }
  if(group==='fish'){
    b.ball(/sergeant/.test(art)?0xc4b477:0x55919b,0,.36,0,.52,.25,.18);
    b.cone(0x5a7d85,-.48,.36,0,.22,.37,.08,0,0,-Math.PI/2);
    if(/sergeant/.test(art))for(let i=-1;i<=1;i++)b.box(0x324952,i*.16,.36,.18,.048,.34,.025);
    if(/anglerfish/.test(art))b.ball(0xc7db9d,.32,.73,0,.09,.09,.09);
    return;
  }
  if(/crab|nymph|dragonfly|copepod|antlion|caddis/.test(art)){
    const crab=/crab/.test(art), color=crab?0xa86145:0x817e58;
    b.ball(color,0,.19,0,.38,.15,.25);
    for(let i=-1;i<=1;i++)for(const side of [-1,1])b.rod(color,i*.19,.13,side*.27,.032,.43,.032,side*.95);
    if(crab)b.ball(0xe3bd82,.4,.3,.19,.29,.13,.13);
    if(art==='dragonfly')for(const side of [-1,1])b.ball(0xc0d0ba,.03,.29,side*.34,.14,.028,.45);
    return;
  }
  if(/coral|tubeworm|diatom/.test(art)){
    const color=/soft|tubeworm/.test(art)?0xc9826f:0xc7ab70;
    for(let i=-2;i<=2;i++){
      const h=.48+Math.abs(i%2)*.28;
      b.rod(color,i*.15,h/2,0,.06,h,.065,0,0,-i*.17);
      b.ball(color,i*.19,h,0,.12,.15,.12);
    }
    return;
  }
  b.cone(art==='diadema-urchin'?0x303a40:0xb3a58d,0,.23,0,.27,.43,.26);
  if(art==='diadema-urchin')for(let i=0;i<9;i++)b.rod(0x303a40,0,.2,0,.017,.71,.017,1.1,i*.7);
}

function landmark(list,place){
  const b=builder(list,place.x,0,place.z);
  if(place.kind==='human'){buildHospitalLobby(b);return;}
  if(place.kind==='agriculture')b.box(paving,.25,-.1,-.0625,11.5,.4,10.125);
  if(place.kind==='space'){
    const {y, elevation}=moonDeck;
    const pitch=elevation*Math.PI/180, tubeAngle=pitch-Math.PI/2;
    const along=(d)=>[d*Math.cos(pitch),y+1.35+d*Math.sin(pitch),0];
    // Flush with the path, with a clear perimeter to approach the eyepiece.
    b.rod(paving,0,y-.0475,0,2.8,.095,2.8);
    b.rod(0xb0c1af,0,y-.004,0,2.52,.015,2.52);
    b.rod(0x3e6469,0,y+.065,0,.36,.13,.36);
    b.rod(0x647d87,0,y+.66,0,.18,1.18,.18);
    b.ball(0x354d58,0,y+1.23,0,.22,.2,.24);
    const optic=(c,d,r,len)=>{const [x,y,z]=along(d);b.rod(c,x,y,z,r,len,r,0,0,tubeAngle);};
    optic(0xe2ebdf,0,.19,1.43);
    optic(0x254c57,.72,.225,.15);  // objective, on the open-sky side
    optic(0x172e38,.802,.173,.028);
    optic(0x344f59,-.735,.102,.27); // eyepiece, facing the approach
    return;
  }
  for(const x of [-3.2,0,3.2]){
    b.box(0x896649,x,.14,0,2.25,.38,5.6);
    for(let i=-2;i<=2;i++){
      b.rod(0xa38566,x+.2,.63,i,.03,1.1,.03);
      b.rod(moss,x,.45,i,.042,.68,.042);
      b.ball(foliage,x,.72,i,.26,.29,.25);
      b.ball(0xc9654c,x-.15,.58,i,.097,.1,.1);
      b.ball(0xd98253,x+.11,.52,i+.15,.11,.1,.1);
    }
  }
}

export function districtMeshes(place,cards,waterState='low') {
  const list=[];
  if(place.kind==='ecology'){
    terrain(list,place,waterState);
    for(const item of place.observations)animal(list,place,item,cards.get(item.card));

  }else if(place.id==='power-hall'){
    const b=builder(list);
    buildPowerHall(b,(...args)=>{
      b.box(...args);
      const pane=list.at(-1);
      pane.material=pane.material.clone();
      pane.material.userData.shared=false;
      Object.assign(pane.material,{transparent:true,opacity:.23,depthWrite:false});
    },(color,...args)=>{
      b.ball(color,...args);
      const lamp=list.at(-1);
      lamp.material=lamp.material.clone();
      lamp.material.userData.shared=false;
      lamp.material.emissive.setHex(color);
      lamp.material.emissiveIntensity=.55;
    });
  }else if(place.id==='wafer-hall'){
    const b=builder(list);
    buildWaferHall(b,(...args)=>{
      b.box(...args);
      const pane=list.at(-1);
      pane.material=pane.material.clone();
      pane.material.userData.shared=false;
      Object.assign(pane.material,{transparent:true,opacity:.24,depthWrite:false});
    });
  }else if(place.id==='passenger-pier'){
    buildPassengerPier(builder(list),(vertices,color)=>surface(list,vertices,color));
    buildPassengerService(builder(list));
  }else if(place.metro){
    buildMetroStation(builder(list),place);
  }else if(place.kind==='urban'){
    const b=builder(list,place.x,0,place.z);
    if(place.id==='old-taichung-station'){
      buildForecourtRest(builder(list));
      buildOldTaichungStation(b,(color,vertices)=>surface(list,vertices.map((n,i)=>n+(i%3===0?place.x:i%3===2?place.z:0)),color));
    }else buildTransport(place,b);
  }
  else landmark(list,place);
  return list;
}

function surface(list,vertices,color){
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.computeVertexNormals();
  mesh(list,geometry,color,0,0,0,1,1,1);
}
function strip(points,halfWidth,height){
  const vertices=[], pairs=points.map(([x,z],i)=>{
    const [a,b]=points[Math.max(0,i-1)],[c,d]=points[Math.min(i+1,points.length-1)];
    const length=Math.hypot(c-a,d-b)||1,w=halfWidth(x,z);
    const dx=(d-b)*w/length,dz=(a-c)*w/length;
    return [[x-dx,height(x-dx,z-dz),z-dz],[x+dx,height(x+dx,z+dz),z+dz]];
  });
  for(let i=1;i<pairs.length;i++){
    const [a,b]=pairs[i-1],[c,d]=pairs[i];
    vertices.push(...a,...c,...b,...b,...c,...d);
  }
  return vertices;
}
function spaced(points) {
  const samples=[points[0]];
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[c,d]=points[i], count=Math.ceil(Math.hypot(c-a,d-b)/1.4);
    for(let j=1;j<=count;j++)samples.push([a+(c-a)*j/count,b+(d-b)*j/count]);
  }
  return samples;
}

// Small set visible through the civic street's ground-floor windows.
export function streetMeshes(){
  const list=[],b=builder(list);
  civicGround(b);
  buildFireLookout(b,(vertices,color)=>surface(list,vertices,color));
  urbanWalkwaySurfaces((vertices,color)=>surface(list,vertices,color),transportLinks);
  buildShuttleStops(b);
  const start=list.length,draw=(vertices,color)=>surface(list,vertices,color);
  buildNeighborhoodMarket(b,draw);
  buildRainCourt(b,draw);
  if(marketSite.shifted){
    // Bake permanent paving, section and signs into the same local frame
    // as the stall module, without retaining any stall furniture at distance.
    const root=marketSite.place(new T.Group());
    for(let i=start;i<list.length;i++)list[i].matrix.premultiply(root.matrixWorld);
  }
  return list;
}

export function trailMeshes(){
  const list=[], b=builder(list), {west,north}=landscape;
  const east=landscape.east+40, south=landscape.south+24;
  const bands=new Map();
  const colorAt=(x,z,y)=>{
    const shore=coastline(z)-x;
    if(shore<0)return y< -10?0x496775:y< -4?0x446f79:0x659591;
    if(shore<5)return z<16?0xbbab87:0xb5a68c;
    if(z>5&&z<37&&x>42&&x<91&&Math.abs(x-riverX(z))<9)return 0x9d7959;
    if(z< -84&&y>12)return y>19?0x89917f:0x98a376;
    if(z< -33)return y>12?0x728876:0x839673;
    return y>2.2?0x95a477:lawn;
  };
  const step=3.3;
  for(let z=north;z<south;z+=step)for(let x=west;x<east;x+=step){
    const X=Math.min(east,x+step), Z=Math.min(south,z+step);
    const a=[x,terrainHeight(x,z),z], b=[X,terrainHeight(X,z),z];
    const c=[x,terrainHeight(x,Z),Z], d=[X,terrainHeight(X,Z),Z];
    for(const points of [[a,c,b],[b,c,d]]){
      const color=colorAt(...[0,2,1].map(i=>(points[0][i]+points[1][i]+points[2][i])/3));
      if(!bands.has(color))bands.set(color,[]);
      bands.get(color).push(...points.flat());
    }
  }
  for(const [color,vertices] of bands)surface(list,vertices,color);
  const ocean=[];
  for(let z=north;z<south;z+=2.4){
    const next=Math.min(south,z+2.4), a=coastline(z), c=coastline(next);
    ocean.push(a,seaLevel,z,c,seaLevel,next,east,seaLevel,z,east,seaLevel,z,c,seaLevel,next,east,seaLevel,next);
  }
  surface(list,ocean,0x5e9f9c);
  Object.assign(list.at(-1).material,{transparent:true,opacity:.48,depthWrite:false});
  const river=Array.from({length:149},(_,i)=>[riverX(i-112),i-112]);
  surface(list,strip(river,(_x,z)=>riverWidth(z)*.9,(_x,z)=>riverLevel(z)+.02),0x58a6aa);

  for(const route of habitatTrails){
    surface(list,strip(spaced(route),(_x,z)=>z>13?1.02:.79,(x,z)=>walkingHeight(x,z)+.13),path);
  }
  for(const [x,z] of [[106,34],...seaTrail]){
    for(const side of [-1,1]){
      const Z=z+side*1.35, y=walkingHeight(x,Z);
      b.rod(0x3b636c,x,y+.48,Z,.15,.96,.15);
      b.ball(0xb4e3ce,x,y+.98,Z,.18,.12,.18);
    }
  }
  // Fill the level land between the sports yard, campus, civic street
  // and terrain. The rain garden needs a real opening below the turf.
  const grass=(l,r,n,s)=>b.box(lawn,(l+r)/2,-.68,(n+s)/2,r-l,1.33,s-n);
  const [yardWest,yardEast,,yardEnd]=sportsYard[1];
  grass(yardWest,yardEast,yardEnd,16);
  const [left,right,near]=marketSite.bounds(rainCourt.plot), far=rainCourt.oldWalkZ;
  grass(yardWest,landscape.west,16,near);
  grass(yardWest,left,near,far);
  grass(right,landscape.west,near,far);

  // The hospital turn ends at the edge of the garden apron. The east
  // path turns once and continues to the telescope without a gap.
  const pave=(l,r,n,s,top=0)=>b.box(paving,(l+r)/2,top-.055,(n+s)/2,r-l,.11,s-n);
  pave(-26.325,-14.5,8.6,12,.145);
  pave(-26.325,-23.675,12,18.875,.145);
  const half=1.125;
  pave(-17.08,half,20-half,20+half);
  pave(-half,half,12,20-half);
  pave(-half,half,20+half,moonDeck.z-half);
  pave(-half,moonDeck.x,moonDeck.z-half,moonDeck.z+half);
  drawAviationWalk(b);
  buildStationGround(b,(vertices,color)=>surface(list,vertices,color));
  drawShoreRoute((vertices,color)=>surface(list,vertices,color));
  drawCampusWay((vertices,color)=>surface(list,vertices,color));
  drawCenterWay((vertices,color)=>surface(list,vertices,color));
  drawPlazaParallax((vertices,color)=>surface(list,vertices,color));
  buildCampusReading(b,(vertices,color)=>surface(list,vertices,color));
  return list;
}

export function waferWorkpieceMeshes(token){const list=[];buildWaferWorkpiece(builder(list),token);return list;}
export function shuttleMeshes(){const list=[];buildShuttle(builder(list));return list;}
export function metroMeshes(){const ground=[],car=[];buildMetroGround(builder(ground));buildMetroCar(builder(car));return {ground,car};}
