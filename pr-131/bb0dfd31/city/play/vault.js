import {complete,learned} from '../learning-record.js';
import {sportSeals} from '../challenge-labels.js?v=1';
import {playSession} from './session.js';
import {trial,pads,walkOff,clamp,airTime} from './vault-run.js';
import {vaultView} from './vault-view.js';
import style from './vault.css';

const seal=sportSeals.find(g=>g.id==='sport-vault');
const markup=`
<div class="jump-track">
  <div class="jump-top">
    <div class="jump-bib"><b></b><span></span></div>
    <button type="button" data-pause aria-keyshortcuts="P">暫停</button>
    <button type="button" data-leave aria-keyshortcuts="Escape">離場</button>
  </div>
  <div class="jump-panel">
    <div class="jump-call" role="status" aria-live="polite" aria-atomic="true">
      <strong></strong><small></small>
      <div class="jump-bar" aria-hidden="true" hidden><i></i><b></b></div>
    </div>
    <div class="jump-keys">
      <button type="button" data-pace aria-keyshortcuts="G"></button>
      <button type="button" data-run aria-keyshortcuts="Space Enter"></button>
      <button type="button" data-again hidden></button>
    </div>
  </div>
</div>`;
const set=(el,text)=>{if(el.textContent!==text)el.textContent=text;};
const pct=t=>clamp(t)*100+'%';

