// Sparse markings on the original paths only; no change to the road or movement.
const within=(x,z,left,right,north,south)=>x>=left&&x<=right&&z>=north&&z<=south;
const near=(x,z,ax,az,bx,bz,w)=>{
  const dx=bx-ax,dz=bz-az;
  const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));
  return Math.hypot(x-ax-t*dx,z-az-t*dz)<=w;
};
export function centerWayAt(x,z){
  if(within(x,z,12.3,13.65,42.5,43.63))return 'transfer';
  if(within(x,z,-20,-17.4,39.85,42.15))return 'junction';
  if(near(x,z,-40.3,41,13,41,1.1)||near(x,z,13,41,13,42.5,.8))return 'street';
  if(within(x,z,-60,-52.5,39.88,58.2)
    ||near(x,z,-56.5,43.8,-44.8,43.8,1.1)
    ||near(x,z,-44.8,43.8,-40.3,41,1.05))return 'historic';
  if(near(x,z,-16.55,11,-16.55,15.1,1)||near(x,z,-16.55,15.1,-18,18.3,1)
    ||near(x,z,-18.75,10.82,-18.75,41,1.07))return 'plaza-exit';
  if(within(x,z,-10.0,-5.1,6.2,9.45)||near(x,z,-8,8.0,-8,10.82,1.05)
    ||near(x,z,-8,10.82,-18.75,10.82,.9))return 'plaza';
  return '';
}
const notes=Object.freeze({
  plaza:'往市中心站：到物理實驗樓前的廣場橫道，沿紫箭頭離開廣場。',
  'plaza-exit':'沿紫箭頭到市政街，再往商業街走，可到捷運市中心站。',
  historic:'舊站正門通往候車大廳。搭台鐵請沿站前青綠步道前往現役臺中車站。紫箭頭通往虛構捷運市中心站，橘色地標可搭教學接駁。',
  junction:'紫箭頭往捷運市中心站；從市政街口轉回園區步道可回廣場。',
  street:'紫箭頭往虛構捷運市中心站；回舊站沿原街反向走。',
  transfer:'往校園到站棚上月台；去棧橋跟青綠地線向南；回舊站沿商業街向西。'
});
export const centerWayNote=way=>notes[way]??'';
export const centerWayColors=Object.freeze({direction:0x68326f,outline:0xffeec9});

// [x,z,unit direction x,z,old paving top]. Forecourt markings converge on the
// existing lateral exit rather than leading visitors into the old station.
const paint=[
  [-9.38,10.82,-1,0,.085],[-12.6,10.82,-1,0,.07],[-15.6,10.82,-1,0,.145],[-16.55,11.5,0,1,.145],
  [-16.55,13.2,0,1,.15],[-16.96,16,-.41,.91,.15],
  ...[[19,.15],[23.7,.15],[28.2,.15],[32.8,.127],[36.8,.127],[39.7,.127]].map(([z,y])=>[-18.75,z,0,1,y]),
  [-56.5,54,0,-1,.0685],[-56.5,46.3,0,-1,.0685],[-56.5,42.35,0,1,.1175],
  ...[-54,-50.5,-47.4].map(x=>[x,43.8,1,0,.105]),
  [-43.45,42.96,.849,-.528,.105],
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
