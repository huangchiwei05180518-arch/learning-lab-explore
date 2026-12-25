// Only the active view counts paints. The scene clock still advances by
// elapsed time, including the RAF callbacks omitted in power-saving mode.
const key='knowledge-island:display:1';
function options(v){
  // Returning visitors who explicitly enabled the meter keep that preference.
  const simple=typeof v?.simple==='boolean'?v.simple:v?.fps!==true;
  return {simple,mode:['eco','light'].includes(v?.mode)?v.mode:'auto',fps:v?.fps===true,large:v?.large===true};
}
function read(){
  try{return options(JSON.parse(localStorage.getItem(key)));}catch{return options();}
}
export const display=read();
// A temporary comparison view, never saved as the visitor's next starting view.
export let hideStreetSigns=false,nightPreview=false;
export function setNightPreview(enabled){
  nightPreview=enabled;
  window.dispatchEvent(new Event('island-display'));
}
export function compareBuildings(enabled){
  hideStreetSigns=enabled;
  window.dispatchEvent(new Event('island-display'));
}
export const light=()=>display.mode!=='auto';
let badge,lastScene,start,count,timer;
function idle(){
  lastScene=null;
  if(badge)badge.textContent='0 FPS';
}
function apply(){
  document.documentElement.toggleAttribute('data-island-simple',display.simple);
  document.documentElement.toggleAttribute('data-large-hud',display.large);
  badge=document.getElementById('island-fps');
  if(badge){
    clearTimeout(timer);idle();
    badge.hidden=display.simple||!display.fps;
    delete badge.dataset.quality;
  }
}
if(typeof document!=='undefined')apply();
export function configure(change){
  Object.assign(display,options({...display,...change}));
  apply();
  window.dispatchEvent(new Event('island-display'));
  try{localStorage.setItem(key,JSON.stringify(display));return true;}catch{return false;}
}
export function frameClock(scene){
  let last=-Infinity;
  return {
    skip(time){
      // Accept slight timestamp rounding on 60/90/120 Hz displays.
      if(display.mode==='eco'&&time>=last&&time-last<1000/30-.4)return true;
      last=time;
      return false;
    },
    paint(reduced=light()){
      if(!badge||display.simple||!display.fps)return;
      const now=performance.now();
      const quality=reduced?'light':'full';
      if(badge.dataset.quality!==quality)badge.dataset.quality=quality;
      if(scene!==lastScene){
        lastScene=scene;start=now;count=0;
        badge.textContent='… FPS';
      }else count++;
      if(now-start>=500){
        badge.textContent=Math.round(1000*count/(now-start))+' FPS';
        start=now;count=0;
      }
      clearTimeout(timer);timer=setTimeout(idle,1100);
    }
  };
}
