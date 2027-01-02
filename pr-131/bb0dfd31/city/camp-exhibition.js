import {gridHall,waferLab} from './architecture/sites.js';
import {planPost,spans} from './architecture/camp-post.js';
import {campCollection} from './architecture/camp-collection.js';

// Civilian reuse of a fictional site. Local z increases away from the courtyard.
export const campOrigin=67, campEntry=[1,58.5,Math.PI,.269];
export const campRoomCopy={
  'post-gate':{label:'軍營・營門哨所',help:'在窗邊核對報到證，再沿中庭中央的金色線往營舍。'},
  'post-bunks':{label:'軍營・營舍',help:'床位之間是通道。向衣櫃領物，從原門回操場。'},
  'post-office':{label:'軍營・指揮所',help:'到交班桌核對歸還單。西門回操場，南門通往警戒棚。'},
  'post-watch':{label:'軍營・警戒棚',help:'防空陣地值勤。留意亮起的值勤燈，再穿過對面的南門交班。'},
  'post-track':{label:'軍營・訓練場',help:'站在起跑線前，面向腳印。彩色跑道外側是防空陣地的警戒棚。'},
  'post-yard':{label:'軍營・操場',help:'西側是營舍，東側是指揮所。從集合線朝訓練場走。'},
  'post-walk':{label:'軍營・值勤步道',help:'沿金色線回到休息棚，穿過兩間展室之間的步道回營門。'},
  'camp-history':{label:'軍營・場地轉型展室',help:'從舊庫房、修復桁架走到開放廣場，觀察建築如何轉作公共空間。這是虛構的教學示意。'},
  'camp-public':{label:'軍營・公共空間展室',help:'看看座椅和桌子怎麼讓出走道，再從同一道門回中庭。這是虛構的教學示意。'}
};
const halls=[
  {id:'camp-history',name:'場地轉型',x:-5.77,side:-1,accent:0x176565,ink:'#174e50'},
  {id:'camp-public',name:'公共空間',x:7.77,side:1,accent:0xad5035,ink:'#832f20'}
];
const half=3.775,front=.84,lip=.2,gate=.7,inside=half-lip;
export const courtPosts=[[-2.027,-6.22,.202],[2.027,-6.22,.202],[-1.74,-2.65,.115],[1.74,4.8,.115]];
// The meshes and the takeoff checks share the footprints of the overhead
// surfaces. In between, leave the open courtyard clear for flight.
export const courtTrees=[[-8.6,-5.1,1.7],[-6.4,-6.4,2.1],[8.6,-5.2,2],[6,-6.5,1.5]];
export const covers={
  gate:{z:-6.24,offset:1.296,width:2.67,depth:.642},
  shelter:{z:12,width:4.971,depth:3.23},
  pointer:{z:4.151,offset:1.102,width:2.184,depth:.136,header:2.747},
  porch:{z:front+lip/2-.359,width:3.106,depth:.841}
};
function overhead(x,z,c){
  return Math.abs(x)<c.width/2+.16&&Math.abs(z-c.z)<c.depth/2+.16;
}
const blocked=(x,z,[l,r,n,f],p=.13)=>x>=l-p&&x<=r+p&&z>=n-p&&z<=f+p;
const roomZone=(room,x,z)=>Math.abs(x)<inside&&z>=front+lip&&z<room.end;

