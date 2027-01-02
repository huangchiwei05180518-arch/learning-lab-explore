import {surveyGround} from './z01-surfaces.js';
import {paving,lawn,cityMaterial} from './ground-finish.js';
import {sportsYard} from './sports-integration.mjs?v=city-bia-visible-4';
import {buildFireLookout} from './fire-lookout.js?v=island-streets-1';
import {buildCampusReading} from './campus-reading.js?v=city-campus-reading-1-sign-1';
import {drawPlazaParallax} from './plaza-parallax.js?v=city-plaza-parallax-1-copy-1';
import {buildRainCourt,rainCourt} from './rain-court.js?v=city-rain-court-1';
import {buildNeighborhoodMarket} from './neighborhood-market.js?v=city-neighborhood-market-1';
import {buildShuttle,buildShuttleStops} from './shuttle.js?v=city-shuttle-1';
import {drawCenterWay} from './center-wayfinding.js?v=city-ground-1';
import {drawCampusWay} from './campus-wayfinding.js?v=city-campus-way-1';
import {drawShoreRoute} from './shore-route.js?v=city-shore-route-1';
import {streetCuts} from './architecture/openings.js';
import {buildMetroGround,buildMetroCar} from './metro.js';
import {buildStationGround} from './island-station.js';
import {urbanWalkwaySurfaces} from './urban-walkway.js?v=city-ground-1';
import {buildTransport,transportLinks} from './transport-districts.js?v=city-airport-landside-1-public-interiors-1';
import {civicGround} from './civic-district.js?v=island-streets-1';
import * as T from '../vendor/three.module.js';
import {template} from './architecture/resources.js';
import {signLayer} from './architecture/waymarks.js';
import {marketSite,healthLane,busLine} from './architecture/sites.js';
import {spaceCentre} from './architecture/sites.js';
import {moonDeck,observationPosition} from './districts.js?v=island-streets-1';
import {coastline,habitatTrails,landscape,onHabitatTrail,riverLevel,riverWidth,riverX,seaLevel,seaTrail,terrainHeight,walkingHeight} from './terrain.js?v=city-seabed-2';

