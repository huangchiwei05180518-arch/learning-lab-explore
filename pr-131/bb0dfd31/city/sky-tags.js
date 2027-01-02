import {edition,lights,lightDirectory} from './learning-lights.js?v=1';
import {northWalk,waterWalk,approaches} from './architecture/z01-ground.js';
import {projectPin,topSlot,hudRects,overlaps as collision} from './path-hud.js';
import {waymarks as landmarks,buildingById,emblem} from './landmarks.js';
import {gateFaces} from './architecture/metro-plan.js';
import {teachingSigns} from './architecture/teaching-wing.js';
import {civicLintel,civicHallPlate} from './architecture/civic-plan.js';
import {frontSign,rowSigns} from './architecture/farm-plan.js';
import {busLine,civic,farm,frontage,street,mall,stationSite,marketSite,gridHall,skyDeck,spaceCentre,waferLab} from './architecture/sites.js';
import {canopies,dutyDesk,stops} from './architecture/shuttle-plan.js';

import {lookoutSide} from './fire-lookout.js?v=island-streets-1';
import {doors,facingDoor} from './places.js?v=island-streets-1';
const sites=landmarks.filter(d=>d.mount);

// A compass bearing is not a sight line. The launch pad and the hall
// share one map destination. The shelters have no building roof pins.
const bearings=[
  ...sites.map(d=>[d,...(d.site===skyDeck?skyDeck.position:[d.x,d.z])]),
  [buildingById.get('spaceport'),...spaceCentre.world(...spaceCentre.pad),'發射場'],
  ...stops.map(({id,i,name})=>{
    const [x,,z]=canopies[i];
    return [buildingById.get('shuttle-'+id),...busLine.world(x,z),name];
  })
];

// Pick the nearest heading, not the nearest building. In a line of shops
// a few degrees may separate the doorway across the street and the next block.
export function ahead({x,z,yaw,pitch,flying},visible){
  if(flying||Math.abs(pitch)>.42)return;
  const c=Math.cos(yaw),s=Math.sin(yaw);
  let best=.093,match,visibleError=Infinity;
  for(const [d,u,v,label=d.name] of bearings){
    const dx=u-x,dz=v-z,forward=-dx*s-dz*c;
    // An end-on shelter shows the bus disc but not the street-facing
    // letters. Keep its name in the compass until the boarding area.
    if(forward<(d.mount?9:5)||forward>50)continue;
    const error=Math.abs(dx*c-dz*s)/forward;
    if(visible?.has(d)){
      visibleError=Math.min(visibleError,error);
      continue;
    }
    if(error>=best)continue;
    const distance=Math.hypot(dx,dz);
    if(distance>50)continue;
    best=error;match=!d.mount||distance>=17?{d,distance,label}:null;
  }
  // On a line of shops two rooflines can be just one degree apart.
  // Keep the bearing of the further one when the first already has a pin.
  if(visibleError<best&&best>.031)return;
  return match;
}

// A nearby roof may already be above the top of a wide screen. While the
// visitor is facing an arrival point, keep the inset on that entrance.
// Turn away, take a few steps or fly up to resume line-of-sight selection.
const arrivals=sites.flatMap(d=>{
  if(d.entry)return [[d,...d.entry]];
  const stop=d.site?.entrances?.[d.id];
  const door=doors.find(e=>e.id===d.id);
  return stop||door?[[d,...d.site.pose(stop||[0,door.landing,0])]]:[];
});
// The stand is outside the garage approach. From the police side the
// nearest roof belongs to a different building than the sign underfoot.
const lookoutAt=p=>!p.flying&&!p.elevation&&lookoutSide(p.x,p.z);
// In these narrow passages the visible roof beyond the walls may be
// several blocks away. Aim the inset at the exit the visitor faces.
// The street label and the active equipment still belong to the ground.
export function passageFocus(p){
  if(p.flying||p.elevation||p.room)return;
  const {x,z}=p,{passages:r}=street;
  const yaw=p.yaw-frontage.heading;
  if(frontage.within(x,z,r.sky))return Math.cos(yaw)>0?'observatory':'market';
  if(frontage.within(x,z,r.turn))
    return Math.cos(yaw)-Math.sin(yaw)>0?'garden':'police-station';
  if(frontage.within(x,z,r.watch)){
    if(Math.cos(yaw)>.4)return 'garden';
    return Math.sin(yaw)<-.6?'fire-station':'police-station';
  }
}
export function arrivalFocus(place){
  if(place.flying)return;
  if(lookoutAt(place)==='fire-station')return buildingById.get('fire-station');
  let match,shortest=1.65**2;
  for(const [d,x,z,yaw] of arrivals){
    const distance=(place.x-x)**2+(place.z-z)**2;
    if(distance>=shortest||Math.cos(place.yaw-yaw)<.58)continue;
    shortest=distance;match=d;
  }
  return match;
}

