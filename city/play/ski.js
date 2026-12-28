import {skiSeal} from '../challenge-labels.js?v=1';
import {learned,complete} from '../learning-record.js';
import {playSession} from './session.js';
import {clamp,ease,piste,downhill} from './downhill.js';
import {skiView} from './ski-view.js';
import style from './ski.css';

const markup=`
  <div class="ski" data-leg="lift">
    <div class="ski-head">
      <div class="ski-ticket">
        <svg viewBox="0 0 36 28" aria-hidden="true">
          <path d="M1 25L14 2l9 14 4-8 8 17Z" fill="#ecfbff"/>
          <path d="M6 25l6-11 3 3 3-2 6 10Z" fill="#38bac1"/>
          <path d="M23 11V1l10 3-9 3" stroke="#ffbf58" fill="#ff743b" stroke-linejoin="round"/>
        </svg>
        <b></b><output aria-live="off"></output>
      </div>
      <button type="button" data-pause aria-keyshortcuts="P">暫停</button>
      <button type="button" data-leave aria-keyshortcuts="Escape">回高山</button>
    </div>
    <div class="ski-deck">
      <div role="status"><strong></strong><small></small></div>
      <div class="ski-controls">
        <button type="button" data-style></button>
        <button type="button" data-go></button>
        <button type="button" data-side="-1" aria-keyshortcuts="ArrowLeft A">← 左轉</button>
        <button type="button" data-brake aria-keyshortcuts="Space ArrowDown">煞車</button>
        <button type="button" data-side="1" aria-keyshortcuts="ArrowRight D">右轉 →</button>
      </div>
    </div>
  </div>`;
const set=(node,label)=>{if(node.textContent!==label)node.textContent=label;};
const one=n=>n.toFixed(1);