export function planCamp(data){
  const names=new Set(),rooms=[];
  if(data.some(d=>!halls.some(h=>h.id===d.room)))throw Error('Unknown exhibition room');
  for(const hall of halls){
    const items=[],props=[];
    let at=front+lip;
    for(const work of data){
      if(work.room!==hall.id)continue;
      const {id,title,note,size}=work;
      const [width,depth,height]=size;
      if(!id||names.has(id)||!title||!note||![width,depth,height].every(n=>n>0&&Number.isFinite(n))
        ||depth>1.89||height>1.81)throw Error('Invalid model '+id);
      names.add(id);
      // The model, plinth rim and a clear reveal determine the entire run.
      const span=Math.max(width,1.49)+.72,z=at+span/2,end=at+span;
      const x=hall.side*(inside-.196-depth/2);
      const slab=[x-depth/2-.106,x+depth/2+.106,z-width/2-.11,z+width/2+.11];
      const seat=work.seat?[-hall.side*2.995-.369,-hall.side*2.995+.369,at+.457,end-.457]:null;
      const lamps=Math.ceil(span/1.83);
      const lights=Array.from({length:lamps},(_,k)=>at+span*(k+.5)/lamps);
      const item={work,x,z,at,end,slab,seat,lights,label:[x+hall.side*(depth/2-.067),2.556,z],
        view:[hall.x-hall.side*.695,campOrigin+z,-hall.side*Math.PI/2,-.089]};
      items.push(item);
      props.push(slab);
      if(seat)props.push(seat);
      at=end;
    }
    if(!items.length)continue;
    const back=at+lip;
    const garden=[[-1.813,back+1.622,2.56],[.364,back+2.375,3.48],[2.537,back+1.712,2.163]];
    props.push([-3.346,3.346,back+.871,back+3.224]);

    const walls=[[-half,-inside,front,back],[inside,half,front,back],[-half,half,at,back],
      [-half,-gate,front,front+lip],[gate,half,front,front+lip]];
    rooms.push({...hall,garden,front,back,end:at,gate,half,lip,inside,items,walls,props,
      entrance:[hall.x,campOrigin-1.91,Math.PI,.411],
      bounds:[hall.x-half,hall.x+half,campOrigin+front,campOrigin+back]});
  }
  return rooms;
}
export const campRooms=planCamp(campCollection);
const neighbours=[gridHall,waferLab].flatMap(site=>{
  const e=site.extension;
  return e?[site.bounds(e.hall),site.bounds(e.orchard)]:[];
});
export const post=planPost(campRooms,campOrigin,neighbours);
export const campAir=(x,z)=>spans(post.bounds,x,z)||Math.abs(x-1)<=2.32&&z>=campOrigin+13.38&&z<=post.top;
export const campAirspace=(x,z)=>campAir(x,z)||(Math.abs(x-1)<10.66&&z>58&&z<=campOrigin+13.5);
export const atPost=(x,z)=>post.inside(x,z)||post.area(x,z)||(z>=campOrigin+10&&z<=post.top&&Math.abs(x-1)<2.55?'post-walk':'');
export function campIndoorAt(x,z){
  return post.inside(x,z)||campRooms.find(room=>roomZone(room,x-room.x,z-campOrigin))?.id||'';
}
function roomsSign(x,z){
  return campRooms.some(r=>Math.abs(x-1-r.side*covers.pointer.offset)<.244&&Math.abs(z-covers.pointer.z)<.244);
}
export function campWalkDecision(x,z){
  const duty=post.walk(x,z);
  if(duty!==null)return duty;
  const q=z-campOrigin;
  if(q< -10||Math.abs(x-1)>12)return null;
  for(const [u,v,r] of courtPosts)if(Math.abs(x-1-u)<r+.148&&Math.abs(q-v)<r+.148)return false;
  if(roomsSign(x,q))return false;
  if(q< -4&&courtTrees.some(([u,v,h])=>(x-1-u)**2+(q-v)**2<(.32*h+.14)**2))return false;
  for(const room of campRooms){
    const u=x-room.x;
    if(Math.abs(u)>half+.15||q<front-.61||q>room.back+3.38)continue;
    if(room.walls.some(r=>blocked(u,q,r))||room.props.some(r=>blocked(u,q,r)))return false;
    if(roomZone(room,u,q))return true;
    if(Math.abs(u)<gate-.13&&q<front+lip&&q>=front-.60)return true;
  }
  return null;
}
// Distance to a public building, independent of where its final wall ends.
// Keep deep galleries resident without claiming neighbouring map districts.
export function campDistance(x,z){
  let d=Math.hypot(x-1,z-campOrigin);
  for(const {bounds:[l,r,n,f]} of campRooms){
    d=Math.min(d,Math.hypot(Math.max(0,l-x,x-r),Math.max(0,n-z,z-f)));
  }
  return d;
}
export function campRoof(x,z){
  const shade=post.roof(x,z);
  if(shade)return shade;
  const q=z-campOrigin,u=Math.abs(x-1);
  if(q< -7||u>11)return 0;
  if(q< -4){
    for(const [cx,cz,h] of courtTrees)
      if(Math.hypot(x-1-cx,q-cz)<.36*h+.23)return 1.17*h+.03;
  }
  if(overhead(u-covers.gate.offset,q,covers.gate))return 3.44;
  if(overhead(u,q,covers.shelter))return 2.7;
  for(const room of campRooms){
    if(blocked(x,z,room.bounds,.39)||overhead(x-room.x,q,covers.porch))return 4.94;
    if(overhead(x-1-room.side*covers.pointer.offset,q,covers.pointer))return covers.pointer.header+.47;
  }
  return 0;
}
export function onCampWalk({x,z,elevation},rooms=campRooms){
  return !elevation&&((Math.abs(x-1)<8.35&&z>57.97&&z<67.851)
    ||rooms.some(room=>blocked(x,z,room.bounds,.018)));
}
export function campGuide(rooms){
  const via=[[1,60.79],[1,66.24]],stops=[],observations=new Map();
  function add(label,note,...point){
    // A new work can share a title with an existing one. The route uses
    // its displayed action to look up the note, so keep those keys unique.
    let action=label;
    for(let i=2;observations.has(action);i++)action=label+'（'+i+'）';
    stops.push([action,...point]);observations.set(action,note);
  }
  add('走到展室中庭','沿著兩色地磚找展室入口。',1,66.24,Math.PI,.093);
  for(const room of rooms){
    const {x,items,name,end,entrance}=room;
    via.push([x,66.24],[x,67.513],[x,68.56]);
    add('到'+name+'展室','大跨屋架下，入口與中間的走道對齊。',...entrance);
    for(const {work,view} of items){
      via.push([x,view[1]]);
      add('看'+work.title,work.note,...view);
    }
    add('到'+name+'後窗','玻璃後是戶外，沿原路回到中庭。',x,campOrigin+end-1.423,Math.PI,.031);
    add('走出'+name+'展室','走出原門，沿彩色地磚回到營門。',x,66.24,room.side*Math.PI/2,-.07);
  }
  add('沿中庭回營門','回望入口，兩條步道從中庭分向兩側。',...campEntry);
  return {id:'camp-tour',start:campEntry.slice(0,2),via,stops,observations,clearance:.081,
    near:p=>onCampWalk(p,rooms)};
}
// One route object for the courtyard menu, free walk and both room entrances.
// Visit.sync can then preserve its step when the gate hands off to the court.
export const campTour=campGuide(campRooms);
