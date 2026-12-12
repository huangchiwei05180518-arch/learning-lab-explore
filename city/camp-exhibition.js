// Fictional public heritage display only. World x/z coordinates are game units.
const west={id:'camp-history',x:-5.77,side:-1,accent:0x547b79};
const east={id:'camp-public',x:7.77,side:1,accent:0x8f6c51};
export const campRooms=[west,east];
const width=7.55,left=-width/2,right=width/2,front=.84,back=6.96,lip=.20,half=.70;
const props=[
 [-3.42,-2.03,3.32,5.38], // viewing bench with its back along the west wall
 [1.74,3.36,4.09,5.64] // low exhibit table east of the central aisle
];
function wallRects(){return [[left,left+lip,front,back],[right-lip,right,front,back],[left,right,back-lip,back],[left,-half,front,front+lip],[half,right,front,front+lip]];}
function solid(x,z,[l,r,n,s],p=.13){return x>=l-p&&x<=r+p&&z>=n-p&&z<=s+p;}
const roomZone=(x,z)=>x>left&&x<right&&z>=front+lip&&z<back-lip;
export function campIndoorAt(x,z){
 for(const room of campRooms)if(roomZone(x-room.x,z-67))return room.id;
 return '';
}
export function campWalkDecision(x,z){
 const q=z-67;
 for(const room of campRooms){
  const u=x-room.x;
  if(!solid(u,q,[left,right,front-.46,back],.15))continue;
  if([...wallRects(),...props].some(r=>solid(u,q,r)))return false;
  if(roomZone(u,q))return true;
  if(Math.abs(u)<half-.13&&q<front+lip&&q>=front-.60)return true;
 }
 return null;
}
export const campRoomCopy={
 'camp-history':{label:'展示園區・場地轉型展室',help:'留意牆上三段圖示：原用途、整修、開放公眾。這座展室是虛構的教學示意，從同一道門回中庭。'},
 'camp-public':{label:'展示園區・公共空間展室',help:'比一比座椅、模型桌和中央走道的位置：停留區與通行區怎麼分開？這是虛構的教學示意，從原門回中庭。'}
};
export function buildCampRoom(b,room){
 const C={beige:0xd8c4a4,clay:0xa56c53,shade:0x69734e,ink:0x34454c,glass:0x83b6be,pale:0xf2ebe0,wood:0x856349};
 const u=room.x-1;
 const box=(c,x,y,z,w,h,d)=>b.box(c,x+u,y,z,w,h,d);
 const rect=(c,[l,r,n,s],y,h)=>box(c,(l+r)/2,y,(n+s)/2,r-l,h,s-n);
 for(const row of wallRects())rect(C.beige,row,1.48,2.96);
 box(C.beige,0,2.63,front+.1,half*2, .66,lip);
 box(C.shade,0,3.02,(front+back)/2,8.0,.22,6.45);
 box(C.clay,0,2.72,front-.02,7.65,.23,.13);
 for(const x of [-2.68,-1.48,1.48,2.68]){
  box(C.ink,x,1.57,front-.014,.79,.77,.10);
  box(C.glass,x,1.57,front-.073,.67,.66,.055);
 }
 for(const x of [-.74,.74])box(room.accent,x,1.09,front-.048,.11,2.17,.14);
 box(room.accent,0,2.18,front-.07,1.57,.14,.16);
 box(C.wood,0,.085,front-.26,1.95,.09,.71);
 box(0xc8b68f,0,.041,(front+back)/2,width,.075,back-front);
 box(0xe6d9b9,0,.025,front-.36,1.95,.042,.80);
 rect(C.wood,props[0],.31,.45);rect(0xb5976b,props[0],.57,.09);
 const [l,r,n,s]=props[1];
 rect(C.ink,[l+.10,r-.10,n+.10,s-.10],.39,.69);rect(C.pale,props[1],.78,.12);
 box(room.accent,2.52,.877,4.8,.86,.07,1.05);
 box(0xa4a573,2.65,.994,4.75,.54,.18,.47);
 // Three symbolic public-use panels, drawn in original geometry on the rear wall.
 box(C.ink,0,1.56,back-lip-.05,4.45,1.40,.10);
 for(const [i,x] of [-1.42,0,1.42].entries()){
  box(room.accent,x,1.56,back-lip-.11,1.15,1.03,.032);
  if(room.side<0){
   box(C.pale,x,1.46,back-lip-.14,.58,.40,.036);
   if(i===0)box(C.clay,x,1.74,back-lip-.16,.65,.12,.035);
   if(i===1)for(const k of [-1,0,1])box(C.wood,x+k*.17,1.65,back-lip-.16,.043,.52,.036);
   if(i===2)for(const k of [-1,1])box(0xb4bd87,x+k*.30,1.63,back-lip-.16,.10,.63,.034);
  }else{
   box(C.pale,x,1.45,back-lip-.14,i===1?.42:.77,.11,.033);
   for(const sign of [-1,1])box(C.wood,x+sign*(i===1?.13:.27),1.34,back-lip-.16,.065,.20,.035);
   if(i===2)box(0xbbcb96,x,1.78,back-lip-.16,.75,.10,.035);
  }
 }
 for(const z of [2.36,5.05])box(0xf1d69c,0,2.85,z,1.85,.09,.22);
}
