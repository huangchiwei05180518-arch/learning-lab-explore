// Pure local geometry. No renderer, live visitor, window or Three dependency.
// A bay replaces part of the outer wall with a partition and a walk-through
// opening. Both render resolutions, the nav mesh and the roof use that cut.
import {clinicPlan,gardenPaths} from '../health-plan.js';
import {planServices} from './care-plan.js';
import {hospitalAreas} from './hospital-areas.js';

export function planHospital([main,...extra]){
  const wall=.2, r=main.width/2,l=-r,f=main.front,n=f-main.depth;
  const entry=main.entrance/2,inner=f-main.recess,outer=inner+main.vestibule;
  const hall={...main,bounds:[l,r,n,f],bands:3};
  const panels=[],openings=[],partitions=[],upperWalls=[],used=new Set([main.id]);
  const join=f-3.36,depth=2.10;
  const bays={
    front:{bounds:[l-wall-depth,l-wall,join,f-.144],axis:f-1.58},
    rear:{bounds:[l-wall-depth,l-wall,n,join-wall],axis:n+2.501}
  };
  const traits={
    ward:{cap:6.415,bands:4,accent:0x0a9080,caption:'走進病房單元',note:'床邊留有移位空間，家屬和護理人員可以從側面靠近。'},
    theatre:{cap:5.148,bands:2,accent:0x277496,caption:'走進手術室',note:'多盞燈從不同方向照向同一位置，減少手部遮擋產生的陰影。'}
  };
  const rooms=extra.map(unit=>{
    const {id,kind,bay}=unit,slot=bays[bay];
    if(!id||used.has(id)||!Object.hasOwn(traits,kind)||!slot||slot.used)
      throw new Error('Invalid or occupied hospital bay '+id+' / '+bay);
    slot.used=true;
    used.add(id);
    const [a,b,c,d]=slot.bounds,axis=slot.axis;
    // The bed/table runs along the outside wall. Its visitor looks across
    // the open aisle, clear of both the equipment and the doorway.
    const center=(c+d)/2;
    const frame=[a+.566,.108,center,Math.PI/2];
    const door={x:l-wall/2,z:axis,half:.559};
    const via=[[l+.426,axis],[b-.35,axis],[b-.35,center]];
    const spec=traits[kind];
    return {...unit,...spec,bounds:slot.bounds,frame,door,via,
      caption:spec.caption+'（'+(bay==='front'?'前翼':'後翼')+'）'};
  });
  const services=main.services&&!rooms.length?planServices(hall,wall):null;
  const zones=[hall,...rooms];
  if(services)zones.push(services.precinct);
  const panel=(zone,bounds,side)=>panels.push({zone,bounds,side});
  const portico=[-1,1].map(d=>[d*(r-.374),main.canopy-.524]);
  const lock=[-entry,entry,Math.min(f,inner),outer+.001];
  // Front with one main entrance, return walls, rear wall and privacy screens.
  for(const [a,b] of [[l,-entry],[entry,r]])panel(hall,[a,b,f,f+wall],'south');
  panel(hall,[r,r+wall,n-wall,f+wall],'east');
  const garden=clinicPlan(n,wall);
  let gardenDoor;
  if(garden.gallery){
    const {gap,rear,room}=garden.gallery;
    const [a,b,c,d]=room.bounds;
    const outer=-rear+wall*.5,inner=outer+main.vestibule;
    gardenDoor={gap,inner,outer,mid:(inner+outer)/2};
    zones.push(room);
    // One open passage from the main torso to the interactive bays.
    // Leave no independent glazed case or outdoor doorway here.
    const arch=1.031;
    for(const [x,y] of [[l,-arch],[arch,r]])partitions.push([x,y,d,n]);
    upperWalls.push([l,r,d,n,hall.cap]);
    if(b>r)panel(room,[r,b,d,n],'south');
    panel(room,[a-wall,a,c-wall,d],'west');
    panel(room,[b,b+wall,c-wall,d],'east');
    for(const [x,y] of [[a,-gap],[gap,b]])panel(room,[x,y,c-wall,c],'north');
    for(const side of [-1,1]){
      const t=side*(gap+.064);
      partitions.push([t-.064,t+.064,outer-.085,inner+.116]);
    }
  }else panel(hall,[l,r,n-wall,n],'north');
  for(const x of [-1.106,1.106])partitions.push([x-.075,x+.075,n,n+main.screen]);
  for(const d of [-1,1]){
    const x=d*(entry+.066);
    partitions.push([x-.066,x+.066,inner-.104,outer+.106]);
  }
  let cursor=n-wall;
  for(const room of rooms.slice().sort((a,b)=>a.door.z-b.door.z)){
    const [a,b,c,d]=room.bounds,{z,half}=room.door;
    if(cursor<c)panel(hall,[l-wall,l,cursor,c],'west');
    partitions.push([l-wall,l,c,z-half],[l-wall,l,z+half,d]);
    openings.push(room.door);
    cursor=d;
    // Close the exposed step above the lower roof as well as the floor
    // below. A shared parapet belongs to the taller of the two wings.
    upperWalls.push([l-wall,l,c-wall,d+wall,Math.max(room.cap,hall.cap)]);
    const paired=room.bay==='front'&&bays.rear.used;
    panel(room,[a-wall,a,paired?c:c-wall,d+wall],'west');
    // Adjacent modules share a single fire wall, with no exterior windows.
    if(paired){
      partitions.push([a,b,c-wall,c]);
      upperWalls.push([a,b,c-wall,c,Math.max(...rooms.map(r=>r.cap))]);
    }else panel(room,[a,b,c-wall,c],'north');
    if(room.bay!=='rear'||!bays.front.used)panel(room,[a,b,d,d+wall],'south');
  }
  if(services){
    panels.push(...services.panels);
    partitions.push(...services.partitions);
    upperWalls.push(services.upper);
  }else if(cursor<f+wall)panel(hall,[l-wall,l,cursor,f+wall],'west');
  const west=rooms.length?l-wall-depth:l;
  const envelope=[west,r,n,f];
  const roof=Math.max(...zones.map(z=>z.cap))+.178;
  const roofs=zones.map(({bounds:[a,b,c,d],cap})=>[a-.36,b+.36,c-.36,d+.36,cap+.178])
    .sort((a,b)=>b[4]-a[4]);
  const site={
    footprint:[west-.369,r+.369,n-.386,main.canopy],
    approach:[west-.705,r+.707,n-.523,6.141],
    enclosure:envelope,front:f,door:[-entry,entry],roof,roofs,
    openings:[[-entry,.15,inner,entry,2.636,outer+.07]],
    entrances:{hospital:[0,4.739,0,.34]}
  };
  if(gardenDoor){
    const {gallery,wingRoof}=garden,base=site.footprint;
    const {gap,outer,inner}=gardenDoor;
    const edge=Math.max(base[1],garden.zones[0][1]);
    Object.assign(site,{
      gallery,base,wingRoof,eaves:base,zones:[base,...garden.zones],
      footprint:[base[0],edge,-gallery.back,base[3]],
      approach:[site.approach[0],edge+.338,-gallery.back,site.approach[3]]
    });
    site.openings.push([-gap,0,outer-.21,gap,2.395,inner+.12]);
  }
  if(services){
    // Loading, doors, altitude and collision use the actual L shape. Do
    // not fill the garden or the stadium crossing with an invisible roof.
    const {street,door:{axis,gap}}=services;
    site.eaves??=site.footprint;
    site.zones=[...(site.zones||[site.footprint]),street];
    site.annexes=[street,services.apron];
    site.wingRoof=[[...street,roof],...(site.wingRoof||[])];
    site.openings.push([axis-gap,.15,inner,axis+gap,2.636,outer+.07]);
    site.services=services;
  }
  const walls=[...panels.map(p=>p.bounds),...partitions];
  const within=(x,z,[a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d;
  const space=(x,z)=>zones.find(room=>within(x,z,room.bounds))||
    gardenDoor&&z>=n-wall&&z<=n&&Math.abs(x)<1.031&&garden.gallery.room||
    services&&x>=l-wall&&x<=l&&services.doors.some(d=>Math.abs(z-d.z)<d.half)&&services.precinct||
    rooms.find(({door})=>x>=l-wall&&x<=l&&Math.abs(z-door.z)<door.half);
  // The sports ground stops before the enlarged western bounds. Span
  // that clearance strip, even if only the southern ward was fitted.
  const paths=gardenPaths.map(([a,b,c,d])=>[
    a<0?Math.min(a,site.footprint[0]-2*wall):a,
    b>0?Math.max(b,site.footprint[1]+2*wall):b,c,d
  ]);
  if(services){
    const [a,,c,d]=services.street;
    paths.push(services.paving,[a-.97,a+.26,c,d-.029],[a-.97,l,c-.88,c+.12]);
  }
  const via=[...(services?.via||[]),[0,1.913],[0,.546],[0,-.901],[-1.636,-.728],[-1.579,-2.281],[-1.607,-3.687],
    [-3.021,-3.893],[-4.714,-3.723],[-4.721,-1.608],[0,-3.873],[1.588,-3.841],
    [3.036,-4.038],[1.535,-1.288],[1.532,-.742],[3.457,-.632]];
  return {site,paths,via,services,gardenDoor,wall,hall,zones,rooms,panels,walls,partitions,upperWalls,portico,openings,space,
    lock,inner,outer,mid:(inner+outer)/2,entry};
}
export const hospitalPlan=planHospital(hospitalAreas);