// The doorway must clear the nearer roof before displaying a label.
// Only then raise it above the dome or tower set back from that door.
function pinHeight(d,eye){
  const eave=d.top+.21;
  const plan=d.site;
  const feature=plan?.lantern||(d.id==='shopping-centre'&&plan?.well);
  if(!feature)return eave;
  const [x,z]=plan.world(feature.x,feature.z);
  const top=plan.roofAt(x,z);
  if(eye.y>=top)return eave;
  const ratio=Math.min(1,Math.hypot(eye.x-d.x,eye.z-d.z)/Math.max(.01,Math.hypot(eye.x-x,eye.z-z)));
  return Math.max(eave,eye.y+(top-eye.y)*ratio);
}
const ns='http://www.w3.org/2000/svg';
const draw=(tag,attrs,parent)=>{
  const el=document.createElementNS(ns,tag);
  for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
  parent.append(el);return el;
};
const put=(el,text)=>{if(el.textContent!==text)el.textContent=text;};
// De-emphasise distant labels while keeping full contrast at the door.
export function badgeOpacity(distance,blocked=false){
  return blocked ? .53 : Math.min(1,Math.max(.61,1-(distance-24)/100));
}
function shade(tag,distance,blocked=false,fade=0){
  const opacity=String(+(badgeOpacity(distance,blocked)*(1-fade)).toFixed(2));
  if(tag.style.opacity!==opacity)tag.style.opacity=opacity;
}

// The two west signs share the approach to the telescope. Project their
// actual edges like a station gate, so the inset only moves when it
// would cover a sign. Keep the metro's own gate registry unchanged.
const entranceFaces=new Map(gateFaces);
// Leave both the arch and the smaller hall sign behind it legible.
const policeFace=[civicLintel,civicHallPlate].flatMap(([dx,y,dz,width,height])=>
  [-1,1].flatMap(side=>{
    const [u,v]=civic.world(civic.hall[0]+dx+side*width/2,civic.origin[1]+dz);
    return [[u,y-height/2,v],[u,y+height/2,v]];
  })
);
entranceFaces.set('observatory',skyDeck.westSigns.flatMap(({x,y,z,width,height})=>{
  const corners=[];
  for(const side of [-1,1]){
    const [u,v]=skyDeck.world(x,z+side*width/2);
    corners.push([u,y-height/2,v],[u,y+height/2,v]);
  }
  return corners;
}));

// The street model has one angled fascia above the west approach. Reserve
// its projected letters even outside the landing, where the clock, board
// and the launch tower overlap in perspective.
const deckPlate=buildingById.get('observatory');
const [u,y,v,turn,width]=deckPlate.mount;
const deckFace=[-width/2,width/2].flatMap(dx=>{
  const [x,z]=skyDeck.world(u+dx*Math.cos(turn),v-dx*Math.sin(turn));
  return [[x,y-.43,z],[x,y+.43,z]];
});

const deckPanels=[deckFace,entranceFaces.get(deckPlate.id)];

// The physical lettering stays on the building. Use its actual corners
// while the visitor is in the forecourt, including a paused guided walk.
function fascia(site,x,y,z,w,h,yaw=0){
  return [-1,1].flatMap(sign=>{
    const dx=sign*w/2;
    const [u,v]=site.world(x+dx*Math.cos(yaw),z-dx*Math.sin(yaw));
    return [[u,y-h/2,v],[u,y+h/2,v]];
  });
}
const fieldPanels=[fascia(farm,...frontSign),...rowSigns.map(([,...face])=>fascia(farm,...face))];
const station=buildingById.get('island-station');
const [sx,sy,sz,,sw]=station.mount;
const stationFace=fascia(stationSite,sx,sy,sz,sw,sw/(1.54+.69*station.name.length))
  .concat(stationSite.serviceSigns.flatMap(panel=>fascia(stationSite,...panel)));
const [shopY,shopZ,shopW]=mall.shopSign;
const shopFace=fascia(mall,mall.entrances['clothing-shop'][0],shopY,shopZ+.052,shopW+.06,.381);
function frontPanel(p){
  if(p.flying||p.elevation)return;
  if(stationSite.within(p.x,p.z,stationSite.lane)&&Math.cos(p.yaw-stationSite.heading)>.5)return stationFace;
  if(mall.within(p.x,p.z,mall.shopLanding)&&Math.cos(p.yaw-mall.heading)>.58)return shopFace;
}

// A close sign can extend past the viewport. Reserve its projected
// outline even while the nearest landmark is on the other side of a wall.
const workshopBoards=sites.filter(({site,entry})=>!entry&&(site===gridHall||site===waferLab)).flatMap(focus=>
  teachingSigns(focus.site).map(([x,y,z,width,height,across])=>{
    const {site}=focus,corners=[];
    for(const dx of [-width/2,width/2]){
      const [a,b]=across?site.world(x,z+dx):site.world(x+dx,z);
      corners.push([a,y-height/2,b],[a,y+height/2,b]);
    }
    return {centre:site.world(x,z),corners,focus:across?buildingById.get('green-roof')||focus:focus};
  }));
