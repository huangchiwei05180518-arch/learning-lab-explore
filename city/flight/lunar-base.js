import {complete,learned} from '../learning-record.js';
import {daylight,initial,run,settings,startPlan,reason} from './lunar-energy.js';
import {paintSite} from './lunar-relief.js';
import {gardenDesk} from './moon-greenhouse.js';
import {stormDesk} from './moon-storm-panel.js';
import {waterDesk} from './moon-water.js';
import theme from './lunar-base.css';
const sources=[
  [
    "月球的一天有多長 · NASA",
    "https://science.nasa.gov/svs/100-lunar-days-parts-i-and-ii-3/"
  ],
  [
    "日照與長夜 · NASA",
    "https://science.nasa.gov/moon/moonlight/"
  ],
  [
    "南極的地形和光照 · NASA",
    "https://www.nasa.gov/reference/moonbase-environment/"
  ],
  [
    "南極隕石坑的陰影 · NASA",
    "https://science.nasa.gov/resource/shadows-near-the-moons-south-pole/"
  ],
  [
    "兩極的水冰證據 · JPL",
    "https://www.jpl.nasa.gov/news/ice-confirmed-at-the-moons-poles/"
  ],
  [
    "太陽總輻照度 · NASA",
    "https://science.nasa.gov/svs/solar-variability-and-total-solar-irradiance-tsi/"
  ],
  [
    "太陽能板效率 · DOE",
    "https://www.energy.gov/cmei/systems/solar-photovoltaic-performance-and-efficiency-basics"
  ],
  [
    "功率和電量的單位 · EIA",
    "https://www.eia.gov/energyexplained/electricity/measuring-electricity.php"
  ]
];
const terrains={
  plain:['低緯平原','相對平坦，影子較短。多數月面地區約有兩週日照和兩週黑夜。','亮 14 日，暗 14 日','不能把極區的冰套用到低緯平原。'],
  ridge:['南極高地','陽光斜射，山脊拖出長影。有些高地日照較長，鄰近低地卻可能被擋住。','亮 5 日，暗 2 日，重複 4 次','極區有冰的證據，這座高地仍待調查。'],
  shadow:['永陰坑底','有些極區深坑的坑壁擋住低角度陽光，坑底長期沒有直射光。','連續 28 日無直射光','坑底可能有冰，分布不均。能否取得、處理和飲用都待查。']
};
const motives=['光暗長短','地形陰影','冰的線索'];
const mark='<svg viewBox="0 0 36 36" fill="none" aria-hidden="true"><circle cx="18" cy="18" r="13" stroke="currentColor" stroke-width="1.6"/><path d="M21 5a13 13 0 0 1 0 26c-12-7-12-19 0-26" fill="currentColor"/><path d="M5 19c-12 12 10 7 20 2s9-11 5-10" stroke="currentColor" stroke-width="1.5"/><circle cx="7" cy="26" r="2.5" fill="currentColor"/></svg>';
const legend='<div class="legend"><span>直射日光</span><span>無直射</span></div>';
const siteName=id=>terrains[id][0];
const watts=n=>n.toFixed(2);
const metrics={site:'地點',panels:'太陽能板',capacity:'電池容量',load:'耗電'};
const summary=p=>siteName(p.site)+' · '+p.panels+' 片 · '+p.capacity+' kWh · '+watts(p.load)+' kW';

function strip(site){
  const {strip,sunny,longest}=daylight(site);
  return `<div class="calendar" aria-hidden="true">${strip.map(light=>light?'<i></i>':'<b></b>').join('')}</div>
    <div class="line"><span>直射 <b>${sunny} / 28</b> 日</span><span>最長連暗 <b>${longest} h</b></span></div>`;
}

