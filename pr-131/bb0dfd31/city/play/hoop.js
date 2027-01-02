import {complete,learned} from '../learning-record.js';
import {sportSeals} from '../challenge-labels.js?v=1';
import {gym} from '../architecture/sites.js';
import {playSession} from './session.js';
import {practice,aiming,flying,station,centered,windowEdges} from './shots.js';
import {basketView} from './basket-view.js';
import style from './hoop.css';

const seal=sportSeals.find(row=>row.id==='sport-shot');
const markup=`
  <canvas class="shot-court" aria-hidden="true"></canvas>
  <div class="shot-top">
    <div class="shot-stations"><strong></strong><span aria-hidden="true"><i></i><i></i><i></i></span></div>
    <button type="button" data-pause aria-keyshortcuts="P" hidden>暫停</button>
    <button type="button" data-leave aria-keyshortcuts="Escape">離場</button>
  </div>
  <div class="shot-times" hidden></div>
  <div class="shot-foot">
    <div class="shot-meter" aria-hidden="true"><span></span><i></i></div>
    <div class="shot-copy" role="status" aria-atomic="true"><b></b><small></small></div>
    <button type="button" data-grip aria-keyshortcuts="Space">按住投籃</button>
    <button type="button" data-next hidden></button>
  </div>`;
const names=['近框','側翼','遠投'];
const seconds=n=>n.toFixed(2)+' 秒';
const set=(el,string)=>{if(el.textContent!==string)el.textContent=string;};

