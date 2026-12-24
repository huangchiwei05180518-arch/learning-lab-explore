import {frameClock,light} from '../display.js';
import {readSky} from './atmosphere.js';
import {flightView} from './flight-view.js';
import {createJourney,WINDOW,DOCK} from './journey.js';
import {instruments} from './instruments.js';
import {diagram} from './planar.js';

function styleSheet(signal){
  const href=new URL('./flight.min.css?v=island-flightdeck-2',import.meta.url).href;
  if(document.querySelector('link[data-mission]')?.sheet)return Promise.resolve();
  return new Promise((resolve,reject)=>{
    const tag=document.createElement('link');
    tag.rel='stylesheet';tag.dataset.mission='';tag.href=href;
    const failed=()=>{tag.remove();reject(new Error('Flight styles unavailable'));};
    const abort=()=>{if(!tag.sheet)failed();};
    tag.onload=()=>{signal.removeEventListener('abort',abort);resolve();};
    tag.onerror=failed;signal.addEventListener('abort',abort,{once:true});
    document.head.append(tag);
  });
}

let failedImports=0,stationAttempt=0;
export function flightStudy(options){
  const {viewport,flightHost,studyAssets,leave}=options;
  const world=document.getElementById('world');
  const shell=viewport.closest('.scene');
  const controller=new AbortController(),{signal}=controller;
  let ui,view,observer,request,stamp,down,assets,host,resizePending=false,sluggish=0;
  let flight=createJourney(),leg,pending,station,stationPending,wasMoving=false;
  const look={window:false},clock=frameClock('flight');
  const event=(el,type,handler)=>el.addEventListener(type,handler,{signal});
  function animate(){
    if(!signal.aborted&&!station&&!stationPending&&!request&&!document.hidden)request=requestAnimationFrame(tick);
  }
  function fallback(error){
    if(error)console.warn('Flight using a marked diagram',error);
    leg?.flatten();
    view?.dispose();view=null;
    assets.image?.close();world.hidden=true;
    ui.fallback();view=diagram(ui.hud,assets,studyAssets);
  }
  function tick(ms){
    request=0;
    if(signal.aborted||station||stationPending)return;
    if(clock.skip(ms))return animate();
    const dt=stamp==null?0:Math.min(.25,(ms-stamp)/1000);
    stamp=ms;
    if(resizePending){resizePending=false;view.resize();}
    if(leg){
      let next;
      try{next=leg.tick(view,dt);}
      catch(error){
        if(view.lunar){fallback(error);next=leg.tick(view,0);}
        else throw error;
      }
      if(next.painted)clock.paint(view.low);
      if(!next.done){
        if(view.needsRepaint?.()||next.moving)animate();else stamp=null;
        return;
      }
      leg.dispose();leg=null;stamp=null;
      flight.returnHome(next.seconds,next.speed);
      ui.hud.focus({preventScroll:true});
    }else if(!ui.menu)flight.advance(dt);
    const state=flight.read();
    if((state.t>DOCK||state.back)&&look.window){look.window=false;view.home();}
    if(dt>.04&&state.moving&&sluggish<8)sluggish++;
    // On a slow renderer limit pixel cost during travel. A held view still
    // settles at full resolution, including the horizon comparison.
    view.detail?.(sluggish>=8&&state.moving&&!ui.menu);
    let frame;
    try{frame=view.render(state,dt,look);}
    catch(e){fallback(e);frame=view.render(state,dt,look);}
    clock.paint(view.low??light());
    ui.update(state,frame,look);
    if(performance.mark){
      performance.clearMarks('island:flight');
      performance.mark('island:flight',{detail:{...state,...frame,epoch:assets.reference.epoch}});
    }
    // WebKit may composite the last canvas one paint behind the DOM.
    // Present the held reading once more, then let the loop sleep.
    const moving=!ui.menu&&(state.moving||view.moving);
    const finalPaint=wasMoving&&!moving;
    wasMoving=moving;
    if(view.needsRepaint?.()||moving||finalPaint)animate();else stamp=null;
  }
  function reset(){
    view.home();ui.pan(false);animate();
  }
  function cancelBoarding(){
    // A slow download must not pull a visitor out of a later flight leg.
    if(stationPending){stationPending=null;ui.waitStation(false);}
  }
  function action(fn){
    return (...args)=>{cancelBoarding();ui.close();fn(...args);animate();};
  }
  const primary=action(()=>{
    const state=flight.read();
    if(state.done)return leave();
    if(state.t===WINDOW&&!state.back)return ui.toggleLine();
    if(state.held){
      if(!look.window||state.t===DOCK)reset();
      flight.next();
    }else flight.togglePause();
  });
  function cancelTrip(){
    if(!pending)return;
    pending.abort();pending=null;ui.waitMoon(false);
  }
  async function startTrip(){
    if(leg||pending||flight.read().back||flight.read().t!==WINDOW)return;
    ui.close();
    const next=pending=new AbortController();
    ui.waitMoon(true);align();
    try{
      // Browsers cache failed module resolutions. A retry of the same
      // URL can fail permanently even after the connection has returned.
      let mod;
      try{
        mod=await (failedImports?
          import(new URL('./lunar.min.js?v=island-flightdeck-8&retry='+failedImports,import.meta.url).href):
          import('./lunar.min.js?v=island-flightdeck-8'));
      }catch(error){failedImports++;throw error;}
      if(next.signal.aborted)return;
      const supplies=await mod.load(next.signal,!!view.lunar);
      if(next.signal.aborted){supplies.image?.close();return;}
      try{
        ui.close();
        leg=mod.begin({ui,view,assets,supplies,entry:flight.read(),options,animate,align,
          restart(){stamp=null;animate();}});
      }catch(error){supplies.image?.close();throw error;}
      pending=null;stamp=null;down=null;ui.waitMoon(false);
      ui.hud.focus({preventScroll:true});animate();
    }catch(error){
      if(next.signal.aborted)return;
      console.warn('Moon leg unavailable',error);
      pending=null;ui.waitMoon(false,true);
    }
  }
  function closeStation(){
    stationPending=null;
    station?.();station=null;
    ui.hud.hidden=false;ui.footer.style.display='';ui.waitStation(false);
    resizePending=true;stamp=null;ui.hud.focus({preventScroll:true});animate();
  }
  async function startStation(){
    const state=flight.read();
    if(station||stationPending||leg||pending||state.back||state.t!==DOCK)return;
    ui.close();align();cancelAnimationFrame(request);request=0;stamp=null;
    const token=stationPending={};
    ui.waitStation(true);
    try{
      const mod=await (stationAttempt?
        import(new URL('./station-tour.min.js?v=island-flightdeck-10&retry='+stationAttempt,import.meta.url).href):
        import('./station-tour.min.js?v=island-flightdeck-10'));
      if(signal.aborted||stationPending!==token)return;
      ui.hud.hidden=true;ui.footer.style.display='none';
      station=mod.mountStationTour({viewport,view,onExit:closeStation});
      stationPending=null;
    }catch(error){
      if(signal.aborted||stationPending!==token)return;
      stationAttempt++;stationPending=null;ui.hud.hidden=false;ui.footer.style.display='';
      ui.waitStation(false,true);animate();
      console.warn('Station tour unavailable',error);
    }
  }
  const actions={primary,station:startStation,moon:startTrip,exit:leave,reset,menu(open){stamp=null;if(open){cancelBoarding();align();}animate();},
    jump:action(target=>{reset();flight.go(target,true);}),
    speed:action(()=>flight.cycle()),
    view:action(()=>{reset();look.window=!look.window;}),
    panel:action(()=>{view.panel();ui.pan(true);}),
    back:action(()=>{
      cancelTrip();
      const v=flight.read();
      reset();
      if(v.done){flight=createJourney();return;}
      if(v.back)return leave();
      flight.returnHome();
    })};
  function pan(dx,dy){
    if(leg)return leg.pan(dx,dy);
    if((flight.read().t<0&&!look.window)||ui.menu||ui.hud.dataset.view==='flat'||(!dx&&!dy))return;
    view.pan(dx,dy);ui.pan(true);animate();
  }
  // A swipe along the bottom controls or leaving fullscreen can scroll
  // the page. Bring the entire instrument back before opening its drawer.
  const align=()=>{
    if(signal.aborted||shell.matches(':fullscreen,.scene-expanded'))return;
    const r=shell.getBoundingClientRect();
    if(r.top<0||r.bottom>innerHeight+1)shell.scrollIntoView({block:'start',behavior:'instant'});
  };
  function input(){
    const {hud}=ui;
    event(window,'keydown',e=>{
      if(station||e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented||!shell.contains(e.target))return;
      if(leg)return leg.key(e);
      if(e.key==='Escape'){
        e.preventDefault();
        if(stationPending){cancelBoarding();ui.hud.focus({preventScroll:true});animate();}
        else if(ui.menu)ui.close();else leave();
        return;
      }
      if(ui.menu)return;
      if(e.key===' '||e.key==='Enter'){
        if(e.target.closest('button,a'))return;
        if(!e.repeat)primary();
      }else if(e.key==='ArrowLeft')pan(.094,0);
      else if(e.key==='ArrowRight')pan(-.094,0);
      else if(e.key==='ArrowUp')pan(0,.084);
      else if(e.key==='ArrowDown')pan(0,-.084);
      else if(e.key==='Home')reset();
      else return;
      e.preventDefault();
    });
    // A fast pan can start a native fling, which consumes the very next
    // tap even on a stationary button. Cancel only the camera gesture.
    // Keep native clicks, zoom and scrolling inside the flight manual.
    hud.addEventListener('touchmove',e=>{
      if(e.cancelable&&e.touches.length===1&&!e.target.closest('button,.mission-drawer'))e.preventDefault();
    },{passive:false,signal});
    event(hud,'pointerdown',e=>{
      if(e.button!==0||e.target.closest('button,.mission-drawer'))return;
      if(leg?.dismiss())return;
      if(ui.menu){ui.close();return;}
      down={id:e.pointerId,x:e.clientX,y:e.clientY};
      hud.focus({preventScroll:true});hud.setPointerCapture(e.pointerId);
    });
    event(hud,'pointermove',e=>{
      if(e.pointerId!==down?.id)return;
      pan((e.clientX-down.x)*.006,(e.clientY-down.y)*.005);
      down.x=e.clientX;down.y=e.clientY;
    });
    for(const key of ['pointerup','pointercancel','lostpointercapture'])event(hud,key,()=>{down=null;});
    event(world,'webglcontextlost',()=>{if(!signal.aborted){if(station)closeStation();fallback();animate();}});
    event(window,'island-display',animate);
    event(document,'visibilitychange',()=>{
      stamp=null;
      if(document.hidden){cancelAnimationFrame(request);request=0;}
      else animate();
    });
    event(document,'fullscreenchange',()=>requestAnimationFrame(align));
    observer=new ResizeObserver(()=>{
      if(signal.aborted)return;
      align();resizePending=true;animate();
    });
    observer.observe(viewport);
  }
  async function activate(){
    if(!document.fullscreenElement)shell.scrollIntoView({block:'start',behavior:'instant'});
    await Promise.all([
      styleSheet(signal),
      readSky(signal).then(data=>{assets=data;})
    ]);
    if(signal.aborted){assets?.image?.close();return;}
    host=flightHost();
    ui=instruments(options,actions,assets);
    if(host){
      world.hidden=false;
      ui.hud.dataset.view='3d';
      try{view=flightView(host,assets,studyAssets,shell);}catch(e){fallback(e);}
    }else fallback();
    input();
    ui.hud.focus({preventScroll:true});
    tick(performance.now());
  }
  function deactivate(){
    controller.abort();cancelAnimationFrame(request);observer?.disconnect();
    stationPending=null;station?.();station=null;
    cancelTrip();leg?.dispose();leg=null;
    if(view)view.dispose();else assets?.image?.close();
    ui?.dispose();
    view=ui=assets=host=null;
    performance.clearMarks('island:flight');
  }
  return {activate,deactivate};
}