function plot(result,hour,previous){
  const max=Math.max(result.plan.capacity,previous?.plan.capacity||0);
  const x=h=>40+14*h/24,y=e=>124-104*e/max;

  function curve(r,end,style){
    const pts=['40,'+y(initial)];
    for(let h=1;h<=end;h++){
      const s=r.steps[h-1];
      if(h===end||h%24===0||s.charge===0&&s.before>0||s.charge===r.plan.capacity&&s.before<r.plan.capacity)
        pts.push(x(h)+','+y(s.charge));
    }
    return '<polyline fill="none" '+style+' points="'+pts.join(' ')+'"/>';
  }
  const charge=result.steps[hour-1].charge;
  return `<svg class="graph" viewBox="0 0 446 158" role="img" aria-label="地球日與電池電量。第 ${hour} 小時結束時剩 ${charge} kWh">
    ${daylight(result.plan.site).strip.map((lit,i)=>`<rect x="${x(i*24)}" y="20" width="14" height="104" fill="${lit?'#ffce6730':'#29395075'}"/>`).join('')}
    <g fill="#becde0" font-size="13">
      <text x="2" y="13">kWh</text><text x="5" y="31">${max}</text><text x="4" y="77">${max/2}</text>
      <text x="14" y="128">0</text>
      ${[0,7,14,21,28].map(t=>`<text x="${x(t*24)}" y="143" text-anchor="middle">${t}</text>`).join('')}
      <text x="236" y="157" text-anchor="middle">地球日</text>
    </g>
    <path d="M40 20V124H432" fill="none" stroke="#acbcce"/>
    <path d="M40 72H432" stroke="#a6bedb40"/>
    <path d="M40 ${y(result.plan.capacity)}H432" stroke="#ffe3a1" stroke-width="1.6" stroke-dasharray="6 5"/>
    ${previous?curve(previous,previous.stop,'stroke="#c2c6ff" stroke-dasharray="3 4" stroke-width="2.8"'):''}
    ${curve(result,hour,'stroke="#7df5d3" stroke-width="3" stroke-linejoin="round"')}
    <circle cx="${x(hour)}" cy="${y(charge)}" r="4.5" stroke="#0a1625" stroke-width="1" fill="#aaffde"/>
  </svg>`;
}