function workshopFace(eye){
  let closest,limit=3.6**2;
  for(const board of workshopBoards){
    const [x,z]=board.centre;
    const r=(x-eye.x)**2+(z-eye.z)**2;
    if(r<limit){limit=r;closest=board;}
  }
  return closest;
}
// Reserve the leading strip of a nearby shelter, even when turning
// back from the waiting area with no equipment selected. Use the roof
// frame instead of storing another set of stop coordinates.
const curbEquipment=new Set([dutyDesk.id,...stops.flatMap(s=>[s.pole.id,s.map.id])]);
const shelterFaces=canopies.map(([x,y,z,w,d,yaw])=>{
  const c=Math.cos(yaw),s=Math.sin(yaw),front=d/2+.07;
  const corners=[];
  for(const dx of [-w/2,w/2]){
    const [u,v]=busLine.world(x+dx*c+front*s,z-dx*s+front*c);
    corners.push([u,y-.48,v],[u,y+.03,v]);
  }
  return {centre:busLine.world(x,z),corners};
});
function shelterFace(eye){
  return shelterFaces.find(({centre:[x,z]})=>(eye.x-x)**2+(eye.z-z)**2<6.5**2);
}
function gateRect(corners,project,w,h){
  if(!corners)return;
  let l=w,t=h,r=0,b=0;
  for(const point of corners){
    const {x,y,z}=project(...point);
    if(z< -1||z>1)return;
    const u=(1+x)*w/2,v=(1-y)*h/2;
    l=Math.min(u,l);r=Math.max(u,r);t=Math.min(v,t);b=Math.max(v,b);
  }
  if(l<w&&t<h&&r>0&&b>0)return [l-7,t-7,r+7,b+7];
}
const floorRect=d=>d.rect||[d.x-2,d.x+2,d.z-.7,d.z+.7];

// Line of sight to the roof, not to the door at street level. No ray casts
// against room interiors or the many thousands of triangles in a facade.
export function screened(eye,mark,others){
  const dx=mark.x-eye.x,dz=mark.z-eye.z;
  for(const d of others){
    if(!d.rect||d.owner===mark.owner&&d.owner!=='plaza'||d===mark||
       ['sky','port','metro','farm'].includes(d.owner))continue;
    const [l,r,n,s]=d.rect;
    if(!dx&&(eye.x<l||eye.x>r)||!dz&&(eye.z<n||eye.z>s))continue;
    const a=dx?(l-eye.x)/dx:0,b=dx?(r-eye.x)/dx:1;
    const c=dz?(n-eye.z)/dz:0,e=dz?(s-eye.z)/dz:1;
    const start=Math.max(.001,Math.min(a,b),Math.min(c,e));
    const end=Math.min(.98,Math.max(a,b),Math.max(c,e));
    // A lower cutoff lets the next street's badge touch the near roof.
    // Only show it if the entire sight line clears the roofline.
    if(end>start&&eye.y+(mark.top-eye.y)*(eye.y<mark.top?start:end)<=d.top)return true;
  }
  return false;
}

// The campus buildings share one batch of meshes. Where along the sight
// line does the mark's own building begin? Nothing beyond that hides it.
export function ownWall(eye,mark){
  if(!mark.rect||mark.owner!=='plaza')return .985;
  const dx=mark.x-eye.x,dz=mark.z-eye.z,[l,r,n,s]=mark.rect;
  if(!dx&&(eye.x<l||eye.x>r)||!dz&&(eye.z<n||eye.z>s))return .985;
  const a=dx?(l-eye.x)/dx:0,b=dx?(r-eye.x)/dx:1;
  const c=dz?(n-eye.z)/dz:0,e=dz?(s-eye.z)/dz:1;
  const start=Math.max(0,Math.min(a,b),Math.min(c,e));
  return start<Math.min(1,Math.max(a,b),Math.max(c,e))?Math.min(.985,start):.985;
}

// The directory keeps the exact same controls, IDs and visit text, including
// the cinema inside the mall. Nothing here adds a navigation destination.
export function decorateMap(){
  lightDirectory(document.getElementById('city-map-content'));
  for(const el of document.querySelectorAll('#city-map-content [data-place-id],#markers [data-go]')){
    const d=buildingById.get(el.dataset.placeId||el.dataset.go);
    if(!d||el.querySelector('svg'))continue;
    el.style.setProperty('--badge',d.color);
    if(el.dataset.go)el.querySelector('i').innerHTML=emblem(d);
    else el.insertAdjacentHTML('afterbegin',emblem(d));
  }
}