function open({engine,on,q,root,focus,reduce}){
  const host=engine.courtHost();
  if(!host)throw Error('請先走到籃球場');
  const {x,z}=host.camera.position;
  const sign=gym.local(x,z)[1]<0?-1:1;
  const court=q('canvas'),grip=q('[data-grip]'),next=q('[data-next]'),pauseKey=q('[data-pause]');
  const dots=root.querySelectorAll('.shot-stations i'),strip=q('strong');
  const lead=q('b'),detail=q('small'),times=q('.shot-times');
  const meter=q('.shot-meter'),windowMark=q('.shot-meter span'),needle=q('.shot-meter i');
  const [lo,hi]=windowEdges;
  // In the native court the right edge of the board is -X at one
  // basket and +X at the other. The needle follows the projected mark.
  const direction=p=>sign>0?1-p:p;
  windowMark.style.left=100*Math.min(direction(lo),direction(hi))+'%';
  windowMark.style.width=100*(hi-lo)+'%';
  const touch=matchMedia('(pointer:coarse)').matches;
  const game=practice(sign,()=>complete(seal.id,true)),{s}=game;
  const view=basketView(host,s,sign,court,engine.studyAssets,reduce);
  let paused=false,dirty=true,stored=learned(seal.id),held=null;
  function update(){
    const {phase,index,fast,hits,power,ball}=s;
    const key=paused?'paused':phase;
    if(root.dataset.phase!==key)root.dataset.phase=key;
    const pos=station(index,sign),dist=(pos.range*gym.scale).toFixed(1)+' m';
    const inRange=key==='aim'&&power>=lo&&power<=hi;
    root.toggleAttribute('data-in-range',inRange);
    dots.forEach((dot,i)=>dot.classList.toggle('made',i<hits.length));
    set(strip,(fast?'原速 · ':'')+names[index]+'　'+dist);
    let title='',sub='',action='';
    switch(key){
      case 'ready':
        title=index===0?'三個位置，各進一球':index===1?(fast?'從側邊瞄準框心':'換到側邊，指針快了'):'再退幾步，球會飛多久？';
        sub=touch?'按住球，指針進綠區就放手。':'按住空白鍵或球，進綠區就放。';
        break;
      case 'aim':
        title=inRange?(held?'放手！':'再按一次！'):'瞄準綠區';
        sub=held?'錯過可以等它回來。':'再按一次出手，或等它回來。';break;
      case 'flight':title='出手！';sub='看球什麼時候到籃框。';break;
      case 'net':
        title=ball.made?'進了！':'擦過去了';sub='出手到框 · '+seconds(ball.targetTime);break;
      case 'miss':{
        const right=(power-centered)*sign<0;
        title=right?'偏右了，再投一次':'偏左了，再投一次';
        sub='對準框上的光圈，等指針進綠區。';break;
      }
      case 'scored':
        title=names[index]+'命中 · '+seconds(hits[index]);
        sub=index?'比近框多飛 '+seconds(hits[1]-hits[0])+'。':'換個角度，比比球飛了多久。';
        action='去'+names[index+1];break;
      case 'walk':title='移動到'+names[index];sub='';break;
      case 'award':
        title=stored?'三站命中':'護照蓋章 · '+seal.name;
        sub='這個模型裡，離籃框越遠，球在空中的時間越長。';
        action=fast?'慢速練習':'原速挑戰';
        break;
      case 'paused':title='已暫停';sub='回到球場繼續。';action='繼續';break;
    }
    set(lead,title);set(detail,sub);set(next,action);
    set(grip,key==='aim'?held?'放手出球':'按下出手':'按住投籃');
    times.hidden=key!=='award';
    if(!times.hidden){
      times.replaceChildren(...hits.map((n,i)=>{
        const cell=document.createElement('span'),value=document.createElement('b');
        cell.textContent=names[i];value.textContent=seconds(n);
        cell.style.setProperty('--bar',(n/hits[2]*100)+'%');cell.append(value);
        return cell;
      }));
    }
    grip.hidden=meter.hidden=!aiming(key)&&key!=='aim';
    pauseKey.hidden=key!=='aim'&&!flying(key);
    next.hidden=!action;
    if(!meter.hidden)needle.style.left=100*direction(key==='ready'?0:power)+'%';
    dirty=false;
  }
  function pause(value=true){
    if(value&&s.phase!=='aim'&&!flying(s.phase))return;
    held=null;game.cancel();paused=value;dirty=true;
  }
  function advance(){
    focus();
    if(paused)pause(false);
    else{
      if(s.phase==='award')stored=true;
      game.walk();
    }
    dirty=true;
  }
  function down(id,time){
    if(held||paused||!root.hasAttribute('data-ready'))return;
    focus();
    if(s.phase==='aim')game.release();
    else if(aiming(s.phase)){held={id,time};game.take();}
    dirty=true;
  }
  function up(id,time){
    if(held?.id!==id)return;
    // A short tap latches the aim. A second tap releases. This also
    // lets a switch user play without sustaining a long button press.
    if(time-held.time>=230)game.release();
    held=null;dirty=true;
  }
  for(const target of [grip,court]){
    on(target,'pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||paused)return;
      target.setPointerCapture(e.pointerId);
      down(e.pointerId,e.timeStamp);
    });
    on(target,'pointerup',e=>up(e.pointerId,e.timeStamp));
    on(target,'lostpointercapture',e=>{if(e.pointerId===held?.id)pause();});
    on(target,'contextmenu',e=>e.preventDefault());
  }
  on(grip,'click',e=>{
    if(e.detail!==0||held||e.pointerType)return;
    down('button',0);up('button',0);
  });
  on(next,'click',advance);
  on(pauseKey,'click',()=>{focus();pause();});
  on(root,'keyup',e=>{
    if(e.code===held?.id){e.stopPropagation();e.preventDefault();up(e.code,e.timeStamp);}
  });
  return {
    key(e){
      if(e.code==='KeyP'){
        e.preventDefault();if(!e.repeat)pause(!paused);return;
      }
      if(!['Space','Enter'].includes(e.code))return;
      if(e.target.closest('button')&&e.target!==grip)return;
      e.preventDefault();
      if(e.repeat)return;
      if(paused||s.phase==='scored'||s.phase==='award')advance();
      else down(e.code,e.timeStamp);
    },
    pause,transition:view.transition,dispose:view.restore,
    resize(){view.resize();dirty=true;},
    tick(dt){
      if(!paused&&(s.phase==='aim'||flying(s.phase)||s.phase==='walk')){
        game.tick(dt);dirty=true;
      }
      if(!dirty)return false;
      update();view.paint();return true;
    }
  };
}
export function play(viewer,engine,done){
  return playSession({viewer,engine,done,style,markup,name:seal.name,open});
}
