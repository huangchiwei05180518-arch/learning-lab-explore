import {coastSeals} from '../challenge-labels.js?v=1';
import {learned,complete} from '../learning-record.js';
import {playSession} from './session.js';
import {cycling,wheel,turnLimit} from './gears.js';
import {cycleView} from './cycle-view.js';
import style from './cycle.css';

const sportLabel=coastSeals.find(a=>a.id==='sport-cycle');
const markup=`
  <div class="bike-lane">
    <div class="bike-head">
      <div class="bike-gear"><i aria-hidden="true"></i><b></b><output>0.0 m/s</output></div>
      <button type="button" data-pause aria-keyshortcuts="P">暫停</button>
      <button type="button" data-leave aria-keyshortcuts="Escape">下車</button>
    </div>
    <div class="bike-panel">
      <div class="bike-job">
        <div class="bike-line" aria-hidden="true"><i></i></div>
        <div class="bike-message" aria-live="polite" aria-atomic="true" role="status"><strong></strong><small></small></div>
        <span class="bike-dist"></span>
      </div>
      <div class="bike-actions">
        <button type="button" data-brake aria-keyshortcuts="ArrowDown">煞車</button>
        <button type="button" data-shift aria-keyshortcuts="G">換快檔</button>
        <button type="button" data-pedal aria-keyshortcuts="Space">踩踏</button>
      </div>
      <button type="button" data-next hidden></button>
    </div>
  </div>`;
const set=(node,text)=>{if(node.textContent!==text)node.textContent=text;};

