import shared from './session.css';
import {frameClock} from '../display.js';

// One foreground activity, one paused room. Restore the exact visitor
// pose, focus, meter and display layers on exit, Back or context loss.
export function playSession({engine,viewer,style,markup,name,open,done}){
  const clock=frameClock(name);
  const root=document.createElement('section'),abort=new AbortController();
  root.className='island-game';
  root.setAttribute('aria-label',name);
  root.tabIndex=-1;
  root.innerHTML='<style>'+shared+style+'</style>'+markup;
  const q=selector=>root.querySelector(selector);
  const on=(el,type,fn,options={})=>el.addEventListener(type,fn,{signal:abort.signal,...options});
  const focus=()=>root.focus({preventScroll:true});
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const duration=reduce?0:850;
  let frame=0,stage,ended=false,leaving=false,t=0,start,previous,position=1;
  const observer=new ResizeObserver(()=>{
    if(!ended&&t===1&&!leaving){
      try{stage.resize();}
      catch(error){finish();console.warn('已回到場地',error);}
    }
  });
  function finish(){
    if(ended)return;
    ended=true;
    cancelAnimationFrame(frame);abort.abort();observer.disconnect();
    try{stage?.dispose();}
    finally{
      root.remove();viewer.classList.remove('playing');
      engine.pause(false,true);
      done();
    }
  }
  function exit(immediate=false){
    if(ended)return;
    if(immediate||!duration){finish();return;}
    if(leaving)return;
    leaving=true;position=t;start=undefined;
    root.removeAttribute('data-ready');
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(loop);
  }
  function loop(now){
    if(ended)return;
    try{
      start??=now;
      const span=leaving&&stage.returnTime?stage.returnTime():duration;
      const f=span?Math.min(1,(now-start)/span):1;
      if(leaving&&f>=1){finish();return;}
      if(t<1||leaving){
        t=leaving?position*(1-f):f;
        stage.transition(t,leaving);
        if(t===1&&!leaving){
          root.dataset.ready='';
          stage.resize();
          previous=now;
        }
      }
      if(t===1&&!leaving&&!clock.skip(now)){
        if(stage.tick(Math.min(.1,(now-previous)/1000)))clock.paint();
        previous=now;
      }
      frame=requestAnimationFrame(loop);
    }catch(error){
      finish();console.warn('返回活動入口',error);
    }
  }
  engine.pause(true);
  viewer.classList.add('playing');
  viewer.append(root);
  try{
    stage=open({engine,on,q,root,exit,focus,reduce});
    on(q('[data-leave]'),'click',()=>exit());
    on(window,'blur',()=>stage.pause());
    on(document,'visibilitychange',()=>{if(document.hidden)stage.pause();});
    on(root,'focusout',e=>{if(e.relatedTarget&&!root.contains(e.relatedTarget))stage.pause();});
    on(root,'keydown',e=>{
      e.stopPropagation();
      if(e.key==='Escape'){e.preventDefault();exit();return;}
      if(t===1&&!leaving&&!e.altKey&&!e.metaKey&&!e.ctrlKey)stage.key(e);
    });
    on(window,'pagehide',()=>exit(true));
    observer.observe(viewer);focus();
    frame=requestAnimationFrame(loop);
  }catch(error){finish();throw error;}
  return exit;
}
