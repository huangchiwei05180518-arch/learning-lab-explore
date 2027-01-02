import {pilotSeals} from '../challenge-labels.js?v=1';
import {complete,learned} from '../learning-record.js';
import {playSession} from './session.js';
import {approach,drift,bearing,limit,strip,ease} from './approach.js';
import {landingView} from './landing-view.js';
import style from './landing.css';

const seal=pilotSeals[0];
const markup=`
<div class="jet" data-leg="frame">
  <div class="jet-header">
    <div class="jet-wind">
      <svg viewBox="0 0 40 34" aria-hidden="true">
        <path d="M4 31V4M4 11L10 5V19L4 11" stroke="#ecf7ee" fill="none" stroke-width="2"/>
        <path d="M10 4L39 12V20L10 19Z" fill="#ff9355"/>
        <path d="M16 5L22 7V19H16ZM28 9L33 10.5V20L28 19.5Z" fill="#fff7d8"/>
      </svg>
      <span></span>
    </div>
    <button type="button" data-pause aria-keyshortcuts="P">暫停</button>
    <button type="button" data-leave aria-keyshortcuts="Escape">回機坪</button>
  </div>
  <div class="jet-alt" hidden>
    <i><b></b></i><span></span>
  </div>
  <div class="jet-deck">
    <div class="jet-note">
      <div class="jet-copy" role="status"><strong></strong><small></small></div>
      <output aria-live="off"></output>
    </div>
    <div class="jet-buttons">
      <button type="button" data-wind>換風向</button>
      <button type="button" data-go>開始進場</button>
      <button type="button" data-turn="-1" aria-keyshortcuts="ArrowLeft A">← 左轉</button>
      <button type="button" data-turn="1" aria-keyshortcuts="ArrowRight D">右轉 →</button>
      <button type="button" data-flare aria-keyshortcuts="Space ArrowUp">抬頭</button>
    </div>
  </div>
</div>`;
const set=(el,text)=>{if(el.textContent!==text)el.textContent=text;};
const side=x=>x<0?'左':'右';
function feedback(s){
  const r=s.result,offset=Math.abs(r.x).toFixed(1);
  const crab='機頭向'+side(-r.wind)+'約 '+Math.round(Math.abs(bearing(r.wind)))+'°，能抵消側風。';
  if(s.reason==='outside')return ['偏'+side(r.x)+' '+offset+' m，錯過跑道入口',crab];
  if(s.reason==='side'||s.reason==='drift')return [
    s.reason==='side'?'偏'+side(r.x)+' '+offset+' m，機輪超出白線':'還在往'+side(r.dx)+'飄',crab];
  if(s.reason==='long')return ['太早抬頭，飛過了接地區','下降變慢，會飛得更遠。等高度進綠帶再抬頭。'];
  if(s.reason==='short')return ['還沒飛到接地區','再試一次，先讓機頭迎風，維持中線。'];
  return [s.reason==='sink'?'沒有抬頭，下降太快':'抬頭太晚，來不及減緩下降',
    '接地時每秒下降 '+r.sink.toFixed(1)+' m。進綠帶就輕點一次抬頭。'];
}

