import {complete,learned} from '../learning-record.js';
import {sportSeals} from '../challenge-labels.js?v=1';
import {playSession} from './session.js';
import {bout,inRange,resting,spacing} from './footwork.js';
import {pisteView} from './piste-view.js';
import style from './fence.css';

const seal=sportSeals.find(row=>row.id==='sport-fence');
const markup=`
  <div class="foil-touch" aria-hidden="true"></div>
  <div class="foil-top">
    <div class="foil-steps"><strong></strong><span aria-hidden="true"><i></i><i></i><i></i></span></div>
    <button type="button" data-pause aria-keyshortcuts="P" hidden>暫停</button>
    <button type="button" data-leave aria-keyshortcuts="Escape">離場</button>
  </div>
  <div class="foil-signal" aria-hidden="true"></div>
  <div class="foil-foot">
    <div class="foil-copy" role="status" aria-live="polite" aria-atomic="true"><b></b><small></small></div>
    <button type="button" data-act>上場</button>
    <div class="foil-input" hidden>
      <button type="button" data-go="back" aria-keyshortcuts="ArrowLeft">後退<kbd>←</kbd></button>
      <button type="button" data-go="advance" aria-keyshortcuts="ArrowRight">前進<kbd>→</kbd></button>
      <button type="button" data-go="guard" aria-keyshortcuts="ArrowUp">格擋<kbd>↑</kbd></button>
      <button type="button" data-go="attack" aria-keyshortcuts="Space">刺擊<kbd>空白</kbd></button>
    </div>
    <div class="foil-time" hidden><i></i></div>
  </div>`;
