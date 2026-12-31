import {issues,feet,lane,enlist,badge,advance,cadence,step,retry} from './cadet-model.js';
export {default as styles} from './cadet.css';

const icons=[
  '<path d="M12 42v-9a22 22 0 0 1 44 0v9" fill="none" stroke="#ffcb73" stroke-width="8"/><path d="M11 39V32a23 23 0 0 1 46 0v7" stroke="#283c43" stroke-width="3" fill="none"/><g fill="#f89b4c" stroke="#513628" stroke-width="2"><rect x="5" y="33" width="15" height="22" rx="6"/><rect x="48" y="33" width="15" height="22" rx="6"/></g><path d="M22 36v16M46 36v16" stroke="#fff0ca" stroke-width="5"/>',
  '<path d="M21 11H47V4H21Z" fill="#ffcd69"/><path d="M24 11v7l-8 9v27l5 6h26l5-6V27l-8-9v-7" fill="#65beb7"/><path d="M19 33H49V51H19Z" fill="#2a777d"/><path d="M25 15h4v5l-6 8h-5Z" fill="#c7eee0"/><path d="M34 34q-11 14 0 15 11-1 0-15" fill="#e5ffe9"/>',
  '<path d="M13 30Q21 23 19 10l9-4 6 16 7-16 9 4q-2 14 6 20v28H13Z" fill="#efb341"/><path d="M25 9v25M43 9v25M13 36H56M13 47H56" fill="none" stroke="#fff8d1" stroke-width="6"/><path d="M34 22V58" stroke="#976222" stroke-width="2"/>'
];
const gear=(title,i)=>`<svg aria-hidden="true" viewBox="0 0 68 64">${icons[i]}</svg>${title}`;
const shoe='<svg viewBox="0 0 31 66" aria-hidden="true" fill="currentColor"><path d="M3 10C8-5 28-1 29 11S22 34 23 40C20 46 9 46 7 41S-3 25 3 10ZM9 49Q16 52 23 48C30 68 8 69 9 56Z"/><path d="M6 16H24M7 22H22" stroke="#1c3b3e" stroke-width="3"/></svg>';

function register(){
  return `<div class="papers">
    <div class="pass"><span>入營報到單</span><strong>松隊 <b>17</b></strong></div>
    <div class="clip" aria-hidden="true"></div></div>`;
}
function issuePrompt(s,btn){
  const task=issues[s.index],ready=s.stage==='issued';
  const art=!s.index?register():
    `<div class="kit">${task.items.map((name,i)=>`<div class="${ready&&i===task.correct?'match':''}">${gear(name,i)}</div>`).join('')}</div>`;
  const pick=ready?'':`<div class="options">${task.items.map((name,i)=>btn('choose',name,`data-value="${i}"`)).join('')}</div>`;
  const body=`<h3>${ready?'✓ '+task.items[task.correct]:task.prompt}</h3>${pick}<p role="status" class="${ready?'good':s.message?'warn':'quiet'}">${s.message||task.hint}</p>`;
  return {art,body,bar:ready?btn('advance',s.index===2?'去測節奏':'繼續','class="main"'):'',step:task.name};
}

function pace(s,btn,at){
  const marks=feet.map((leg,i)=>`<span class="${leg==='左'?'left':''} ${i===s.hits?'aim':i<s.hits?'passed':''}">${shoe}${leg}</span>`).join('');
  const loop=s.mode;
  const meter=`<div class="stride"><div class="feet">${marks}</div><div id="cadet-lane" class="${loop}" style="--lit:${lane[0]*100}%">
    <i class="band"></i><i id="cadet-hand" style="left:${at*100}%"></i></div></div>`;
  const body=!loop?`<h3>跟亮帶走四步</h3><p>用手指點左右腳，或按 ← →。游標在中央亮帶裡才算踩中。分解模式可手動移動游標。</p>
    <div class="options">${btn('mode','跟拍','data-value="steady"')}${btn('mode','慢拍','data-value="slow"')}${btn('mode','分解','data-value="steps"')}</div>`:
    `<h3>第 ${s.hits+1} 步 · ${feet[s.hits]}腳</h3>
     <p class="${s.message&&!s.message.startsWith('踩')?'warn':'quiet'}" role="status">${s.message||'游標進入中央亮帶時，按亮起的那一腳。'}</p>
     <div class="options">${['左','右'].map(k=>btn('foot',k+'腳',`data-value="${k}"`)).join('')}</div>
     ${loop==='steps'?btn('tick','推進一格','class="ink"'):''}`;
  return {art:meter,body,bar:loop?btn('tempo','換節奏'):'',step:'節奏測驗'};
}

export function begin(key,s,{view,btn,draw,award}){
  if(!s.stage)Object.assign(s,enlist());
  let cursor=0;
  const slots=[.08,.25,.5,.76,.92];
  function render(keep=false){
    const passed=s.stage==='passed',failed=s.stage==='failed';
    const details=failed||passed?{
      step:passed?'已蓋章':'再試一次',art:register(),
      body:`<h3>${passed?'✓ 入營體驗完成':'機會用完了'}</h3>
        <p role="status" class="${passed?'good':'warn'}">${s.message}</p>
        <p>${passed?'核對證件、選對防護用品，再用 '+s.attempts+' 次按鍵踩中四步。這枚章記在學習護照。':'保留已完成的站。重試這一站，補回三格機會。'}</p>`,
      bar:btn(passed?'reset':'again',passed?'重玩':'重試這站','class="main"')
    }:s.stage==='pace'?pace(s,btn,slots[cursor]):issuePrompt(s,btn);
    const meter=`<div class="tries">遊戲機會 <b>${s.chances} / 3</b>　答錯或踩錯扣一格</div>`;
    draw({...details,page:s.stage,keep,art:details.art+meter,note:'手指遊戲，不能測量真實體能。實例見「資料」。'});
  }
  const read=()=>{
    const track=view.q('#cadet-lane').getBoundingClientRect();
    const hand=view.q('#cadet-hand').getBoundingClientRect();
    return (hand.left+hand.width/2-track.left)/track.width;
  };
  let press;
  function remember(e){
    // A tap is judged when the finger first lands, not after a delayed click.
    const b=e.target.closest('[data-do=foot]');
    press=b?{b,pos:read()}:null;
  }
  function keydown(e){
    if(e.repeat||!['ArrowLeft','ArrowRight'].includes(e.key)||!view.q('[data-do=foot]')||e.altKey||e.ctrlKey||e.metaKey)return;
    e.preventDefault();
    act('foot',e.key==='ArrowLeft'?'左':'右');
  }
  function act(action,value,b){
    if(action==='choose')badge(s,Number(value));
    else if(action==='advance')advance(s);
    else if(action==='mode')cadence(s,value);
    else if(action==='tempo'){s.mode='';s.message='';}
    else if(action==='tick'&&s.mode==='steps')cursor=(cursor+1)%slots.length;
    else if(action==='foot'){
      const position=press&&press.b===b?press.pos:read();
      press=null;
      step(s,value,position);
      cursor=0;
      if(s.stage==='passed')award();
    }else if(action==='again')retry(s);
    else return;
    render(action==='tick'||action==='foot'||action==='choose');
  }
  view.root.addEventListener('pointerdown',remember);
  view.root.addEventListener('keydown',keydown);
  return {render,act,suspend(){press=null;},dispose(){
    view.root.removeEventListener('pointerdown',remember);
    view.root.removeEventListener('keydown',keydown);
  }};
}
