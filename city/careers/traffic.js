import {board,lanes,total,rounds} from './traffic-model.js';
import {complete,learned} from '../learning-record.js';
import style from './traffic.css';
import diversionStyle from './diversion.css';
import patrolStyle from './patrol.css';
import {patrol,travel} from './patrol-model.js';
import {patrolView,trailView} from './patrol-view.js';
import {start,move} from './diversion-model.js';
import {diversion,rules} from './diversion-view.js';
import {classroom} from './classroom.js';

const references=[
  [
    "國中一年級交通號誌教材",
    "https://168.motc.gov.tw/theme/pedestrian/post/1906121100546"
  ],
  [
    "停讓行人宣導標語",
    "https://168.motc.gov.tw/theme/pdownload/post/2306091051036"
  ],
  [
    "行人的安全",
    "https://168.motc.gov.tw/theme/pedestrian/post/1906121101815"
  ],
  [
    "路口停讓規定",
    "https://168.motc.gov.tw/theme/motorcycle/post/1906121101620"
  ]
];
const names=['A 車','B 車','P 行人'];
const explain=`<aside>棋子遊戲。回合與容量不能換算號誌秒數、流量或交通管制，不能判斷道路安全。上路遵守標誌、標線、號誌和現場指示，駕車停讓穿越中的行人。</aside>`;
const paths={
  A:'<path d="M5 13l2-6q.5-2 3-2h12q2 0 3 2l2 6 2 2v7H3v-7z"/><path d="M7 16h4m10 0h4M6 22v3m20-3v3M6 12h20"/>',
  B:'<rect x="4" y="3" width="24" height="20" rx="4"/><path d="M4 9h24m-24 7h24M8 23v3m16-3v3M9 19v.1m14-.1v.1"/>',
  P:'<circle cx="18" cy="5" r="3"/><path d="m4 16 4-5 8-1-3 8 6 3 2 6m-8-9-3 5-6 3m12-16 4 5h6"/>',
  board:'<path d="M2 5h6v6H2zM2 19h6v6H2zM21 12h7v7h-7zM10 8c5 0 3 7 9 7m-9 7c5 0 3-7 9-7"/>',
  block:'<path d="M2 8h26v11H2zM6 19v6m18-6v6M4 18l7-9m0 9 7-9m0 9 7-9"/>'
};
const icon=key=>`<svg viewBox="0 0 31 30" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.3" aria-hidden="true">${paths[key]}</svg>`;
const additions=round=>round.add.map((v,i)=>v?lanes[i]+' +'+v:'').filter(Boolean).join('、')||'沒有新增';
const summary=move=>{
  const k=move.key;
  if(k==='H')return '全等，留在原列';
  return total(move.moved)?k+' 列移出 '+total(move.moved)+' 枚':k+' 列沒有可移棋子';
};