function open({engine,root,q,on,focus,reduce}){
  const host=engine.cycleHost();
  if(!host)throw Error('請先到棧橋車架');
  const game=cycling(()=>complete(sportLabel.id,true));
  const {s,loop}=game;
  const view=cycleView(host,game,engine.studyAssets,reduce);
  const pad=q('.bike-lane'),gear=q('.bike-gear b'),dial=q('.bike-gear i'),speed=q('output');
  const job=q('strong'),hint=q('small'),progress=q('.bike-line i'),dist=q('.bike-dist');
  const actions=q('.bike-actions'),pedal=q('[data-pedal]'),shift=q('[data-shift]'),brake=q('[data-brake]');
  const hold=q('[data-pause]'),next=q('[data-next]');
  const coarse=matchMedia('(pointer:coarse)').matches;
  const help=coarse?'點一下連踩，再點滑行。左右拖動調方向。':'空白鍵踩踏，G 換檔，↓ 煞車，← → 轉向。';
  let saved=learned(sportLabel.id),drag=null,paused=false,dirty=true;
  const live=()=>['ready','riding'].includes(s.phase);
  function update(){
    const phase=paused?'paused':s.phase;
    const end=paused||phase==='done'||phase==='miss';
    const [low,high]=s.records,light=s.gear===1;
    const corner=s.m>=loop.warn&&s.m<loop.out;
    const nextGear=light?'換快檔':'換輕檔';
    const mark=light?'輕檔':'快檔';
    const perTurn='輕檔 '+low.toFixed(1)+' m，快檔 '+high.toFixed(1)+' m';
    let title='',info='',pick='pedal',again='';
    if(paused){
      title='暫停中';info=help;again='繼續騎';
    }else if(phase==='miss'){
      title=s.reason==='fast'?'進彎 '+s.arrivalSpeed.toFixed(1)+' m/s，太快了':'還少一個檔位的紀錄';
      info=s.reason==='fast'?'看見黃白線就按煞車，車子會減速過彎。':(low?'快檔':'輕檔')+'還沒踩滿一圈。';
      again=s.reason==='fast'?'從彎前再試':'再騎一趟';
    }else if(phase==='done'){
      title=saved?'再次騎回棧橋':'護照蓋章 · '+sportLabel.name;
      info='踩一圈，輕檔輪子轉一圈（'+low.toFixed(1)+' m），快檔轉兩圈（'+high.toFixed(1)+' m）。輕檔上坡較省力。';
      again='再騎一趟';
    }else if(phase==='rewind'){
      title=s.reason==='fast'?'回到彎前':'回到車架';
    }else if(phase==='ready'){
      title=s.m?'從這裡再出發':mark+'踩一圈，能走多遠？';
      info=help;
    }else if(!s.pedalling&&s.v<.1){
      title='按踩踏，繼續騎';
    }else if(corner&&s.m<loop.bend&&!s.slow){
      title='右彎快到了，按一下煞車';
      info='黃白線是減速區。彎前降到 '+turnLimit+' m/s 以下。';pick='brake';
    }else if(corner){
      title=s.m<loop.bend?'正在減速，準備右轉':'過彎後沿綠線回棧橋';
      info=s.slow?'輔助煞車會在出彎時放開。':'跟著彎道，左右微調車把。';
      pick='';
    }else if(!s.pedalling){
      title=s.braking?'正在煞車':'正在滑行';
      info='沒踩踏板，車輪還是能轉。';
    }else if(s.m>loop.length-3.6){
      title='到站，輔助停車';
      pick='';
    }else if(!s.records[s.gear-1]){
      title=mark+'踩滿一圈再換檔';
      info=s.spin?'看左上方的橘圈。':'下坡時車輪比腳快，先滑一段。';
      pick='';
    }else if(!low||!high){
      title=mark+'一圈 '+s.records[s.gear-1].toFixed(1)+' m';
      info=nextGear+'，再踩一圈比較。';pick='shift';
    }else{
      title=s.m<loop.bend?'同樣一圈，快檔走了兩倍遠':s.grade>.026?(light?'輕檔爬坡':'試試輕檔上坡'):'沿綠線騎回棧橋';
      info=perTurn;
      pick=s.grade>.026&&!light?'shift':'';
    }
    if(root.dataset.phase!==phase)root.dataset.phase=phase;
    if(root.dataset.gear!==String(s.gear))root.dataset.gear=String(s.gear);
    if(root.dataset.cue!==pick)root.dataset.cue=pick;
    root.toggleAttribute('data-bend',corner);
    root.toggleAttribute('data-slow',s.slow);
    root.toggleAttribute('data-pushing',s.pedalling);
    root.toggleAttribute('data-light-turn',!!low);
    root.toggleAttribute('data-high-turn',!!high);
    actions.hidden=end||phase==='rewind';
    next.hidden=!end;hold.hidden=actions.hidden;
    set(next,again);set(pedal,s.pedalling?'滑行':'踩踏');set(shift,nextGear);
    set(brake,s.slow?'減速中':'煞車');
    set(job,title);set(hint,info);hint.hidden=!info;
    set(gear,mark);set(speed,s.v.toFixed(1)+' m/s');
    dist.hidden=end||phase==='rewind';
    const m=pick==='brake'?loop.bend-s.m:loop.length-s.m;
    set(dist,(pick==='brake'?'彎前 ':'還有 ')+Math.ceil(m)+' m');
    progress.style.width=100*s.m/loop.length+'%';
    dial.style.setProperty('--turn',Math.round(360*s.partial/(s.gear*wheel))+'deg');
    dirty=false;
  }
  function release(){
    drag=null;game.steer(0);
  }
  function pause(value=true){
    if(!live())return;
    release();paused=value;dirty=true;
  }
  function input(action){
    if(paused||!live())return;
    focus();action();dirty=true;
  }
  function resume(){
    focus();
    if(paused)pause(false);
    else if(s.phase==='done'||s.phase==='miss'){
      if(s.phase==='done')saved=true;
      game.restart();dirty=true;
    }
  }
  on(next,'click',resume);
  for(const [el,fn] of [[shift,game.shift],[pedal,game.pedal],[brake,game.brake],[hold,()=>pause()]]){
    on(el,'click',()=>input(fn));
  }
  on(pad,'pointerdown',e=>{
    if(paused||!live()||e.button||e.target.closest('button')||drag)return;
    e.preventDefault();focus();
    drag={id:e.pointerId,x:e.clientX};pad.setPointerCapture(e.pointerId);
  });
  on(pad,'pointermove',e=>{
    if(e.pointerId===drag?.id)game.steer((e.clientX-drag.x)/Math.min(80,pad.clientWidth*.22));
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])on(pad,type,e=>{
    if(e.pointerId===drag?.id)release();
  });
  on(root,'keyup',e=>{if(['ArrowRight','ArrowLeft'].includes(e.code))game.steer(0);});
  return {
    key(e){
      const code=e.code,invoke=code==='Enter'||code==='Space';
      if(invoke&&e.target.closest('button'))return;
      if(!invoke&&!['KeyG','KeyP','ArrowLeft','ArrowRight','ArrowDown'].includes(code))return;
      e.preventDefault();if(e.repeat)return;
      if(code==='KeyP'){pause(!paused);return;}
      if(invoke){if(paused||!live())resume();else input(game.pedal);return;}
      if(code==='KeyG')input(game.shift);
      else if(code==='ArrowDown')input(game.brake);
      else input(()=>game.steer(code==='ArrowLeft'?-1:1));
    },
    transition:view.render,dispose:view.restore,resize:view.resize,pause,
    returnTime:()=>s.m>loop.length-4.6?1050:890+s.m*66,
    tick(dt){
      if(!paused&&(s.phase==='rewind'||s.phase==='riding'&&(s.pedalling||s.v>0))){
        game.advance(dt);dirty=true;
      }
      if(!dirty)return false;
      view.paint(!paused&&(s.phase==='riding'&&s.v>0||s.phase==='rewind'));
      update();return true;
    }
  };
}
export const play=(viewer,engine,done)=>playSession({viewer,engine,done,name:sportLabel.name,markup,style,open});
