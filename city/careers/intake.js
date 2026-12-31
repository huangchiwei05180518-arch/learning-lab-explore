import {intake,price,missing,record,message,desk,demand,budget,fill,pair,submit,sheets} from './desk-model.js';
import {complete,learned} from '../learning-record.js';
import style from './intake.css';
import flags from './flag.css';
// The build tree-shakes this named import, leaving just the shelf title.
import {title as storyTitle} from './empty-chair.json';
import {start,select,send} from './flag-model.js';
import {windView} from './flag-view.js';

const sources=[
  [
    "報案要領",
    "https://www.nfa.gov.tw/cht/index.php?code=list&ids=68"
  ],
  [
    "認識119",
    "https://www.nfa.gov.tw/kid/index.php?code=list&ids=657"
  ],
  [
    "火場應變分秒必爭",
    "https://www.nfa.gov.tw/cht/index.php?article_id=20255&code=list&flag=detail&ids=1468"
  ],
  [
    "Home Fire Escape Plans",
    "https://www.usfa.fema.gov/prevention/home-fires/prepare-for-fire/home-fire-escape-plans/"
  ]
];
const names={L:'地點',O:'目擊',U:'人員狀況',W:'最新消息',X:'舊備忘',P:'略過'};
const copy={L:'島上甲展館',O:'通報者說看到煙',U:'尚未確認',W:'同步天候新版',X:'舊備忘副本',P:'略過一回合'};
const shapes={
  radio:'<path d="m7 17 5-10 5 10M9 13h6M6 4q-6 5 0 10M18 4q6 5 0 10M4 20h16"/><circle cx="12" cy="6" r="2"/>',
  L:'<path d="M19 10q0 4-7 11-7-7-7-11a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  O:'<path d="M2 12q10-14 20 0-10 14-20 0Z"/><circle cx="12" cy="12" r="3.5"/>',
  U:'<circle cx="9" cy="7" r="4"/><path d="M2 20v-3q7-8 13 0v3zM16 6a3 3 0 1 1 4 3q-2 1-2 3m0 3v.1"/>',
  W:'<path d="M3 8h9a3 3 0 1 0-3-3M2 12h17a2 2 0 1 0-2-2M6 16h9a3 3 0 1 1-3 3"/>',
  truck:'<path fill="currentColor" stroke="none" d="M1 5h13v11H1zM15 7h5l3 5v4h-8zM4 3h8v1H4z"/><path d="M3 14v-3h8v3m6-5h2l1 2h-3Z" stroke="var(--tyre)"/><circle cx="6" cy="17" r="2.4"/><circle cx="18" cy="17" r="2.4"/>',
  drop:'<path d="M12 2Q5 10 5 14a7 7 0 0 0 14 0q0-4-7-12Z" fill="currentColor"/><path d="M9 14q0 3 3 3" stroke="var(--tyre)"/>',
  A:'<path d="M3 19 12 3l9 16Z"/>',
  B:'<path d="m12 2 10 10-10 10L2 12Z"/>',
  C:'<circle cx="12" cy="12" r="9"/>'
};

function icon(key){
  return `<svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="icon ${key}">${shapes[key]}</svg>`;
}

const value=([v,w])=>v+' 車圖／'+w+' 水滴';
const rules='教育遊戲。真遇火先保命，於安全處撥 119 並聽從指示，不冒險查證。遊戲無法判定進出安全、距離或救援結果。';
const game='拼圖點數僅供練習。真遇火先保命，在安全處撥 119 並聽從指示，不冒險查證。遊戲無法判定安全或救援結果。';
const area='消防指揮室';
const labels=['車圖','水滴'],symbols=['truck','drop'];

function caller(){
  return `<div class="report">
    <div><b>模擬通報</b><span>01　／　知識島嶼</span></div>
    <svg viewBox="0 0 278 34" aria-hidden="true" class="wave">${Array.from({length:69},(_,i)=>{
      const h=1+13*Math.pow(Math.sin(i*.149),2)*(.45+.55*Math.cos(i*3)**2);
      return `<path d="M${i*4+2} ${17-h}v${2*h}"/>`;
    }).join('')}</svg>
    <p>「我在島上甲展館，看到煙。裡面有沒有人，我不清楚。」</p>
    <small>把已知和未知分開。只有目擊描述，不能據此判斷火勢大小。</small>
  </div>`;
}

