import * as T from '../../vendor/three.module.js';
import {clearDeck,deckPlan as deck,stationInterior} from './station-interior.js';
import skin from './station-style.js';
import {visit,measured} from './mission-log.js';
import {deckPath} from './deck-route.js';
import {frameClock,light} from '../display.js';
import {trail} from '../path-hud.js';
import {labels,sequence,shortName} from './deck-screen.js';
import {brief} from './deck-brief.js';

// One visit borrows the suspended flight's renderer. The visitor and
// flight share no controls; a panel only drives its own instrument.
const rooms={
  corridor:{name:'主走廊',guide:'直走到觀景艙，右側黃門通往微重力艙。'},
  hatch:{name:'對接口艙壓表',action:'比較艙壓',aim:'看向艙門',target:deck.hatch},
  air:{name:'空氣處理機',action:'調整空氣處理',aim:'看向濾床',target:deck.air},
  power:{name:'太陽能配電盤',action:'比較發電量',aim:'看向配電盤',target:deck.power},
  microgravity:{action:'微重力實驗',name:'微重力實驗艙',guide:'對照兩座實驗柱，觀察小球相對盒子的位移。',aim:'看向設備',target:deck.rack},
  observation:{action:'地球觀測實驗',name:'觀景艙',guide:'走近圓窗，沿著地球邊緣看弧度。',aim:'看向地球',target:deck.port}
};
const moves=[
  ['↑','w','前進'],['↓','s','後退'],['←','a','向左走'],['→','d','向右走'],
  ['↶','q','向左轉'],['↷','e','向右轉']
];
const aliases={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'};
let experimentRetries=0;

export function mountStationTour({viewport,view,onExit}){
  const life=new AbortController(),{signal}=life;
  const listen=(el,event,fn,capture=false)=>el.addEventListener(event,fn,{signal,capture});
  const node=(tag,cls,copy='')=>{
    const el=document.createElement(tag);
    el.className=cls;el.textContent=copy;
    return el;
  };
  const button=(cls,copy,action)=>{
    const el=node('button','st-button '+cls,copy);
    el.type='button';listen(el,'click',action);return el;
  };
  const root=node('section','station-tour');
  root.tabIndex=0;root.setAttribute('aria-label','太空站第一人稱參觀');
  const focus=()=>root.focus({preventScroll:true});
  const style=node('style','station-style',skin);
  const pan=node('div','station-pan');
  const exit=button('station-exit','回到停靠',onExit);
  exit.append(node('span','','畫面'));
  exit.setAttribute('aria-label','回到停靠畫面');
  const foot=node('div','station-foot');
  const place=node('div','station-place');
  const title=node('strong','station-place-title');
  title.setAttribute('aria-live','polite');
  const guide=node('span','station-guide');
  const help=node('span','station-help',
    matchMedia('(pointer:coarse)').matches?'按住移動，拖曳轉頭 · 教學步行示意':'WASD 或方向鍵移動，Q / E 或拖曳轉頭 · 教學步行示意');
  help.title='教學示意，非實際微重力走法。';
  guide.id='station-directions';
  root.setAttribute('aria-describedby',guide.id);
  place.append(title,guide,help);
  const nav=node('div','station-navigation');
  const actions=node('div','station-room-actions');
  const movement=node('div','station-movement');
  const card=node('section','station-card');card.hidden=true;
  const sensor=node('div','station-sensor');sensor.hidden=true;
  sensor.setAttribute('aria-hidden','true');
  const quiet=button('station-quiet','',()=>setQuiet(!noHUD));
  quiet.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M3 8V4h5m8 0h5v4M3 16v4h5m8 0h5v-4"/><circle cx="12" cy="12" r="4.1"/></svg>';
  quiet.setAttribute('aria-keyshortcuts','H');
  const door=node('span','station-door','微重力實驗艙');
  const projection=new T.Vector3(),buffer=new T.Vector2();
  door.hidden=true;
  root.append(style,pan,exit,quiet,foot,sensor,card,door);
  viewport.append(root);
  let cabin,eye,observer,raf=0,stamp=0,slow=0,low=false;
  let [x,z]=deck.entry,yaw=0,pitch=0,drag,armed,room='',noHUD=false,frameRack=false;
  let cleanup,serial=0,alternative,station='',height=400,orbitMinute=null;
  const pathHUD=trail(root,place);
  const floor=[deck.passage,deck.laboratory].map(([l,r,a,b])=>[[l,a],[r,a],[r,b],[l,b]]);
  const project=(u,v,w)=>projection.set(u,v,w).project(eye);
  let board=null,revisit=null;
  const buttons=new Map(),pressed=new Map(),album=new Map();
  // Only two small previews live in a deck visit. The textual log may
  // outlive it, but no data URL, canvas or GL resource crosses the exit.
  const track=(extra=0)=>{
    let previews=0;
    for(const url of album.values())previews+=url.length*2+240*135*4;
    view.lunar.record([cabin.scene,cabin.windows],previews+extra+(board?256*484*4:0));
  };
  const camera={
    get:key=>album.get(key),
    take(runs){
      for(const key of album.keys())if(!runs.some(row=>row.setup===key))album.delete(key);
      const key=runs.at(-1).setup;
      album.delete(key);
      track(240*135*8);
      try{
        const shot=draw(true);
        if(shot)album.set(key,shot);
      }finally{track();}
    }
  };

  function setQuiet(hide){
    stop();noHUD=hide;
    root.toggleAttribute('data-quiet',hide);
    foot.hidden=hide;
    if(hide){door.hidden=true;pathHUD.conceal();}else queue();
    quiet.title=hide?'顯示艙內操作 (H)':'收起艙內操作 (H)';
    quiet.setAttribute('aria-label',quiet.title);
    quiet.setAttribute('aria-pressed',String(hide));
    focus();
  }
  // Keep the position and orientation unchanged while the reader opens.
  // The experiment retains its readings independently of the camera.
  function closeCard(){
    serial++;stop();cleanup?.();cleanup=null;
    card.hidden=true;sensor.hidden=true;sensor.textContent='';height=400;orbitMinute=null;card.replaceChildren();
    quiet.hidden=!!alternative;foot.hidden=noHUD||!!alternative;
    if(alternative)alternative.hidden=false;
    focus();queue();
  }
  async function inspect(key){
    if(!card.hidden||!rooms[key]?.target)return;
    stop();
    const request=++serial;
    card.hidden=false;foot.hidden=true;quiet.hidden=true;door.hidden=true;pathHUD.conceal();
    if(alternative)alternative.hidden=true;
    const top=node('div','station-card-head'),close=button('','關閉實驗',closeCard);
    top.append(node('strong','',rooms[key].name),close);
    const inner=node('div','station-card-body','正在準備實驗…');
    card.append(top,inner);
    close.focus({preventScroll:true});
    card.scrollTop=0;queue();
    try{
      const mod=await (experimentRetries?
        import(new URL('./station-experiments.js?retry='+experimentRetries,import.meta.url).href):
        import('./station-experiments.js'));
      if(signal.aborted||request!==serial)return;
      inner.replaceChildren();
      const sync=cabin?(sample,values)=>{
        if(key==='microgravity'){
          cabin.release(values.elapsed,sample);
          sensor.textContent=values.elapsed.toFixed(2)+' s　A ↓ '+sample.a.down.toFixed(3)+' m　B ↓ '+sample.b.down.toFixed(3)+' m';
        }else if(key==='observation'){
          height=values.height;orbitMinute=values.minute;
          sensor.textContent='模擬高度 '+height+' km　地心角 '+sample.degrees.toFixed(1)+'°';
        }else{
          cabin.reading(key,sample);
          sensor.textContent=sample.summary;
        }
        queue();
      }:null;
      cleanup=mod.mountStationExperiment(inner,key,sync,cabin&&key==='observation'?camera:null);
    }catch(error){
      experimentRetries++;
      if(!signal.aborted&&request===serial)inner.textContent='實驗暫時無法載入。請關閉後再試，你仍可繼續參觀。';
    }
  }

  // Never turn the end of a walking gesture into an experiment click.
  function deliberate(cls,action){
    const el=button(cls,'',e=>{
      const ok=!el.disabled&&!pressed.size&&card.hidden&&(e.detail===0||armed===el);
      armed=null;
      if(ok)action();
    });
    listen(el,'pointerdown',e=>{armed=e.isPrimary&&!e.button&&!pressed.size&&!el.disabled?el:null;});
    listen(el,'pointercancel',()=>armed=null);
    return el;
  }
  function openBoard(){
    if(board||!card.hidden||signal.aborted||pressed.size)return;
    stop();
    const active=station||sequence[0];
    const goal=cabin?updatePosition():sequence.find(key=>!measured(key));
    board=brief(root,{x,z,active,goal,walking:!!cabin,
      close(){
        board=null;
        if(cabin)track();
        focus();queue();
      },
      choose(key){
        if(!cabin||station===key){
          if(noHUD)setQuiet(false);
          inspect(key);
          return;
        }
        revisit=measured(key)?key:null;
        priority=revisit?null:key;
        if(noHUD)setQuiet(false);
        queue();
      }
    });
    if(cabin)track();
  }
  const openPlan=deliberate('deck-open',openBoard);
  openPlan.textContent='任務板';
  openPlan.setAttribute('aria-label','開啟艙內任務板');
  openPlan.setAttribute('aria-haspopup','dialog');
  openPlan.setAttribute('aria-keyshortcuts','B');
  place.append(openPlan);
  const interact=deliberate('station-action',()=>inspect(station));
  const look=deliberate('station-aim',()=>{
    const [u,v,w]=rooms[station].target;
    frameRack=room==='microgravity';
    yaw=Math.atan2(x-u,z-w);
    pitch=Math.atan2(v-deck.eye,Math.hypot(x-u,z-w));
    focus();queue();
  });
  look.id='station-look-equipment';
  actions.append(interact,look);
  nav.append(actions,movement);foot.append(place,nav);
  // A public search link only chooses a waypoint. The normal pending
  // check below rejects unknown and already measured goals.
  const query=new URLSearchParams(location.search);
  let priority=query.get('place')==='spaceport'?query.get('goal'):null;
  listen(root,'island-priority',event=>{
    if(!sequence.includes(event.detail))return;
    if(!card.hidden)closeCard();
    if(noHUD)setQuiet(false);
    const key=event.detail;
    if(!cabin||station===key){inspect(key);return;}
    revisit=measured(key)?key:null;
    priority=revisit?null:key;
    focus();queue();
  });
  function updatePosition(){
    const next=z<deck.observationAt?'observation':x>deck.experimentAt?'microgravity':'corridor';
    const task=next==='corridor'?(z>deck.hatchAt?'hatch':z>deck.powerAt?'air':'power'):next;
    if(station!==task){
      room=next;station=task;armed=null;frameRack=false;
      const {name,aim,action}=rooms[task];
      visit(task,'太空站 · '+name);
      root.dataset.room=room;root.dataset.station=task;
      interact.textContent=action;
      interact.setAttribute('aria-label','操作'+name+'實驗');
      look.textContent=aim;
    }
    // A run, rather than crossing a room boundary, earns a check mark.
    const pending=sequence.filter(id=>!measured(id));
    if(!pending.includes(priority))priority=null;
    if(revisit===task)revisit=null;
    const goal=revisit||priority||pending[0];
    cabin.screen?.update(task,goal,sequence.filter(measured));
    let hint=rooms[room].guide;
    if(goal){
      if(goal===task)hint='在這裡'+shortName[goal]+'，留下讀值。';
      else if(room==='microgravity')hint='先離開黃門，回主走廊。';
      else if(goal==='air')hint=(z<deck.powerAt?'走過了，回黃門對面':'到黃門對面')+'找空氣處理機，測二氧化碳。';
      else if(goal==='microgravity')hint=(z<deck.laboratory[2]?'往回走，':z>deck.laboratory[3]?'沿走廊走，':'')+'穿過黃色側門，到微重力艙釋放雙球。';
      else if(goal==='power')hint='到觀景艙前的配電盤比較發電量。';
      else if(goal==='observation')hint='走到走廊盡頭，拍下地球。';
      else hint='回對接口比較艙壓。';
    }
    const tip=(goal?'下一步 · ':'五項完成 · ')+hint;
    if(guide.textContent!==tip)guide.textContent=tip;
    guide.hidden=!goal;
    const heading=rooms[task].name+'　'+(sequence.length-pending.length)+' / '+sequence.length;
    if(title.textContent!==heading)title.textContent=heading;
    root.dataset.position=x.toFixed(2)+','+z.toFixed(2);
    root.dataset.yaw=yaw.toFixed(4);root.dataset.pitch=pitch.toFixed(4);
    return goal;
  }

  function queue(){
    if(!raf&&cabin&&!signal.aborted&&!document.hidden)raf=requestAnimationFrame(frame);
  }
  // Hiding the docking controls makes the CSS box taller. Keep the live
  // WebGL buffer through that hand-off: recreating it here can present a
  // black frame while WebKit is building the cabin. The lens uses CSS aspect.
  const clock=frameClock('deck');
  let width,heightCSS,resizePending=false;
  function resize(){
    if(!eye||!cabin)return;
    const w=viewport.clientWidth,h=viewport.clientHeight;
    if(width&&(w!==width||h!==heightCSS))resizePending=true;
    width=w;heightCSS=h;
    queue();
  }
  function step(keys,dt){
    const drive=(a,b)=>Number(keys.has(a))-Number(keys.has(b));
    const front=drive('w','s'),side=drive('d','a');
    yaw+=drive('q','e')*dt*1.8;
    const distance=2.2*dt/(Math.hypot(front,side)||1);
    const dx=(side*Math.cos(yaw)-front*Math.sin(yaw))*distance;
    const dz=(-front*Math.cos(yaw)-side*Math.sin(yaw))*distance;
    if(clearDeck(x+dx,z))x+=dx;
    if(clearDeck(x,z+dz))z+=dz;
  }
  function draw(snapshot=false){
    const goal=updatePosition();
    const {renderer}=view.lunar,cv=renderer.domElement;
    const W=cv.clientWidth,H=cv.clientHeight;
    if(!W||!H)return;
    let w=W,h=H,az=yaw,alt=pitch;
    const reading=!card.hidden;
    const lab=reading&&room==='microgravity';
    if(reading){
      // Frame the apparatus at eye height, in the remaining space
      // next to the experiment. Neither stored gaze nor flight pose changes.
      const side=getComputedStyle(card).getPropertyValue('--side').trim()==='1';
      if(side)w=Math.max(1,card.offsetLeft-8);
      const bottom=side?H:card.offsetTop-6;
      h=Math.max(1,bottom-58);
      sensor.hidden=!sensor.textContent||w<240||h<180;
      sensor.style.left=w/2+'px';sensor.style.top=bottom-32+'px';
      sensor.style.maxWidth=(w-8)+'px';
      const [u,v,d]=rooms[station].target,range=Math.hypot(x-u,z-d);
      az=Math.atan2(x-u,z-d);
      alt=Math.atan2((lab?1.743:v)-deck.eye,range);
      // Size the two columns together, including a margin for the labels.
      if(lab)eye.fov=2*Math.atan(Math.max(.961*h/w,1.068)/(range-.273))*180/Math.PI;
      renderer.getSize(buffer);
      renderer.setViewport(0,(H-bottom)*buffer.y/H,w*buffer.x/W,h*buffer.y/H);
    }
    eye.aspect=w/h;
    if(!lab){
      eye.fov=T.MathUtils.clamp(2*Math.atan(.445/eye.aspect)*180/Math.PI,69,93);
      if(frameRack){
        // Fit the title below the toolbar in a close-up. Blend back to
        // the walking lens as the visitor turns away or backs up.
        const [u,,d]=deck.rack,range=Math.hypot(x-u,z-d);
        const fit=2*Math.atan(Math.max(1.465,.786/eye.aspect)/(range-.273))*180/Math.PI;
        const alignment=Math.cos(yaw-Math.atan2(x-u,z-d));
        const weight=T.MathUtils.smoothstep(alignment,.42,.94);
        eye.fov+=weight*Math.max(0,Math.min(fit,102)-eye.fov);
      }
    }
    // At wide landscape aspect ratios the corners of the near plane can
    // reach farther than the eye clearance, even with a short focal length.
    const half=Math.tan(eye.fov*Math.PI/360);
    eye.near=Math.min(.035,.075/Math.hypot(1,half,half*eye.aspect));
    eye.updateProjectionMatrix();
    eye.position.set(x,deck.eye,z);eye.rotation.set(alt,az,0,'YXZ');
    eye.updateMatrixWorld(true);
    // Place an accessible caption at the actual side opening, not an
    // always-on screen corner. Suppress it behind the camera and in labs.
    projection.set(1.68,2.18,-1).project(eye);
    door.hidden=reading||noHUD||room!=='corridor'||projection.z<0||projection.z>1||
      Math.abs(projection.x)>.97||Math.abs(projection.y)>.64||Math.abs(z+1)>5;
    if(!door.hidden){
      door.style.left='clamp(58px,'+(projection.x+1)*50+'%,100% - 58px)';
      door.style.top=(1-projection.y)*50+'%';
    }
    if(!goal||reading||noHUD||alternative)pathHUD.hide();
    else{
      const path=deckPath(deck,x,z,goal);
      const turn=path.length>1;
      const target=turn?[path[0][0],1.55,path[0][1]]:rooms[goal].target;
      const label=turn?(goal==='microgravity'?'到黃門':'回走廊'):labels[goal];
      pathHUD.show({x,z,yaw},path,floor,target,project,label,2.2,goal===station);
      if(goal==='microgravity'&&!door.hidden&&room==='corridor')pathHUD.conceal();
    }
    try{
      view.station.windowView(eye,cabin.scene,height,orbitMinute);
      renderer.render(cabin.windows,eye);
      if(!snapshot)clock.paint(low);
      if(snapshot){
        // Copy inside the paint call. WebGL's drawing buffer is transient.
        const thumb=document.createElement('canvas');
        thumb.width=240;thumb.height=135;
        const r=cv.width/W,s=cv.height/H;
        const width=Math.min(w,h*16/9),high=width*9/16;
        thumb.getContext('2d').drawImage(cv,(w-width)*r/2,(58+(h-high)/2)*s,width*r,high*s,0,0,240,135);
        return thumb.toDataURL('image/webp',.86);
      }
    }finally{
      if(reading)renderer.setViewport(0,0,buffer.x,buffer.y);
    }
  }
  function frame(now){
    raf=0;
    if(!cabin||signal.aborted)return;
    if(clock.skip(now))return queue();
    if(resizePending){resizePending=false;view.resize();}
    const walking=pressed.size&&card.hidden;
    const elapsed=stamp?Math.max(0,(now-stamp)/1000):0;
    stamp=walking?now:0;
    if(walking){
      if(elapsed>.04&&slow<3)slow++;
      const keys=new Set(pressed.values());
      for(let left=Math.min(elapsed,.11);left>0;left-=.04)step(keys,Math.min(left,.04));
    }
    const next=light()||!!((walking||drag)&&slow>=3);
    if(low!==next){low=next;view.detail(low);}
    draw();
    if(view.needsRepaint()||walking)queue(); // No idle frame loop.
  }
  function press(id,key){
    if(!cabin||!card.hidden||pressed.has(id))return;
    armed=null;
    // The first short tap must respond even if it ends before the next RAF.
    if(!pressed.size){stamp=performance.now();step(new Set([key]),.035);}
    pressed.set(id,key);buttons.get(key).toggleAttribute('data-held',true);queue();
  }
  function release(id){
    const key=pressed.get(id);
    if(!key)return;
    pressed.delete(id);
    if(!Array.from(pressed.values()).includes(key))buttons.get(key).removeAttribute('data-held');
    if(!pressed.size){stamp=0;queue();}
  }
  function stop(){
    armed=drag=null;stamp=0;
    for(const id of pressed.keys())release(id);
    if(low)queue();
  }
  for(const [label,key,name] of moves){
    const el=button('',label,e=>{
      if(e.detail===0){press('tap',key);release('tap');}
    });
    buttons.set(key,el);el.setAttribute('aria-label',name);
    listen(el,'pointerdown',e=>{
      if(e.button!==0||!card.hidden)return;
      e.preventDefault();el.setPointerCapture(e.pointerId);
      focus();press(e.pointerId,key);
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])
      listen(el,type,e=>release(e.pointerId));
    movement.append(el);
  }
  // Fullscreen moves focus to the shared canvas (or its toggle). Keep
  // movement scoped to the active visitor, including those two targets.
  // Capture these keys before the suspended street walker consumes WASD.
  listen(viewport.closest('#viewer')||root,'keydown',e=>{
    if(!root.contains(e.target)&&!e.target.matches('#world,#scene-fullscreen'))return;
    if(board||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return;
    const k=e.key.toLowerCase(),key=aliases[k]||k;
    if(k==='escape'){
      if(!e.repeat){if(!card.hidden)closeCard();else onExit();}
    }else if(!cabin||!card.hidden||e.target.closest('input,select,a'))return;
    else if(k==='b'){if(!e.repeat)openBoard();}
    else if(k==='h'){if(!e.repeat)setQuiet(!noHUD);}
    else if(buttons.has(key)){if(!e.repeat)press(k,key);}
    else return;
    e.preventDefault();e.stopPropagation();
  },true);
  listen(window,'keyup',e=>release(e.key.toLowerCase()));
  listen(window,'island-display',queue);
  listen(window,'blur',stop);
  listen(document,'visibilitychange',()=>{stop();queue();});
  // Mount the dialog on the completed click. Opening it on pointerup lets
  // touch compatibility clicks land on the equipment under the fingertip.
  let panelHit=false;
  listen(pan,'pointerdown',e=>{
    panelHit=false;
    if(!cabin||!card.hidden||e.button!==0||drag)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,travel:0};
    armed=null;pan.setPointerCapture(e.pointerId);focus();
  });
  listen(pan,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return;
    drag.travel+=Math.hypot(e.clientX-drag.x,e.clientY-drag.y);
    yaw-=(e.clientX-drag.x)*.006;
    pitch=T.MathUtils.clamp(pitch-(e.clientY-drag.y)*.005,-1.24,1.24);
    drag.x=e.clientX;drag.y=e.clientY;queue();
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])
    listen(pan,type,e=>{
      if(e.pointerId!==drag?.id)return;
      const click=type==='pointerup'&&drag.travel<5&&!pressed.size&&cabin?.screen;
      drag=null;queue();
      if(click){
        const r=pan.getBoundingClientRect();
        panelHit=cabin.screen.hit(eye,2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height);
      }
    });

  listen(pan,'click',()=>{
    if(!panelHit)return;
    panelHit=false;
    openBoard();
  });

  function releaseDeck(){
    observer?.disconnect();cancelAnimationFrame(raf);
    if(cabin){
      cabin.dispose();cabin=null;
      if(low)view.detail(false);
      view.lunar.record([]);
    }
  }
  function destroy(){
    if(signal.aborted)return;
    life.abort();board?.();board=null;cleanup?.();album.clear();releaseDeck();
    root.remove();
  }
  function fallback(){
    releaseDeck();
    root.setAttribute('aria-label','太空站文字備援');
    root.removeAttribute('aria-describedby');
    root.style.background='#0c2237';foot.hidden=pan.hidden=quiet.hidden=true;
    alternative=node('div','station-fallback');
    alternative.append(node('strong','','太空站｜文字備援'),
      node('p','','3D 暫無法顯示。從對接口沿主走廊前進就是觀景艙，右側是微重力實驗艙。你仍可在這裡操作五項設備。'),
      button('','地球觀測實驗',()=>inspect('observation')),
      button('open-fallback-board','艙內任務板',openBoard),
      ...['hatch','air','power'].map(key=>button('',rooms[key].action,()=>inspect(key))),
      button('','微重力實驗',()=>inspect('microgravity')));
    root.append(alternative);focus();return destroy;
  }
  if(!view?.lunar||!view.station)return fallback();
  try{
    cabin=stationInterior(view.station.board());
    view.lunar.record([cabin.scene,cabin.windows],cabin.meter.peak);
    eye=new T.PerspectiveCamera(69,1,.035,70);
    resize();draw();
    view.lunar.record([cabin.scene,cabin.windows]);
    observer=new ResizeObserver(resize);observer.observe(viewport);observer.observe(card);
    setQuiet(false);
    return destroy;
  }catch(error){
    console.warn('Station tour unavailable',error);
    return fallback();
  }
}
