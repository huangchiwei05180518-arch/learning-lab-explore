// Two independent contacts. Only walking owns the stick; the existing
// canvas, tools and panels retain their own hit tests and pointer capture.
export function handset(viewer,canvas,{begin,end,canJump,wake}){
  const dock=viewer.querySelector('.viewer-bottom');
  const controls=document.createElement('div');
  controls.className='thumbs';
  controls.innerHTML=`
    <div id="island-stick" role="group" aria-label="移動搖桿，往上走、往下退，左右平移。右側滑動看四周。">
      <svg aria-hidden="true" viewBox="0 0 108 108" fill="none" stroke="currentColor">
        <circle cx="54" cy="54" r="39" stroke-opacity=".32" stroke-dasharray="1.7 3.4" stroke-width="4"/>
        <path d="m47 14 7-6 7 6M14 47l-6 7 6 7m33 33 7 6 7-6m33-47 6 7-6 7" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <i></i>
    </div>
    <button id="island-jump" type="button">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" aria-hidden="true">
        <path d="M12 16V3m-7 7 7-7 7 7M4 19q8 4 16 0"/>
      </svg>跳躍
    </button>`;
  const stick=controls.firstElementChild,cap=stick.lastElementChild,jump=controls.lastElementChild;
  dock.append(controls);
  let owner=null,box,time=0;
  const input={x:0,z:0,height:0,reset,step,dispose};
  function free(){
    const held=owner;
    owner=null;
    input.x=input.z=0;
    stick.removeAttribute('data-held');
    cap.style.transform='';
    if(held!==null&&stick.hasPointerCapture(held))stick.releasePointerCapture(held);
    end();
  }
  function reset(){
    free();
    jump.removeAttribute('data-up');
    time=input.height=0;
  }
  function steer(e){
    if(owner!==e.pointerId)return;
    const x=e.clientX-box.x-box.width/2,y=e.clientY-box.y-box.height/2;
    const r=box.width*.31,d=Math.hypot(x,y),scale=Math.min(1,r/(d||1));
    // Small tremors at the centre don't turn a pause into a sidestep.
    const power=Math.max(0,Math.min(1,(d/r-.14)/.86))/(d||1);
    input.x=x*power;input.z=-y*power;
    cap.style.transform='translate('+(x*scale)+'px,'+(y*scale)+'px)';
    if(!power)end();
    else if(!begin())free();
  }
  stick.onpointerdown=e=>{
    if(owner!==null||e.button!==0)return;
    e.preventDefault();canvas.focus({preventScroll:true});
    box=stick.getBoundingClientRect();
    owner=e.pointerId;
    stick.setPointerCapture(owner);
    stick.setAttribute('data-held','');
    steer(e);
  };
  stick.onpointermove=steer;
  // As on the canvas, a drag here would fling and swallow the next tap.
  stick.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault();},{passive:false});
  stick.onlostpointercapture=stick.onpointercancel=stick.onpointerup=e=>{
    if(e.pointerId===owner)free();
  };
  // Ground collision and the active floor keep their authority. A short
  // ballistic hop only adds eye height; it cannot bypass the stairs or doors.
  function hop(){
    if(time||!canJump())return;
    canvas.focus({preventScroll:true});
    jump.setAttribute('data-up','');time=.001;wake();
  }
  jump.onpointerdown=e=>{if(e.button===0){e.preventDefault();hop();}};
  jump.onclick=e=>{if(!e.detail)hop();};
  function step(dt){
    if(!time)return false;
    time+=Math.min(dt,.1);
    input.height=Math.max(0,time*(2.52-4.905*time));
    if(!input.height){time=0;jump.removeAttribute('data-up');}
    return true;
  }
  function dispose(){
    reset();controls.remove();
    viewer.removeAttribute('data-thumb');
  }
  viewer.setAttribute('data-thumb','');
  return input;
}