export function createBase(origin,{room,button,group},seals){
  const [survey,night,oxygen]=seals;
  let panel,plan=startPlan(),motive='',shade='',water='',checked=false;
  let predicted=null,outcome=null,previous=null,hour=0,replay=0,timer=0,back='';
  // Campaign order is the passport order. A search link is a requested
  // destination, never a prerequisite or evidence of completion.
  const pages=['map','setup','water','storm','garden'];
  const unlocked=()=>{
    const missing=seals.findIndex(s=>!learned(s.id));
    return missing<0?seals.length-1:missing;
  };
  const goal=new URL(location.href).searchParams.get('goal');
  const step=n=>[n,seals.length].map(x=>String(x).padStart(2,'0')).join(' / ');
  let page=pages[Math.min(unlocked(),seals.findIndex(s=>s.id===goal))]||'map';
  const stages={};
  for(const [name,create] of Object.entries({water:waterDesk,storm:stormDesk,garden:gardenDesk})){
    const i=pages.indexOf(name);
    const next=()=>seals[i+1]&&unlocked()>i?action('stage-next',seals[i+1].name+' →'):'';
    stages[name]=create({button,group},seals[i],complete,keep=>draw(name,keep),next);
  }
  const resume=()=>unlocked()>=2?button('resume-trial','續玩'+seals[unlocked()].name+' →'):'';
  const action=(id,text)=>button(id,text,'class="main"');
  const guide=()=>button('info','依據');
  const note=text=>`<div class="note" role="status">${text}</div>`;
  const choice=(key,label)=>group(key,label,settings.site,plan.site,(s,i)=>String.fromCharCode(65+i)+' '+siteName(s));
  const stop=()=>{clearInterval(timer);timer=0;};
  const leave=()=>{stop();for(const stage of Object.values(stages))stage.stop();panel=null;};
  const siteFigure=()=>{
    const [name,real,model,ice]=terrains[plan.site];
    return `<div class="stack">
      <figure><canvas width="940" height="370" role="img" aria-label="${name}，${real}"></canvas><figcaption>自繪地形示意</figcaption></figure>
      <div class="facts">
        <p><b>真實觀測</b>${real}</p><p><b>遊戲假設</b>${model}。三處可用水都不增加。</p>
      </div>
      <p class="quiet">${ice} <a class="inline" href="${sources[4][1]}" target="_blank" rel="noopener noreferrer">冰的證據 ↗</a></p>
    </div>`;
  };

  function map(){
    return {step:step(1),body:`
      <div class="line"><h3>${survey.name}</h3>${resume()||'<span class="tag">月面觀察站</span>'}</div>
      ${choice('site','選擇觀察基地')}
      <div class="split sites">${siteFigure()}
        <div class="stack">
          <div class="box stack calendar-box">
            <div class="line"><b>每格 1 地球日</b>${legend}</div>
            ${strip(plan.site)}
          </div>
          <div class="stack motive"><b>選這裡，你最想研究什麼？</b>
            ${group('motive','選擇理由',motives,motive)}</div>
          <p class="quiet">${plan.site==='shadow'?'這裡的太陽能板無法發電。可以照樣試，之後換地點比較。':'比較三個地點，看看日照、平地和冰的線索會不會同時出現。'}</p>
        </div>
      </div>`,actions:guide()+note(motive?siteName(plan.site)+' · '+motive:'先選一個研究理由')+
        (learned(survey.id)?button('power','供電'):'' )+button('quiz','確認選址 →','class="main" '+(!motive?'disabled':''))};
  }

  function quiz(){
    const needs=[];
    if(shade!=='shadow')needs.push('找出光照條沒有亮格的地點');
    if(water!=='不能')needs.push('冰還要查證、處理與檢驗');
    const message=checked&&needs.length?'<span class="warn">'+needs.join('。')+'。</span>':'兩題都答對，就能領取第一枚印章。';
    return {step:step(1),body:`
      <div class="line"><h3>核對觀察紀錄</h3><span class="tag">${siteName(plan.site)}</span></div>
      <div class="split questions">
        <div class="box stack">
          <div class="line"><b>遊戲假設</b>${legend}</div>
          ${settings.site.map(site=>`<div><b>${siteName(site)}</b>${strip(site)}</div>`).join('')}
        </div>
        <div class="stack">
          <p class="quiet">研究理由 · ${motive}</p>
          <p><b>哪個情境沒有直射日光？</b></p>
          ${group('shade','沒有直射日光的地點',settings.site,shade,siteName)}
          <p><b>發現水冰，能直接增加飲用水嗎？</b></p>
          ${group('water','發現冰的意義',['能','不能'],water)}
          <p role="status">${message}</p>
        </div>
      </div>`,actions:button('map','再觀察')+button('check','核對答案','class="main" '+(!shade||!water?'disabled':''))};
  }
  const changed=()=>previous&&Object.keys(metrics).find(k=>plan[k]!==previous.plan[k]);

  function setup(){
    const compare=previous?('上次 '+summary(previous.plan)+'。只改一項，換選時自動復原其他設定。'):'起始 12 kWh。選大電池只增加上限。';
    const waiting=!!previous&&!changed();
    const msg=waiting?'改一項再預測':predicted===null?'先預測':(changed()?'改'+metrics[changed()]+' · ':'')+predicted+' kWh';
    return {step:step(2),body:`
      <div class="line"><h3>${night.name}</h3>${resume()||'<span class="tag">✓ '+survey.name+' 已蓋章</span>'}</div>
      <div class="split equipment">
        <div class="stack">
          ${choice('site','更換觀察基地')}
          <div class="box stack gears">
            <p class="line"><b>遊戲假設</b><small>起始 12 kWh</small></p>
            <div><p>太陽能板 <small>每片有直射光時發電 0.5 kW</small></p>
              ${group('panels','太陽能板',settings.panels,plan.panels,n=>n+' 片')}</div>
            <div><p>電池容量 <small>kWh</small></p>
              ${group('capacity','電池容量 kWh',settings.capacity,plan.capacity)}</div>
            <div><p>設備耗電 <small>kW</small></p>
              ${group('load','設備耗電 kW',settings.load,plan.load,v=>v===.25?'紀錄 0.25':'加研究燈 0.50')}</div>
          </div>
        </div>
        <div class="stack">
          <div class="box stack prediction">
            <label for="guess">從 12 kWh 出發，第一次天黑會剩多少？</label>
            <div class="line">
              <input id="guess" type="number" min="0" max="${plan.capacity}" step="0.01" inputmode="decimal" placeholder="0 – ${plan.capacity}" value="${predicted??''}"><b>kWh</b>
              ${button('full','猜滿電')}
            </div>
            <small>${plan.site==='shadow'?'一開始就沒有直射光。':'先用每小時的發電扣掉耗電，多出的電可以存到電池上限。'}</small>
          </div>
          <p class="quiet">${compare}</p>
          <div><div class="line"><b>28 地球日</b>${legend}</div>${strip(plan.site)}</div>
          <p class="quiet">只計觀察儀供電。水、氧、溫度、輻射與作物留待後續關卡。</p>
        </div>
      </div>`,
      actions:(previous?button('free','重配'):button('map','選址'))+guide()+note(msg)+
        ['step','fast'].map((k,i)=>button(k,i?'快轉':'＋24 h',(i?'class="main" ':'')+(predicted===null||waiting?'disabled':''))).join('')};
  }
  const seal=(r)=>r.passed?'672 h 全程供電':'第 '+r.stop+' 小時首次欠供';
  const lamps=()=>plan.load===.25?'紀錄器':'紀錄器與研究燈';

  function progress(){
    const s=outcome.steps[hour-1],done=hour===outcome.stop;
    const first=outcome.entries[0],observed=first.time<=hour;
    const label=done?seal(outcome):'第 '+Math.ceil(hour/24)+' 地球日';
    const status=done?(outcome.passed?'good':'warn'):'';
    const text=done?reason(outcome):s.sun?'有直射光，先供電給設備，再儲存剩下的電。':'沒有直射光，只能用電池供電。';
    const time=(hour-1)+'–'+hour+' h';
    const result=done?(outcome.passed?'✓ 已蓋章':lamps()+'缺 '+s.short+' kWh'):(timer?'快轉中':'已暫停');
    const prior=previous?`<div class="previous">
      前次 · ${summary(previous.plan)}<br>${seal(previous)}，末電 ${previous.steps[previous.stop-1].charge} kWh，預測 ${previous.prediction} kWh。
    </div>`:'';
    return {step:step(2),body:`
      <div class="line"><h3 class="${status}">${label}</h3><b class="tag">${time}</b></div>
      <p class="feedback" ${timer?'':'role="status"'}><b class="${status}">${result}</b>　${text}</p>
      <div class="split">
        <div class="box stack">
          <div class="line"><b class="charge">${s.charge} <small>kWh</small></b>${legend}</div>
          ${plot(outcome,hour,previous)}
          <div class="key"><span>目前電量</span><span>容量 ${plan.capacity} kWh</span>${previous?'<span>前次</span>':''}</div>
          <p class="quiet">${summary(plan)}</p>
          ${prior}
        </div>
        <div class="stack">
          <div class="line"><b>${s.sun?'直射日光':'無直射光'}</b><small>已過 ${hour} / 672 h</small></div>
          <div class="numbers">
            <p>發電 <b>${watts(s.power)} kW</b></p><p>耗電 <b>${watts(s.load)} kW</b></p>
            <p>最低電量 <b>${s.low} kWh</b></p><p>本次末電 <b>${s.charge} kWh</b></p>
            <p>累計未供 <b>${s.unmet} kWh</b></p><p>滿電未儲 <b>${s.spill} kWh</b></p>
          </div>
          <p class="line">首次入夜 <b class="good">${observed?first.charge+' kWh':'尚未到達'}</b></p>
          <p class="quiet">預測 ${predicted} kWh${observed?'，'+(predicted===first.charge?'和結果相同。':'相差 '+Number(Math.abs(first.charge-predicted).toFixed(2))+' kWh。'):'。'}</p>
          <p class="quiet">第 ${Math.ceil(hour/24)} 日已過 ${(hour-1)%24+1} h，發電 ${s.dayGenerated} kWh，需求 ${s.dayUsed} kWh。</p>
          ${done&&outcome.passed?guide():''}
        </div>
      </div>`,actions:button('record','逐時紀錄')+(done&&outcome.passed?'':guide())+(done?
        button('again','再試')+(outcome.passed?
          button('compare','改一項')+action('w-open',oxygen.name+' →'):action('compare','改一項比較')):
        (timer?action('pause','暫停'):button('step','＋24 h')+action('fast','快轉')))};
  }

  function reading(n){
    const s=outcome.steps[n-1];
    return `<div class="line"><b>${s.start}–${n} h · ${s.sun?'直射日光':'無直射光'}</b><b class="good">${s.charge} kWh</b></div>
      <p>發電 ${watts(s.power)} kW，負載 ${watts(s.load)} kW。</p>
      <p>起始 ${s.before} ＋ 發電 ${s.power} − 需求 ${s.load} ＋ 未供 ${s.short} − 溢出 ${s.excess} ＝ ${s.charge} kWh</p>
      <p class="quiet">截至此時最低 ${s.low}，累計未供 ${s.unmet}，因滿電未儲 ${s.spill} kWh。</p>`;
  }

  function record(){
    const rows=[];
    for(let k=0;k<hour;k+=24){
      const n=Math.min(k+24,hour),s=outcome.steps[n-1];
      rows.push(`<tr><th scope="row">${k/24+1}</th><td>${s.sun?'明':'暗'}</td><td>${n-k}</td>
        <td>${s.dayGenerated}</td><td>${s.dayUsed}</td><td>${s.charge}</td></tr>`);
    }
    return {step:step(2),body:`
      <div class="line"><h3>觀察儀供電紀錄</h3><span class="tag">${hour} h</span></div>
      <div class="split">
        <div class="stack">
          <p>${summary(plan)}</p>
          <div class="box">
            <label for="sample">拖動或按方向鍵，逐小時查看</label>
            <input type="range" min="1" max="${hour}" value="${replay}" id="sample">
            <div class="stack" id="reading">${reading(replay)}</div>
          </div>
          <p>各段入夜時的電量</p>
          <p class="quiet">${outcome.entries.filter(e=>e.time<=hour).map(e=>e.time+' h 時有 '+e.charge+' kWh').join('，')||'尚未到第一段黑暗'}</p>
          <p class="quiet">只列已走過的時段。首次欠供就停，需求包括該時段沒能供給的電量。</p>
        </div>
        <table>
          <caption>每日紀錄 · 發電、需求、末電以 kWh 計</caption>
          <thead><tr><th>日</th><th>光</th><th>h</th><th>發電</th><th>需求</th><th>末電</th></tr></thead>
          <tbody>${rows.join('')}</tbody>
        </table>
      </div>`,actions:action('return','回到曲線')};
  }

  function info(){
    return {step:'參考',body:`
      <h3>真實月面與遊戲假設</h3>
      <div class="split">
        <div class="stack">
          <p class="tag">真實觀測</p>
          <p>從一次當地正午到下次正午，月球平均要過 29.5306 個地球日。極區太陽低，山脊和坑底的光照可能差很多。探測到的冰分布零散，不能直接折算成飲用水。</p>
          <p>1 kW 的功率持續一小時就是 1 kWh。太陽光垂直照射時，地球軌道附近每平方公尺約收到 1,361 W。假設轉換效率為 20%，只會得到約 272 W 電力。此例不參與本局計算。</p>
          <p class="tag">遊戲假設</p>
          <p>28 個地球日是固定練習時段。每片板有直射光時供應 0.5 kW，無直射時為零。電池從 12 kWh 開始，每小時結算一次，忽略損失與充放電速率限制。</p>
          <p>只模擬觀察儀供電。剛好歸零仍算供得上，下一小時若有缺口才停。這套練習不能用來選擇真實著陸地點或判斷載人安全。</p>
        </div>
        <div class="box"><b>參考資料 · 另開分頁</b>
          ${sources.map(([label,url],i)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">0${i+1}　${label} ↗</a>`).join('')}
        </div>
      </div>`,actions:action('return','回到任務')};
  }

  function draw(next=page,keep=false){
    page=next;
    const screen=stages[page]?{...stages[page].screen(),step:step(pages.indexOf(page)+1)}:{map,quiz,setup,progress,record,info}[page]();
    panel.draw({...screen,page,keep,playing:!!timer});
    if(page==='map')paintSite(panel.q('canvas'),plan.site);
    if(page==='setup'){
      const guess=panel.q('#guess');
      guess.addEventListener('input',()=>{
        predicted=guess.validity.valid&&Number.isFinite(guess.valueAsNumber)?guess.valueAsNumber:null;
        const waiting=!!previous&&!changed();
        panel.q('.note').textContent=waiting?'先改一個條件':predicted!==null?predicted+' kWh':'請填 0 到 '+plan.capacity;
        for(const id of ['step','fast'])panel.q('[data-do="'+id+'"]').disabled=waiting||predicted===null;
      });
    }
    if(page==='record')panel.q('#sample').oninput=e=>{
      replay=e.target.valueAsNumber;panel.q('#reading').innerHTML=reading(replay);
    };
  }

  function advance(delta){
    hour=Math.min(hour+delta,outcome.stop);
    if(hour===outcome.stop){
      stop();
      if(outcome.passed)complete(night.id);
    }
    const continuing=page==='progress'&&hour<outcome.stop;
    draw('progress',continuing);
    if(timer&&hour===24)panel.q('[data-do="pause"]')?.focus({preventScroll:true});
  }

  function act(name,value){
    if(stages[page]){
      const i=pages.indexOf(page);
      if(name==='w-back')draw(outcome?'progress':'setup');
      else if(name==='stage-back')draw(pages[i-1]);
      else if(name==='stage-next'&&unlocked()>i)draw(pages[i+1]);
      else stages[page].act(name,value);
      return;
    }
    if(name==='resume-trial'&&unlocked()>=2){stop();draw(pages[unlocked()]);return;}
    if(name==='w-open'&&unlocked()>=2){stop();draw('water');return;}
    if(name==='info'||name==='record'){
      stop();back=page;
      if(name==='record')replay=hour;
      draw(name);return;
    }
    if(name==='return'){draw(back);return;}
    if(name==='map'){previous=null;predicted=null;draw('map');return;}
    if(name==='quiz'&&motive){checked=false;draw('quiz');return;}
    if(name==='motive'){motive=value;draw(page,true);return;}
    if(name==='shade'||name==='water'){
      if(name==='shade')shade=value;else water=value;
      checked=false;draw(page,true);return;
    }
    if(name==='check'){
      checked=true;
      if(!motive||shade!=='shadow'||water!=='不能'){draw('quiz',true);return;}
      complete(survey.id);draw('setup');return;
    }
    if(name in metrics){
      const picked=name==='site'?value:Number(value);
      if(!settings[name].includes(picked))return;
      if(previous)plan={...previous.plan};
      plan[name]=picked;predicted=null;draw(page,true);return;
    }
    if(!learned(survey.id))return;
    if(name==='power'){draw('setup');return;}
    if(name==='full'){predicted=plan.capacity;draw(page,true);return;}
    if(['free','again','compare'].includes(name)){
      stop();previous=name==='compare'?outcome:null;
      hour=0;predicted=null;outcome=null;
      draw('setup');return;
    }
    if(name==='pause'){stop();draw('progress');return;}
    if(name!=='step'&&name!=='fast')return;
    if(predicted===null||(previous&&!changed())||timer)return;
    if(!outcome)outcome={...run(plan),prediction:predicted};
    if(hour>=outcome.stop)return;
    if(name==='fast'){
      if(matchMedia('(prefers-reduced-motion: reduce)').matches){advance(outcome.stop);return;}
      timer=setInterval(()=>advance(24),148);
    }
    advance(24);
  }
  return {
    open(){
      if(panel)return;
      panel=room({id:'lunar-challenge',theme,mark,title:'月球生存',origin,closeLabel:'回月面',act,stop:leave});
      try{draw();}catch(e){panel.dispose();throw e;}
    },
    dispose(){panel?.dispose();stop();}
  };
}
