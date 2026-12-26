import {complete,learned} from '../learning-record.js';
import {sportSeals} from '../challenge-labels.js?v=1';
import {course} from '../architecture/skate-plan.js';
import {playSession} from './session.js';
import {ride,steeringSpan} from './roll.js';
import {trackView} from './track-view.js';
import style from './carve.css';

const seal=sportSeals.find(row=>row.id==='sport-carve');
const markup=`
  <div class="sk-track" aria-label="拖曳畫面或按左右鍵轉向">
    <div class="sk-top">
      <div class="sk-readout">過門 <b>0 / 3</b><span><output>0.0</output> m/s</span></div>
      <div class="sk-tools">
        <button type="button" data-pause aria-keyshortcuts="P">暫停</button>
        <button type="button" data-leave aria-keyshortcuts="Escape">下板</button>
      </div>
    </div>
    <div class="sk-dash">
      <div class="sk-hint" aria-live="polite" role="status" aria-atomic="true"><strong></strong><small></small></div>
      <div class="sk-controls">
        <button type="button" data-brake aria-label="按住煞車" aria-keyshortcuts="ArrowDown">煞車</button>
        <div class="sk-steer" aria-hidden="true"><i></i><b></b></div>
        <button type="button" data-push aria-keyshortcuts="Space">蹬地</button>
      </div>
      <button type="button" data-again hidden></button>
    </div>
  </div>`;
const set=(el,text)=>{if(el.textContent!==text)el.textContent=text;};
const percent=x=>(50+50*x/steeringSpan).toFixed(1)+'%';

