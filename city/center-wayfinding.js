import {shopTransfer} from './architecture/sites.js';
import {stationPath} from './island-station.js';
const within=(x,z,left,right,north,south)=>x>=left&&x<=right&&z>=north&&z<=south;
const near=(x,z,ax,az,bx,bz,w)=>{
  const dx=bx-ax,dz=bz-az;
  const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));
  return Math.hypot(x-ax-t*dx,z-az-t*dz)<=w;
};
const [[shopX,shopZ],[gateX,gateZ]]=shopTransfer;
export function centerWayAt(x,z){
  if(Math.hypot(x-gateX,z-gateZ)<.88)return 'transfer';
  if(near(x,z,shopX,shopZ,gateX,gateZ,.56)&&Math.hypot(x-shopX,z-shopZ)>1.25)return 'connection';
  if(within(x,z,-20,-17.4,39.85,42.15))return 'junction';
  if(near(x,z,-40.3,41,13,41,1.1)||near(x,z,13,41,13,42.5,.8))return 'street';
  if(stationPath.some((p,i)=>i&&near(x,z,...stationPath[i-1],...p,1.18)))return 'station';
  if(near(x,z,-16.55,11,-16.55,15.1,1)||near(x,z,-16.55,15.1,-18,18.3,1)
    ||near(x,z,-18.75,10.82,-18.75,41,1.07))return 'plaza-exit';
  if(within(x,z,-10.0,-5.1,6.2,9.45)||near(x,z,-8,8.0,-8,10.82,1.05)
    ||near(x,z,-8,10.82,-18.75,10.82,.9))return 'plaza';
  return '';
}
const notes=Object.freeze({
  plaza:'從漫步起點沿藍箭頭直走，就到物理實驗樓。',
  'plaza-exit':'沿紫箭頭到市政街，再往商業街走，可到捷運市中心站。',
  station:'黃線通往島內線月台，橘色站牌可轉乘接駁，紫箭頭往捷運。',
  junction:'紫箭頭往捷運市中心站；從市政街口轉回園區步道可回廣場。',
  street:'紫箭頭往虛構捷運市中心站；回車站沿原街反向走。',
  transfer:'往校園請下樓到 B1 月台。去棧橋跟青綠地線，轉公車可步行到商圈。',
  connection:'沿人行道的紫箭頭往捷運，反方向走到商圈公車站。'
});
export const centerWayNote=way=>notes[way]??'';
export const centerWayColors=Object.freeze({direction:0x68326f,outline:0xffeec9});

// [x,z,direction x,direction z,paving top]. Move the arrows with the
// transfer path, including its bend around the east side of the concourse.
function transferMarks(){
  const result=[];
  for(let i=1;i<stationPath.length;i++){
    const [x,z]=stationPath[i-1],[u,v]=stationPath[i],d=Math.hypot(u-x,v-z);
    for(let a=1.15;a<d-.6;a+=2.753)result.push([x+a*(u-x)/d,z+a*(v-z)/d,(u-x)/d,(v-z)/d,.105]);
  }
  return result;
}
const paint=[
  [-9.38,10.82,-1,0,.085],[-12.6,10.82,-1,0,.07],[-15.6,10.82,-1,0,.145],[-16.55,11.5,0,1,.145],
  [-16.55,13.2,0,1,.15],[-16.96,16,-.41,.91,.15],
  ...[[19,.15],[23.7,.15],[28.2,.15],[32.8,.127],[36.8,.127],[39.7,.127]].map(([z,y])=>[-18.75,z,0,1,y]),
  ...transferMarks(),
  ...Array.from({length:7},(_,i)=>{
    const dx=gateX-shopX,dz=gateZ-shopZ,d=Math.hypot(dx,dz),t=(i+1)/8;
    return [shopX+t*dx,shopZ+t*dz,dx/d,dz/d,.0875];
  }),
  ...[-39.2,-34.6,-30,-25.4,-21,-16,-12,-7,-2,3,8,11.5].map(x=>[x,41.22,1,0,.0545]),
  [13,41.89,0,1,.0545],
];
export function drawCenterWay(surface){
  for(const [scale,dy,color] of [[1,.023,centerWayColors.outline],[.78,.028,centerWayColors.direction]]){
    const vertices=[];
    for(const [x,z,u,v,top] of paint){
      const at=(along,lane)=>[x+(u*along-v*lane)*scale,top+dy,z+(v*along+u*lane)*scale];
      const a=at(-.44,-.048), b=at(-.44,.048), c=at(.04,-.048), d=at(.04,.048);
      vertices.push(...a,...b,...c,...b,...d,...c,...at(.47,0),...at(.035,-.115),...at(.035,.115));
    }
    surface(vertices,color);
  }
}
