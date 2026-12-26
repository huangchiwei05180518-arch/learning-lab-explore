import {waterStart,divideWater,routes,waterTasks,turns} from './moon-reserves.js';

const labels={beds:'飲水＋菜床',air:'飲水＋製氧',grow:'菜床＋製氧'};
const art={
  drinking:'<path d="M7 13h24l-3 23H10zM10 24q4-3 9 0t10 0M21 2l-2 7"/>',
  garden:'<path d="M20 32V18M7 35h26M20 29Q3 28 4 13q16 0 16 16Zm0-9Q18 4 35 4q1 16-15 16Z"/>',
  oxygen:'<path d="M12 32h16m-15-6V9m14 17V9M7 18h26v17H7Z"/><circle cx="21" cy="10" r="3"/><circle cx="30" cy="4" r="2"/>'
};
const names=Object.keys(waterTasks);
const reserveText=r=>'飲水 '+r.drinking+'、菜床 '+r.garden+'、氧氣 '+r.oxygen;
const source='https://www.nasa.gov/reference/environmental-control-and-life-support-systems-eclss/';
function tanks(value,choice,flow,broken){
  const ticks=(id,label,max)=>`<div class="r-gauge"><b>${label} ${value[id]}</b>
    <span aria-hidden="true">${Array.from({length:max},(_,i)=>'<i class="'+(i<value[id]?'fill':'')+'"></i>').join('')}</span></div>`;
  return `<div class="r-pipes box${flow?' filling':''}">
    <div class="r-supplies">${ticks('water','淨水',8)}${ticks('energy','電',2)}</div>
    <svg class="r-pipe" viewBox="0 0 300 34" aria-hidden="true">
    ${names.map((id,i)=>`<path d="M102 1V13H${50+100*i}V32" class="${routes[choice]?.includes(id)?'open':''}"/>`).join('')}
    <path class="wire" d="M255 1V32"/></svg>
    <div class="r-tanks">${names.map(id=>{
      const open=routes[choice]?.includes(id);
      const failed=broken?.short.includes(id);
      return `<div class="${failed?'dry':open?'send':''}" data-pool="${id}">
        <svg viewBox="0 0 40 40" aria-hidden="true">${art[id]}</svg>
        <strong>${waterTasks[id]} ${value[id]}</strong>
        <small>${failed?'短缺 1':!choice?'庫存':open?(id==='oxygen'?'用電製氧':'補 1 格'):'靠庫存'}</small>
      </div>`;
    }).join('')}</div></div>`;
}
function note(r){
  if(r.unpowered)return '電已用完，製氧機沒啟動，少用的水留在淨水槽。換一種分法試試。';
  if(r.short.length)return waterTasks[r.short[0]]+'的庫存已用完，這班少了 1 格。試著改分一格給它。';
  if(r.passed)return '四班都足夠。電解水製氧要用水也要用電。氧氣還有庫存時，可以先把水留給其他用途。';
  return '第 '+r.next.turn+' 班供應足夠。下一班，哪一處還有庫存？';
}
export function waterDesk({button,group},seal,done,redraw,next){
  let store=waterStart(),choices=[],chosen='',broken=null,repair=null,info=false,timer=0;
  const stop=()=>{clearTimeout(timer);timer=0;};
  function finish(){
    stop();
    const result=divideWater(store,chosen);
    chosen='';
    if(result.next.failed)broken=result;
    else{
      choices.push(result);
      store=result.next;
      if(result.passed)done(seal.id);
    }
    redraw();
  }
  function act(key,value){
    if(timer)return;
    if(key==='w-note'){info=!info;redraw();return;}
    if(key==='w-new'){store=waterStart();choices=[];chosen='';broken=repair=null;redraw();return;}
    if(key==='w-fix'&&broken){
      repair=broken;broken=null;chosen='';redraw();return;
    }
    if(info||broken||store.turn>=turns)return;
    if(key==='w-send'&&Object.hasOwn(routes,value)){chosen=value;redraw(true);return;}
    if(key==='w-run'&&chosen){
      if(matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return;}
      timer=setTimeout(finish,820);redraw(true);
    }
  }
  function screen(){
    if(info)return {body:`<h3>淨水怎麼變成氧氣？</h3>
      <div class="box stack"><p>太空站用電能把處理過的水分解成氧氣和氫氣，這個過程叫作電解。氣體分開處理，氧氣送進艙內。</p>
      <p>水回收系統要先處理廢水並檢測水質。艙內的空氣也需要去除二氧化碳。光看氧氣庫存無法判斷呼吸安全。</p>
      <a href="${source}" target="_blank" rel="noopener noreferrer">NASA · 太空站環境控制與生命維持系統</a></div>
      <h3>這道分配題怎麼算？</h3>
      <p>起始有 8 格淨水、2 格電。四個班次各分 2 格水。飲水、菜床、氧氣每班各需要 1 格，收到補給時先補再扣。電解一次要花 1 格水和 1 格電。</p>
      <p>本關另給資源，與上關觀察儀的電量分開。班次和格數只用在遊戲裡，沒有換算成真實水量、設備效率或生存時間。</p>`,
      actions:button('w-note','回到分水台','class="main"')};
    const last=choices.at(-1),win=last?.passed;
    const outcome=broken||last;
    const view=broken?.next||store;
    const current=broken?view.turn:Math.min(turns,view.turn+1);
    const retry=repair&&repair.next.turn===current&&!win;
    const prompt=timer?'正在分水，快轉一班…':chosen?
      waterTasks[names.find(id=>!routes[chosen].includes(id))]+'這班靠庫存。':
      retry?'重試第 '+current+' 班。只換這次的分配。':outcome?note(outcome):'先選兩處補給。你能讓三處都撐過四班嗎？';
    const infoText=broken?'供應中斷':win?'已蓋章':('第 '+current+' / '+turns+' 班');
    const buttons=group('w-send','淨水分到哪兩處？',Object.keys(routes),chosen,k=>labels[k]);
    return {body:`<div class="line"><h3>${seal.name}</h3><b class="${broken?'warn':win?'good':'tag'}">${infoText}</b></div>
      <p class="feedback ${broken?'warn':win?'good':''}" role="status">${prompt}</p>
      <div class="split reserves">
        ${tanks(view,chosen,timer,broken)}
        <div class="stack">
          ${win||broken?'':`<div class="r-pick"><b>兩格水送到哪裡？</b>${timer?'<p>'+labels[chosen]+'</p>':buttons}</div>`}
          <p class="quiet">每班各用 1 格。製氧另花 1 格電。庫存剛好用完仍算足夠。</p>
          ${retry||broken?'<p class="previous">剛才選 '+labels[(broken||repair).choice]+'。這班開始時有 '+reserveText(store)+'。</p>':''}
          ${choices.length?`<details class="r-register"${win?' open':''}><summary>看已完成的 ${choices.length} 班</summary>
          ${choices.map(r=>'<p>第 '+r.next.turn+' 班 · '+labels[r.choice]+'<br><small>班末 '+reserveText(r.next)+'，剩電 '+r.next.energy+'</small></p>').join('')}</details>`:''}
          <small>教學遊戲 · 格數只代表分配，不表示生存安全。</small>
          ${!win&&!timer?next():''}
        </div>
      </div>`,
      actions:timer?'<div class="note">正在結算…</div>':
        button('w-back','回供電')+button('w-note','原理')+
        (win?button('w-new','再玩')+next():broken?button('w-fix','重試這班','class="main"'):
        button('w-run','快轉一班','class="main" '+(!chosen?'disabled':'')))};
  }
  return {screen,act,stop};
}
