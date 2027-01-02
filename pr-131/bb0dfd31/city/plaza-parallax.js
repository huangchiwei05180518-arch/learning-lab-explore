// Two flush paint marks overlooking the existing reflecting pool and buildings.
// North in this scene is -z. No objects, camera movement or route changes.
export const plazaSpots=Object.freeze({
  A:Object.freeze([-1.05,9.88]),
  B:Object.freeze([ 1.05,9.88])
});
const close=(x,z,[a,b])=>Math.abs(x-a)<=.34&&Math.abs(z-b)<=.32;
export function plazaParallaxAt(x,z){
  for(const [id,p] of Object.entries(plazaSpots))if(close(x,z,p))return id;
  if(Math.abs(x)<=.58&&z>=10.10&&z<=10.96)return 'approach';
  return '';
}
const notes=Object.freeze({
  approach:'想看視差？朝水池走到 A 的箭頭。看完回原藍橘步道。',
  A:'A：面向兩樓之間，看近銅桿較靠哪側的背景。走到右邊的 B，對準同方向的箭頭再看。',
  B:'B：近銅桿換到另一側了嗎？位置改變，銅桿沒動，這是視差。沿原路回藍橘步道。'
});
export const plazaParallaxNote=stage=>notes[stage]??'';
export const plazaParallaxFallback='廣場視差（圖文，不提供步行）：面向兩樓之間，A 看近銅桿偏右，B 看它偏左。只是觀察位置變了，銅桿並沒移動。';
export function drawPlazaParallax(surface){
  const dark=[],light=[];
  function band(out,x,z,ax,az,bx,bz,width,y){
    const dx=bx-ax,dz=bz-az,s=width/2/Math.hypot(dx,dz),u=-dz*s,v=dx*s;
    const a=[x+ax+u,y,z+az+v],b=[x+ax-u,y,z+az-v];
    const c=[x+bx+u,y,z+bz+v],d=[x+bx-u,y,z+bz-v];
    out.push(...a,...b,...c,...b,...d,...c);
  }
  for(const [id,[x,z]] of Object.entries(plazaSpots)){
    for(const a of [[-.32,-.31,.32,-.31],[.32,-.31,.32,.31],[.32,.31,-.32,.31],[-.32,.31,-.32,-.31]]){
      band(dark,x,z,...a,.07,.091);
      band(light,x,z,...a,.026,.094);
    }
    // A small arrow points through the gap between the buildings at both marks.
    const arrow=[[0,-.5,0,-.343],[-.09,-.405,0,-.518],[.09,-.405,0,-.518]];
    const letter=id==='A'
      ? [[-.14,.18,0,-.18],[0,-.18,.14,.18],[-.092,.05,.092,.05]]
      : [[-.115,-.18,-.115,.18],[-.115,-.18,.07,-.18],[.07,-.18,.127,-.095],[.127,-.095,.055,-.005],[.055,-.005,-.115,-.005],[.055,-.005,.15,.08],[.15,.08,.083,.18],[.083,.18,-.115,.18]];
    for(const a of [...arrow,...letter]){
      band(dark,x,z,...a,.079,.091);
      band(light,x,z,...a,.043,.094);
    }
  }
  surface(dark,0x2e3d3a);surface(light,0xffffdc);
}
