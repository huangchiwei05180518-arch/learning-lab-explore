import {droneSeal} from '../challenge-labels.js?v=1';
import {learned,complete} from '../learning-record.js';
import {playSession} from './session.js';
import {survey,pilot,clamp,closeHeight,wideHeight} from './drone-flight.js';
import {droneView} from './drone-view.js';
import style from './drone.css';

const icon=`<svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.5">
  <path d="M3 11V5h6m14 0h6v6m0 10v6h-6M9 27H3v-6"/><circle cx="16" cy="16" r="7"/>
  <circle cx="16" cy="16" r="2" fill="currentColor"/></svg>`;
const markup=`
<div class="drone" data-leg="approach">
  <div class="quad-head">
    <div class="quad-badge">${icon}<output aria-live="off"></output></div>
    <button type="button" data-look aria-keyshortcuts="C" hidden>俯拍</button>
    <button type="button" data-pause aria-keyshortcuts="P" hidden>暫停</button>
    <button type="button" data-leave aria-keyshortcuts="Escape">回岩岸</button>
  </div>
  <div class="quad-task" hidden>
    <strong role="status"></strong><span></span>
  </div>
  <div class="quad-frame" aria-hidden="true" hidden><i></i><b></b></div>
  <div class="quad-pin" aria-hidden="true" hidden></div>
  <div class="quad-controls" hidden>
    <div class="quad-stick" role="img" aria-label="拖動搖桿飛行，也可用方向鍵或點水面">
      <svg viewBox="0 0 96 96" aria-hidden="true"><path d="M39 14 48 5l9 9ZM39 82l9 9 9-9ZM14 39 5 48l9 9ZM82 39l9 9-9 9Z"/>
        <circle cx="48" cy="48" r="30" stroke-width="1.25" fill="none" stroke="#cae4eb"/></svg><i></i>
    </div>
    <button type="button" data-alt aria-keyshortcuts="E Q"><b></b><span></span></button>
    <button type="button" data-snap aria-keyshortcuts="Space">${icon}<span>快門</span></button>
  </div>
  <div class="quad-deck">
    <strong role="status"></strong>
    <div class="quad-prints" hidden>
      <figure><canvas aria-label="三公尺高的取景"></canvas><figcaption>高 3 m　寬 3 m</figcaption></figure>
      <figure><canvas aria-label="六公尺高的取景"></canvas><figcaption>高 6 m　寬 6 m</figcaption></figure>
    </div>
    <small></small>
    <button type="button" data-go hidden></button>
  </div>
</div>`;

const say=(node,text)=>{if(node.textContent!==text)node.textContent=text;};
const attr=(node,name,value)=>{if(node.getAttribute(name)!==String(value))node.setAttribute(name,value);};
const show=(node,yes)=>{if(node.hidden===!!yes)node.hidden=!yes;};
const arrows=['→','↘','↓','↙','←','↖','↑','↗'];
const keys={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],
  ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1]};