export function open(origin,{room,button},{civicSeals:[seal,diversionSeal,patrolSeal]},onExit){
  let model=board(),page='queue',panel,from,feedback='',last='',animation,shut=false,keyboard=false;
  const help=()=>button('help','依據');
  const record=()=>button('record','紀錄');
  const back=()=>button('back','回棋盤','class="main"');
  const compare=()=>button('classroom','課堂','aria-label="課堂對照"');
  let route=start(),tour=patrol(),pending=null,timer;
  const goal=new URL(location.href).searchParams.get('goal');
  const wanted=goal===diversionSeal.id||goal===patrolSeal.id;
  const canPatrol=()=>learned(seal.id)&&learned(diversionSeal.id);
  if(wanted&&learned(seal.id))page='diversion';
  if(goal===patrolSeal.id&&canPatrol())page='patrol';
  const advance=()=>button('diversion',diversionSeal.name,'class="main"');
  let lesson=classroom({button,icon,explain,back});
  const steps=s=>`<div class="steps" aria-label="已走 ${s.log.length} 回合">${rounds.map((r,i)=>{
    const prev=s.log[i];
    return `<span class="${prev?'past':r===s.round?'now':''}">${prev?(prev.key==='H'?'等':prev.key):r.number}</span>`;
  }).join('')}</div>`;

  function line(s,k,i){
    const amount=s.available[i],extra=s.round.add[i],blocked=k==='B'&&!s.round.open;
    const pieces=Array.from({length:amount},(_,j)=>`<span class="piece ${j>=s.waiting[i]?'add':''}">${icon(k)}</span>`).join('');
    const label=names[i]+'，原有 '+s.waiting[i]+'，新增 '+extra+'，'+
      (blocked?'本回合閉格':'選這列移出 '+Math.min(2,amount)+' 枚');
    return button('choose',`<b>${names[i]}</b><span class="pieces" aria-hidden="true">${pieces||'空列'}</span>
      <span class="tally">${s.waiting[i]}${extra?' + '+extra:''}</span><span class="direction">${blocked?'閉格':'→'}</span>`,
      `data-value="${k}" aria-label="${label}" class="lane ${k} ${blocked?'blocked':''}" ${s.pending?'disabled':''}`);
  }
  function queue(s){
    const {round:r,pending:moving}=s;
    const signs=r.open?(r.event?'B 格重開':'B 格開放'):(r.event?'事故卡 · B 閉格':'B 仍閉格');
    const next=rounds[r.number];
    const msg=moving?(moving.key==='H'?'三列等候中':total(moving.moved)?moving.key+' 列通過共用格…':summary(moving)):
      feedback||last||'先看看哪一列能等到兩枚一起走。';
    const active=moving?moving.key:'';
    const unlocked=learned(seal.id)&&!moving&&!s.log.length;
    const hint=wanted&&!learned(seal.id)&&!s.log.length?(goal===patrolSeal.id?'巡邏先過前兩關。點一列，最多移出 2 枚。':'先過第一關再玩事故分流。點一列，最多移出 2 枚。'):'點一列，每回合最多移出 2 枚。虛線是新來的。';
    return {step:r.number+' / 5 回合',body:`
      <div class="brief"><h3>五回合內清空三列</h3>${steps(s)}</div>
      <div class="workspace"><div class="map">
        <div class="bulletin"><b class="${r.open?'good':'warn'}">${r.open?'':icon('block')}${signs}</b><span>${additions(r)}</span></div>
        ${unlocked?'<div class="tip fork-next"><span>'+hint+'</span>'+advance()+'</div>':'<p class="tip">'+hint+'</p>'}
        <div class="diagram" data-active="${active}">
          <svg class="tracks" viewBox="0 0 80 180" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 29H13 Q30 29 30 45V70 Q30 90 60 90 M0 151H13 Q30 151 30 135V110 Q30 90 60 90 M0 90H68"/>
          </svg>
          ${lanes.map((k,i)=>line(s,k,i)).join('')}
          <div class="slot"><div class="shared"><span class="landing"></span><small>共用格</small></div>
          <div class="exit">已離開 <b>${total(s.exited)}</b></div></div>
        </div>
        <div class="footerline"><span>等待 ${total(s.waiting)}　新增 ${total(r.add)}</span><span>${next?'下回合 '+additions(next):'最後一回合'}</span></div>
        <div role="status" class="feedback">${msg}</div>
      </div>
      <div class="side">${ledger(s)}</div></div>`,
      actions:explain+(moving?button('skip','略過動畫','class="main"'):
        help()+record()+compare()+button('choose','全等一回合','data-value="H"'))};
  }

  function ledger(s){
    return `<section class="ledger"><h3>棋子去哪了？</h3>
      <div class="balance"><div>原有 ＋ 累計新增<b>3 ＋ ${total(s.added)}</b></div><span>＝</span>
        <div>等待 ＋ 已離開<b>${total(s.waiting)} ＋ ${total(s.exited)}</b></div></div>
      <small>等式只計已走完的回合。每列棋子的總數都能在紀錄裡核對。</small>
      <table><thead><tr><th>回合</th><th>新增</th><th>B 格</th><th>移出</th><th>餘 A/B/P</th></tr></thead>
        <tbody>${rounds.map((r,i)=>{
          const move=s.log[i];
          return `<tr class="${r===s.round?'current':''}"><td>${i+1}</td>
            <td>${r.add.map((n,i)=>n?lanes[i]:'').filter(Boolean).join('、')||'—'}</td>
            <td>${r.open?'開':'閉'}</td>
            <td>${move?(move.key==='H'?'全等':move.key+' × '+total(move.moved)):'—'}</td>
            <td>${move?move.after.join(' / '):'—'}</td></tr>`;
        }).join('')}</tbody></table></section>`;
  }

  function result(s){
    const left=total(s.waiting),short=s.waiting.findIndex(n=>n>0);
    const empty=s.log.find(m=>m.key!=='H'&&!total(m.moved));
    const skipped=s.log.find(m=>m.key==='H');
    const skippedOpen=s.log.find(m=>m.key==='H'&&m.available[short]&&(short!==1||m.round.open));
    const missed=skippedOpen||s.log.findLast(m=>m.available[short]>0&&lanes[short]!==m.key);
    // Use the history of this run, without suggesting a single optimal path.
    const insight=s.won?'一次只走一列，也能讓七枚都離開。棋子只換了位置，總數沒有變。':
      (missed?'第 '+missed.round.number+' 回合'+(missed.key==='H'?'全等':'選了 '+missed.key)+'，'+lanes[short]+' 列留下 '+missed.after[short]+' 枚。':'')+
      (empty?'第 '+empty.round.number+' 回合選到空列。':skipped?'哪一回合能先走這一列？':'看紀錄，找能一起走的兩枚。');
    return {step:'5 / 5 回合',body:`<div class="workspace result">
      <div class="map">
        <div class="brief"><h3>${s.won?'拼圖完成':'尚待 '+left+' 枚'}</h3>${steps(s)}</div>
        <div class="breakdown">${lanes.map((k,i)=>`<div class="${k}">${icon(k)}<b>${names[i]}</b><span>等待 ${s.waiting[i]}</span><span>離開 ${s.exited[i]}</span></div>`).join('')}</div>
        <b class="sum">等待 ${left} ＋ 已離開 ${total(s.exited)} ＝ 7 枚</b>
        <p class="feedback" role="status">${insight}</p>
        <div class="stamp${s.won?' fork-next':''}"><span>${s.won?'✓ '+seal.zone+' · '+seal.name:learned(seal.id)?'這次尚有棋子，之前的章會保留。':'三列清空就能蓋章。'}</span>${s.won?advance():''}</div>
      </div>
      <div class="side">${ledger(s)}</div></div>`,
      actions:explain+help()+record()+compare()+button('retry',s.won?'換個做法':'再試一次','class="main"')};
  }

  function detail(s){
    if(page==='record')return {step:'回合紀錄',body:ledger(s)+`<p>全等或選空列一樣用掉一回合。B 在第 2、3 回合閉格，仍會新增棋子。等到第 4 回合重開才能移出。</p>`,actions:explain+back()};
    return {step:'規則與來源',body:`<div class="split">
      <div class="ledger stack"><h3>遊戲假設</h3>
      <p>車輛 A、車輛 B、行人 P 各從一枚開始。先看新來的棋子，再選一列。一次最多兩枚輪流走過同一格，也能選擇全等。走完五回合才結算。</p>
      <p>事故卡是固定的遊戲事件。第 2、3 回合 B 格關閉，第 4 回合重開。選閉格可以改選，選空列會花掉一回合。</p>
      <p>每列原有加上累計新增，應等於等待加上已離開。棋盤只練習數量和輪流使用共用格，不衡量公平、壅塞或實際安全。</p></div>
      <div class="ledger stack"><h3>交通部 168</h3><p>真實道路依現場指示和號誌通行，遇穿越中的行人應停讓。下列資料另開分頁。</p>
        ${references.map(([label,url])=>`<a target="_blank" rel="noopener noreferrer" href="${url}">${label} ↗</a>`).join('')}</div></div>`,actions:explain+back()};
  }

  function draw(key=page,keep=false){
    page=key;
    if(page==='patrol'||page==='patrol-help'){
      const view=page==='patrol'?patrolView(tour,pending,{button,seal:patrolSeal}):trailView(tour,button);
      panel.draw({...view,page,keep});return;
    }
    if(page==='diversion'||page==='route-help'){
      const next=canPatrol()?button('patrol',patrolSeal.name,'class="main"'):'';
      const view=page==='diversion'?diversion(route,pending,{button,seal:diversionSeal,explain,advance:next}):rules(button,explain);
      panel.draw({...view,page,keep});return;
    }
    const s=model.view(),render=key==='queue'?queue:key==='result'?result:detail;
    panel.draw({...(key==='classroom'?lesson.render(s):render(s)),page,keep});
    if(key==='classroom')lesson.mount(panel);
  }
  function settle(turn){
    if(shut||!model.finish(turn))return;
    animation?.cancel();animation=null;
    const s=model.view();
    feedback='第 '+turn.round.number+' 回合 · '+summary(turn)+'。';
    if(s.won)complete(seal.id);
    draw(s.round?'queue':'result',!!s.round);
    if(keyboard&&s.round){
      panel.q('[data-do="choose"][data-value="'+turn.key+'"]')?.focus({preventScroll:true});
    }
  }
  async function pass(turn){
    const count=total(turn.moved);
    const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if(!count||reduced||!Element.prototype.animate)return settle(turn);
    draw('queue',true);
    const target=panel.q('.landing').getBoundingClientRect();
    const exit=panel.q('.exit').getBoundingClientRect();
    const row=panel.q('.lane.'+turn.key),tokens=[...row.querySelectorAll('.piece')];
    const waiting=row.querySelector('.tally');
    const start=model.view().exited;
    const footer=panel.q('.footerline span');
    // Pieces travel through one shared cell, one at a time. Skipping commits
    // the same proposal. Cancelling or reopening cannot commit the old one.
    for(let i=0;i<count;i++){
      const piece=tokens[i],rect=piece.getBoundingClientRect();
      const to=end=>'translate('+(end.left+end.width/2-rect.left-rect.width/2)+'px,'+
        (end.top+end.height/2-rect.top-rect.height/2)+'px)';
      waiting.textContent=tokens.length-i-1;
      footer.textContent='等待 '+(total(turn.available)-i-1)+'　移動中 1';
      try{
        piece.classList.add('travel');
        animation=piece.animate([{transform:'translate(0,0)'},{transform:to(target),offset:.52},
          {transform:to(target),offset:.66},{transform:to(exit)+' scale(.7)',opacity:0}],
          {duration:680,easing:'ease-in-out',fill:'forwards'});
        await animation.finished;
      }catch{
        if(model.view().pending===turn)settle(turn);
        return;
      }
      if(shut||model.view().pending!==turn)return;
      piece.style.visibility='hidden';
      animation.cancel();animation=null;
      panel.q('.exit b').textContent=total(start)+i+1;
    }
    settle(turn);
  }
  function dispatch(i,keyboardInput){
    const next=move(route,i);
    if(next===route||pending!=null)return;
    function apply(){
      if(shut)return;
      pending=null;route=next;
      if(next.phase==='won')complete(diversionSeal.id);
      draw('diversion');
      if(keyboardInput)panel.q('.fork-controls button:enabled')?.focus({preventScroll:true});
    }
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return apply();
    pending=i;
    draw('diversion',true);
    timer=setTimeout(apply,930);
  }
  function walk(i,keyboardInput){
    const next=travel(tour,i);
    if(next===tour)return;
    function arrive(){
      if(shut)return;
      pending=null;tour=next;
      if(next.phase==='won')complete(patrolSeal.id);
      draw('patrol');
      if(keyboardInput)panel.q('main button:enabled')?.focus({preventScroll:true});
    }
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return arrive();
    pending=i;draw('patrol',true);
    timer=setTimeout(arrive,625);
  }
  function act(action,key,source){
    if(pending!=null)return;
    if(page==='patrol'){
      if(action==='patrol-help'){from=page;draw(action);return;}
      if(action==='walk-link')walk(Number(key),source.matches(':focus-visible'));
      if(action==='patrol-again'&&tour.phase!=='play'){
        tour=patrol(tour.phase==='won'?!tour.detour:tour.detour);draw('patrol');
      }
      if(action==='second-game')draw('diversion');
      return;
    }
    if(action==='diversion'&&learned(seal.id)&&!model.view().pending){
      route=start();draw('diversion');return;
    }
    if(page==='diversion'){
      if(action==='patrol'&&canPatrol()){draw('patrol');return;}
      if(action==='route-help'){from=page;draw(action);return;}
      if(action==='send-batch')dispatch(Number(key),source.matches(':focus-visible'));
      if(action==='try-route'&&route.phase!=='play'){
        const flipped=route.gate===1;
        route=start(route.phase==='won'?!flipped:flipped);draw('diversion');
      }
      if(action==='first-game'){
        draw(model.view().round?'queue':'result');
      }
      return;
    }
    const s=model.view();
    if(s.pending){
      if(action==='skip')settle(s.pending);
      return;
    }
    if(action==='back'){draw(from);return;}
    if(page==='classroom'){
      if(lesson.act(action,key,panel))draw(page,true);
      return;
    }
    if(action==='classroom'||action==='record'||action==='help'){from=page;draw(action);return;}
    if(action==='retry'&&page==='result'){
      last=s.won?'上次全部走完。換個順序試試看。':'上次還有 '+total(s.waiting)+' 枚。這回看看新增的時間。';
      model.cancel();model=board();lesson=classroom({button,icon,explain,back});feedback='';draw('queue');
      return;
    }
    if(action!=='choose'||page!=='queue')return;
    keyboard=source.matches(':focus-visible');
    const turn=model.choose(key);
    if(turn.error){
      if(turn.error==='closed'){
        feedback='B 閉格，改選其他列或全等。沒有用掉回合。';
        draw('queue',true);
      }
      return;
    }
    pass(turn);
  }
  function stop(){
    shut=true;clearTimeout(timer);model.cancel();animation?.cancel();onExit();
  }
  panel=room({id:'civic-challenge',mark:icon('board'),theme:style+diversionStyle+patrolStyle,title:seal.name,origin,closeLabel:'回局內',act,stop});
  try{draw();}catch(error){panel.dispose();throw error;}
  return panel;
}