function open({engine,root,q,on,focus,reduce}){
  const host=engine.courtHost(true);
  if(!host)throw Error('請先到體育館外的練習道');
  const game=trial(()=>complete(seal.id,true)),{s}=game;
  const view=vaultView(host,game,engine.studyAssets,reduce);
  const title=q('.jump-call strong'),hint=q('.jump-call small'),bar=q('.jump-bar');
  const number=q('.jump-bib b'),rate=q('.jump-bib span'),track=q('.jump-track');
  const pace=q('[data-pace]'),run=q('[data-run]'),again=q('[data-again]'),hold=q('[data-pause]');
  const coarse=matchMedia('(pointer: coarse)').matches;
  let saved=learned(seal.id),dirty=true,paused=false,held=null;
  const live=()=>!['miss','done','rewind'].includes(s.phase);
  function update(){
    const phase=paused?'paused':s.phase;
    const pad=game.pad(),vault=pad.vault,gate=game.inZone();
    const action=held?'放開':coarse?'再點':'再按';
    const single=vault?'撐越':'起跳';
    const speed=game.speed();
    const turn=s.index===0?'短跳':vault?'撐越':'遠跳';
    set(number,(s.index+1)+' / '+pads.length+'　'+turn);
    set(rate,game.slow()?'慢動作':speed.toFixed(1)+' m/s');
    let headline='',info='',press='',next='';
    if(paused){
      headline='已暫停';
      info=s.phase==='run'?'繼續後，進黃區再按一下'+single+'。':'繼續後從這裡接著練。';
      next='繼續';
    }else if(phase==='miss'){
      if(s.reason==='early'||s.reason==='late'){
        headline=s.reason==='early'?'太早了，還沒到黃區':'太晚了，已跑過黃區';
        info='圓點進黃區時'+single+'。靠近時會慢放。';
      }else{
        const long=s.reason==='long';
        headline=(long?'跳過頭了':'還差一段')+' · 這次 '+(s.land-s.launch).toFixed(1)+' m';
        info='橘點是落腳處。'+(long?'換慢跑試試。':'換快跑試試。');
      }
      next='重試這一段';
    }else if(phase==='done'){
      const [short,,far]=s.results;
      headline=(saved?'完成':'護照蓋章')+' · '+seal.name;
      info='綠線慢跑 '+short.range.toFixed(1)+' m，黃線快跑 '+far.range.toFixed(1)+' m。同樣騰空 '+airTime.toFixed(2)+' 秒，跑得越快就跳得越遠。';
      next='再跑一趟';
    }else if(phase==='rewind'){
      headline='回到起跑線';
    }else if(phase==='ready'){
      headline=s.index===0?'從黃區起跳，落在綠靶上':vault?
        '剛才跳了 '+s.results[0].range.toFixed(1)+' m，接著撐過軟台':'綠靶變遠了，換哪種速度？';
      info=s.index===2?(coarse?'點左邊切換速度。':'按 G 或點按鈕換速。')+'滯空時間相同。':
        coarse?'按住助跑，到黃區放開。也可點兩次。':'按住空白鍵或按鈕，到黃區放開。';
      press='按住助跑';
    }else if(phase==='run'){
      headline=gate?'現在'+action+single+'！':'等圓點進黃區';
      info=gate?'':action+single+'，近線會慢放。';
      press=action+single;
      const span=pad.line+.96-s.from;
      bar.style.setProperty('--begin',pct((pad.line-walkOff-s.from)/span));
      bar.style.setProperty('--zone',pct(2*walkOff/span));
      bar.style.setProperty('--point',pct((s.at-s.from)/span));
    }else if(phase==='fly'){
      headline=vault?'用手撐住台面，收腿越過':'看看腳會落在哪裡';
    }else if(!s.reason){
      headline='落在綠靶上';
    }else headline=s.land===null?'先停下來':'看這次的落點';
    root.dataset.phase=phase;
    root.dataset.drill=s.index+1;
    root.dataset.fast=String(s.fast);
    root.toggleAttribute('data-window',gate&&!paused);
    root.toggleAttribute('data-over',phase==='fly'&&vault&&Math.abs(s.at-pad.at)<.51);
    set(title,headline);set(hint,info);hint.hidden=!info;
    hold.hidden=!live()||paused;
    bar.hidden=phase!=='run';
    pace.hidden=phase!=='ready'||vault;
    set(pace,s.fast?'快跑 ⇄':'慢跑 ⇄');
    pace.setAttribute('aria-label',s.fast?'快跑，切換慢跑':'慢跑，切換快跑');
    run.hidden=!press;
    if(press)set(run,press);
    again.hidden=!next;
    if(next)set(again,next);
    dirty=false;
  }
  function pause(value=true){
    if(!live())return;
    paused=value;held=null;dirty=true;
  }
  function resume(){
    focus();
    if(paused)pause(false);
    else if(!live()){
      if(s.phase==='done')saved=true;
      game.retry();dirty=true;
    }
  }
  function select(){
    if(paused||s.phase!=='ready')return;
    focus();game.pace();dirty=true;
  }
  function press(id){
    if(paused||!live()||held||!root.hasAttribute('data-ready'))return;
    focus();
    if(s.phase==='ready'){
      held={id,start:performance.now()};
      game.run();
    }else if(s.phase==='run')game.jump();
    dirty=true;
  }
  function release(id){
    if(held?.id!==id)return;
    // A brief first tap latches the run. Holding and releasing, or a
    // second tap, both trigger precisely one takeoff.
    if(performance.now()-held.start>265&&s.age>.23&&s.phase==='run')game.jump();
    held=null;dirty=true;
  }
  on(hold,'click',()=>pause());on(again,'click',resume);on(pace,'click',select);
  on(track,'pointerdown',e=>{
    if(e.button||e.target.closest('button:not([data-run])')||held||!live()||paused)return;
    e.preventDefault();
    track.setPointerCapture(e.pointerId);press(e.pointerId);
  });
  on(track,'pointerup',e=>release(e.pointerId));
  for(const event of ['pointercancel','lostpointercapture'])on(track,event,e=>{
    if(e.pointerId===held?.id)pause();
  });
  // Native click from a focused button, switch or assistive technology.
  on(run,'click',e=>{if(!e.detail){press('tap');release('tap');}});
  on(root,'keyup',e=>release(e.code));
  return {
    key(e){
      if(e.code==='KeyP'){e.preventDefault();if(!e.repeat)pause(!paused);return;}
      if(e.code==='KeyG'){e.preventDefault();if(!e.repeat)select();return;}
      if(!['Space','Enter'].includes(e.code)||e.target.closest('button'))return;
      e.preventDefault();if(e.repeat)return;
      if(paused||!live())resume();
      else press(e.code);
    },
    pause,transition:view.render,dispose:view.restore,resize:view.resize,
    returnTime:()=>810+81*s.at,
    tick(dt){
      if((!paused&&live()&&s.phase!=='ready')||s.phase==='rewind'){
        game.advance(dt);dirty=true;
        if(!live())held=null;
      }
      if(!dirty)return false;
      view.paint(!paused&&!['miss','done','ready'].includes(s.phase));update();return true;
    }
  };
}
export const play=(viewer,engine,done)=>playSession({viewer,engine,done,name:seal.name,markup,style,open});
