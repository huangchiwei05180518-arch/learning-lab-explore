// One continuous indoor floor on the same world coordinates as the existing street.
// Front thresholds are not teleporters. The dimensions match the original facades.
const dimensions=[
  ['shopping-centre',-12,8.8,6.8,4.85,0x277d7a],
  ['cinema',-2,7.4,5.8,5.55,0x6c4279],
  ['clothing-shop',8,6.6,5.3,3.8,0xb05337]
];
const centerZ=34.5;
export const rearDoorZ=32.45;
export const mallStreetDoorHalf=.94;
export const mallRearDoorHalf=1.17;
export const rearDoorLimits=room=>[room.x-(room.id==='cinema'?2.97:mallRearDoorHalf),room.x+mallRearDoorHalf];
export const passage=[-16.4,11.3,29.7,rearDoorZ];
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
 box(passage[0],passage[1],passage[2],passage[2]+wallThickness),
 box(passage[0],passage[0]+wallThickness,passage[2],passage[3]),
 box(passage[1]-wallThickness,passage[1],passage[2],passage[3]),
 box(mallRooms[0].right,mallRooms[1].left,n,s),
 box(mallRooms[1].right,mallRooms[2].left,n,s)
];
export const mallProps={
 'shopping-centre':[[-15.3,-13.7,33.35,34.50],[-10.4,-8.8,34.8,35.65]],
 'cinema':[], // Floor-one stair hall stays clear; upper furniture is gated in mall-stairs.js.
 'clothing-shop':[[5.10,6.62,33.43,36.03],[9.35,10.88,33.43,36.03]]
};
const solids=[...mallPassageWalls,...mallRooms.flatMap(mallRoomWalls),...Object.values(mallProps).flat()];
const inRect=(x,z,[l,r,n,s],pad=0)=>x>=l-pad&&x<=r+pad&&z>=n-pad&&z<=s+pad;
export function mallRoomAt(x,z) {
 if(inRect(x,z,passage) && z<rearDoorZ)return 'mall-passage';
 for(const room of mallRooms){
  if(inRect(x,z,[room.left,room.right,rearDoorZ,room.front]))return room.id;
 }
 return null;
}
// Only adjudicates the area covered by an interior/collision piece; null preserves old routing.
export function mallWalkDecision(x,z){
 if(solids.some(bounds=>inRect(x,z,bounds,.13)))return false;
 return mallRoomAt(x,z)?true:null;
}
