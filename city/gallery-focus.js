// The native focus trap carries controls only. Its clear aperture coincides
// with #world. Keep the actual room, lights, signs and player on the walk.
const skin=`
#city-scene.viewing-work{
  position:relative;overflow:visible;z-index:5050;
}
#city-scene.viewing-work:fullscreen,#city-scene.viewing-work.scene-expanded{position:fixed}
#city-scene.viewing-work>:not(#viewer,#exhibit),
#city-scene.viewing-work #viewer>:not(#world){visibility:hidden!important}
#city-scene.viewing-work #viewer{overflow:visible}
#city-scene.viewing-work #viewer>:not(#world){display:none!important}
#city-scene.viewing-work #world{
  position:absolute!important;inset:0 auto auto 0!important;
  width:var(--work-w)!important;height:var(--work-h)!important;
  transform:translate3d(var(--work-x),var(--work-y),0);
  max-width:none;max-height:none;border:0;border-radius:0;
}
#exhibit.in-room[open]{
  position:fixed;inset:0;display:grid;grid-template-rows:auto minmax(0,1fr) auto;
  margin:0;width:100dvw;height:100dvh;max-height:none;max-width:none;
  border:0;border-radius:0;overflow:hidden;background:transparent;color:#143c37;
}
#exhibit.in-room::backdrop{background:transparent}
#exhibit.in-room .dialog-head{
  position:relative;z-index:2;background:#123732;color:#fffaf0;border:0;
  padding:calc(4px + env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) 4px max(12px,env(safe-area-inset-left));
}
#exhibit.in-room .dialog-head>div:first-child{display:flex;align-items:baseline;gap:0 14px;flex-wrap:wrap}
#exhibit.in-room #exhibit-title{order:-1;font-size:1.1rem;line-height:1.34;letter-spacing:.08em}
#exhibit.in-room #exhibit-hall{font-size:.86rem;color:#cbeadf}
#exhibit.in-room #close-exhibit{height:44px;padding:3px 12px;border-color:#759c8f}
#exhibit.in-room #exhibit-body{
  position:relative;min-width:0;min-height:0;padding:0;overflow:hidden;
  background:transparent;display:grid;isolation:isolate;
}
#exhibit.in-room .work-aperture{
  position:relative;min-width:0;min-height:0;width:100%;height:100%;
  margin:0;aspect-ratio:auto;border:0;border-radius:0;background:transparent;
}
#exhibit.in-room .work-tools{
  display:grid;align-content:center;min-height:0;min-width:0;
  gap:6px 12px;margin:0;padding:12px clamp(12px,3vw,30px);
  background:#fcfaf2;overflow-y:auto;overscroll-behavior:contain;
}
#exhibit.in-room #exhibit-body>details{
  color:#184941;background:#e5efe7;min-width:0;border:0;margin:0;padding:0;
}
#exhibit.in-room #exhibit-body>details>summary{
  line-height:1.35;font-size:.96rem;font-weight:700;min-height:44px;cursor:pointer;
  text-align:center;padding:11px 4px max(11px,env(safe-area-inset-bottom));
  border:1px solid #c6d9cb;
}
#exhibit.in-room #exhibit-body>details[open]{
  position:absolute;z-index:3;inset:auto 0 0;grid-area:auto;
  max-height:min(85%,29rem);overflow:auto;overscroll-behavior:contain;
  padding:0 14px 12px;background:#fffef8;box-shadow:0 -8px 50px #10362a30;
  border-top:3px solid #21715d;
}
#exhibit.in-room #exhibit-body>details[open]>summary{
  position:sticky;top:0;z-index:1;background:#e5efe7;margin:0 -14px 9px;
}
#exhibit.in-room #exhibit-body>details[open]>summary::after{content:'　收合';color:#45645c;font-weight:500}
#exhibit.in-room #exhibit-body>details[open]>p{max-width:44rem;margin:10px auto;line-height:1.65}
#exhibit.in-room>.work-key,#exhibit.in-room>.lesson-transfer{grid-row:3;grid-column:1}
#exhibit.in-room>.work-key{
  font:600 14px/1.5 system-ui;text-align:center;letter-spacing:.03em;
  background:#0d322f;color:#fffcf6;padding:8px 4px;
}
#exhibit.in-room:has(>.lesson-transfer:not([hidden]))>.work-key{visibility:hidden}
@media(max-width:360px),(max-height:590px){
  #exhibit.in-room>.work-key{font-size:13px;line-height:18px;padding-block:6px}
}
#exhibit.in-room .work-tools :focus-visible,#exhibit.in-room summary:focus-visible{
  outline:3px solid #b85416;outline-offset:-3px
}
#exhibit.in-room #exhibit-body{grid-template-columns:1fr 1fr;grid-template-rows:minmax(0,1fr) auto auto}
#exhibit.in-room .work-aperture,#exhibit.in-room .work-tools{grid-column:1/-1}
#exhibit.in-room .work-tools{max-height:44dvh}
@media(min-aspect-ratio:6/5){
  #exhibit.in-room #exhibit-body{
    grid-template-columns:minmax(0,1fr) repeat(2,clamp(142px,16vw,210px));
    grid-template-rows:minmax(0,1fr) auto;
  }
  #exhibit.in-room .work-aperture{grid-column:1;grid-row:1/-1}
  #exhibit.in-room .work-tools{grid-column:2/-1;max-height:none;padding-right:max(14px,env(safe-area-inset-right))}
  #exhibit.in-room #exhibit-body>details[open]{max-width:min(460px,100%);max-height:100%;left:auto;width:100%}
}
@media(max-height:410px),(max-width:360px){
  #exhibit.in-room[open] .dialog-head{padding-block:1px}
  #exhibit.in-room #exhibit-title{font-size:1rem}
  #exhibit.in-room #exhibit-hall{font-size:.78rem}
  #exhibit.in-room #exhibit-body>details>summary{font-size:.85rem}
  #exhibit.in-room .work-tools{padding-block:5px;gap:3px 8px}
}
`;

