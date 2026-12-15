import {fire} from './architecture/sites.js';
import {fireGround,fireLevelAt} from './architecture/fire-plan.js';
// Two original PUBLIC educational rooms. These are not actual station plans.
const wallColor=0xf2e6cf, inside=0xf1e6d4;
const doorHalf=.89, wall=.24, walkPad=.12, roomRoof=3.62;
const room=(id,name,x,w,d,ink,floor,fixtures)=>Object.freeze({id,name,x,z:34.5,w,d,ink,floor,fixtures});
export const civicRooms=Object.freeze([
  room('police-station','市民資訊廳',-38.17,6.4,5.7,0x32649b,0xb8c3ba,[
    // Info counter and two seats: both decorative and solid at foot height.
    [0x876140,-1.24,-1.28,2.54,.52,1.03],
    [0x466687,2.37,-.31,.61,1.23,.47],
    [0x466687,2.37,1.07,.61,.82,.47]
  ]),
  // The fire wing has its own irregular floor plan and rolling doors.
  room('fire-station','防災教育室',...fire.hall,0xe0ceb1,[])
]);
export const civicRoomById=new Map(civicRooms.map(r=>[r.id,r]));
function layout(r){
  const {w,d}=r,X=w/2,Z=d/2;
  // [center X,center Z,width,depth] from the same mesh bounds as collision.
  return [
    [-X+wall/2,0,wall,d], [X-wall/2,0,wall,d], [0,-Z+wall/2,w,wall],
    [-(X+doorHalf)/2,Z-wall/2,X-doorHalf,wall],
    [(X+doorHalf)/2,Z-wall/2,X-doorHalf,wall]
  ];
}
const hit=(x,z,[a,b,w,d],p=0)=>Math.abs(x-a)<w/2+p&&Math.abs(z-b)<d/2+p;
export function civicRoomWalkDecision(x,z){
  const garage=fireGround(x,z);
  if(garage!==null)return garage;
  for(const r of civicRooms){
    if(r.id==='fire-station')continue;
    const a=x-r.x,b=z-r.z;
    if(!hit(a,b,[0,0,r.w,r.d],walkPad))continue;
    if(layout(r).some(bounds=>hit(a,b,bounds,walkPad)))return false;
    if(r.fixtures.some(([,xf,zf,w,d])=>hit(a,b,[xf,zf,w,d],walkPad)))return false;
    return true;
  }
  return null;
}
export function civicRoomAt(x,z){
  const [fx,fz]=fire.local(x,z);
  if(fz<fire.front&&fireLevelAt(fx,fz,0))return 'fire-station';
  for(const r of civicRooms){
    if(r.id==='fire-station')continue;
    const a=x-r.x,b=z-r.z, X=r.w/2,Z=r.d/2;
    // Status begins *after* the actual wall, not at the map arrival or frame.
    if(Math.abs(a)<X-wall&&b>-Z+wall&&b<Z-wall)return r.id;
  }
  return '';
}
export const roomCopy=Object.freeze({
  'police-station':'這是虛構的市民資訊廳。看藍色詢問櫃台和等候座位；轉身沿原正門回街道。',
  'fire-station':'這是虛構的防災教育室。看橘色示意模型和牆圖；轉身沿原正門回街道。'
});
export function buildCivicRoom(r,b){
  const X=r.w/2,Z=r.d/2;
  for(const [x,z,w,d] of layout(r))b.box(wallColor,x,roomRoof/2,z,w,roomRoof,d);
  // True portal frame: no glass plane, body or barrier across the center.
  b.box(r.ink,0,2.79,Z-.12,2*doorHalf,1.46,wall);
  for(const s of [-1,1]){
    b.box(r.ink,s*(doorHalf+.07),1.06,Z-.135,.128,2.12,.31);
    b.box(0xf7dfb3,s*(doorHalf+.071),1.87,Z+.023,.049,.17,.036);
  }
  b.box(0xf6e9cf,0,roomRoof-.038,0,r.w,.09,r.d);
  b.box(r.floor,0,.032,0,r.w-.11,.056,r.d-.07);
  b.box(0xe8d8ad,0,.062,Z-.10,2*doorHalf,.015,.64);
  b.box(0xecdfba,0,.063,.54,.73,.015,2.05);
  for(const xx of [-r.w*.24,r.w*.24])b.box(0xffefd1,xx,3.485,-.22,1.24,.085,.53);
  for (const [color,x,z,w,d,h] of r.fixtures)b.box(color,x,h/2+.058,z,w,h,d);

  if(r.id==='police-station'){
    b.box(r.ink,-1.24,1.101,-1.28,2.45,.13,.52);
    b.box(0x395d83,-1.37,1.77,-2.55,1.96,.70,.06);
    // Universal kind of info glyph, not government insignia.
    b.box(0xffe8c0,-1.37,1.69,-2.508,.092,.26,.04);
    b.ball(0xffe8c0,-1.37,1.91,-2.508,.10,.10,.04);
    b.box(inside,-.28,1.26,-1.35,.25,.22,.16);
    for(const z of [-.31,1.07])b.box(0x7b9bb0,2.58,.70,z,.18,.51,.76);
  }
  // Visible repeatable signature on the inside of the same street door.
  b.box(r.ink,0,2.325,Z-.28,1.04,.24,.043);
  b.box(0xffead0,0,2.325,Z-.305,.54,.071,.024);
}
