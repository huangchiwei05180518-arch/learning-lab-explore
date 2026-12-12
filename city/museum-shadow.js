// Only a lesson gate in an existing reachable area; no map landmark or solids.
export const museumShadowEntry=Object.freeze({x:10.74,z:-.86,yaw:0,pitch:.06});
const within=(x,a,b)=>x>=a&&x<=b;
export function museumShadowStage(x,z){
  if(within(x,10.43,11.05)&&within(z,-1.12,-.60))return 'porch';
  if(within(x,7.04,11.16)&&within(z,-1.42,2.33))return 'entry';
  return '';
}
export const museumShadowNote=stage=>stage==='porch'
  ? '門廊：在這裡試皮影。想看《迴帶》，再往展廳深處走。'
  :stage==='entry'?'從博物館正門進去後，沿門內右側可試皮影；往展廳深處看《迴帶》。':'';