const set=(el,val)=>{if(el.textContent!==val)el.textContent=val;};
function open({engine,on,q,root,focus,reduce}){
  const host=engine.courtHost();
  if(!host)throw Error('請先走到擊劍練習區');
  const points=q('strong'),dots=root.querySelectorAll('.foil-steps i');
  const next=q('[data-act]'),pauseKey=q('[data-pause]'),buttons=q('.foil-input');
  const signal=q('.foil-signal'),title=q('b'),detail=q('small'),time=q('.foil-time');
  const swing=q('[data-go=attack]'),area=q('.foil-touch');
  let dirty=true,paused=false,saved=learned(seal.id),pointer;
  const game=bout(phase=>{
    if(phase==='award')complete(seal.id,true);
    dirty=true;
  });
  const {s}=game;
  const view=pisteView(host,game,engine.studyAssets,reduce);
  const touch=matchMedia('(pointer: coarse)').matches;
  const moveHelp=touch?'可左右滑移步，上滑格擋，輕點刺擊。':'左右鍵移步，上鍵格擋，空白鍵刺擊。';
  function update(){
    const {phase,points:score,round,free,mark}=s;
    const def=round===2?'後退':round===3?'格擋':'格擋或後退';
    const key=paused?'paused':phase;
    if(root.dataset.phase!==key)root.dataset.phase=key;
    set(points,free?'你 '+score+' ︰ '+s.opponent+' 橘':score===3?'三式完成':['','找距離','退一步','擋後還擊'][round]);
    dots.forEach((el,i)=>el.classList.toggle('lit',i<score));
    const can=inRange(mark);
    const timer=['incoming','counter','riposte'].includes(key);
    const result=['scored','award','touch'].includes(key);
    let lead,help,action='',lamp='';
    switch(key){
      case 'paused':lead='已暫停';help=moveHelp;action='繼續';break;
      case 'ready':
        lead='你是左邊的藍方';help='先前進，再刺擊。練完三式蓋章。';action='上場';break;
      case 'measure':
        lamp='起點相距 '+spacing(mark).toFixed(2)+' m';
        lead=can?'夠近了，試著刺擊':'試出哪裡刺得到';
        help=s.detail||(can?'劍尖碰到外套，這一式就過關。':'前進一步靠近橘方，再出劍。');break;
      case 'prepare':
        lead='等橘燈亮，再'+def;lamp='預備';
        help=free?'先得三分獲勝。留在原地或退開都可以。':round===2?'先讓對方碰不到，再靠近還擊。':'留在原地，先擋開來劍再刺擊。';break;
      case 'incoming':
        lamp=can?'來劍！':'已退開';
        lead=can?'現在'+def+'！':'穩住，等劍尖過去';
        help=s.detail||(can?'橘條走完前，先避開來劍。':'等「還擊」出現再靠近。');break;
      case 'retreat':lead='避開了';lamp='落空';help='準備補一步再刺擊。';break;
      case 'deflect':lead='擋開了';lamp='格擋';help='準備馬上還擊。';break;
      case 'counter':case 'riposte':
        lead=can?'現在刺擊！':'前進，再刺擊！';lamp='還擊';
        help=can?'趁對方收劍時碰到外套。':'剛才退開了，記得補一步。';break;
      case 'thrust':lead='弓步出劍';help='看劍尖停在哪裡。';break;
      case 'touch':lead='碰到了！';lamp='得分';help='收劍，回到預備姿勢。';break;
      case 'short':lead='還太遠';help='看兩個起點的距離。';break;
      case 'late':lead='來劍碰到了你';help='再試一次，留意橘燈。';break;
      case 'recover':lead='回到預備姿勢';help='';break;
      case 'miss':lead=s.note;help=s.detail;action=free?'下一劍':'再試';break;
      case 'scored':
        lead=s.note;help=s.detail;action=free?'下一劍':round===1?'練後退':'練格擋';break;
      case 'award':
        lead=saved?'三式完成':'護照蓋章 · '+seal.name;help='退開要補步，原地擋開就能馬上還擊。';action='自由對練';break;
      case 'finish':
        lead=score===3?'你先拿到三分！':'橘方先拿到三分';help=s.detail;action='再比一次';break;
    }
    set(title,lead);set(detail,help);set(next,action);set(signal,lamp);
    set(swing.firstChild,key==='riposte'||key==='counter'?'還擊':'刺擊');
    next.hidden=!action;buttons.hidden=!!action;pauseKey.hidden=!!action;
    signal.hidden=!lamp;time.hidden=!timer;
    if(timer)time.firstElementChild.style.transform='scaleX('+s.left/game.span()+')';
    root.toggleAttribute('data-foil-win',result);
    dirty=false;
  }
  function pause(value=true){
    if(value&&resting(s.phase))return;
    pointer=null;paused=value;dirty=true;
  }
  function apply(action){
    focus();
    if(paused||resting(s.phase))return;
    game.act(action);dirty=true;
  }
  function start(){
    focus();
    if(paused)pause(false);
    else{
      if(s.phase==='award')saved=true;
      game.start();
    }
  }
  on(next,'click',start);
  on(pauseKey,'click',()=>{focus();pause();});
  for(const b of buttons.children)on(b,'click',()=>apply(b.dataset.go));
  on(area,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||paused||resting(s.phase))return;
    pointer=e;area.setPointerCapture(e.pointerId);
  });
  on(area,'pointerup',e=>{
    if(e.pointerId!==pointer?.pointerId)return;
    const dx=e.clientX-pointer.clientX,dy=e.clientY-pointer.clientY;
    pointer=null;
    if(Math.abs(dx)>=24&&Math.abs(dx)>Math.abs(dy))apply(dx<0?'back':'advance');
    else if(dy<=-24)apply('guard');
    else if(Math.abs(dy)<24)apply('attack');
  });
  on(area,'lostpointercapture',()=>{pointer=null;});
  return {
    key(e){
      if(e.target.closest('button')&&['Enter','Space'].includes(e.code))return;
      const move={ArrowLeft:'back',ArrowRight:'advance',ArrowUp:'guard',Space:'attack',Enter:'attack'}[e.code];
      if(!move&&e.code!=='KeyP')return;
      e.preventDefault();
      if(e.repeat)return;
      if(e.code==='KeyP')pause(!paused);
      else if(move==='attack'&&(resting(s.phase)||paused))start();
      else apply(move);
    },
    pause,transition:view.transition,dispose:view.restore,
    resize(){view.resize();dirty=true;},
    tick(dt){
      if(!paused&&!resting(s.phase)){game.tick(dt);dirty=true;}
      if(!dirty)return false;
      update();view.paint();return true;
    }
  };
}
export function play(viewer,engine,done){
  return playSession({viewer,engine,done,style,markup,name:seal.name,open});
}