function vicinity(viewer,refresh){
  const boarding=viewer.querySelector('#rail-action'),use=viewer.querySelector('#building-use');
  const actions=[...viewer.querySelectorAll('#building-visit,#building-use,#city-place-action')];
  const map=document.createElement('button');
  map.type='button';map.id='nearby-map';map.hidden=true;
  const svg=draw('svg',{'aria-hidden':true,viewBox:'0 0 140 78'},map);
  const blocks=draw('g',{},svg);
  const lanes=['#87e7c7','#ffbe87','#84d9ff'].map(stroke=>draw('path',{stroke,'stroke-width':2.6,fill:'none','stroke-linejoin':'round'},svg));
  const captions=draw('g',{},svg);
  const chevron=draw('g',{},svg);
  draw('path',{d:'M0 0 -16 -27 A31 31 0 0 1 16 -27Z',fill:'#b8fff7',opacity:'.17'},chevron);
  draw('path',{d:'M0 -8 6 6 0 3 -6 6Z',fill:'#fff',stroke:'#103544','stroke-width':1.2},chevron);
  const north=draw('text',{x:6,y:15,fill:'#fff3c0',stroke:'#0c303c','stroke-width':3.7,
    'paint-order':'stroke','stroke-linejoin':'round','font-size':14,'font-weight':700},svg);
  north.textContent='北';
  const zoom=draw('path',{d:'M119 13V7h6m8 7v6h-6',fill:'none',stroke:'#fffae7','stroke-width':1.6},svg);
  const name=document.createElement('span');map.append(name);
  viewer.append(map);
  let expanded=false,signature='',heading;
  const toggle=on=>{
    expanded=on;signature='';
    map.setAttribute('aria-expanded',String(on));refresh();
  };
  map.setAttribute('aria-expanded','false');
  map.onclick=()=>toggle(!expanded);
  map.addEventListener('keydown',e=>{
    if(expanded&&e.key==='Escape'){e.preventDefault();e.stopPropagation();toggle(false);}
  });
  viewer.addEventListener('pointerdown',e=>{if(expanded&&!map.contains(e.target))toggle(false);});
  const layer=new Map();
  for(const d of landmarks){
    if(!d.mount&&!d.floor)continue;
    const rect=draw('rect',{rx:1.7,stroke:'#a8d6d8','stroke-width':.7},blocks);
    const leader=draw('path',{fill:'none',stroke:'#c8e4df','stroke-width':1.3},blocks);
    const label=draw('text',{'text-anchor':'middle','paint-order':'stroke',stroke:'#102f38',
      'stroke-width':3.6,'stroke-linejoin':'round',fill:'white','font-weight':700,'font-size':12},captions);
    label.textContent=d.name;
    layer.set(d,{rect,leader,label});
  }
  function hide(){
    if(!map.hidden){map.hidden=true;if(expanded)toggle(false);}
  }
  const readingStop=()=>use&&!use.hidden&&curbEquipment.has(use.dataset.equipment);
  function caption(focus){
    put(name,focus.name);
    map.dataset.id=focus.id;
    const local=lights.buildings.get(focus.id);
    if(local)map.dataset.lamp=local.level;
    else delete map.dataset.lamp;
    map.setAttribute('aria-label',(expanded?'收合':'展開')+'附近地圖，'+focus.name+
      (local?'，入口燈'+local.label+'，'+local.progress:''));
  }
  // A key-up can complete a step between frames. Switch all three
  // captions in the same turn, leaving map geometry to the next draw.
  function syncLookout(p){
    const side=lookoutAt(p)||passageFocus(p);
    if(side&&!map.hidden&&map.dataset.id!==side){
      caption(buildingById.get(side));
      signature='';
    }
  }
  function show(p,focus,w,h,used,gate,workshop,stop){
    const side=lookoutAt(p)||passageFocus(p);
    if(side)focus=buildingById.get(side);
    // Only supplement an existing street inset. Keep remote trails free
    // of empty maps and keep the existing sightline selection when flying.
    if(!focus&&stop&&!p.flying)focus=stop;
    if(!focus)return hide();
    // Inside a visitor stop the active task belongs to the ground below
    // the player, even when a roof across the street is in the frame.
    // Keep the independent sightline badges for orientation.
    const sight=focus,atStop=stop&&!p.flying&&!side;
    const local=atStop&&!stop.mount;
    if(atStop&&(local||stop.entry||actions.some(b=>!b.hidden)))focus=stop;
    if(map.hidden)map.hidden=false;
    const short=h<416;
    const narrow=w<680;
    // At the telescope, launch centre, stalls and check-in porch, the inset
    // would obscure labels or scales. Keep an oriented, tappable
    // piece of the same map. Expanding it restores names and the full plan.
    const atDesk=use&&!use.hidden&&['studyBoard','studyFlight','studyIntake','studyTraffic',
      'ferryTicket','ferryMap','rudder','skyAxis'].includes(use.dataset.equipment);
    // Use the same compass at route boards and wildlife labels. The full
    // map stays one tap away without intercepting the observation.
    const atArch=focus.id==='metro-centre'&&!p.elevation&&Math.cos(p.yaw-marketSite.heading)>.8&&
      marketSite.within(p.x,p.z,marketSite.approach,1.63);
    // Use the existing tappable compass on the shallow embedded view.
    // Check the back of each sign too, even from across a parcel boundary.
    const closeSign=w<460&&h<500&&!p.elevation&&(approaches.includes(stop)||
      approaches.some(s=>{
        const x=p.x-s.x,z=p.z-s.z,r=Math.hypot(x,z);
        return r<4.4&&x*Math.sin(p.yaw)+z*Math.cos(p.yaw)>.8*r;
      }));
    const counter=narrow&&!expanded&&!p.flying&&!side&&(closeSign||(local&&!approaches.includes(stop))||atDesk||atArch||readingStop()||
      (use&&!use.hidden&&(focus.owner==='farm'||focus.owner==='market'))||
      (focus.owner==='civic'&&focus.site.within(p.x,p.z,focus.site.eaves,.32))||
      ((focus.owner==='market'||focus.owner==='clinic'||focus.owner==='air')&&
       focus.site.within(p.x,p.z,focus.site.approach,.67)));
    // Keep the solar model itself in view too. If the full inset reaches
    // the signs, put the name beside the north-up plan in the space above.
    const west=focus.site===skyDeck&&!!gate&&narrow&&!short&&!expanded&&!counter;
    // Keep the department name visible across the police/fire boundary.
    // A short viewport already uses the single-line name button.
    // Looking across a narrow street, keep the opposite shop sign
    // visible below the inset. Its caption still describes this side.
    const across=w<340&&!counter&&sight!==focus&&focus.owner==='mall';
    // Pausing the starter guide reveals the normal inset. In front of
    // either lintel, use the guide's former corner and leave the sign clear.
    const doorway=narrow&&!short&&!expanded&&(focus.id==='physics'||focus.id==='museum')&&
      !p.flying&&facingDoor(p)===focus.id;
    const shop=focus.id==='clothing-shop'&&!p.flying&&!p.elevation&&mall.within(p.x,p.z,mall.shopLanding);
    const stationArch=narrow&&!short&&!expanded&&gate&&focus.id==='island-station'&&gate[3]+3>h-208;
    const compact=west&&gate[1]>=154&&gate[1]<192||
      narrow&&!short&&!expanded&&(!!side||across||doorway||shop||stationArch);
    // Opening the inset on the lookout walk must not cover both lines
    // of sight. Keep the same map, labels and bearing above the diagram.
    const shelf=expanded&&narrow&&!short&&lookoutAt(p)==='fire-station';
    const shelfWidth=shelf?Math.max(140,Math.min(224,w-140)):0;
    const bw=shelf?shelfWidth+72:doorway?184:compact?148:counter?46:expanded?short?158:270:narrow?108:140;
    const bh=shelf?72:counter||compact?46:short?expanded?96:44:expanded?192:narrow?92:116;
    // Leave the R2 entrance sign clear before the boarding button appears,
    // then keep the carriage's destination board unobstructed.
    // Reserve the same strip for floating labels as for the collapsed inset.
    const platform=narrow&&!short&&!expanded&&focus.owner==='rail'&&
      (focus.id==='island-sports'||boarding&&!boarding.hidden);
    map.toggleAttribute('data-platform',!!platform);
    // Preserve the station layout. At a workshop also keep the open
    // map below the title if it fits above the directional pad.
    const openWorkshop=expanded&&workshop&&gate;
    const room=h-(openWorkshop?map.offsetHeight||bh:bh)-116;
    const move=gate&&(!compact||shop||stationArch||side==='police-station')&&(!expanded||openWorkshop)&&
      (stationArch||collision(gate,[[w-bw-20,100,w,100+bh+(compact?7:west?0:23)]]));
    const top=move?Math.round(Math.max(100,Math.min(gate[3]+3,room))):platform?h*.5-25:100;
    const offset=move?top+'px':'';
    if(map.style.top!==offset)map.style.top=offset;
    if(doorway)used.push([0,h-118,bw+12,h-60]);
    else used.push([w-bw-20,top,w,top+bh+23]);
    if(platform)used.push([w/2-132,h*.20,w/2+132,h*.44]);
    const angle=Math.round(-p.yaw*180/Math.PI);
    const key=[edition,expanded,short,counter,compact,doorway,shelfWidth,focus.id,Math.round(p.x*4),Math.round(p.z*4)].join('/');
    const width=shelf?shelfWidth:expanded?252:140,height=shelf?70:expanded?148:78;
    const cx=width/2,cy=height/2;
    if(heading!==angle||key!==signature){
      chevron.setAttribute('transform','translate('+cx+' '+cy+') rotate('+angle+')');
      heading=angle;
    }
    // Turning only rotates the bearing arrow. Repaint the north-up plan
    // at 25 cm intervals or when focus, size or expansion changes.
    if(key===signature)return;
    signature=key;
    map.toggleAttribute('data-short',short&&!counter);
    map.toggleAttribute('data-counter',counter);
    // Undefined would flip the shape on every repaint.
    map.toggleAttribute('data-compact',!!compact);
    map.toggleAttribute('data-portal',doorway);
    map.toggleAttribute('data-lookout',shelf);
    caption(focus);
    if(short&&!expanded&&!counter)return;
    const scale=Math.min(expanded?3.82:2.05,
      (cx-(expanded?21:7))/(Math.abs(focus.x-p.x)+2),
      (cy-(expanded?12:5))/(Math.abs(focus.z-p.z)+2));
    const u=x=>Math.round(cx+(x-p.x)*scale),v=z=>Math.round(cy+(z-p.z)*scale);
    svg.setAttribute('viewBox',counter?'47 16 46 46':'0 0 '+width+' '+height);
    north.setAttribute('y',short?21:15);
    zoom.setAttribute('transform','translate('+(width-140)+' 0)');
    lanes.forEach((path,i)=>{
      if(Math.abs(p.x)>42||p.z>20||p.z< -46){path.removeAttribute('d');return;}
      const points=i===2?waterWalk:i?northWalk.slice(7):northWalk.slice(0,8);
      path.setAttribute('d','M'+points.map(([x,z])=>u(x)+','+v(z)).join('L'));
    });
    const taken=[[cx-9,cy-9,cx+9,cy+9],[0,0,short?30:23,short?28:21],[width-26,0,width,23]];
    const names=[];
    for(const [d,{rect,leader,label}] of layer){
      leader.removeAttribute('d');
      const [l,r,n,s]=d.floor||floorRect(d),a=u(l),b=v(n),right=u(r),bottom=v(s);
      label.setAttribute('display','none');
      if(a>width||right<0||b>height||bottom<0){rect.setAttribute('display','none');continue;}
      rect.removeAttribute('display');
      rect.setAttribute('x',a);rect.setAttribute('y',b);
      rect.setAttribute('width',Math.max(3,right-a));rect.setAttribute('height',Math.max(3,bottom-b));
      const signal=lights.buildings.get(d.id);
      const fill=signal?['#223e4c','#b17c34','#ffd679'][signal.level]:'#447178';
      rect.setAttribute('fill',signal?fill:d===focus?'#ffd18b':fill);
      rect.setAttribute('stroke',d===focus?'#fff':signal?.level?'#ffe887':'#a8d6d8');
      rect.setAttribute('stroke-width',d===focus?2:.7);
      if(signal){
        rect.dataset.lamp=signal.level;
        rect.dataset.building=d.id;
        if(signal.level===1)rect.setAttribute('stroke-dasharray','3 1.5');
        else rect.removeAttribute('stroke-dasharray');
      }
      if(!expanded)continue;
      const x=(Math.max(0,a)+Math.min(width,right))/2;
      const y=(Math.max(0,b)+Math.min(height,bottom))/2;
      names.push({d,label,leader,x,y,priority:d===focus?-1:Math.hypot(x-cx,y-cy)});
    }
    for(const {d,label,leader,x,y} of names.sort((a,b)=>a.priority-b.priority)){
      const half=d.name.length*(short?8:6.25);
      const mid=Math.min(width-half-4,Math.max(half+4,x));
      if(Math.abs(mid-x)>half*.6||y<11||y>height-10)continue;
      // Stagger adjacent shops instead of dropping the cinema label from
      // its shared block. A leader keeps an offset caption tied to its room.
      for(const [dx,dy] of [[0,0],[-5,0],[5,0],[0,-22],[0,22]]){
        const at=mid+dx,line=y+dy,zone=[at-half-2,line-10,at+half+2,line+10];
        if(zone[0]<1||zone[1]<1||zone[2]>width-1||zone[3]>height-1||collision(zone,taken))continue;
        if(dy)leader.setAttribute('d','M'+x+' '+y+'L'+at+' '+line);
        label.removeAttribute('display');label.setAttribute('x',at);label.setAttribute('y',line+4);
        taken.push(zone);break;
      }
    }
  }
  return {hide,show,readingStop,syncLookout,get expanded(){return expanded;}};
}

