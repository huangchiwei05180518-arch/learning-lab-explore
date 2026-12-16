import {createSolarRenderer} from '../../galaxy-models.js?v=island-meridian-1';
import {skyReference} from '../sky-frame.js';
import {DAY,FIRST,LAST,ephemeris,worlds} from './orbits.js';
import {paint} from './diagram.js';
import {panel} from './panel.js';

let sheet;
export function styles(){
  return sheet??=new Promise((ok,fail)=>{
    const link=document.createElement('link');
    link.rel='stylesheet';link.href=new URL('./table.min.css?v=island-planets-1',import.meta.url);
    link.onload=ok;link.onerror=()=>{sheet=null;link.remove();fail(new Error('orrery CSS'));};
    document.head.append(link);
  });
}

const small=new Set(['mercury','earth','sun','mars','jupiter']);
const limit=(x,a,b)=>Math.max(a,Math.min(b,x));
const clamp=ms=>limit(Math.round(ms),FIRST,LAST);
const pitch=.979;
const closeHeight=.54;
const speeds=[7,.25];
const upper=Math.PI/2;
export function createTable(options){
  const {canvas,stage,studyAssets,sync,redraw}=options;
  const epoch=clamp(skyReference().epoch);
  const view={epoch,index:6,trueScale:false,close:false,measure:false,edge:false,
    inner:false,playing:false,angle:0,height:pitch,detailAngle:0,detailHeight:closeHeight};
  const controller=new AbortController();
  const {signal}=controller;
  const listen=(el,event,fn)=>el.addEventListener(event,fn,{signal});
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let planets=ephemeris(epoch),picks,focus=0,transition=0,ticker=0,previous;
  let open='',drag,cache='',wasSet=false;
  let box,artist,pending=worlds.length,sharp=0;
  const waiting=new Set(),large=new Set(),broken=new Set();
  const hud=panel(options,view,{show,choose,step,play,adjust,scale,closeup,preset});
  function request(){
    if(!signal.aborted)redraw();
  }
  function setDate(ms){
    view.epoch=clamp(ms);planets=ephemeris(view.epoch);wasSet=true;
  }
  function pause(){
    if(!view.playing)return;
    cancelAnimationFrame(ticker);view.playing=false;
    hud.update();request();
  }
  function adjust(ms){
    pause();setDate(ms);hud.update();request();
  }
  function step(n){adjust(view.epoch+n*DAY);}
  function tick(now){
    if(signal.aborted||!view.playing)return;
    if(now-previous>=1000/35){
      const seconds=Math.min(.29,(now-previous)/1000);previous=now;
      setDate(view.epoch+seconds*DAY*speeds[Number(view.close)]);
      if(view.epoch>=LAST){pause();return;}
      request();
    }
    ticker=requestAnimationFrame(tick);
  }
  function play(){
    if(view.playing){pause();return;}
    if(view.epoch>=LAST)return;
    show('');view.playing=true;previous=performance.now();
    hud.update();request();ticker=requestAnimationFrame(tick);
  }
  function show(page){
    if(page)pause();
    const old=open;open=open===page?'':page;
    // The guide is glass over a paused instrument. Opening a reader
    // must not submit another frame or overwrite its pixels.
    hud.unfold(open,old);
  }
  function preset(mode){
    if(mode==='over'){
      view.height=view.height===upper?pitch:upper;
      view.angle=0;
    }else if(mode==='inner'){
      view.inner=!view.inner;
      if(view.inner&&(view.index===0||view.index>4))view.index=3;
    }else{
      view.measure=mode==='measure';view.edge=mode==='edge';
      // A two-degree grazing view preserves a visible sliver of a zero-
      // thickness ring. The angle tool uses an exact edge-on projection.
      view.detailHeight=mode==='free'?closeHeight:mode==='edge'?.035:0;
      view.detailAngle=0;
    }
    hud.update();request();
  }
  function scale(exact){
    if(exact===view.trueScale)return;
    view.trueScale=exact;view.inner=false;
    hud.update();request();
  }
  function zoom(want){
    pause();show('');cancelAnimationFrame(transition);
    if(want&&!view.close)preset('free');
    view.close=want;hud.update();
    const initial=focus,goal=Number(want),t0=performance.now();
    function advance(t){
      const part=reduce.matches||initial===goal?1:limit((t-t0)/560,0,1);
      focus=initial+(goal-initial)*part*part*(3-2*part);
      if(part===1)focus=goal;
      request();
      if(part<1)transition=requestAnimationFrame(advance);
    }
    advance(t0);
  }
  function choose(index){
    if(index>4)view.inner=false;
    view.index=index;
    if(view.close&&view.edge&&index!==6)preset('free');
    zoom(true);
    canvas.focus({preventScroll:true});
  }
  function closeup(){zoom(!view.close);}
  function pan(dx,dy){
    if(view.close){
      view.detailAngle+=dx;view.detailHeight=limit(view.detailHeight+dy,-upper,upper);
      view.measure=view.edge=false;
    }else{
      view.angle+=dx;view.height=limit(view.height+dy,-upper,upper);
    }
    hud.update();request();
  }
  const keys={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,.13],ArrowDown:[0,-.13]};
  listen(canvas,'keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented)return;
    if(open&&e.key!=='Escape'){show('');canvas.focus({preventScroll:true});}
    if(Object.hasOwn(keys,e.key))pan(...keys[e.key]);
    else if(e.key===' ')play();
    else if(e.key==='Enter')closeup();
    else if(/^[0-8]$/.test(e.key))choose(Number(e.key));
    else return;
    e.preventDefault();
  });
  listen(stage,'keydown',e=>{
    if(e.key!=='Escape'||e.defaultPrevented||document.querySelector('dialog[open]'))return;
    if(open)show('');
    else if(view.close)zoom(false);
    else return;
    e.preventDefault();canvas.focus({preventScroll:true});
  });
  // Chromium may suppress the compatibility click immediately after a
  // drag. Accept one-finger taps on the fixed toolbar on touchend, keeping
  // the scrollable drawer, native time picker and keyboard clicks native.
  let tap;
  listen(hud.ui,'touchstart',e=>{
    const button=e.target.closest('.or-top button,.or-foot button');
    tap=button&&e.touches.length===1?{button,point:e.touches[0]}:null;
  });
  listen(hud.ui,'touchcancel',()=>{tap=null;});
  listen(hud.ui,'touchend',e=>{
    if(!tap)return;
    const {button,point}=tap;tap=null;
    const end=e.changedTouches[0];
    if(e.cancelable&&end.identifier===point.identifier&&
       Math.hypot(end.clientX-point.clientX,end.clientY-point.clientY)<9){
      e.preventDefault();button.click();
    }
  });
  listen(canvas,'pointerdown',e=>{
    if(drag||e.button!==0)return;
    drag={x:e.clientX,y:e.clientY,id:e.pointerId,moved:0};
    canvas.setPointerCapture(e.pointerId);
  });
  listen(canvas,'pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const x=e.clientX-drag.x,y=e.clientY-drag.y;
    drag.x=e.clientX;drag.y=e.clientY;drag.moved+=Math.hypot(x,y);
    if(drag.moved>4&&!open)pan(.012*x,.011*y);
  });
  listen(canvas,'lostpointercapture',e=>{if(drag?.id===e.pointerId)drag=null;});
  listen(canvas,'pointerup',e=>{
    if(!drag||drag.id!==e.pointerId||drag.moved>4)return;
    if(open){show('');return;}
    if(!picks)return;
    const rect=canvas.getBoundingClientRect();
    const x=e.clientX-rect.left,y=e.clientY-rect.top;
    const dist=p=>Math.hypot(p.x-x,p.y-y);
    const hit=picks.hits.filter(p=>Math.abs(p.x-x)<=p.w+2&&Math.abs(p.y-y)<=p.h+6);
    const nearby=picks.items.filter(p=>dist(p)<=Math.max(22,p.radius+7));
    const target=(hit.length?hit:nearby).sort((a,b)=>dist(a)-dist(b))[0];
    if(target)choose(target.i);
  });
  listen(document,'visibilitychange',()=>{if(document.hidden)pause();});
  // Do not keep painting moving planets under the in-place reader.
  listen(document,'click',event=>{
    if(event.target.closest('#exhibit,#city-study-controls,.city-study-detail,.or-read'))pause();
  });

  function meter(pixels){
    const software=artist.cpuOnly;
    const stamp=[pixels,pending,large.size,sharp].join('/');
    if(stamp===cache)return;
    cache=stamp;
    // The island measures shared meshes, decoded surfaces and mip levels
    // via sceneBytes. Add the visible and offscreen raster planes, CPU
    // projections, draw buffer and each in-flight image separately.
    const draw=software?Math.min(pixels,480000)*12+9*191000+1390000:pixels*8;
    const scratch=32768+pixels*4+draw+pending*336000+sharp*580000+180*180*4*3;
    studyAssets?.(artist.root,software,scratch,'sky');
  }
  function sharpen(id){
    if(!artist.has(id)||!small.has(id)||waiting.has(id)||large.has(id)||broken.has(id)||sharp)return;
    waiting.add(id);sharp++;cache='';
    artist.sharpen(id,signal).then(()=>large.add(id)).catch(()=>broken.add(id)).finally(()=>{
      sharp--;waiting.delete(id);request();
    });
  }
  function notice(){
    const done=pending===0;
    const msg=artist.unavailable?'繪圖中斷 · 示意球備援':broken.size?'部分材質未載入 · 簡化圖示':
      !done?'正在載入行星…':artist.cpuOnly?'軟體繪圖備援':'';
    hud.notice.hidden=!msg;
    if(hud.notice.textContent!==msg)hud.notice.textContent=msg;
    const ready=String(done&&!sharp);
    if(stage.dataset.modelReady!==ready)stage.dataset.modelReady=ready;
  }
  function render(ctx,width,height,ratio){
    if(!artist||signal.aborted)return;
    if(!box){
      const area=hud.core.getBoundingClientRect(),rect=canvas.getBoundingClientRect();
      box={x:area.left-rect.left,y:area.top-rect.top,w:area.width,h:area.height};
    }
    if(view.close)sharpen(planets[view.index].id);
    meter(canvas.width*canvas.height);notice();
    picks=paint(ctx,planets,view,box,focus,artist,{width,height,ratio});
    const current=planets[view.index];
    if(picks)hud.values(current,picks.radius,!artist.has(current.id));
  }
  canvas.setAttribute('aria-label','太陽系模型。方向鍵轉動，0 選太陽，1 到 8 選行星，Enter 切換近看，空白鍵播放或暫停。');
  hud.update();
  artist=createSolarRenderer(request,{study:true});
  for(const {id} of worlds){
    artist.load(id,undefined,signal,small.has(id)).catch(()=>broken.add(id)).finally(()=>{
      pending--;request();
    });
  }
  const resized=new ResizeObserver(()=>{box=null;request();});
  resized.observe(canvas);
  resized.observe(hud.core);
  return {render,pause,close(){
    controller.abort();resized.disconnect();
    cancelAnimationFrame(ticker);cancelAnimationFrame(transition);
    hud.close();artist.dispose();studyAssets?.(null,true,0,'sky');
    if(wasSet)sync(view.epoch);
  }};
}
