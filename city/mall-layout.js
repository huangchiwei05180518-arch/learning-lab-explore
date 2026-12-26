import {beauty,scents,jewels} from './architecture/department-plan.js';
import {northSolids,rearWallRuns,fashionWing,diningWing} from './architecture/annex-plan.js';
import {natureShelf,natureTable} from './architecture/book-plan.js';
import {mall} from './architecture/sites.js';
import {liftWalls,waitingBench,contains as inRect} from './architecture/mall-plan.js';
import {bookcase,bookDesk,cafe,sewingBench} from './architecture/fixtures.js';
// Visible directions and the canvas description share the same entrances.
export const mallDirections=Object.freeze({
 passage:'青綠門回中庭，橘門進服飾店。看電影可走樓梯、搭電扶梯或中庭電梯上二樓。',
 upper:'過連橋回二樓售票大廳，從樓梯、電扶梯或中庭電梯回一樓。',
 steps:'階梯通往二樓售票大廳。旁邊的電扶梯踏上後會自動前進。'
});
// One continuous indoor floor on the same world coordinates as the existing street.
// Front thresholds are not teleporters. The dimensions match the original facades.
const dimensions=mall.rooms,centerZ=mall.origin[1];
export const passage=mall.passage;
export const rearDoorZ=passage[3];
export const mallStreetDoorHalf=.94;
export const mallRearDoorHalf=1.17;
export const rearDoorLimits=room=>[room.x-(room.id==='cinema'?3.42:mallRearDoorHalf),room.x+mallRearDoorHalf];
export const mallRooms=dimensions.map(([id,x,w,d,roof,color])=>({
 id,x,w,d,roof,color,z:centerZ,left:x-w/2,right:x+w/2,front:centerZ+d/2
}));
export const mallRoomById=new Map(mallRooms.map(room=>[room.id,room]));
// These rectangles are both wall shapes (via mall-world.js) and foot-level collision.
const wallThickness=.22;
const box=(l,r,n,s)=>[l,r,n,s];
const n=rearDoorZ-wallThickness/2,s=rearDoorZ+wallThickness/2;
export const mallRoomWalls=room=>{
 const {x,left,right,front}=room;
 const [rearLeft,rearRight]=rearDoorLimits(room);
 return [
  box(left,left+wallThickness,rearDoorZ,front),box(right-wallThickness,right,rearDoorZ,front),
  box(left,x-mallStreetDoorHalf,front-wallThickness/2,front+wallThickness/2),
  box(x+mallStreetDoorHalf,right,front-wallThickness/2,front+wallThickness/2),
  box(left,rearLeft,n,s),box(rearRight,right,n,s)
 ];
};
export const mallPassageWalls=[
 ...rearWallRuns.map(([l,r])=>box(l,r,passage[2],passage[2]+wallThickness)),
 box(passage[0],passage[0]+wallThickness,passage[2],passage[3]),
 box(passage[1]-wallThickness,passage[1],passage[2],passage[3]),
 // The side arcades now open onto the same passage.
];
export const mallProps={
 'shopping-centre':[natureShelf,natureTable,[-10.4,-8.8,34.8,35.65],bookcase,bookDesk,...liftWalls,cafe],
 'cinema':[waitingBench,scents,jewels],
 'clothing-shop':[[5.10,6.62,33.43,36.03],[9.35,10.88,33.43,36.03],sewingBench]
};
const solids=[...northSolids,...mallPassageWalls,...mallRooms.flatMap(mallRoomWalls),...Object.values(mallProps).flat()];
export const mallRoomAt=(x,z)=>roomInPlan(...mall.local(x,z));
function roomInPlan(x,z){
 if(inRect(x,z,diningWing))return 'mall-passage';
 if(inRect(x,z,beauty))return 'shopping-centre';
 if(inRect(x,z,fashionWing))return 'clothing-shop';
 if(inRect(x,z,passage) && z<rearDoorZ)return 'mall-passage';
 for(const room of mallRooms){
  if(inRect(x,z,[room.left,room.right,rearDoorZ,room.front]))return room.id==='cinema'?'mall-passage':room.id;
 }
 if(x>=passage[0]&&x<=passage[1]&&z>=rearDoorZ&&z<37.16)return 'mall-passage';
 return null;
}
// Only adjudicates the area covered by an interior/collision piece; null preserves old routing.
export function mallWalkDecision(x,z){
 if(mall.shifted)[x,z]=mall.local(x,z);
 if(solids.some(bounds=>inRect(x,z,bounds,.13)))return false;
 return roomInPlan(x,z)?true:null;
}
