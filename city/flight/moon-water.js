import {waterStart,divideWater,routes,waterTasks,turns,maxTreatment} from './moon-reserves.js';

const labels={beds:'飲水＋菜床',air:'飲水＋製氧',grow:'菜床＋製氧'};
const art={
  drinking:'<path d="M7 13h24l-3 23H10zM10 24q4-3 9 0t10 0M21 2l-2 7"/>',
  garden:'<path d="M20 32V18M7 35h26M20 29Q3 28 4 13q16 0 16 16Zm0-9Q18 4 35 4q1 16-15 16Z"/>',
  oxygen:'<path d="M12 32h16m-15-6V9m14 17V9M7 18h26v17H7Z"/><circle cx="21" cy="10" r="3"/><circle cx="30" cy="4" r="2"/>'
};
const names=Object.keys(waterTasks);
const initial=waterStart();
const reserveText=r=>'飲水 '+r.drinking+'、菜床 '+r.garden+'、氧氣 '+r.oxygen;
const source='https://www.nasa.gov/reference/environmental-control-and-life-support-systems-eclss/';
function tanks(value,choice,treat,flow,broken){
  const ticks=(id,label,max)=>`<div class="r-gauge"><b>${label} ${value[id]}</b>
    <span aria-hidden="true">${Array.from({length:max},(_,i)=>'<i class="'+(i<value[id]?'fill':'')+'"></i>').join('')}</span></div>`;
  const pipe=id=>routes[choice]?.includes(id)?'open':'';
  return `<div class="r-pipes box${flow?' filling':''}">
    <div class="r-supplies">
      ${ticks('condensate','凝結水',turns)}
      <svg viewBox="0 0 38 40" class="r-filter${treat?' run':''}" aria-hidden="true">
        <path d="M1 23H37m-6-6 6 6-6 6"/><path d="M9 8H26L21 18V30L14 35V18Z"/>
        <path d="M12 12H23M15 16H20"/>
      </svg>
      ${ticks('water','淨水',initial.water)}${ticks('energy','電',initial.energy)}
    </div>
    <svg class="r-pipe" viewBox="0 0 300 25" aria-hidden="true">
      ${names.map((id,i)=>`<path d="M155 0V9H${50+100*i}V24" class="${pipe(id)}"/>`).join('')}
      <path class="wire ${pipe('oxygen')}" d="M265 0V24"/>
    </svg>
    <div class="r-tanks">${names.map(id=>{
      const open=routes[choice]?.includes(id);
      const failed=broken?.short.includes(id);
      return `<div class="${failed?'dry':open?'send':''}" data-pool="${id}">
        <svg viewBox="0 0 40 40" aria-hidden="true">${art[id]}</svg>
        <strong>${waterTasks[id]} ${value[id]}</strong>
        <small>${failed?'短缺 1':!choice?'庫存':open?(id==='oxygen'?'用電製氧':'補 1 格'):'靠庫存'}</small>
      </div>`;
    }).join('')}</div>
    <p class="r-collect">↺ 艙內水氣凝結，每班收集 1 格</p></div>`;
}
function note(r){
  if(r.missingWater)return '少 '+r.missingWater+' 格淨水，這班還沒分水。試著多淨化一點凝結水。';
  if(r.missingPower)return '少 '+r.missingPower+' 格電，設備沒啟動。淨化和製氧都要用電，試著少開一道程序。';
  if(r.short.length)return waterTasks[r.short[0]]+'的庫存已用完，這班少了 1 格。換個分法試試。';
  if(r.passed)return '四班都足夠。回收讓水能再用，淨化也要耗電。得留電給製氧機。';
  return r.treat?'淨化了 '+r.treat+' 格，送回淨水槽再分配。班末又收到 1 格凝結水。':'這班收了 1 格凝結水。淨化後才能用來喝、澆菜或製氧。';
}
export function waterDesk({button,group},seal,done,redraw,next){
  let store=waterStart(),choices=[],chosen='',treat=0,broken=null,repair=null,info=false,timer=0;
  const stop=()=>{clearTimeout(timer);timer=0;};
  function finish(){
    stop();
    const result=divideWater(store,chosen,treat);
    chosen='';treat=0;
    if(result.next.failed)broken=result;
    else{
      choices.push({...result,prior:repair});
      repair=null;
      store=result.next;
      if(result.passed)done(seal.id);
    }
    redraw();
  }
  const unchanged=()=>repair&&repair.treat===treat&&repair.choice===chosen;
  function act(key,value){
    if(timer)return;
    if(key==='w-note'){info=!info;redraw();return;}
    if(key==='w-new'){store=waterStart();choices=[];chosen='';treat=0;broken=repair=null;redraw();return;}
    if(key==='w-fix'&&broken){
      repair=broken;broken=null;chosen=repair.choice;treat=repair.treat;redraw();return;
    }
    if(info||broken||store.turn>=turns)return;
    if(key==='w-filter'&&Number.isInteger(+value)&&+value>=0&&+value<=maxTreatment(store)){
      treat=+value;redraw(true);return;
    }
    if(key==='w-send'&&Object.hasOwn(routes,value)){chosen=value;redraw(true);return;}
    if(key==='w-run'&&chosen&&!unchanged()){
      if(matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return;}
      timer=setTimeout(finish,820);redraw(true);
    }
  }
  function screen(){
    if(info)return {body:`<h3>呼出的水氣怎麼變成氧氣？</h3>
      <div class="box stack"><p>太空站把艙內水氣冷卻成水滴。這些凝結水和其他回收的水一起處理，通過檢驗才進淨水槽。</p>
      <p>用電把淨水分解成氧氣和氫氣，叫做電解。氧氣送回艙內。氫氣還能和收集的二氧化碳反應，產生水與甲烷，水又能送去處理。</p>
      <p>水仍有損耗。艙內也要去除二氧化碳，單看氧氣存量無法判斷空氣是否安全。</p>
      <a href="${source}" target="_blank" rel="noopener noreferrer">NASA · 太空站環境控制與生命維持系統 ↗</a></div>
      <h3>這道分配題怎麼算？</h3>
      <p>起始 6 格淨水、4 格電。每班分 2 格淨水，飲水、菜床、氧氣各用 1 格。沒分到的靠庫存。製氧另花 1 格電。</p>
      <p>每次成功分水，班末收集 1 格可回收的凝結水。下一班先決定淨化幾格，每格花 1 格電，每班最多處理 2 格，檢驗合格就能分配。</p>
      <p>班次和格數是遊戲簡化，沒有換算成真實水量、耗電、回收率或生存時間。這裡只模擬凝結水回收和電解，氫氣另行處理。</p>`,
      actions:button('w-note','回到分水台','class="main"')};
    const last=choices.at(-1),win=last?.passed;
    const view=broken?.next||store;
    const current=broken?view.turn:Math.min(turns,view.turn+1);
    const away=chosen&&names.find(id=>!routes[chosen].includes(id));
    const prompt=timer?'正在處理，快轉一班…':broken?note(broken):
      unchanged()?'重試第 '+current+' 班。保留剛才的設定，只改一項再試。':
      chosen?waterTasks[away]+'這班靠庫存。淨化用電 '+treat+' 格，製氧用電 '+Number(away!=='oxygen')+' 格。':
      last?note(last):'先選兩處補給。淨水只夠三班，怎麼撐滿四班？';
    const infoText=broken?'第 '+current+' 班中斷':win?'已蓋章':('第 '+current+' / '+turns+' 班');
    const buttons=group('w-send','淨水分到哪兩處？',Object.keys(routes),chosen,k=>labels[k]);
    const filter=group('w-filter','送去淨化的凝結水',[0,1,2].slice(0,maxTreatment(store)+1),treat,k=>k?'淨化 '+k+' 格':'先存著');
    const prior=broken||repair;
    const describe=r=>'淨化 '+r.treat+' 格、'+labels[r.choice];
    return {body:`<div class="line"><h3>${seal.name}</h3><b class="${broken?'warn':win?'good':'tag'}">${infoText}</b></div>
      <p class="feedback ${broken?'warn':win?'good':''}" role="status">${prompt}</p>
      <div class="split reserves">
        ${tanks(view,chosen,treat,timer,broken)}
        <div class="stack">
          ${win||broken?'':timer?'<p>'+describe({choice:chosen,treat})+'</p>':`
          ${store.condensate?'<div class="r-pick"><b>淨化 1 格耗 1 格電</b>'+filter+'</div>':''}
          <div class="r-pick"><b>兩格淨水送到哪裡？</b>${buttons}</div>`}
          ${prior?'<p class="previous">剛才選 '+describe(prior)+'。</p>':''}
          ${win?'<b class="good">回收 '+choices.reduce((n,r)=>n+r.treat,0)+' 格水 ＋ 原有 6 格 ＝ 供應 8 格</b>':
           '<p class="quiet">每班各用 1 格。製氧另耗 1 格電。</p>'}
          ${choices.length?`<details class="r-register"${win?' open':''}><summary>看已完成的 ${choices.length} 班</summary>
          ${choices.map(r=>'<p>第 '+r.next.turn+' 班 · '+describe(r)+'<br><small>班末 '+reserveText(r.next)+'，剩電 '+r.next.energy+' 格'+(r.prior?'<br>改動前 · '+describe(r.prior):'')+'</small></p>').join('')}</details>`:''}
          <small>教學遊戲 · 格數為簡化設定。</small>
          ${!win&&!timer?next():''}
        </div>
      </div>`,
      actions:timer?'<div class="note">正在結算…</div>':
        button('w-back','回供電')+button('w-note','原理')+
        (win?button('w-new','再玩')+next():broken?button('w-fix','重試這班','class="main"'):
        button('w-run','快轉一班','class="main" '+(!chosen||unchanged()?'disabled':'')))};
  }
  return {screen,act,stop};
}