function open({engine,root,q,on,focus,reduce}){
  const host=engine.courtHost(true);
  if(!host)throw Error('請先到滑板練習道');
  const game=ride(event=>{if(event==='done')complete(seal.id,true);});
  const {s}=game;
  const view=trackView(host,game,engine.studyAssets,reduce);
  const steer=q('.sk-steer'),pad=q('.sk-track'),buttons=q('.sk-controls');
  const kick=q('[data-push]'),brake=q('[data-brake]'),pauseKey=q('[data-pause]'),again=q('[data-again]');
  const title=q('strong'),hint=q('small'),progress=q('.sk-readout b'),speed=q('output');
  const gesture=matchMedia('(pointer: coarse)').matches?
    '左右拖曳轉向，按住煞車減速':'拖曳或 ← → 轉向，空白蹬地，↓ 煞車';
  let lastRun,steerWidth=0;
  let saved=learned(seal.id),paused=false,aimId=null,footId=null,footKey=null,dirty=true;
  const active=()=>!paused&&['rolling','ready'].includes(s.phase)&&root.hasAttribute('data-ready');
  function update(){
    const phase=paused?'paused':s.phase;
    const end=phase==='done'||phase==='miss'||paused;
    const gate=course.gates[s.gate];
    const inBox=!gate&&s.stopAt>=course.stop[0]&&s.stopAt<=course.stop[1];
    let text='',info='';
    if(paused){
      text='已暫停';info=gesture;
    }else if(phase==='ready'){
      text='蹬地出發，先往左過門';info=gesture;
    }else if(phase==='miss'){
      text=s.reason;info=gate?'第 '+(s.gate+1)+' 道門，跟著地上箭頭轉彎':'黃線進綠區，就按住煞車';
    }else if(phase==='done'){
      text=saved?'再次停進綠區':'護照蓋章 · '+seal.name;
      const result=s.brakeSpeed.toFixed(1)+' m/s，滑了 '+s.stoppingDistance.toFixed(2)+' 公尺';
      info=lastRun?'這次 '+result+'。上次 '+lastRun:'煞車時 '+result+'。速度越快，要越早煞。';
    }else if(phase==='rewind'){
      text='回到起點';
    }else if(s.speed<.01){
      text=s.braking?'放開煞車，再蹬一次':'再蹬一次，繼續滑';
    }else if(gate){
      text=(gate[1]>0?'往右':'往左')+'過第 '+(s.gate+1)+' 道門';
    }else{
      text=s.braking&&inBox?'按住，直到停穩':inBox?'現在按住煞車':s.stopAt>course.stop[1]?'快煞車！':'黃線進綠區就按住煞車';
      if(s.braking&&!inBox&&s.stopAt<course.stop[0])text='鬆開煞車，再往前滑';
    }
    set(title,text);set(hint,info);hint.hidden=!info;
    set(progress,s.gate+' / '+course.gates.length);set(speed,s.speed.toFixed(1));
    if(root.dataset.phase!==phase)root.dataset.phase=phase;
    if(root.dataset.gate!==String(s.gate))root.dataset.gate=String(s.gate);
    root.toggleAttribute('data-brake-zone',inBox&&phase==='rolling');
    root.toggleAttribute('data-braking',s.braking);
    root.toggleAttribute('data-kicking',s.kick>0);
    steer.style.setProperty('--target',percent(s.goal));
    steer.style.setProperty('--actual',percent(s.x));
    buttons.hidden=end||phase==='rewind';
    again.hidden=!end;
    pauseKey.hidden=end||phase==='rewind';
    set(again,paused?'繼續':phase==='miss'?'再來一次':'再滑一次');
    dirty=false;
  }
  function release(){
    aimId=footId=footKey=null;game.brake(false);
  }
  function pause(value=true){
    if(!['rolling','ready'].includes(s.phase))return;
    release();paused=value;dirty=true;
  }
  function restart(){
    release();focus();
    if(paused)pause(false);
    else if(s.phase==='miss'||s.phase==='done'){
      if(s.phase==='done'){
        saved=true;
        lastRun=s.brakeSpeed.toFixed(1)+' m/s，滑了 '+s.stoppingDistance.toFixed(2)+' 公尺。';
      }
      game.reset();dirty=true;
    }
  }
  function push(){
    if(!active())return;
    focus();game.push();dirty=true;
  }
  function steerTo(e){
    const r=pad.getBoundingClientRect();
    // Both the wider track and the narrow thumb strip use the same
    // left/right direction. Releasing keeps the last chosen line.
    if(e.type==='pointerdown'){
      const a=steer.getBoundingClientRect();
      steerWidth=e.clientY>=a.top&&e.clientY<=a.bottom?a.width:r.width*.86;
    }
    game.aim((e.clientX-r.left-r.width/2)*2*steeringSpan/steerWidth);
    dirty=true;
  }
  // A touch drag can suppress the next synthetic click. Kick on
  // contact, and reserve the click path for keyboard/assistive input.
  on(kick,'pointerdown',e=>{
    if(e.button!==0)return;
    e.preventDefault();push();
  });
  on(kick,'click',e=>{if(!e.detail)push();});
  on(again,'click',restart);
  on(pauseKey,'click',()=>{focus();pause();});
  on(pad,'pointerdown',e=>{
    if(!active()||e.button!==0||e.target.closest('button')||aimId!==null)return;
    e.preventDefault();focus();aimId=e.pointerId;pad.setPointerCapture(aimId);steerTo(e);
  });
  on(pad,'pointermove',e=>{if(e.pointerId===aimId&&active())steerTo(e);});
  on(brake,'pointerdown',e=>{
    if(!active()||e.button!==0||footId!==null)return;
    e.preventDefault();focus();footId=e.pointerId;brake.setPointerCapture(footId);
    game.brake(true);dirty=true;
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])on(pad,type,e=>{
    if(e.pointerId===aimId)aimId=null;
    if(e.pointerId===footId){
      footId=null;if(!footKey)game.brake(false);dirty=true;
    }
  });
  on(root,'keyup',e=>{
    if(e.code===footKey){
      footKey=null;if(footId===null)game.brake(false);dirty=true;
    }
  });
  return {
    key(e){
      const button=e.target.closest('button'),code=e.code,invoke=code==='Space'||code==='Enter';
      if(invoke&&button&&button!==brake)return;
      if(!invoke&&!['ArrowDown','ArrowLeft','ArrowRight','KeyP'].includes(code))return;
      e.preventDefault();
      if(e.repeat)return;
      if(code==='KeyP'){pause(!paused);return;}
      if(!active()){if(invoke)restart();return;}
      if(code==='ArrowDown'||invoke&&button===brake){
        footKey=code;game.brake(true);
      }else if(invoke)push();
      else game.aim(code==='ArrowLeft'?-1.05:1.05);
      dirty=true;
    },
    pause,transition:view.render,resize:view.resize,dispose:view.restore,
    returnTime:()=>890+65*s.at,
    tick(dt){
      if(!paused&&['rolling','rewind'].includes(s.phase)){
        game.advance(dt);dirty=true;
      }
      if(!dirty)return false;
      view.paint(dt);update();return true;
    }
  };
}
export const play=(viewer,engine,done)=>playSession({viewer,engine,done,name:seal.name,style,markup,open});