const wood=0x8b684b, reed=0x83985b, foliage=0x496e4b, moss=0x678452, rock=0x807f75;
const terrainStep=3.3;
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
  return {box:shape(cube),ball:shape(ball),cone:shape(cone),rod:shape(cylinder),
    batch:draw=>draw(list,x,y,z)};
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
// Trees and tufts stand on the rendered triangles. On steep river banks
// the smooth walking surface can sit above or below the visible ground.
function plantHeight(x,z){
  const s=terrainStep;
  const a=landscape.west+Math.floor((x-landscape.west)/s)*s;
  const b=landscape.north+Math.floor((z-landscape.north)/s)*s;
  const u=(x-a)/s,v=(z-b)/s, k=1-u-v;
  const right=terrainHeight(a+s,b),far=terrainHeight(a,b+s);
  return k>=0?k*terrainHeight(a,b)+u*right+v*far
    :-k*terrainHeight(a+s,b+s)+(1-v)*right+(1-u)*far;
}
function terrain(list,place,waterState){
  const {x,z,terrain:type}=place;
  const base=walkingHeight(x,z), b=builder(list,x,base,z);
  const offset=(dx,dz)=>walkingHeight(x+dx,z+dz)-base;
  const soil=(dx,dz)=>plantHeight(x+dx,z+dz)-base;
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
        // Leave the centre of the headwater overlook open to walkers.
        const dx=(i-4)*1.5+(place.band?(i<4?-2:2):0),dz=-4+(i%3)*1.8;
        b.ball(i%2?rock:0xa7a48a,dx,(place.band?soil:offset)(dx,dz)+.7,dz,1.6,.9+i%2*.48,1.4);
      }
    }
    for(let i=0;i<16;i++){
      const dx=-6.7+(i%8)*1.71,dz=1.1-Math.floor(i/8)*3.1;
      grass(b,dx,dz,(place.band?soil:offset)(dx,dz),i%2?reed:moss);
    }
    return;
  }
  for(let i=0;i<16;i++){
    let dx=-7.8+(i%5)*3.4+Math.sin(i*2)*.6,dz=-6.2+Math.floor(i/5)*3.6;
    // Only shift scenery, never an observation or a walkable boundary.
    if(onHabitatTrail(x+dx,z+dz,1.6)){
      const verge=[[1.8,0],[-1.8,0],[0,-1.8],[0,1.8],[2,2],[-2,-2],[-2,2],[2,-2]]
        .find(([u,v])=>!onHabitatTrail(x+dx+u,z+dz+v,1.6));
      if(verge){dx+=verge[0];dz+=verge[1];}
    }
    tree(b,dx,dz,2.9+(i%4)*.76,type==='conifer'||(type==='mixed'&&i%2===0),soil(dx,dz));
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

export function districtMeshes(place,cards,waterState='low') {
  const list=[];
  if(place.kind==='ecology'){
    terrain(list,place,waterState);
    for(const item of place.observations)animal(list,place,item,cards.get(item.card));

  }else if(place.kind==='urban'){
    const b=builder(list,place.x,0,place.z);
    buildTransport(place,b);
  }

  return list;
}

// Unlike paint on walls, exposed lettering must never be seen through
// the back when the camera's near plane has cut away its support.
const inks=new Map();
function surface(list,vertices,color,inscription=false,centre){
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.computeVertexNormals();
  if(!inscription)return mesh(list,geometry,color,0,0,0,1,1,1);
  if(!inks.has(color)){
    const ink=new T.MeshStandardMaterial({color,roughness:.82,side:T.FrontSide});
    ink.userData={shared:true,inscription:true};
    inks.set(color,ink);
  }
  const label=new T.Mesh(geometry,inks.get(color));
  if(centre){
    const [x,z]=centre;
    geometry.translate(-x,0,-z);
    label.position.set(x,0,z);
    label.userData={architecture:'reading-inlay',localGeometry:true};
    label.updateMatrix();
  }
  list.push(label);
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
  buildFireLookout(b,(vertices,color)=>surface(list,vertices,color,true));
  urbanWalkwaySurfaces((vertices,color)=>surface(list,vertices,color),transportLinks);
  const roadStart=list.length;
  buildShuttleStops(b,(vertices,color)=>surface(list,vertices,color));
  if(busLine.shifted){
    const frame=busLine.place(new T.Group());
    for(let i=roadStart;i<list.length;i++)list[i].matrix.premultiply(frame.matrixWorld);
  }
  const start=list.length,draw=(vertices,color)=>surface(list,vertices,color);
  buildNeighborhoodMarket(b,draw,(vertices,color)=>{
    // The two original glyphs share the building sign switch, while
    // the post, hexagon and trail arrows remain part of the pavement.
    surface(list,vertices,color,true);
    const words=list.at(-1);
    words.layers.set(signLayer);
    words.userData.architecture='street-letters';
    words.userData.localGeometry=true;
    words.matrixAutoUpdate=false;
  });
  buildRainCourt(b,draw);
  if(marketSite.shifted){
    // Bake permanent paving, section and signs into the same local frame
    // as the stall module, without retaining any stall furniture at distance.
    const root=marketSite.place(new T.Group());
    for(let i=start;i<list.length;i++)list[i].matrix.premultiply(root.matrixWorld);
  }
  return list;
}

export function trailMeshes(line){
  const clip=line&&streetCuts(line),northEdge=line?.bounds(line.footprint)[2];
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
  const step=terrainStep,span=16,columns=Math.ceil((east-west)/(step*span));
  for(let z=north,row=0;z<south;z+=step,row++)for(let x=west,col=0;x<east;x+=step,col++){
    const tile=Math.floor(row/span)*columns+Math.floor(col/span);
    const X=Math.min(east,x+step), Z=Math.min(south,z+step);
    const a=[x,terrainHeight(x,z),z], b=[X,terrainHeight(X,z),z];
    const c=[x,terrainHeight(x,Z),Z], d=[X,terrainHeight(X,Z),Z];
    for(const points of [[a,c,b],[b,c,d]]){
      const color=colorAt(...[0,2,1].map(i=>(points[0][i]+points[1][i]+points[2][i])/3));
      const id=tile*0x1000000+color;
      if(!bands.has(id))bands.set(id,{color,tile,vertices:[]});
      bands.get(id).vertices.push(...(clip&&z>northEdge-step?clip(points):points.flat()));
    }
  }
  // Keep every original triangle, height, normal and colour. Group
  // nearby terrain together so a carriage window need not draw the island.
  for(const {color,vertices,tile} of bands.values()){
    surface(list,vertices,color);
    list.at(-1).userData.tile=tile;
  }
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
  // path follows the two north doors, then turns to the telescope.
  const pave=(l,r,n,s,top=0)=>b.box(paving,(l+r)/2,top-.055,(n+s)/2,r-l,.11,s-n);
  for(const [l,r,n,f] of healthLane.paths){
    const [x,z]=healthLane.world((l+r)/2,(n+f)/2);
    b.box(paving,x,.09,z,(r-l)*healthLane.scale,.11,(f-n)*healthLane.scale,0,healthLane.heading);
  }
  const {axis,half,turn,bend,apron,edgeHalf}=moonDeck.walkway;
  const [entryX,entryZ]=moonDeck.entry;
  pave(-17.08,axis+half,turn-half,turn+half);
  pave(axis-half,axis+half,12,turn-half);
  // One public surface across the entire north apron, even while the
  // adjacent retail and library models trade places in the cache.
  const [,,start,end]=apron;
  pave(axis-half,axis+half,turn+half,start,.088);
  pave(axis-half,entryX+edgeHalf,start,end,.088);
  pave(entryX-edgeHalf,entryX+edgeHalf,end,entryZ+half,.088);
  for(const side of [-1,1]){
    const c=side>0?0xad713c:0x287a79;
    const u=entryX+side*(edgeHalf-.11),v=bend-side*(edgeHalf-.11);
    const tip=.0375;
    b.box(c,(axis+u+tip)/2,.093,v,u+tip-axis,.01,2*tip);
    b.box(c,u,.093,(entryZ+v+tip)/2,2*tip,.01,entryZ-v-tip);
  }
  // The east gate remains connected even during low-detail handoff.
  const [porchX,porchZ]=spaceCentre.world(spaceCentre.footprint[0],0);
  const root=moonDeck.x+4.063,dx=porchX-root,dz=porchZ-moonDeck.z;
  b.box(paving,root+dx/2,.018,(porchZ+moonDeck.z)/2,Math.hypot(dx,dz)+.052,.114,2.244,0,-Math.atan2(dz,dx));
  buildStationGround(b,(vertices,color)=>surface(list,vertices,color));
  surveyGround(b,(vertices,color)=>surface(list,vertices,color));
  drawShoreRoute((vertices,color)=>surface(list,vertices,color));
  drawCampusWay((vertices,color)=>surface(list,vertices,color));
  drawCenterWay((vertices,color)=>surface(list,vertices,color));
  drawPlazaParallax((vertices,color)=>surface(list,vertices,color));
  buildCampusReading(b,(...args)=>surface(list,...args));
  return list;
}

export function shuttleMeshes(){const list=[];buildShuttle(builder(list));return list;}
export function metroMeshes(){const ground=[],car=[];buildMetroGround(builder(ground));buildMetroCar(builder(car));return {ground,car};}