function timeline(s){
  return `<div class="history" aria-label="四回合紀錄">${[0,1,2,3].map(i=>{
    const k=s.moves[i];
    return `<span class="${k?'recorded':i===s.turn?'current':''}"><b>0${i+1}</b>${k?names[k]:'待選'}</span>`;
  }).join('')}</div>`;
}

function tokens(type,n){
  return `<span class="coins"><i>${icon(symbols[type]).repeat(n)}</i><b>${n}</b> ${labels[type]}</span>`;
}

export function open(origin,{room,button},labelsList,onExit){
  const [reportSeal,orderSeal,windSeal]=labelsList.fireSeals;
  const simple=document.documentElement.hasAttribute('data-island-simple');
  let s=intake(),orders=desk(),previous=null,former=null,page='call',note='',panel;
  const request=new URL(location.href).searchParams.get('goal');
  if(request===orderSeal.id&&learned(reportSeal.id))page='orders';
  const allowed=()=>learned(reportSeal.id)&&learned(orderSeal.id);
  const wanted=request===windSeal.id;
  if(wanted&&learned(reportSeal.id))page=allowed()?'wind':'orders';
  let w=start(),timer=null,pending=false;
  function wind(){
    return windView({s:w,busy:pending,button,seal:windSeal});
  }
  function windControl(){
    return allowed()?primary('start-wind',windSeal.name):'';
  }
  const primary=(name,text)=>button(name,text,'class="main"');
  const help=()=>button('help','依據');
  const change=text=>`<span class="feedback" role="status">${text}</span>`;
  const safety=text=>`<aside>${text}</aside>`;
  const ledger=()=>`<div class="ledger"><b>${s.turn} / 4 回合</b><span>剩 ${s.left} 點 · 已用 ${s.spent}</span><b>交接 ${4-missing(s).length} / 4</b></div>`;
  function slip(id){
    const done=s.done.includes(id),locked=id==='W'&&!s.version;
    const loc=id==='W'?(locked?'第 3 回合發布':done?'天候已同步':'同步新消息'):copy[id];
    const tag=done?'✓ 已交接':locked?'待更新':id==='W'?'新版 1':id==='U'?'填為未知':id==='O'?'轉述':'已知';
    const cost=price(id);
    const inner=`${icon(id)}<span><b>${names[id]}</b><small>${tag}</small></span>
      <strong>${loc}</strong><em>${done?'✓':cost+' 點'}</em>`;
    return button('pick',inner,`data-value="${id}" class="slip ${done?'submitted':locked?'stale':id==='W'?'new':''}"
      aria-label="${names[id]}，${loc}，${tag}，${cost} 點"`);
  }

  // Keep the call, the selected slips and the student's last feedback in
  // memory. Only the explicit story button requests the optional episode.
  const episodeButton=()=>button('story',
    `<span>值班故事</span><b>${storyTitle}</b><i aria-hidden="true">›</i>`,'class="story-call"');
  let reading,episode,retry=0,scrollTop=0,expanded=false;
  function leaveStory(){
    reading?.abort();reading=null;
    episode?.dispose();episode=null;
  }
  async function readStory(){
    leaveStory();
    const request=reading=new AbortController();
    const suffix='?v=1'+(retry?'&retry='+retry:'');
    const actions=button('resume','回接報桌');
    panel.draw({page:'story-loading',step:'值班故事',body:'<p role="status">正在接通廣場來電…</p>',actions});
    try{
      const [module,book]=await Promise.all([
        import(new URL('./call-story.min.js'+suffix,import.meta.url).href),
        fetch(new URL('./empty-chair.json'+suffix,import.meta.url),{signal:request.signal}).then(res=>{
          if(!res.ok)throw Error('Episode unavailable');
          return res.json();
        })
      ]);
      if(reading!==request)return;
      episode=module.beginStory({episode:book,panel,button});
    }catch{
      if(reading!==request)return;
      request.abort();retry++;
      panel.draw({page:'story-error',step:'值班故事',
        body:'<p role="status">故事暫時無法載入。原本的接報進度還在。</p>',
        actions:actions+primary('story','重試故事')});
    }
  }
  function call(){
    let text=s.version&&!s.done.includes('W')?'天候通知已換版，請同步最新消息。':'每回合處理一張。四格都交接才通過。';
    if(!s.turn)text='先看地點。每回合一張，5 點交接四格。';
    const reminder=previous?`<p class="last">上輪缺${missing(previous).map(k=>names[k]).join('、')} · 可試著換一張牌</p>`:'';
    if(simple){
      // Keep the original game and every move. In the short view, lead with
      // the caller's own words and show only information still needed.
      const available=missing(s).filter(id=>id!=='W'||s.version);
      const other=['L','O','U','W'].filter(id=>!available.includes(id));
      const pending=s.version&&!s.done.includes('W');
      const cue=note||(wanted&&!s.turn?'要玩風旗補給，先完成接報與工單。先選地點。':pending?'天候通知已更新，請交接新版。':
        s.turn?'選一項還沒交接的資訊。':'先說清楚地點，再轉述你知道的事。');
      return {step:'接報桌',body:`<section class="assignment brief">
        <div class="context">${caller()}${reminder}${episodeButton()}</div>
        <div class="work">
          <div class="line"><h3>${reportSeal.name}</h3><b class="tag">已交接 ${4-missing(s).length} / 4</b></div>
          ${change(cue)}
          <div class="slips">${available.map(slip).join('')}</div>
          <details><summary>回合紀錄與其他選擇</summary>
            <p>每回合一張，四回合內用 5 點交接四項，第三回合有新消息。</p>
            ${ledger()}${timeline(s)}
            <div class="slips">${other.map(slip).join('')}</div>
            <div class="choice extras">${button('pick','舊備忘副本 · 1 點','data-value="X"')}${button('pick','略過回合 · 0 點','data-value="P"')}</div>
          </details>
        </div>
      </section>`,actions:safety(rules)+help()+(learned(reportSeal.id)?button('orders','工單'):'')+windControl()};
    }
    const picks=`<div class="slips">${['L','O','U','W'].map(slip).join('')}</div>`;
    return {step:'接報桌',body:`<div class="assignment">
      <div class="work">
        <div class="line"><h3>${reportSeal.name}</h3>${s.version?'<b class="event">天候通知 · 新版 1</b>':'<b class="tag">模擬通報</b>'}</div>
        ${ledger()}${change(note||text)}
        ${picks}
        <div class="choice extras">${button('pick','舊備忘副本 · 1 點','data-value="X"')}${button('pick','略過回合 · 0 點','data-value="P"')}</div>
      </div>
      <div class="context">${caller()}${timeline(s)}${reminder}${episodeButton()}</div>
    </div>`,
    actions:safety(rules)+help()+(learned(reportSeal.id)?button('orders','工單'):'')+windControl()};
  }

  function handed(){
    const absent=missing(s);
    const title=s.passed?'資訊交接完成':'還缺'+absent.map(id=>names[id]).join('、');
    const feedback=s.passed?'先說地點，轉述已知觀察。人員狀況不清楚時就說未知，依 119 執勤人員引導回答。':
      '用掉 '+s.spent+' 點。'+(s.moves.includes('X')?'副本不補交接格。':'')+(s.moves.includes('P')?'略過也占一回合。':'')+'換一張牌，再試一次。';
    return {step:'交接紀錄',body:`
      <div class="result">
        <b class="tag">${s.passed?'✓ 護照 · '+reportSeal.name:'四回合結束'}</b>
        <h3>${title}</h3><p>${feedback}</p>
        ${simple?'<details class="rounds"><summary>查看回合與點數</summary>'+ledger()+timeline(s)+'</details>':ledger()+timeline(s)}
        <div class="checklist">${['L','O','U','W'].map(id=>`<div>
          ${icon(id)}<span>${names[id]}</span><b>${absent.includes(id)?'未交接':id==='W'?'天候新版 1':copy[id]}</b>
        </div>`).join('')}</div>
      </div>`,
      actions:safety(rules)+help()+(s.passed?primary('orders','接工單'):primary('reset','重試'))};
  }

  function sheet(i){
    const key=sheets[i],isC=i===2,ready=!isC||!!orders.version;
    const tag=isC?(ready?'新版 1':'舊版 · 預覽'):'固定版';
    const values=[1,2].map(n=>{
      const [v,w]=pair(i,n,orders.version);
      const inner=`<span class="option">選 ${n}</span>${tokens(0,v)}${tokens(1,w)}`;
      return button('order',inner,`data-index="${i}" data-value="${key}-${n}" data-version="${isC?orders.version||'old':'fixed'}"
          aria-label="圖卡 ${key} 選 ${n}，${v} 車圖，${w} 水滴，${tag}" aria-pressed="${orders.choices[i]===n}"
          ${ready?'':'disabled'}`);
    }).join('');
    return `<section class="card" aria-label="圖卡 ${key}"><h4>${icon(key)}圖卡 ${key} <small>${tag}</small></h4>
      <div class="alternatives">${values}</div></section>`;
  }

  function sums(){
    const bill=demand(orders);
    return `<div class="summary" role="status">${labels.map((name,i)=>{
      const over=bill.lack[i];
      return `<span class="${over?'over':''}">${icon(symbols[i])}${name}
        <b>${bill.used[i]} / ${budget[i]}</b> ${over?'缺 '+over:'餘 '+bill.extra[i]}</span>`;
    }).join('')}</div>`;
  }

  function puzzle(){
    const waiting=orders.choices.includes(null);
    const announcement=!orders.version?'每張選一種，兩類點數不能互換。選好 A、B 再等新版 C。':
      '天候換版 · C 的選項 1 從 1 滴調成 2 滴，選項 2 不變。只用新版結算。';
    const last=former?`<p class="last">上次 ${former.choices.join('・')}，需要 ${value(demand(former).used)}。重新選三卡，試著只換一項。</p>`:'';
    return {step:'資源桌',body:`
      <div class="line"><h3>${orderSeal.name}</h3><b class="tag">${orders.version?'新版 1':'尚未換版'}</b></div>
      ${change(note||announcement)}
      <div class="papers">${sheets.map((_,i)=>sheet(i)).join('')}</div>
      ${last}<p class="quiet">選項只做預覽，改選會重算。車圖和水滴僅代表兩種遊戲籌碼。通知只改變圖卡版號與點數。</p>`,
      actions:sums()+safety(game)+help()+button('submit','核對','class="main" '+(waiting?'disabled':''))};
  }

  function result(){
    const {used,lack,extra}=demand(orders),passed=orders.passed;
    const issue=labels.map((label,i)=>lack[i]?label+'缺 '+lack[i]+' 點':'').filter(Boolean).join('、');
    const feedback=passed?'車圖和水滴都夠用。還剩 '+value(extra)+'，沒有用完也能通過。':
      issue+'。兩類點數不能互換，這次沒有分配。重選三張，試著只換一張。';
    const choices=orders.choices.map((v,i)=>`<div>${icon(sheets[i])}
       <span>${sheets[i]} · 選 ${v}</span><b>${value(pair(i,v,message))}</b></div>`).join('');
    return {step:'新版 1',body:`
      <div class="result"><b class="tag">${passed?'✓ 護照 · '+orderSeal.name:'桌上有 4 車圖、7 水滴'}</b>
        <h3>${passed?'拼圖完成':'點數不足'}</h3>
        <p>${feedback}</p>
        <div class="checklist">${choices}<div><b>需求</b><b>${value(used)}</b></div></div>
        <p class="quiet">C 選項 1 原要 1 個水滴，新版要 2 個。條件一換，要重新檢查每種資源。遊戲結果不能表示實際救援成敗。</p>
      </div>`,
      actions:sums()+safety(game)+help()+(passed?button('retry','再玩')+windControl():primary('retry','重試'))};
  }

  let from;
  function info(){
    if(from==='wind')return {step:'練習規則',body:`
      <h3>${windSeal.name}怎麼玩？</h3>
      <p>這是島上自創的五格棋盤。每次出車，水滴往旗尾方向偏一格。例如要到 3 號桶，旗往右，選 2 號出發。</p>
      <p>四趟內依序補滿三桶。每趟付一個車次和你選的滴數。未投中或多出來的水滴不會退回。只補一部分時，下一趟仍是同一個桶，風旗會換向。</p>
      <p>所有位置、風向與點數都是遊戲規則，不能推估真實火場的風、車輛、用水或行動安全。</p>
      <a href="${sources[0][1]}" target="_blank" rel="noopener noreferrer">消防署 · ${sources[0][0]} ↗</a>`,
      actions:safety(game)+primary('back','回棋盤')};
    return {step:'資料',body:`
      <h3>報案觀念與遊戲規則</h3>
      <div class="split">
        <div class="stack">
          <b>真實的報案與防火原則</b>
          <p>先到安全處撥 119，清楚說出地點，再說已知的事故和目擊情況，按執勤人員的詢問回答。沒有確認的事情誠實說不清楚。</p>
          <p>平時規劃逃生路線與屋外集合點。不要為了財物拖延，遇濃煙不要硬闖，聽從消防人員指示。</p>
          <b>遊戲假設</b>
          <p>四回合、五個確認點和天候更新，練習辨認資訊版本。新版工單的車圖和水滴只測兩種數量是否各自足夠，與現實車輛數、用水、天候和救援作業沒有換算關係。</p>
        </div>
        <div class="box"><b>公共安全資料 · 另開分頁</b>
        ${sources.map(([name,url],i)=>`<a target="_blank" rel="noopener noreferrer" href="${url}">${i<3?'消防署':'USFA'} · ${name} ↗</a>`).join('')}</div>
      </div>`,actions:primary('back','回任務')};
  }

  function draw(key=page,keep=false){
    page=key;
    panel.draw({...({call,handed,orders:puzzle,result,wind,help:info}[page])(),page,keep});
  }
  function act(action,value,source){
    if(pending)return;
    if(action==='resume'&&reading){
      leaveStory();draw('call');
      const details=panel.q('.brief details');
      if(details)details.open=expanded;
      panel.q('main').scrollTop=scrollTop;
      panel.q('.story-call').focus({preventScroll:true});
      return;
    }
    if(episode){episode.act(action,value);return;}
    if(action==='story'&&page==='call'){
      if(!reading){
        scrollTop=panel.q('main').scrollTop;
        expanded=!!panel.q('.brief details')?.open;
      }
      readStory();return;
    }
    if(reading)return;
    note='';
    if(action==='help'){from=page;draw('help');return;}
    if(action==='back'){draw(from);return;}
    if((action==='start-wind'&&allowed())||(action==='restart-flag'&&page==='wind'&&w.phase!=='ready')){
      w=start();draw('wind');return;
    }
    if(page==='wind'){
      if(action==='port'||action==='dose'){
        w=select(w,action,Number(value));draw(page,true);
      }else if(action==='send-flag'){
        const next=send(w);
        if(next===w)return;
        pending=true;
        const finish=()=>{
          pending=false;timer=null;w=next;
          if(w.phase==='done')complete(windSeal.id,true);
          draw('wind');
        };
        if(matchMedia('(prefers-reduced-motion: reduce)').matches)finish();
        else{draw('wind');timer=setTimeout(finish,875);}
      }
      return;
    }
    if(action==='pick'&&page==='call'){
      const res=record(s,value);
      if(res.error){note=res.error;draw(page,true);return;}
      s=res.state;
      if(s.passed)complete(reportSeal.id);
      draw(s.finished?'handed':'call',!s.finished&&!simple);
    }else if(action==='reset'&&page==='handed'){
      previous=s;s=intake();draw('call');
    }else if(action==='orders'&&learned(reportSeal.id)){
      orders=desk();draw('orders');
    }else if(action==='order'&&page==='orders'){
      const index=sheets.findIndex((key,i)=>source.dataset.index===String(i)&&
        (value===key+'-1'||value===key+'-2')&&source.dataset.version===(i===2?message:'fixed'));
      const res=fill(orders,index,Number(value?.slice(2)),index===2?source.dataset.version:null);
      note=res.error;orders=res.state;
      draw(page,true);
    }else if(action==='submit'&&page==='orders'){
      const res=submit(orders);
      if(res.error){note=res.error;draw(page);return;}
      orders=res.state;
      if(orders.passed)complete(orderSeal.id);
      draw('result');
    }else if(action==='retry'&&page==='result'){
      former=orders;orders=desk();draw('orders');
    }
  }
  panel=room({id:'fire-challenge',mark:icon('radio'),theme:style+flags,title:area,origin,
    closeLabel:'回局內',act,stop(){clearTimeout(timer);leaveStory();onExit();}});
  try{draw();}catch(error){panel.dispose();throw error;}
  return panel;
}
