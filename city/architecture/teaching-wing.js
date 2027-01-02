// A public cross-street and garden sit between two active workshops and
// the island's southern courtyard. Only circulation crosses the street.
// The two display aisles grow behind the workshops, outside that courtyard.
import {rainGarden,inGarden,inBox,rainAddress} from './rain-plan.js';
const half=2.35,lip=.155,gate=.846;
const within=([l,r,n,f],x,z,p=0)=>x>=l-p&&x<=r+p&&z>=n-p&&z<=f+p;
export function workshopBack(mounts,rim){
  if(!mounts.length)throw Error('A workshop needs equipment');
  return Math.round((Math.max(...mounts.map(m=>m[1]))+rim)*1e6)/1e6;
}
// Shared by the workshops and the hospital, in an aisle's own frame.
// Local +Z is the direction in which the collection extends.
export function exhibitHall(works,x,front,side){
  if(!works.length)return null;
  const inside=half-lip,l=x-half,r=x+half;
  const items=[],props=[],ids=new Set();
  let pos=front+lip;
  for(const work of works){
    const {id,size:[w,d,h],name,note}=work;
    if(!id||ids.has(id)||!name||!note||![w,d,h].every(t=>Number.isFinite(t)&&t>0)
      ||d>1.39||h>1.68)throw Error('Invalid workshop exhibit '+id);
    ids.add(id);
    const width=Math.max(w,1.567),span=width+.645;
    const z=pos+span/2,cx=x+side*(inside-.131-d/2);
    const base=[cx-d/2-.086,cx+d/2+.086,z-width/2-.091,z+width/2+.091];
    const beams=Math.ceil(span/1.72);
    const lights=Array.from({length:beams},(_,i)=>pos+span*(i+.5)/beams);
    // Taller models hide text against the back wall. Suspend a shorter
    // placard above the front lip, within the case footprint.
    const high=h>1.46;
    items.push({work,width,at:pos,end:pos+span,z,x:cx,lights,base,high,
      plate:high?[cx-side*(d/2+.031),2.751,z]:[cx+side*(d/2-.087),2.649,z],
      view:[x-side*1.248,z,-side*Math.PI/2,-.091]});
    props.push(base);pos+=span;
  }
  const end=pos,back=end+lip;
  const orchard=[x-2.25,x+2.25,back+.923,back+2.33];
  props.push(orchard);
  const walls=[[l,l+lip,front,back],[r-lip,r,front,back],
    [l,x-gate,front,front+lip],[x+gate,r,front,front+lip],[l,r,end,back]];
  const hall=[l,r,front,back];
  return {x,side,front,gate,half,inside,lip,items,walls,props,orchard,hall,end,back,
    title:[x,2.81,front+lip/2-.668]};
}
// The same bays as a working room instead of a display. Only furniture is
// added: low pieces below the windows, which take their place in the plan
// (bay is an index). See workroom.js for the walls, tags and equipment.
export function workRoom(works,x,front,side,furniture=[]){
  const row=exhibitHall(works,x,front,side);
  if(!row)return null;
  const fittings=furniture.filter(f=>row.items[f.bay]).map(f=>{
    const u=x-side*(row.inside-.03-f.depth/2),z=row.items[f.bay].z;
    return {...f,x:u,z,base:[u-f.depth/2,u+f.depth/2,z-f.width/2,z+f.width/2]};
  });
  // No boards above or below the equipment. Each piece carries its own tag.
  const items=row.items.map(({plate,high,...item})=>item);
  return {...row,items,fittings,props:[...row.props,...fittings.map(f=>f.base)],workroom:true};
}
// A visitor who walks up to a stop and faces it reads the same sentence as
// the guide gives on arrival, also from the middle of the aisle. Returns
// the name of the stop.
export function standingAt(stops,{x,z,yaw=0,elevation=0},range=1.35){
  let name='',best=range;
  for(const [label,u,v,facing,,h=0] of stops){
    const d=Math.hypot(x-u,z-v);
    if(d<best&&Math.abs(h-elevation)<.05&&Math.cos(yaw-facing)>.8){best=d;name=label;}
  }
  return name;
}
export function teachingWing(id,works,rear){
  if(!works.length)return null;
  const grid=id==='grid',side=grid?1:-1;
  const x=grid?14.29:-14.45,door=grid?3.56:-8,gap=grid?.608:.773;
  const room=exhibitHall(works,x,rear+3.81,side);
  const {front,hall:[l,r]}=room;
  // A second public approach across the street from the camp. A moving
  // display takes its door, jambs and approach with it. No other collection
  // (including the clean room) acquires an opening.
  const bay=grid&&room.items.find(t=>t.work.id==='court');
  if(bay){
    const {z}=bay,g=Math.min(.96,(bay.end-bay.at)/2-.265);
    const lo=z-g,hi=z+g;
    room.walls.splice(0,1,[l,l+lip,front,lo],[l,l+lip,hi,room.back]);
    room.sideDoor={x:l,z,g,lo,hi,lane:[l-3.98,l+lip,z-1.32,z+1.32],
      entry:[l-3.61,z,-Math.PI/2,.12],plate:[l-.303,2.757,z,1.69,.382,true]};
  }
  const terrace=[Math.min(door-1.208,l),Math.max(door+1.208,r),rear,front];
  const aisle=rear+1.594,flags=grid?rainAddress.name:'潔淨展廊';
  // Keep the pedestrian crossing clear, also at the two lateral ends.
  const posts=[terrace[0]+.197,terrace[1]-.197,...(grid?[6.28,10.68]:[-10.912])];
  const supports=posts.map(u=>[u-.086,u+.086,front-.362,front-.194]);
  const beds=(grid?[[5.747,7.392],[9.438,11.264],[2.582,3.961]]:[[-11.401,-9.682],[-8.748,-7.491]])
    .map(([a,b])=>[a,b,front-.811,front-.037]);
  const furniture=[...supports,...beds];
  if(bay){
    // Open the facing wall in the same bay. Move the small switchback
    // study to the lower landing, where the full-size path starts.
    const a=room.garden=rainGarden(room,bay,aisle);
    const {lo,hi}=a.door;
    room.walls.splice(2,1,[r-lip,r,front,lo],[r-lip,r,hi,room.back]);
    room.props.splice(room.props.indexOf(bay.base),1);
    bay.landing=true;
    bay.base=a.mini;
    bay.plate=[r-.214,2.706,bay.z];
  }
  const finalLabel=grid?'走到綠坡展廊後窗':'走到潔淨展廊後窗';
  const roof=grid?4.285:4.081;
  return {...room,grid,door,gap,rear,aisle,flags,terrace,posts,beds,furniture,finalLabel,roof};
}
// The lettered faces are shared by the mesh and the map overlay.
export const galleryTitle=e=>[...e.title,1.674,.422];
export function teachingSigns({footprint:[l,r,n],extension:e}){
  const signs=[[(l+r)/2,2.861,n-.401,2.134,.413]];
  if(e)signs.push(galleryTitle(e),[e.door,2.623,e.rear+.087,2*e.gap+.071,.328]);
  if(e?.sideDoor)signs.push(e.sideDoor.plate);
  return signs;
}
export function teachingPlan(footprint,extension,wafer){
  const [l,r,n]=footprint,mid=(l+r)/2;
  // The broad metal lip, narrow entrance shade and wafer disc project
  // by different amounts. Keep the public street open beyond them.
  const wingRoof=[
    [l-.16,r+.16,n-.652,n,3.68],
    [mid-1.962,mid+1.962,n-1.104,n,3.58]
  ];
  if(wafer)wingRoof.unshift([mid-1.23,mid+1.23,n-.65,n,6.217]);
  if(!extension)return {eaves:footprint,wingRoof};
  const {hall,terrace,roof,door,gap,rear,orchard,garden}=extension;
  const cap=([a,b,c,d],pad,top)=>[a-pad,b+pad,c-pad,d+pad,top];
  wingRoof.push(cap(hall,.292,roof),cap(terrace,.142,3.846),cap(orchard,.167,3.764));
  if(extension.sideDoor){
    const {x,lo,hi}=extension.sideDoor;
    wingRoof.push([x-.546,x,lo-.292,hi+.292,3.219]);
  }
  const zones=[footprint,terrace,hall];
  if(garden){
    zones.push(garden.yard,garden.mini);
    wingRoof.push(...garden.roofs);
  }
  return {extension,zones,eaves:footprint,wingRoof,
    rearOpening:[door-gap,0,rear-.24,door+gap,2.514,rear+.113]};
}
export function sideEntry(e,x,z){
  return !!e?.sideDoor&&within(e.sideDoor.lane,x,z);
}
export function teachingNear(e,x,z){
  return !!e&&(within(e.hall,x,z)||within(e.terrace,x,z)||sideEntry(e,x,z)||inGarden(e.garden,x,z));
}
export function teachingInterior(e,x,z){
  if(!e)return false;
  // Keep the east threshold in the gallery until the ramp takes over.
  const a=e.garden;
  return (Math.abs(x-e.x)<e.inside&&z>e.front+.062&&z<e.end)||
    !!a&&x>=a.x-e.lip-.02&&x<a.x&&Math.abs(z-a.z)<a.g-.115;
}
export function teachingAccess(e,x,z){
  const {hall,terrace,front,gate,door,gap,rear}=e;
  if(z<rear-.34)return null;
  if(e.garden){
    const a=e.garden;
    if(a.guards.some(b=>inBox(b,x,z,.132)))return false;
    if(x>=a.x-e.lip-.02&&x<a.x+.162&&Math.abs(z-a.z)<a.g-.115)return true;
    if(inBox(a.yard,x,z)&&x>a.x+.143)return true;
  }
  if(within(e.orchard,x,z,.124))return false;
  if(z<rear+.162&&Math.abs(x-door)<gap+.121)
    return Math.abs(x-door)<gap-.105;
  if(within(hall,x,z,.143)){
    if(e.walls.some(b=>within(b,x,z,.115))||e.props.some(b=>within(b,x,z,.11)))return false;
    if(sideEntry(e,x,z)&&Math.abs(z-e.sideDoor.z)<e.sideDoor.g-.115)return true;
    if(z<front+e.lip&&Math.abs(x-e.x)<gate-.114)return true;
    if(teachingInterior(e,x,z))return true;
  }
  if(within(terrace,x,z)){
    if(e.furniture.some(b=>within(b,x,z,.124)))return false;
    if(z<=rear+.114)return null;
    return true;
  }
  return null;
}
export function galleryStops(guide){
  // Arrival notes are keyed by the visible action. Reserve the simulator
  // actions first, even when a later exhibit reuses the same title.
  const stops=[],observations=new Map(guide.observations);
  const labels=new Set(guide.stops.map(([label])=>label));
  function stop(label,note,...point){
    let action=label;
    for(let i=2;labels.has(action);i++)action=label+'（'+i+'）';
    labels.add(action);
    stops.push([action,...point]);
    observations.set(action,note);
  }
  return {stops,observations,stop};
}
export function withWing(site,guide){
  const e=site.extension;
  if(!e)return site.route(guide);
  const {door,x,rear,aisle,end,side,flags,grid,items,finalLabel}=e;
  const {stops,observations,stop}=galleryStops(guide);
  const via=[[door,rear-1.281],[door,rear-.45],[door,rear+.531],[door,aisle],
    [x,aisle],[x,e.front-.67],[x,e.front+.467],...items.map(o=>[x,o.z])];
  if(e.sideDoor){
    const {x,z}=e.sideDoor;
    via.push([x-.38,z],[x+.42,z],[items[0].view[0],z]);
    if(e.garden)via.push(...e.garden.via,...e.garden.benches.map(t=>t.slice(2,4)));
  }
  // A machine in the centre of the clean workshop splits the approach.
  if(!grid)via.push([door+1.318,rear-1.161],[door-1.318,rear-1.161]);
  stop('穿過後門到廊下','穿過有頂步道，留意展廊入口的顏色。',door,aisle,-side*Math.PI/2,.024);
  stop('前往'+flags,grid?'屋頂模型和眼前的步道，都把斜坡變成休息地。':'透過琥珀色玻璃找出工作區和通道的分界。',x,aisle,Math.PI,.246);
  for(const {work,view} of items)stop('看'+work.name,work.note,...view);
  stop(finalLabel,'走道止於後窗，轉身沿地面色帶回到正門。',x,end-2.127,Math.PI,.166);
  stop('循色帶回到廊下','穿過休息廊就可從原門返回操作區。',x,aisle,side*Math.PI/2,.016);
  stop('走回教學區後門','由原來的後門進入，循地面箭頭回街上。',door,aisle,0,.117);
  // A visitor arriving on the public crossing or at the west door starts
  // at the first case, not at equipment behind another door. Preserve
  // guided progress and all the factory's own equipment checks.
  const firstCase=guide.stops.length;
  function freeStep(place,step,guided){
    if(!guided){
      const {x,z}=site.locate(place);
      const porch=Math.abs(x-e.x)<e.gate+.256&&z>e.aisle-.51&&z<=e.front+e.lip;
      if(porch||sideEntry(e,x,z)||teachingInterior(e,x,z)||inGarden(e.garden,x,z))return firstCase;
      if(step===firstCase)step=0;
    }
    return guide.freeStep?.(place,step,guided)??step;
  }
  // The first actual stop and its observation still belong to the
  // section model. Name the door before the pedestrian has crossed it.
  const entranceLabel=e.sideDoor&&((place,step)=>{
    if(step!==firstCase)return;
    const {x,z}=site.locate(place);
    if(sideEntry(e,x,z)&&x<e.sideDoor.x)return '進'+flags;
  });
  // A pedestrian at the main door may also choose the gallery. Use the
  // existing landing, even if the equipment before it changes order.
  const roofStep=e.garden?firstCase+items.findIndex(t=>t.landing):undefined;
  return site.route({...guide,freeStep,entranceLabel,roofStep,observations,near:p=>guide.near(p)||teachingNear(e,p.x,p.z),
    via:[...guide.via,...via],stops:[...guide.stops.slice(0,-2),...stops,...guide.stops.slice(-2)]});
}
