/* Shared photo inspection: drag only an enlarged image, never the surrounding page. */
(()=>{
const selector='.photo-window';
function prepare(root){root.querySelectorAll(selector).forEach(box=>{if(box.dataset.panReady)return;box.dataset.panReady='true';box.tabIndex=0;box.setAttribute('role','region');box.setAttribute('aria-label','照片檢視區；放大後可拖移，或用方向鍵移動');box.querySelectorAll('img').forEach(img=>img.draggable=false);});}
prepare(document);
new MutationObserver(()=>prepare(document)).observe(document.body,{childList:true,subtree:true});
let active=null, suppress=null;
document.addEventListener('pointerdown',e=>{
 const box=e.target.closest(selector);if(!box||!box.classList.contains('zoomed')||!e.isPrimary||e.button!==0)return;
 active={box,id:e.pointerId,x:e.clientX,y:e.clientY,left:box.scrollLeft,top:box.scrollTop,moved:false};
 box.focus({preventScroll:true});
});
document.addEventListener('pointermove',e=>{
 if(!active||e.pointerId!==active.id)return;
 const a=active,dx=e.clientX-a.x,dy=e.clientY-a.y;
 if(!a.moved&&Math.hypot(dx,dy)<5)return;
 if(!a.moved){a.moved=true;a.box.classList.add('is-panning');a.box.setPointerCapture(e.pointerId);}
 e.preventDefault();a.box.scrollLeft=a.left-dx;a.box.scrollTop=a.top-dy;
},{passive:false});
function end(e){if(!active||e.pointerId!==active.id)return;const a=active;active=null;a.box.classList.remove('is-panning');if(a.moved)suppress={box:a.box,until:Date.now()+400};if(a.box.hasPointerCapture(e.pointerId))a.box.releasePointerCapture(e.pointerId);}
document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end);document.addEventListener('lostpointercapture',end);
document.addEventListener('click',e=>{if(suppress&&Date.now()<suppress.until&&suppress.box.contains(e.target)){e.preventDefault();e.stopPropagation();}suppress=null;},true);
document.addEventListener('dragstart',e=>{if(e.target.closest(selector))e.preventDefault();});
document.addEventListener('keydown',e=>{const box=e.target.closest(selector);if(!box||!box.classList.contains('zoomed'))return;const moves={ArrowLeft:[-48,0],ArrowRight:[48,0],ArrowUp:[0,-48],ArrowDown:[0,48]};if(moves[e.key]){e.preventDefault();box.scrollBy(...moves[e.key]);}});
})();