function open({engine,root,on,q,focus,reduce}){
  const host=engine.aircraftHost();
  if(!host)throw Error('請先到民航機前');
  const game=approach(()=>complete(seal.id,true)),{s}=game;
  const view=landingView(host,s,engine.studyAssets,reduce);
  const pad=q('.jet'),wind=q('.jet-wind'),meter=q('.jet-alt'),pauseKey=q('[data-pause]');
  const go=q('[data-go]'),change=q('[data-wind]'),turns=[q('[data-turn="-1"]'),q('[data-turn="1"]')];
  const flare=q('[data-flare]'),status=q('strong'),help=q('small'),out=q('output');
  meter.style.setProperty('--bottom',100*strip.lastLift/strip.height+'%');
  meter.style.setProperty('--green',100*strip.flareAt/strip.height+'%');
  const windLabel=q('.jet-wind span'),heightLabel=q('.jet-alt span');
  const touch=matchMedia('(pointer:coarse)').matches;
  let aligned=false,paused=false,replay,held,drag,dirty=true,stamped=learned(seal.id);
  let previous='',retryAt=0,resultPress=null;
  const flying=()=>s.phase==='final'&&!paused&&!replay;
  function update(){
    const leg=paused?'paused':!aligned||replay?'frame':s.phase;
    const air=leg==='final',roll=leg==='roll',result=leg==='miss'||leg==='done',ready=leg==='ready';
    const late=air&&s.flare===null&&s.h<strip.lastLift;
    const lift=air&&!late&&s.flare===null&&s.h<=strip.flareAt;
    const offset=Math.abs(s.x)>2.5?Math.sign(s.x):0;
    if(air){
      meter.style.setProperty('--height',100*limit(s.h/strip.height)+'%');
      set(heightLabel,s.h.toFixed(1)+' m');
    }
    // Only the altimeter moves continuously. Leave the control layout and
    // screen-reader status alone until the pilot needs a new instruction.
    const cue=[leg,s.trim,s.wind,offset,s.h<=7,lift,late,s.flare!==null].join('/');
    dirty=false;
    if(cue===previous)return;
    previous=cue;
    // The old lift/turn hit areas become retry/wind. Keep a late input
    // from skipping the explanation, even if the renderer was busy.
    if(leg==='miss'&&pad.dataset.leg!=='miss'){
      resultPress=null;
      go.disabled=change.disabled=true;
      retryAt=performance.now()+650;
    }
    pad.dataset.leg=leg;
    pad.toggleAttribute('data-flare-now',lift);
    pad.toggleAttribute('data-west',s.wind<0);
    wind.hidden=leg==='frame';
    set(windLabel,'風往'+side(s.wind)+' '+Math.abs(s.wind).toFixed(1)+' m/s');
    pauseKey.hidden=!(air||roll);
    go.hidden=air||roll||leg==='frame';
    change.hidden=!ready&&!result;
    for(const el of turns)el.hidden=!air;
    flare.hidden=meter.hidden=!air;
    flare.disabled=s.flare!==null;
    set(flare,s.flare===null?'抬頭':'已抬頭');
    let t='',note='',button='',reading='';
    if(leg==='frame'){
      t='回到進場起點';note='教學模擬 · 距離與速度已縮放';
    }else if(ready){
      t=seal.name;button='開始進場';
      note='風把飛機往'+side(s.wind)+'推。機頭稍微朝'+side(-s.wind)+'，沿著白色中線飛。';
      reading='教學模擬 · 比例壓縮';
    }else if(air){
      const change=drift(s.trim,s.wind),near=Math.abs(change)<.27;
      t=late?'錯過綠帶了':lift?'進綠帶了，現在抬頭':s.flare!==null?'機頭抬起，下降變慢':
        s.h<=7?'高度進綠帶時，抬頭一次':near?'側風剛好抵消了':'往'+side(change)+'飄，機頭向'+side(-change)+'調';
      note=late?'下次稍早抬頭，讓下降速度有時間變慢。':lift?(touch?'輕點一下抬頭':'按一下空白鍵抬頭'):
        s.h<=7||near?'保持在跑道兩側白線內。':touch?'點一下轉 2°，也能左右拖。':'← → 各轉 2°，空白鍵抬頭。';
      if(offset&&s.h>7&&s.flare===null){
        if(near){
          t='飛機在中線'+side(offset)+'邊';
          note='往'+side(-offset)+'再轉一格，靠近中線再轉回來。';
        }else if(offset*change<0){
          t='正飛回中線';
          note='接近時，把機頭調回'+side(-s.wind)+' '+Math.round(Math.abs(bearing(s.wind)))+'°。';
        }
      }
      reading='機頭 '+(s.trim?side(s.trim)+' '+Math.abs(s.trim)+'°':'正前方');
    }else if(roll){
      t='平穩接地，自動滑回機坪';
      note='接地時每秒下降 '+s.result.sink.toFixed(2)+' m，離中線 '+Math.abs(s.result.x).toFixed(1)+' m。';
    }else if(leg==='miss'){
      [t,note]=feedback(s);button='再試一次';
    }else if(leg==='done'){
      t=(stamped?'再次完成':'護照蓋章')+' · '+seal.name;
      const r=s.result;
      note='同樣飛 '+r.time.toFixed(1)+' 秒，不轉向會偏 '+Math.abs(r.time*r.wind).toFixed(1)+' m。';
      reading='迎風修正後偏 '+Math.abs(r.x).toFixed(1)+' m · 下降 '+r.sink.toFixed(2)+' m/s';
      button='再飛一次';
    }else{
      t='練習暫停';button='繼續';
      note=touch?'點左右調整機頭。進綠帶時點抬頭。':'← → 轉向，空白鍵抬頭，P 暫停，Esc 回機坪。';
    }
    set(status,t);set(help,note);out.hidden=!reading;set(out,reading);
    set(go,button);
    set(change,leg==='done'?(Math.abs(s.wind)<2?'試強風':'回到微風'):'換風向');
  }
  function clear(){held=drag=null;}
  // Native Enter can dispatch the next click before a slow GPU presents
  // another frame. Install the new control set in the input task.
  function refresh(){
    update();dirty=true;
  }
  function pause(value=true){
    if(!aligned||replay||!['final','roll'].includes(s.phase)||paused===value)return;
    clear();paused=value;focus();refresh();
  }
  function retry(wind){
    stamped=learned(seal.id);
    if(reduce)game.lineUp(wind);
    else replay={end:{...s},t:0,wind};
    dirty=true;
  }
  function action(){
    if(!aligned||replay||retryAt)return;
    focus();
    if(paused)pause(false);
    else if(s.phase==='ready')game.start();
    else if(flying())game.lift();
    else if(s.phase==='miss'||s.phase==='done')retry(s.wind);
    refresh();
  }
  function press(dir,id){
    if(!flying())return;
    focus();game.turn(dir);
    held={dir,id,left:.37};refresh();
  }
  for(const el of [go,change]){
    on(el,'pointerdown',e=>{
      resultPress=!e.button&&!retryAt&&!el.disabled?el:null;
    });
    on(el,'pointercancel',()=>{resultPress=null;});
  }
  function intended(e){
    const pressed=resultPress;
    resultPress=null;
    // A touch can start on a locked button and end after it unlocks.
    // Preserve keyboard and assistive clicks (detail 0).
    return !retryAt&&(s.phase!=='miss'||!e.detail||pressed===e.currentTarget);
  }
  on(go,'click',e=>{if(intended(e)&&!flying())action();});
  on(flare,'pointerdown',e=>{
    if(!e.button&&flying()&&s.flare===null){
      e.preventDefault();
      action();
    }
  });
  on(flare,'click',()=>{if(flying()&&s.flare===null)action();});
  on(change,'click',e=>{
    if(!intended(e))return;
    focus();
    if(s.phase==='ready')game.lineUp(-s.wind);
    else retry(s.phase==='done'?s.wind*(Math.abs(s.wind)<2?2:.5):-s.wind);
    refresh();
  });
  on(pauseKey,'click',()=>pause());
  for(const el of turns){
    const dir=Number(el.dataset.turn);
    on(el,'pointerdown',e=>{
      if(e.button||!flying())return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);press(dir,e.pointerId);
    });
    on(el,'click',e=>{if(!e.detail&&flying()){game.turn(dir);focus();refresh();}});
  }
  on(pad,'pointerdown',e=>{
    if(e.button||!flying()||e.target.closest('button')||drag)return;
    e.preventDefault();focus();pad.setPointerCapture(e.pointerId);
    drag={x:e.clientX,id:e.pointerId,trim:s.trim};held=null;
  });
  on(pad,'pointermove',e=>{
    if(drag?.id!==e.pointerId||!flying())return;
    const aim=Math.round((e.clientX-drag.x)/limit(pad.clientWidth*.044,13,36));
    game.turn(aim+(drag.trim-s.trim)/2);
  });
  for(const type of ['lostpointercapture','pointerup','pointercancel'])on(pad,type,e=>{
    if(held?.id===e.pointerId)held=null;
    if(drag?.id===e.pointerId)drag=null;
  });
  on(root,'keyup',e=>{if(held?.id===e.code)held=null;});
  return {
    transition:view.transition,returnTime:view.returnTime,resize:view.resize,dispose:view.restore,pause,
    key(e){
      const k=e.code;
      if((k==='Enter'||k==='Space')&&e.target.closest('button'))return;
      const dir=k==='ArrowLeft'||k==='KeyA'?-1:k==='ArrowRight'||k==='KeyD'?1:0;
      if(!dir&&!['Space','Enter','KeyP','KeyW','ArrowUp'].includes(k))return;
      e.preventDefault();if(e.repeat)return;
      if(dir)press(dir,k);
      else if(k==='KeyP')pause(!paused);
      else if(k==='ArrowUp'||k==='KeyW'){if(flying())action();}
      else action();
    },
    tick(dt){
      if(retryAt&&performance.now()>=retryAt){
        retryAt=0;go.disabled=change.disabled=false;
      }
      if(!aligned){aligned=view.position(dt);update();return true;}
      if(replay){
        const {end}=replay;
        replay.t+=dt/2.35;
        const k=ease(replay.t);
        for(const key of ['x','yaw','bank'])s[key]=end[key]*(1-k);
        s.h=end.h+(strip.height-end.h)*k;
        s.d=end.d+(strip.start-end.d)*k;
        if(k===1){game.lineUp(replay.wind);replay=null;}
      }else if(flying()||s.phase==='roll'&&!paused){
        if(held&&(held.left-=dt)<=0){game.turn(held.dir);held.left+=.19;}
        game.advance(dt*(s.phase==='roll'?2:1));
        if(s.phase!=='final')clear();
      }else if(!dirty)return false;
      view.render(!!replay||flying()||s.phase==='roll'&&!paused);update();return true;
    }
  };
}
export const play=(viewer,engine,done)=>playSession({viewer,engine,done,name:seal.name,style,markup,open});
