import {fire,civic} from './architecture/sites.js';
import {extraFurniture,reception,waiting,column as wall,dutyRoom} from './architecture/civic-plan.js';
import {fireGround,fireLevelAt} from './architecture/fire-plan.js';
// Two original PUBLIC educational rooms. These are not actual station plans.
const doorHalf=.89, walkPad=.12;
const room=(id,name,x,w,d,ink,floor,fixtures)=>Object.freeze({id,name,x,z:34.5,w,d,ink,floor,fixtures});
export const civicRooms=Object.freeze([
  room('police-station','市民資訊廳',...civic.hall,0xb8c3ba,[
    [0x876140,...reception,1.03],
    ...waiting.map(bounds=>[0x466687,...bounds,.47])
  ]),
  // The fire wing has its own irregular floor plan and rolling doors.
  room('fire-station','值勤室',...fire.hall,0xe0ceb1,[])
]);
export const civicRoomById=new Map(civicRooms.map(r=>[r.id,r]));
export function roomWalls(r){
  const {w,d}=r,X=w/2,Z=d/2;
  const {door:[a,b],exit:[u,v],north}=dutyRoom;
  const side=(n,s)=>[-X+wall/2,(n+s)/2,wall,s-n];
  const rear=(l,h)=>[(l+h)/2,-Z+wall/2,h-l,wall];
  // Same public doorway at front. Two breaks link the open demonstration
  // desk and the service car without running through the queue of visitors.
  return [
    [-X+wall/2,0,wall,d], [X-wall/2,0,wall,d],
    [-(X+doorHalf)/2,Z-wall/2,X-doorHalf,wall],
    [(X+doorHalf)/2,Z-wall/2,X-doorHalf,wall],
    rear(-X,a),rear(b,X),[0,north+wall/2,w,wall],
    side(north,u),side(v,-Z),[X-wall/2,(north-Z)/2,wall,-Z-north]
  ];
}
const hit=(x,z,[a,b,w,d],p=0)=>Math.abs(x-a)<w/2+p&&Math.abs(z-b)<d/2+p;
export function civicRoomWalkDecision(x,z){
  const bay=fireGround(x,z);
  if(bay!==null)return bay;
  if(civic.shifted)[x,z]=civic.local(x,z);
  for(const r of civicRooms){
    if(r.id==='fire-station')continue;
    const a=x-r.x,b=z-r.z;
    if(Math.abs(a)>r.w/2+walkPad||b<dutyRoom.north-walkPad||b>r.d/2+walkPad)continue;
    if(roomWalls(r).some(bounds=>hit(a,b,bounds,walkPad)))return false;
    if(extraFurniture.some(bounds=>hit(a,b,bounds,walkPad)))return false;
    if(r.fixtures.some(([,xf,zf,w,d])=>hit(a,b,[xf,zf,w,d],walkPad)))return false;
    return true;
  }
  return null;
}
export function civicRoomAt(x,z,elevation=0){
  const [fx,fz]=fire.local(x,z);
  if(fz<fire.front&&fireLevelAt(fx,fz,elevation))return 'fire-station';
  if(civic.shifted)[x,z]=civic.local(x,z);
  for(const r of civicRooms){
    if(r.id==='fire-station')continue;
    const a=x-r.x,b=z-r.z, X=r.w/2,Z=r.d/2;
    // Status begins *after* the actual wall, not at the map arrival or frame.
    if(Math.abs(a)<X-wall&&b>dutyRoom.north+wall&&b<Z-wall)return r.id;
  }
  return '';
}
export function civicInteriorLabel(x,z){
  const [u,v]=civic.local(x,z);
  return u>civic.enclosure[0]&&u<civic.enclosure[1]&&v>civic.enclosure[2]&&v<civic.origin[1]-civic.hall[2]/2?'社區服務室':'';
}
export const roomCopy=Object.freeze({
  'police-station':'這是虛構的市民資訊廳。看藍色詢問櫃台和等候座位；轉身沿原正門回街道。',
  'fire-station':'先看接報桌，再沿裝備櫃走向車庫。訓練器材室在二樓，回街道請走行人門。'
});
