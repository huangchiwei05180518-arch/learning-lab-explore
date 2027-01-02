import {complete,learned} from '../learning-record.js';
import {sportSeals} from '../challenge-labels.js?v=1';
import {playSession} from './session.js';
import {rally,reach} from './bounce.js';
import {tableView} from './table-view.js';
import {players} from './players.js';
import style from './rally.css';

const seal=sportSeals.find(row=>row.id==='sport-rally');
const markup=`
  <canvas tabindex="-1" aria-label="桌球對打。左右移拍，球彈起後放開手指或滑鼠揮拍，也可用方向鍵和空白鍵。"></canvas>
  <div class="rally-top">
    <div class="rally-points">回球 <strong>0 / 3</strong><span aria-hidden="true"><i></i><i></i><i></i></span></div>
    <div class="rally-tools">
      <button type="button" data-pause aria-keyshortcuts="P">暫停</button>
      <button type="button" data-leave aria-keyshortcuts="Escape">離桌</button>
    </div>
  </div>
  <div class="rally-end">
    <div role="status" aria-live="polite" aria-atomic="true"><b></b><small></small></div>
    <button type="button" data-act>開球</button>
  </div>`;
const set=(el,value)=>{if(el.textContent!==value)el.textContent=value;};
function open({engine,on,q,root,focus,reduce}){
  const host=engine.courtHost();
  if(!host)throw Error('請先走到桌球練習區');
  const surface=q('canvas'),view=tableView(host,surface,engine.studyAssets);
  const draw=players(view,reduce);
  const score=q('strong'),marks=root.querySelectorAll('.rally-points i');
  const start=q('[data-act]'),pauseKey=q('[data-pause]'),end=q('.rally-end');
  const lead=q('b'),tip=q('small');
  let saved=learned(seal.id),paused=false,pointer=null,changed=true;
  const keys=new Set();
  const game=rally(event=>{
    if(event==='point'&&game.s.returns===3){
      complete(seal.id,true);
    }
  });
  const {s}=game;
  const touch=matchMedia('(pointer: coarse)').matches;
  const gesture=touch?'左右拖拍，放開揮拍':'滑鼠移動再點擊，或按 ← → 和空白鍵';
  function update(){
    draw(s);
    const {phase,ball,returns,chain,best}=s;
    const canHit=phase==='receive'&&ball.z>=1.04&&ball.z<=1.82;
    const played=returns>=3;
    set(score,played?String(returns):returns+' / 3');
    marks.forEach((el,i)=>el.classList.toggle('scored',i<returns));
    const delta=ball.x-s.x;
    const next=Math.abs(delta)<=reach?'':delta>0?'往右移':'往左移';
    let title,help,button='';
    if(paused){
      title='已暫停';help=gesture;button='繼續';
    }else if(phase==='ready'){
      title='等球彈起，回三球蓋章';help=gesture;button='開球';
    }else if(phase==='miss'){
      title=s.cause;help=played?'最高連續回球 '+best+' 次':returns?'已回的 '+returns+' 球保留，滿三球蓋章':'回滿三球蓋章，試著用拍心接球';
      button='再來';
    }else if(phase==='award'){
      title=saved?'完成三次回球':'護照蓋章 · '+seal.name;
      help='先讓來球彈一次，再回到對面。你最長連續接回 '+best+' 球。';
      button='加速練習';
    }else if(phase==='out'||phase==='reply'){
      title=phase==='reply'?'好球，'+s.note:s.note;
      help=phase==='reply'?'連續 '+chain+' 球':'球落在對面桌上才算';
    }else if(s.swung>0&&s.hit!=='hit'){
      title=s.note;help='移到球下方再揮一次';
    }else if(canHit){
      title=next?next+'，現在揮！':'現在揮！';help=touch?'放開或點一下':'點一下或按空白鍵';
    }else if(phase==='toss'||phase==='serve'){
      title=s.fast?'加速練習 · 看第一跳':'看第一跳';help='對方發球，先落在對面';
    }else{
      title=next?next+'，等球彈起':'對準了，等球彈起';
      help=s.aiming&&!s.fast?'瞄準慢動作，彈起後放開':phase==='feed'?'看第二跳，球會落在你這邊':'等這一跳就能回球';
    }
    set(lead,title);set(tip,help);set(start,button);
    start.hidden=!button;pauseKey.hidden=!!button;
    const current=paused?'paused':canHit?'swing':phase;
    if(root.dataset.phase!==current)root.dataset.phase=current;
    end.toggleAttribute('data-result',phase==='award');
    end.toggleAttribute('data-go',canHit&&!paused);
    changed=false;
  }
  function pause(value=true){
    if(value&&['award','miss','ready'].includes(s.phase))return;
    keys.clear();s.aiming=false;pointer=null;paused=value;changed=true;
  }
  function action(){
    focus();
    if(paused)pause(false);
    else{
      if(s.phase==='award')saved=true;
      game.swing();changed=true;
    }
  }
  on(start,'click',action);
  on(pauseKey,'click',()=>{focus();pause(!paused);});
  function align(e){game.move(view.input(e.clientX));changed=true;}
  on(surface,'pointerdown',e=>{
    if(pointer!==null||!e.isPrimary||e.button!==0||paused||!root.hasAttribute('data-ready'))return;
    e.preventDefault();focus();pointer=e.pointerId;s.aiming=true;surface.setPointerCapture(pointer);align(e);
  });
  on(surface,'pointermove',e=>{
    if(!paused&&(e.pointerId===pointer||pointer===null&&e.pointerType==='mouse'))align(e);
  });
  on(surface,'pointerup',e=>{
    if(pointer!==e.pointerId)return;
    pointer=null;s.aiming=false;align(e);
    if(!['ready','award','miss'].includes(s.phase))action();
  });
  on(surface,'lostpointercapture',e=>{if(e.pointerId===pointer)pause();});
  on(surface,'pointercancel',e=>{if(e.pointerId===pointer)pause();});
  on(root,'keyup',e=>{keys.delete(e.code);});
  return {
    key(e){
      if(e.target.closest('button')&&['Enter','Space'].includes(e.code))return;
      if(['ArrowLeft','ArrowRight'].includes(e.code)&&!paused){
        e.preventDefault();
        if(!e.repeat){
          game.move(s.x+(e.code==='ArrowLeft'?-.065:.065));
          keys.add(e.code);changed=true;
        }
      }
      if(['Space','Enter','KeyP'].includes(e.code)){
        e.preventDefault();
        if(!e.repeat){
          if(e.code==='KeyP')pause(!paused);
          else action();
        }
      }
    },
    pause,dispose:view.restore,transition:view.frameAt,
    resize(){view.frameAt(1);changed=true;},
    tick(dt){
      if(!paused){
        const dir=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'));
        if(dir){game.move(s.x+dir*dt*1.25);changed=true;}
        if(!['ready','miss','award'].includes(s.phase)){
          game.advance(dt);changed=true;
        }
      }
      if(!changed)return false;
      update();return true;
    }
  };
}
export const play=(viewer,engine,done)=>playSession({viewer,engine,done,name:seal.name,style,markup,open});