// Called only after the indoor model is present. Never pause or replace the
// scene to display explanations, and never borrow a snapshot of the room.
export function focusWork({dialog,stage,view,aim,project,css}){
  const scene=dialog.closest('#city-scene');
  // Leave the original viewer in flow. An early click may finish loading
  // much later. Nothing below the hall should move as the canvas expands.
  const viewer=scene.querySelector('#viewer');
  const entryY=viewer.getBoundingClientRect().top;
  const style=document.createElement('style');
  style.textContent=skin+css;document.head.append(style);
  const hidden=view.model.children.filter(m=>m.visible&&
    (m.userData.galleryDirections||m.userData.architecture==='signs'&&!m.userData.workLabel));
  for(const mesh of hidden)mesh.visible=false;
  const body=dialog.querySelector('#exhibit-body');
  const drawers=()=>[...body.querySelectorAll(':scope>details')];
  const abort=new AbortController(),options={signal:abort.signal};
  function collapse(other){
    for(const el of drawers())if(el!==other&&el.open)el.open=false;
  }
  body.addEventListener('toggle',({target})=>{
    if(target.parentElement===body&&target.open){collapse(target);target.scrollTop=0;}
  },{...options,capture:true});
  dialog.addEventListener('cancel',e=>{
    const el=drawers().find(d=>d.open);
    if(!el)return;
    e.preventDefault();collapse();el.firstElementChild.focus({preventScroll:true});
  },options);
  stage.addEventListener('pointerdown',()=>collapse(),options);
  let frame=0,closed=false;
  function draw(){
    frame=0;
    if(closed||!dialog.open)return;
    const moving=view.paint(aim);
    project?.(view.camera);
    if(moving)frame=requestAnimationFrame(draw);
    else stage.dataset.ready='';
  }
  function resize(){
    if(closed||!dialog.open)return;
    const {x,y,width,height}=stage.getBoundingClientRect();
    if(!width||!height)return;
    const box=viewer.getBoundingClientRect();
    for(const [key,value]of Object.entries({x:x-box.x,y:y-box.y,w:width,h:height}))
      scene.style.setProperty('--work-'+key,value+'px');
    cancelAnimationFrame(frame);draw();
  }
  dialog.classList.add('in-room');
  stage.classList.add('work-aperture');
  scene.classList.add('viewing-work');
  const observer=new ResizeObserver(resize);
  observer.observe(stage);observer.observe(viewer);
  window.addEventListener('scroll',resize,options);
  resize();
  return ()=>{
    closed=true;
    cancelAnimationFrame(frame);observer.disconnect();abort.abort();
    for(const mesh of hidden)mesh.visible=true;
    scene.classList.remove('viewing-work');
    for(const key of ['x','y','w','h'])scene.style.removeProperty('--work-'+key);
    dialog.classList.remove('in-room');
    dialog.querySelector('.work-key')?.remove();
    style.remove();view.release();
    if(!document.fullscreenElement&&!scene.classList.contains('scene-expanded')){
      const dy=viewer.getBoundingClientRect().top-entryY;
      if(Math.abs(dy)>.5)window.scrollBy({top:dy,behavior:'instant'});
    }
  };
}
