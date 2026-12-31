import {hand,canPick,ready,deck,start,scan,select,off,check,advance,next,retry,shapes,name,limit,period,rounds,stock} from './tokens-model.js';
export {default as styles} from './tokens.css';

const shapesSVG=['<circle cx="36" cy="30" r="24"/>','<path d="M36 3 68 30 36 57 4 30Z"/>','<path d="M36 3 67 54H5Z"/>'];
function token(t){
  return `<svg aria-hidden="true" viewBox="0 0 72 60">
    <g fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="4">${shapesSVG[t.shape]}</g>
    ${Array.from({length:t.pips},(_,i)=>`<circle fill="currentColor" cx="${36+(i-(t.pips-1)/2)*11}" cy="${t.shape===2?37:30}" r="4"/>`).join('')}</svg>`;
}
function balance(s){
  return `<div class="stores"><span>飛彈 <b>${s.ammo}</b> 枚</span>
    <span class="${s.heat>=limit-1?'danger':''}">曝光 <b>${s.heat} / ${limit}</b></span>
    <span>命中 <b>${s.hits} / ${rounds}</b></span></div>`;
}
function scope(s){
  const drawing=s.stage==='match',victory=s.stage==='won';
  return `<div class="dial ${s.on&&!s.manual?'sweeping':''} ${s.stage==='lost'?'halt':''}" aria-hidden="true">
    <i class="sweep"></i>
    <div class="blips">
    ${(drawing?hand(s).cards:shapes.map((_,i)=>({shape:i,pips:i+1}))).map((t,i)=>{
      const lit=s.shown&&drawing&&!s.excluded.includes(i);
      return `<i class="${lit?'lit':''} ${s.choice===i&&drawing?'focus':''}">
        ${drawing?lit?token(t):s.shown?'×':'?':victory?'✓':token(t)}
        <b>${'ABC'[i]}</b></i>`;
    }).join('')}
    </div>
  </div>${balance(s)}`;
}
function task(s,btn){
  const {sample,cards}=hand(s);
  const choose=`<div class="plot">${cards.map((t,i)=>btn('pick',`<span>${'ABC'[i]}　${s.excluded.includes(i)?'排除':shapes[t.shape]}</span><b>${s.excluded.includes(i)?'×':t.pips+' 點'}</b>`,
    `data-value="${i}" aria-pressed="${i===s.choice}" ${canPick(s,i)?'':'disabled'}`)).join('')}</div>`;
  const prompt=s.shown?s.text:s.manual?'開雷達顯示圖案。逐回合模式不倒數。':'開啟後每六秒多一格曝光，滿五格會被定位。';
  const caption=s.on?s.manual?'逐回合 · 開著送出再加一格':'雷達運轉中，關閉可留住畫面':s.shown?'已關雷達，快照保留中':'每輪只有一張與樣本相同';
  const scanLabel=s.on?'再掃一次 +1':'開雷達 +1';
  return {
    body:`<div class="sample">${token(sample)}<h3>找出${name(sample)}</h3></div>
      ${s.shown?choose:''}<div class="radar-tools">
      ${s.on?btn('off','關雷達','class="safe"'):''}
      ${!s.shown||s.scans<2?btn('scan',scanLabel,`class="${s.shown?'':'main'}"`):''}
      </div>
      <p class="answer ${s.heat>=limit-1?'warn':''}" role="status">${prompt}</p>`,
    note:caption,step:`第 ${s.hits+1} 輪`,
    bar:s.shown?btn('commit',s.choice<0?'先選圖案':'用 1 枚飛彈',`class="main" ${s.choice<0?'disabled':''}`):''
  };
}

function article(s,btn){
  switch(s.stage){
    case 'brief':
      return {step:'模擬',note:'虛構圖形遊戲 · 所有格數與時間都是遊戲值',
        body:`<h3>三輪辨真假</h3><p>每輪有三個訊號。輪廓和點數都與卡片相同，才是練習靶。四枚飛彈要認對三次。</p>
        <p class="quiet">雷達每掃一次，曝光加一格。到第五格就會被定位反擊。想慢慢比，就用逐回合模式。</p>`,
        bar:btn('start','逐回合','data-value="manual"')+btn('start','開始演習','data-value="live" class="main"')};
    case 'next':
      return {step:'本輪完成',note:'已停止掃描。下一輪沿用剩餘飛彈和曝光格。',body:`<h3>${s.text}</h3>
        <p>還要辨認 ${rounds-s.hits} 個練習靶。${s.ammo===rounds-s.hits?'飛彈剛好夠，一枚也不能浪費。':'還能容許一次誤判。'}</p>`,bar:btn('next','下一輪','class="main"')};
    case 'won':
      return {step:'已蓋章',body:`<h3>✓ 演習完成</h3><p class="good" role="status">${s.text}護照已蓋章。</p>
        <p>用掉 ${stock-s.ammo} 枚，誤判 ${stock-s.ammo-s.hits} 次。多核對一個特徵，可以避免把相似的圖案當成同一個。</p>`,
        bar:btn('reset','換組圖案','class="main"')};
    case 'lost':
      return {step:'本局停止',body:`<h3>${s.cause==='light'?'被定位反擊':'飛彈不足'}</h3>
        <p role="alert" class="warn">${s.text}</p><p>重試會保留這一組圖案。試著換一個決定。</p>`,bar:btn('retry','同題重試','class="main"')};
    default:return task(s,btn);
  }
}

export function begin(key,s,{view,btn,draw,award}){
  if(!s.hands)Object.assign(s,ready(deck(n=>Math.floor(Math.random()*n))));
  let timer=null,since=0;
  const clocked=()=>s.stage==='match'&&s.on&&!s.manual;
  const clear=()=>{clearTimeout(timer);timer=null;};
  function tick(){
    clear();
    if(!clocked())return;
    const now=performance.now();
    advance(s,now-since);since=now;
  }
  function render(keep=false){
    clear();
    const details=article(s,btn);
    draw({page:s.stage,art:scope(s),note:'演習棋盤 · 遊戲值',...details,keep});
    if(clocked()){
      const sweep=view.q('.sweep');
      sweep.style.animationDuration=period+'ms';
      sweep.style.animationDelay=-s.elapsed+'ms';
      since=performance.now();
      timer=setTimeout(()=>{tick();render(true);},period-s.elapsed+2);
    }
  }
  function suspend(){
    clear();
    off(s);
  }
  // Pausing for the sources, switching tabs or walking away stores the
  // picture but stops the clock. No progression while the game is hidden.
  function visibility(){
    if(document.hidden&&s.on){
      suspend();
      if(view.dialog.dataset.page==='match')render(true);
    }
  }
  function act(action,value){
    if(clocked())tick();
    const previous=s.stage;
    if(action==='start')start(s,value==='manual');
    else if(action==='scan')scan(s);
    else if(action==='off')off(s);
    else if(action==='pick')select(s,Number(value));
    else if(action==='commit'){
      check(s);
      if(s.stage==='won')award();
    }else if(action==='next')next(s);
    else if(action==='retry')retry(s);
    render(previous===s.stage&&s.stage==='match');
  }
  document.addEventListener('visibilitychange',visibility);
  return {render,act,suspend,dispose(){suspend();document.removeEventListener('visibilitychange',visibility);}};
}