function open({engine,root,q,on,focus,exit,reduce}){
  const host=engine.droneHost();
  if(!host)throw Error('請先回岩岸潮間帶');
  const p=survey(host);
  const pad=q('.drone'),head=q('output'),look=q('[data-look]'),pauseKey=q('[data-pause]');
  const task=q('.quad-task'),hint=q('.quad-task strong'),distance=q('.quad-task span');
  const box=q('.quad-frame'),pin=q('.quad-pin');
  const deck=q('.quad-deck'),title=q('.quad-deck strong'),caption=q('small'),go=q('[data-go]');
  const controls=q('.quad-controls'),shutter=q('[data-snap]'),alt=q('[data-alt]');
  const stick=q('.quad-stick'),thumb=q('.quad-stick i');
  const gallery=q('.quad-prints'),prints=[...gallery.querySelectorAll('canvas')];
  const game=pilot(p,n=>view.capture(n),()=>complete(droneSeal.id,true),reduce),{s}=game;
  const view=droneView(host,p,game,engine.studyAssets,reduce,prints);
  const pressed=new Map(),touch=matchMedia('(pointer:coarse)').matches;
  let aligned=false,paused=false,dirty=true,drag,feedback='',remaining=0,previously=learned(droneSeal.id);
  let lock=0,pressedAt,pulse,still=false,idle=0;
  const playing=()=>aligned&&!paused&&game.active();
  function stop(){
    pressed.clear();drag=pulse=null;
    thumb.style.transform='';s.waypoint=null;
  }
  function update(){
    const leg=!aligned?'approach':paused?'paused':s.phase;
    const live=playing(),air=live||leg==='takeoff'||leg==='land';
    const pair=leg==='pair',done=leg==='done',home=leg==='home',high=s.alt===wideHeight;
    if(pad.dataset.leg!==leg){
      if(pair||done||leg==='wide'||leg==='home')lock=performance.now()+575;
      pressedAt=null;pad.dataset.leg=leg;
    }
    const guard=performance.now()<lock;
    go.disabled=shutter.disabled=guard;
    attr(pad,'data-shots',s.photos);attr(pad,'data-height',s.h.toFixed(1));
    pad.toggleAttribute('data-locked',s.locked);
    const top=s.angle===1&&s.down;
    pad.toggleAttribute('data-down',top);
    pad.toggleAttribute('data-steady',s.angle===Number(s.down));
    pad.toggleAttribute('data-level',s.h===game.needed()&&s.alt===s.h);
    show(look,live);show(pauseKey,live);
    say(look,s.down?'跟飛':'俯拍');
    show(controls,live);show(task,air);show(deck,!air);
    show(box,live&&top&&!home);
    say(head,air?'高 '+s.h.toFixed(1)+' m':'岩岸航拍');
    if(live){
      const place=view.aim();
      const aim=game.target(),delta=game.distance(),x=aim.x-s.x,z=aim.z-s.z;
      const arrow=arrows[(Math.round(Math.atan2(z,x)*4/Math.PI)+8)%8];
      const steady=s.locked&&s.alt===s.h&&s.h===game.needed();
      const showPin=!s.locked&&delta>.38;
      show(pin,showPin);
      if(showPin){
        const px=clamp(place.x,23,pad.clientWidth-23),py=clamp(place.y,115,pad.clientHeight-121);
        const edge=!place.visible||px!==place.x||py!==place.y;
        pin.style.left=(edge?clamp(pad.clientWidth*(.5+x/delta*.45),23,pad.clientWidth-23):px)+'px';
        pin.style.top=(edge?clamp(pad.clientHeight*(.5+z/delta*.43),110,pad.clientHeight-115):py)+'px';
        pin.classList.toggle('edge',edge);
        say(pin,edge?arrow:'');
      }
      if(top)box.style.setProperty('--edge',place.edge+'px');
      say(distance,s.locked?'已置中':arrow+' '+delta.toFixed(1)+' m');
      say(q('[data-alt] b'),high?'↓':'↑');say(q('[data-alt] span'),high?'降到 3 m':'升到 6 m');
      alt.toggleAttribute('data-cue',s.locked&&game.needed()!==s.alt);
      shutter.toggleAttribute('data-cue',steady&&(top||home));
      say(q('[data-snap] span'),home?'降落':'快門');
      let text;
      if(feedback&&remaining>0)text=feedback;
      else if(s.border)text='到了練習邊界，往箭頭飛';
      else if(!s.locked){
        if(delta<.86)text='鬆手，等無人機停穩';
        else if(home)text='飛回 H 浮臺上方';
        else if(leg==='wide')text='回到同一個圓標上方';
        else text=touch?'拖搖桿或點橙色圓標':'方向鍵或點圓標飛過去';
      }else if(s.alt!==game.needed())text=home?'降到 3 m 後再降落':high?'先降到 3 m 拍近照':'第一張拍好了，升到 6 m';
      else if(s.h!==s.alt)text='等高度穩定';
      else if(home)text='對準浮臺了，按降落';
      else if(!top)text=s.down?'鏡頭轉向下方':'切到俯拍，看標記';
      else text=high?'按快門，拍下兩個標記':'按快門，拍下橙色圓標';
      say(hint,text);
      return;
    }
    show(pin,false);
    if(air){
      say(hint,leg==='land'?'降落中，等機腳著地':'從浮臺起飛');
      say(distance,'');return;
    }
    show(gallery,pair);show(go,leg!=='approach');
    if(leg==='approach'){
      say(title,'前往海上浮臺');say(caption,'');
    }else if(leg==='ready'){
      say(title,droneSeal.name);say(caption,'在同一個圓標上方拍兩張。飛高一點，能多拍到什麼？');
      say(go,'起飛');
    }else if(leg==='paused'){
      say(title,'暫停飛行');say(caption,touch?'拖搖桿或點水面移動，鬆手就會減速。':'方向鍵移動，E 升高，Q 降低，空白鍵操作。');
      say(go,'繼續飛行');
    }else if(pair){
      say(title,'兩張照片差在哪？');
      say(caption,'高度加倍，照片拍到的寬度也加倍。右邊的三角標也入鏡了。');
      say(go,'飛回起點');
    }else if(done){
      say(title,(previously?'再次完成':'護照蓋章')+' · 無人機取景');
      say(caption,'同一鏡頭向下拍，正方形範圍從 9 m² 變 36 m²，面積變成四倍。');
      say(go,'再飛一次');
    }
  }
  function pause(value=true){
    if(!aligned||(!game.active()&&!['takeoff','land'].includes(s.phase))||value===paused)return;
    stop();paused=value;feedback='';dirty=true;lock=0;update();focus();
  }
  function act(){
    if(!aligned||performance.now()<lock)return;
    if(paused){pause(false);return;}
    const home=s.phase==='home';
    if(s.phase==='done')previously=true;
    const answer=game.action();
    feedback={away:home?'還沒到浮臺，繼續往箭頭飛':'還沒對準，往箭頭飛',hold:'先鬆手，等畫面穩定',
      height:s.alt===wideHeight?'先降到 3 m':'這張要升到 6 m',retry:'取景失敗，再按一次快門'}[answer]||'';
    if(!feedback)stop();
    remaining=1.2;dirty=true;
    update();focus();
  }
  function height(up){if(playing()){feedback='';game.rise(up);dirty=true;focus();update();}}
  function toggle(){if(playing()){dirty=true;feedback='';game.look(!s.down);focus();update();}}
  on(look,'click',toggle);
  on(pauseKey,'click',()=>pause());
  on(alt,'click',()=>height(s.alt===closeHeight));
  for(const el of [go,shutter]){
    on(el,'pointerdown',e=>{pressedAt=!e.button&&!el.disabled?el:null;});
    on(el,'pointercancel',()=>{pressedAt=null;});
    on(el,'click',e=>{
      const valid=!e.detail||pressedAt===el;
      pressedAt=null;if(valid)act();
    });
  }
  function move(e){
    if(!playing()||e.pointerId!==drag?.id)return;
    const dx=e.clientX-drag.x,dz=e.clientY-drag.y;
    if(!drag.moved&&Math.hypot(dx,dz)<5)return;
    feedback='';drag.moved=true;
    const r=Math.max(34,Math.hypot(dx,dz));
    drag.ax=dx/r;drag.az=dz/r;
    thumb.style.transform='translate('+(drag.ax*24)+'px,'+(drag.az*24)+'px)';
  }
  on(pad,'pointerdown',e=>{
    if(!playing()||e.button||e.target.closest('button')||drag)return;
    const box=stick.getBoundingClientRect(),joystick=stick.contains(e.target);
    e.preventDefault();focus();pulse=null;pad.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:joystick?box.left+box.width/2:e.clientX,
      y:joystick?box.top+box.height/2:e.clientY,ax:0,az:0,joystick,t:.115};
    move(e);
  });
  on(pad,'pointermove',move);
  for(const event of ['pointerup','lostpointercapture','pointercancel'])on(pad,event,e=>{
    if(!drag||e.pointerId!==drag.id)return;
    if(playing()&&event==='pointerup'&&!drag.joystick&&!drag.moved){
      const b=pad.getBoundingClientRect(),x=e.clientX-b.x,y=e.clientY-b.y;
      const mark=pin.getBoundingClientRect();
      if(!pin.hidden&&Math.hypot(e.clientX-mark.x-mark.width/2,e.clientY-mark.y-mark.height/2)<28){
        const target=game.target();game.point(target.x,target.z);
      }else view.destination(x,y);
      feedback='';
    }
    // A quick directional tap can land between animation frames.
    if(playing()&&event==='pointerup'&&drag.moved&&drag.t>0)pulse=drag;
    drag=null;thumb.style.transform='';
  });
  on(window,'keyup',e=>{const move=pressed.get(e.code);if(move)move.held=false;});
  return {
    transition:view.transition,returnTime:view.returnTime,dispose:view.restore,pause,
    resize(){view.resize();update();},
    key(e){
      const k=e.code;
      if((k==='Space'||k==='Enter')&&e.target.closest('button'))return;
      if(!keys[k]&&!['KeyP','Space','Enter','KeyC','KeyE','KeyQ','PageUp','PageDown'].includes(k))return;
      e.preventDefault();if(e.repeat)return;
      if(k==='KeyP'){pause(!paused);return;}
      if(k==='Enter'||k==='Space'){act();return;}
      if(!playing())return;
      if(keys[k]){feedback='';pulse=null;pressed.set(k,{held:true,t:.109});}
      if(k==='KeyC')toggle();
      if(k==='KeyE'||k==='PageUp')height(true);
      if(k==='KeyQ'||k==='PageDown')height(false);
    },
    tick(dt){
      if(!aligned){aligned=view.position(dt);update();return true;}
      if(lock&&performance.now()>=lock){lock=0;update();}
      const move=!paused&&(game.active()||s.phase==='takeoff'||s.phase==='land');
      if(!dirty&&!move)return false;
      if(move){
        remaining-=dt;
        const stick=drag||pulse;
        let x=stick?.ax||0,z=stick?.az||0;
        if(stick&&(stick.t-=dt)<=0)pulse=null;
        for(const [key,m] of pressed){
          if(!m.held&&m.t<=0){pressed.delete(key);continue;}
          const [a,b]=keys[key];
          x+=a;z+=b;m.t-=dt;
        }
        game.advance(dt,x,z);
      }
      // A settled downward shot is a still preview. Render it at full
      // resolution once, then wait for input instead of repainting the sea.
      const fixed=move&&s.locked&&s.angle===1&&s.down&&s.h===s.alt;
      const hover=move&&game.active()&&!s.down&&!s.angle&&s.h===s.alt&&
        Math.hypot(s.vx,s.vz)<.008&&!s.waypoint&&s.roll**2+s.pitch**2<.00001;
      idle+=dt;
      if(!dirty&&((fixed&&still)||(hover&&!still&&idle<.032))){
        if(remaining<=0&&feedback){feedback='';update();}
        return false;
      }
      view.render(move?idle:0,move&&!fixed&&s.phase!=='done'&&s.phase!=='pair');
      idle=0;still=fixed;
      dirty=false;update();return true;
    }
  };
}
export const play=(viewer,engine,done)=>playSession({viewer,engine,done,name:droneSeal.name,style,markup,open});