export function createSkyTags(viewer,refresh){
  const host=document.createElement('div');
  host.className='sky-tags';host.setAttribute('aria-hidden','true');
  viewer.append(host);
  const inset=vicinity(viewer,refresh);
  const tags=new Map();
  for(const d of new Set(bearings.map(([d])=>d))){
    const tag=document.createElement('span'),name=document.createElement('span');
    tag.className='sky-tag';tag.dataset.id=d.id;
    tag.style.setProperty('--badge',d.color);
    tag.innerHTML=emblem(d);
    name.textContent=d.name;tag.append(name);tag.hidden=true;host.append(tag);
    tags.set(d,tag);
  }
  // Use the free part of the top HUD row for a single compass reading.
  // Never put the hidden building's name on someone else's roof. Reuse
  // the existing badge, and leave the inset and the current stop alone.
  // When the next building is hidden, the top-row bearing is the only
  // cue. Show the direction and range quietly, never a name on a wall.
  let previous;
  function direction(place,eye,w,big,keep,limit,boxes,behind){
    const next=ahead(place,keep);
    if(!next)return;
    const {d,distance,label}=next;
    const y=w<680?8:15;
    const {left,space}=topSlot(w,y,boxes);
    if(space<32)return;
    const blocked=behind.has(d)||!!d.mount&&screened(eye,d,sites);
    const n=label.length*(big?16:w<680?13:14),tag=tags.get(d);
    const mode=!blocked&&space>=n+106?'wide':!blocked&&space>=n+46&&!big?'stack':space>=90?'range':'icon';
    const metres=String(Math.round(distance));
    if(keep.size>=limit)keep.delete([...keep].at(-1));
    keep.add(d);
    put(tag.lastElementChild,label);
    if(tag.dataset.bearing!==metres)tag.dataset.bearing=metres;
    if(tag.dataset.layout!==mode)tag.dataset.layout=mode;
    tag.removeAttribute('data-name');
    tag.toggleAttribute('data-obstructed',blocked);
    shade(tag,distance,blocked);
    tag.style.left=Math.round(left+space/2)+'px';
    tag.style.top=y+'px';
    return tag;
  }
  // A turn cue is pinned to the screen edge. Slide only that cue, never
  // a marker pointing at an object. Clear the translation on leaving.
  let shifted;
  function shiftCue(lead,dy=0){
    if(shifted&&(!dy||lead!==shifted)){
      shifted.style.translate='';
      shifted=null;
    }
    if(dy){
      shifted=lead;
      const value='0 '+dy+'px';
      if(lead.style.translate!==value)lead.style.translate=value;
    }
  }
  function hide(){
    shiftCue();
    if(!host.hidden)host.hidden=true;
    inset.hide();
  }
  function update(place,camera,project,hasModel,w,h,hideLabels=false,stop,readingBoard=false,cover=()=>0){
    const eye=camera.position,narrow=w<680,big=document.documentElement.hasAttribute('data-large-hud');
    const aim=viewer.querySelector('.lesson-trail:not([hidden])');
    const near=[],possible=[];
    const c=Math.cos(place.yaw),s=Math.sin(place.yaw);
    let closest,min=31;
    for(const d of sites){
      const dx=d.x-eye.x,dz=d.z-eye.z,distance=Math.hypot(dx,dz);
      if(distance>68)continue;
      near.push(d);
      if(distance<min){min=distance;closest=d;}
      if(distance<1.8||!hasModel(d.owner))continue;
      const y=pinHeight(d,eye);
      const at=projectPin(project,[d.x,y,d.z]);
      if(!at)continue;
      const tag=tags.get(d),px=Math.round(at.left*w),py=Math.round(at.top*h);
      const named=distance<(tag.hasAttribute('data-name')?17:15);
      // Use the angle from the walking direction, not horizontal pixels.
      // Otherwise the same corner picks another building on a wider phone.
      const offset=Math.atan2(Math.abs(dx*c-dz*s),-dx*s-dz*c);
      possible.push({d,tag,px,py,distance,roof:y,named,priority:distance+offset*31});
    }
    if(!near.length)return hide();
    possible.sort((a,b)=>a.priority-b.priority);
    const clear=possible.filter(item=>!screened(eye,item.d,near));
    const limit=narrow?4:7,keep=new Set(),behind=new Set();
    const used=[[0,0,w,big?111:narrow?99:109],[0,h-65,w,h]];
    // The inset remains tappable. Restore the street labels as soon
    // as the visitor steps away from a route board or its call button.
    if(inset.readingStop())hideLabels=true;
    const entrance=arrivalFocus(place);
    if(readingBoard&&!entrance)hideLabels=true;
    if(host.hidden!==hideLabels)host.hidden=hideLabels;
    const sign=frontPanel(place)||(lookoutAt(place)==='police-station'?policeFace:entrance&&entranceFaces.get(entrance.id));
    const workshop=!sign&&!place.flying&&workshopFace(eye);
    const shelter=!place.flying&&!sign&&!workshop&&shelterFace(eye);
    const gate=gateRect(sign||workshop?.corners||shelter?.corners,project,w,h);
    const lead=viewer.querySelector('.trail-pin:not([hidden])');
    let dy=0;
    if(lead){
      const {offsetLeft:x,offsetTop:y}=lead;
      if(workshop&&gate&&lead.hasAttribute('data-edge')&&collision([x-67,y-32,x+67,y],[gate])){
        const below=Math.ceil(gate[3]+34);
        const above=Math.floor(gate[1]-2);
        if(below<h-176)dy=below-y;
        else if(above>used[0][3]+32)dy=above-y;
      }
      used.push([x-67,y+dy-40,x+67,y+dy+14]);
    }
    shiftCue(lead,dy);
    if(gate)used.push(gate);
    // Reserve individual faces, not the whole space between the rows.
    const field=!place.flying&&farm.within(eye.x,eye.z,farm.approach,3);
    const panels=field?fieldPanels:
      !place.flying&&(eye.x-deckPlate.x)**2+(eye.z-deckPlate.z)**2<17**2&&deckPanels;
    let insetGate=gate;
    if(panels){
      for(const corners of panels){
        const panel=gateRect(corners,project,w,h);
        if(!panel)continue;
        used.push(panel);
        // The inset is anchored on the right. Use the rightmost visible
        // row as its rail, including after a turn towards the next aisle.
        if(field&&(!insetGate||panel[2]>insetGate[2]))insetGate=panel;
      }
    }
    if(aim){
      inset.hide();
      used.push([0,h-173,narrow?w-96:333,h]);
    }else{
      const focus=(gate&&workshop?.focus)||entrance||(clear[0]?.distance<45?clear[0].d:closest);
      inset.show(place,focus,w,h,used,insetGate,!!workshop,stop);
    }
    // Hiding the floating labels must not disable the navigation inset.
    // A nearby instrument needs an unobstructed reading surface. At
    // the outdoor entrance itself the compass can still use the HUD.
    if(hideLabels)return;
    // The current station or touch controls can move the inset away from
    // its nominal corner. Measure after applying the current map layout.
    const buttons=hudRects(viewer,'#nearby-map');
    used.push(...buttons);
    for(const {d,tag,px,py,roof,named,distance} of readingBoard?[]:clear){
      if(keep.size>=limit)break;
      // The faceplate is readable here. Leave the inset and guide intact.
      if(field&&d.id==='garden'&&farm.local(eye.x,eye.z)[1]>frontSign[2]&&Math.cos(place.yaw-farm.heading)>.5)continue;
      if(d===entrance&&['school','library','shopping-centre','police-station'].includes(d.id)&&
        document.documentElement.hasAttribute('data-island-simple'))continue;
      if(aim?.dataset.goal===d.id&&lead?.textContent===d.name)continue;
      const r=narrow?15:17,fs=big?16:narrow?13:14;
      // Slide a badge along its roofline when the inset or a nearer label
      // obstructs it. Never shift one onto the next building.
      const side=projectPin(project,[d.x+c,roof,d.z-s]);
      const room=side?Math.min(72,Math.round(Math.abs(side.left*w-px)*d.mount[4]*.4)):0;
      let chosen;
      for(const name of named?[true,false]:[false]){
        const half=r+(name?d.name.length*fs*.5+8:0)+4;
        const x=Math.min(w-half-6,Math.max(half+6,px));
        const y=Math.max(py,used[0][3]+2*r+19);
        if(Math.abs(x-px)>room||y-py>32)continue;
        for(const a of [x,x-room,x+room]){
          const zone=[a-half,y-2*r-18,a+half,y+1];
          if(zone[0]<6||zone[2]>w-6||Math.abs(a-px)>room||collision(zone,used))continue;
          chosen={a,y,name,zone};break;
        }
        if(chosen)break;
      }
      if(!chosen)continue;
      // The outlines above know roofs, not trees, decks, gantries or a
      // passing bus. Check the patch of the picture the tag will cover.
      const {zone:[l,t,right]}=chosen,fade=cover(d,[l+4,t+6,right-4,chosen.y],roof);
      // Leave the space and the bearing in the top row to what can be seen.
      if(fade>.9){behind.add(d);continue;}
      used.push(chosen.zone);
      keep.add(d);
      tag.style.left=chosen.a+'px';tag.style.top=chosen.y+'px';
      tag.toggleAttribute('data-name',chosen.name);
      shade(tag,distance,false,fade);
    }
    const compass=!aim&&!lead&&!inset.expanded&&direction(place,eye,w,big,keep,limit,buttons,behind);
    if(previous&&previous!==compass){
      put(previous.lastElementChild,buildingById.get(previous.dataset.id).name);
      delete previous.dataset.bearing;
      delete previous.dataset.layout;
      delete previous.dataset.obstructed;
    }
    previous=compass;
    for(const [d,tag] of tags)if(tag.hidden===keep.has(d))tag.hidden=!tag.hidden;
  }
  return {update,hide,syncLookout:inset.syncLookout};
}