function open({engine,on,root,q,focus,reduce}){
  const host=engine.skiHost();
  if(!host)throw Error('請先回高山步道');
  const hill=piste(host);
  const game=downhill(hill,()=>complete(skiSeal.id,true)),{s}=game;
  const view=skiView(host,hill,s,engine.studyAssets,reduce);
  const pad=q('.ski'),title=q('strong'),text=q('small'),ticket=q('b'),speed=q('output');
  const pauseKey=q('[data-pause]'),go=q('[data-go]'),styleKey=q('[data-style]');
  const stop=q('[data-brake]'),turns=[q('[data-side="-1"]'),q('[data-side="1"]')];
  const touch=matchMedia('(pointer:coarse)').matches;
  let paused=false,aligned=false,dirty=true,stamped=learned(skiSeal.id);
  let previous,drag,replay,unlock=0,startKey;
  const running=()=>aligned&&!replay&&!paused&&s.phase==='run';
  function update(){
    const leg=!aligned||replay?'lift':paused?'paused':s.phase;
    const active=leg==='run',pass=leg==='done',end=pass||leg==='miss';
    const next=hill.gates[s.passed],wedge=!!s.brake;
    const here=!next&&game.predicted()>=hill.green[0]+.18;
    const late=here&&game.predicted()>hill.green[1];
    const cue=active&&!wedge&&here&&!late;
    if(end&&pad.dataset.leg!==leg){
      startKey=null;
      go.disabled=styleKey.disabled=true;
      unlock=performance.now()+660;
    }
    if(pad.dataset.leg!==leg)pad.dataset.leg=leg;
    const n=String(s.passed);
    if(pad.dataset.gates!==n)pad.dataset.gates=n;
    pad.toggleAttribute('data-stop',cue);
    pauseKey.hidden=!active;
    styleKey.hidden=!pass;
    go.hidden=leg==='lift'||active;
    stop.hidden=!active;stop.disabled=wedge;
    set(stop,wedge?'煞車中':'煞車');
    for(const b of turns){
      b.hidden=!active;b.disabled=wedge;
      const aimed=Math.abs(s.aim)>.55&&Math.sign(s.aim)===Number(b.dataset.side);
      b.toggleAttribute('data-aim',aimed);
    }
    set(ticket,active||end||paused?'旗門 '+s.passed+' / 3':'雪道 · 慢動作模擬');
    speed.hidden=!active&&!paused;
    if(!speed.hidden)set(speed,one(s.v)+' m/s');
    let headline='',sub='',button='';
    if(leg==='lift')headline='前往雪道起點';
    else if(leg==='ready'){
      headline=skiSeal.name;button='出發';
      sub='左右轉過三道門，再煞車停進綠區。';
    }else if(paused){
      headline='練習暫停';button='繼續滑行';
      sub=touch?'點左右轉彎，也能直接拖曳。':'← → 轉彎，空白鍵煞車，P 繼續。';
    }else if(active){
      if(wedge){
        headline=s.reason==='gate'?'錯過第 '+(s.passed+1)+' 門，自動停下':s.reason==='late'?'滑出綠區，自動停下':'雪板打開，慢慢停下';
      }else if(next){
        const side=next.x<0?'左':'右';
        const aimed=Math.abs(s.aim-next.x)<next.half-.22;
        headline='第 '+(s.passed+1)+' 門　'+(aimed?'保持方向':'往'+side+'轉 '+(side==='左'?'↖':'↗'));
        sub=s.passed===0?(touch?'輕點就能轉彎，也能左右拖曳。':'按 ← → 或左右拖曳轉彎。'):'穿過兩支旗桿中間。';
      }else if(late){
        headline='快滑過頭了，先煞車';
      }else if(cue){
        headline='現在煞車，停進綠區';
        sub=touch?'點一次「煞車」。':'按一下空白鍵。';
      }else{
        headline='三門通過，準備煞車';
        sub='停下來需要一段距離。';
      }
    }else{
      const {distance,speed:v}=s.stopped;
      if(pass){
        headline=(stamped?'再次完成':'護照蓋章')+' · '+skiSeal.name;
        sub=one(v)+'\u00a0m/s 煞車，滑了 '+one(distance)+'\u00a0m 才停。';
        if(previous&&previous.low!==s.low)sub+='上回 '+one(previous.speed)+'\u00a0m/s 滑了 '+one(previous.distance)+'\u00a0m。減速相同，越快要越早煞。';
        else sub+='換姿勢再滑，比一比煞停距離。';
        set(styleKey,s.low?'換回一般姿勢':'壓低身體減風阻');
        button='再滑一次';
      }else{
        if(s.reason==='gate'){
          headline='錯過第 '+(s.passed+1)+' 門';
          sub='下次提早往'+(next.x>0?'右':'左')+'轉，讓兩支雪板都過門。';
        }else if(s.reason==='early'){
          headline='停得太早了';
          sub='三道門都過了，再等「煞車」亮起。';
        }else{
          headline='滑過綠區了';
          sub=s.brake.auto?'要在進入綠區前開始煞車。':'還滑了 '+one(distance)+' m 才停，下次提早煞車。';
        }
        button='再試一次';
      }
    }
    set(title,headline);set(text,sub);text.hidden=!sub;set(go,button);
  }
  function pause(value=true){
    if(!aligned||replay||s.phase!=='run'||paused===value)return;
    drag=null;paused=value;dirty=true;update();
    if(!document.hidden)focus();
  }
  function action(change=false){
    if(!aligned||replay||unlock)return;
    focus();drag=null;
    if(paused){pause(false);return;}
    if(s.phase==='ready')game.start();
    else if(s.phase==='run')game.brake();
    else{
      if(s.phase==='done')previous={...s.stopped,low:s.low};
      stamped=learned(skiSeal.id);
      replay={t:0,x:s.x,d:s.d,yaw:s.yaw,low:change?!s.low:s.low};
      if(reduce){game.ready(replay.low);game.start();replay=null;}
    }
    dirty=true;update();
  }
  function turn(x){
    if(!running()||s.brake)return;
    focus();game.steer(x);update();dirty=true;
  }
  for(const el of [go,styleKey]){
    on(el,'pointerdown',e=>{startKey=!e.button&&!unlock&&!el.disabled?el:null;});
    on(el,'pointercancel',()=>{startKey=null;});
    on(el,'click',e=>{
      const ok=!e.detail||startKey===el;
      startKey=null;
      if(ok&&!running())action(el===styleKey);
    });
  }
  on(pauseKey,'click',()=>pause());
  for(const el of [...turns,stop]){
    const activate=()=>{
      if(!running()||s.brake)return;
      drag=null;
      if(el===stop)action();
      else turn(Number(el.dataset.side)*Math.abs(hill.gates[0].x));
    };
    on(el,'pointerdown',e=>{if(!e.button){e.preventDefault();activate();}});
    on(el,'click',e=>{if(!e.detail)activate();});
  }
  on(pad,'pointerdown',e=>{
    if(!running()||s.brake||e.button||drag||e.target.closest('button'))return;
    e.preventDefault();focus();pad.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,aim:s.aim};
  });
  on(pad,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return;
    turn(drag.aim+(e.clientX-drag.x)/clamp(pad.clientWidth/7,34,96));
  });
  for(const type of ['pointerup','lostpointercapture','pointercancel'])on(pad,type,e=>{
    if(drag?.id===e.pointerId)drag=null;
  });
  return {
    transition:view.transition,resize:view.resize,returnTime:view.returnTime,dispose:view.restore,pause,
    key(e){
      const k=e.code;
      if((k==='Space'||k==='Enter')&&e.target.closest('button'))return;
      const dir=k==='ArrowLeft'||k==='KeyA'?-1:k==='ArrowRight'||k==='KeyD'?1:0;
      if(!dir&&!['KeyP','Space','Enter','ArrowDown','KeyS'].includes(k))return;
      e.preventDefault();if(e.repeat)return;
      if(dir){drag=null;turn(dir*Math.abs(hill.gates[0].x));}
      else if(k==='KeyP')pause(!paused);
      else if(k==='Enter'){
        if(!running())action();
      }else if(running())action();
    },
    tick(dt){
      if(unlock&&performance.now()>=unlock){unlock=0;go.disabled=styleKey.disabled=false;}
      if(!aligned){aligned=view.position(dt);update();return true;}
      if(replay){
        replay.t+=dt/2.1;
        const k=1-ease(replay.t);
        s.x=replay.x*k;s.d=replay.d*k;s.yaw=replay.yaw*k;
        if(!k){game.ready(replay.low);game.start();replay=null;}
      }else if(running())game.advance(.61*dt);
      else if(!dirty)return false;
      view.render(!!replay||running());update();dirty=false;return true;
    }
  };
}

export const play=(viewer,engine,done)=>playSession({viewer,engine,done,name:skiSeal.name,style,markup,open});
