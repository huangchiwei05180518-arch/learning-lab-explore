import {outside,minimumFiles,limit,evaluateSchedule} from './moon-storm.js';

const source='https://science.nasa.gov/science-research/heliophysics/how-nasa-will-protect-astronauts-from-space-radiation-at-the-moon/';
const labels={soil:'覆土',send:'回傳'};
const blank=()=>outside.map(()=>'');
const count=outside.length;

// Draw an original sectional diagram. The slope and ray spacing make no
// claims about real particle paths, soil depth or the geometry of a base.
function shelter(active,intensity,sending){
  const layers=Array.from({length:active},(_,i)=>{
    const r=45+6*i;
    return '<path d="M'+(163-r)+' 89a'+r+' '+r+' 0 0 1 '+(2*r)+' 0" stroke="'+
      (i%2?'#a29893':'#d8c6b1')+'" stroke-width="5.3"/>';
  });
  const rays=Array.from({length:intensity},(_,i)=>{
    const x=139+i*16,inside=i<Math.max(0,intensity-active);
    return `<path class="s-ray" d="M${x+8} 2l-8 ${inside?65:40-active*5}" stroke="#ffb47d" stroke-width="2.3" stroke-dasharray="6 4"/>`;
  });
  return `<svg class="s-scene" viewBox="0 0 350 118" role="img" aria-label="無人觀察艙剖面示意，生效覆土 ${active} 層">
    <defs><linearGradient id="horizon" x2="0" y2="1"><stop stop-color="#071124"/><stop offset="1" stop-color="#405b82"/></linearGradient></defs>
    <rect width="350" height="118" fill="url(#horizon)"/>
    <path fill="#76859b" d="M0 38l35 21 33-9 51 29 83 2 46-18 9 3 55-29 38 20v61H0z"/>
    <path fill="#596473" d="M0 59l43 10 25-19-10 16 77 16 68 1 73-12 36-34-13 22 51 19v39H0z"/>
    <path d="M0 84l45-7 32 10 129-2 58-8 86 6v35H0" fill="#a2a2a8"/>
    <path d="M0 94l92-3 88 5 84-3 86 12v13H0" fill="#656871"/>
    <g fill="#343c50"><ellipse cx="43" cy="101" rx="26" ry="3"/><ellipse cx="247" cy="109" rx="13" ry="2"/><ellipse cx="282" cy="91" rx="27" ry="3"/></g>
    <g fill="none" stroke="#b7dbde" stroke-width="3"><path d="M282 49v39m-15-1 15-28 15 28M279 50l21-24"/>
      <path d="M263 32q-4 46 39 26z" fill="#c7d2de"/><circle cx="301" cy="25" r="2"/></g>
    ${sending?'<path d="M302 13q12 0 12 13m-12-20q19 0 19 20" stroke="#88ffe2" fill="none" stroke-width="2"/>':''}
    <path d="M85 90h160m-29-5h47l18 3" stroke="#303b51" stroke-width="5" fill="none"/>
    <path d="M121 89a42 42 0 0 1 84 0Z" fill="#203453" stroke="#b8d5df" stroke-width="4"/>
    <path d="M130 88V71h16v17m29 0V69h19v19m-40-16h13v16h-13z" fill="#69869d"/>
    <path d="M133 76h9m-9 5h9m36-6h12m-12 5h12" stroke="#98eddb" stroke-width="2"/>
    <g fill="none">${layers.join('')}</g>
    ${rays.join('')}
    <g transform="translate(35 65)"><path d="M32 13 52-7l16 6v13h9" stroke="#eead50" stroke-width="5" fill="none"/>
      <path fill="#fbc467" d="M0 1h16V-9h14l5 12v10H0z"/><path fill="#243754" d="M19-6h9l4 8H19z"/>
      <g stroke="#26344c" stroke-width="4" fill="#859eae"><circle cx="6" cy="14" r="5"/><circle cx="27" cy="14" r="5"/></g>
    </g></svg>`;
}

function advice(result){
  if(result.files<minimumFiles)return '回傳少了 '+(minimumFiles-result.files)+' 份。晚班才覆土，還來得及降低這場風暴的讀值嗎？';
  if(result.total>limit)return '艙內累計超過 '+(result.total-limit)+' 格。覆土要到下一班才生效，試試把覆土提前。';
  return '完成。越早覆土，越多班能受保護。風暴過後再覆土，會占用回傳紀錄的時間。';
}

export function stormDesk({button,group},seal,done,redraw,next){
  let plan=blank(),at=0,previous=null,result=null,n=0,info=false,timer=0;
  const stop=()=>{clearInterval(timer);timer=0;};
  function tick(){
    n++;
    if(n===count){
      stop();
      if(result.passed)done(seal.id);
    }
    redraw();
  }
  function act(key,value){
    if(key==='s-info'){info=!info;redraw();return;}
    if(info)return;
    if(key==='s-reset'){
      stop();plan=blank();at=n=0;previous=result=null;redraw();return;
    }
    if(key==='s-pause'){stop();redraw();return;}
    if(key==='s-edit'&&n===count){
      previous={...result,plan:[...plan]};result=null;n=0;
      at=previous.files<minimumFiles?plan.lastIndexOf('soil'):Math.max(0,plan.indexOf('send'));
      redraw();return;
    }
    if(key==='s-cancel'&&previous&&!result){
      plan=[...previous.plan];result=previous;previous=null;n=count;redraw();return;
    }
    if(key==='s-play'&&!timer&&n<count&&plan.every(Boolean)){
      result??=evaluateSchedule(plan);
      if(matchMedia('(prefers-reduced-motion: reduce)').matches)n=count-1;
      else timer=setInterval(tick,870);
      tick();return;
    }
    if(result)return;
    if(key==='s-slot'&&Number.isInteger(+value)&&outside[+value]!=null){at=+value;redraw(true);}
    if(key==='s-job'&&Object.hasOwn(labels,value)){
      // A comparison always starts from the last completed forecast.
      if(previous)plan=[...previous.plan];
      plan[at]=value;
      if(plan.includes(''))at=plan.indexOf('');
      redraw(true);
    }
  }

  function screen(){
    if(info)return {body:`<h3>月球上也有風暴？</h3>
      <div class="box stack"><p>太陽劇烈活動時，有時會釋放大量高能粒子。粒子可能抵達月球，這種風暴沒有吹動沙土的風。</p>
      <p>月面覆蓋的鬆散碎屑叫月壤。利用月壤覆蓋艙體是減少部分輻射影響的構想。實際效果和粒子的能量、種類、材料都有關。</p>
      <a href="${source}" target="_blank" rel="noopener noreferrer">NASA · 月面太空輻射與防護構想 ↗</a></div>
      <h3>讀值怎麼算？</h3><p>這是無人站的教學遊戲。每班從艙外格數扣掉已完成的覆土層數，最低 0 格。五次艙內讀值相加，不能超過 ${limit} 格。每回傳一次得 1 份紀錄。</p>
      <p>時段、強度和效果都是假設。格數不代表真實劑量、覆土厚度或安全值。歸零也不能推論現實中沒有輻射。</p>`,
      actions:button('s-info','回班表','class="main"')};
    const end=n===count,playing=!!timer,editing=!result;
    const current=result?result.trace[n-1]:null;
    const i=current?n-1:at;
    const ready=plan.every(Boolean)&&(!previous||plan.some((j,k)=>j!==previous.plan[k]));
    const top=end?result.passed?'已蓋章':'再試一次':current?'第 '+n+' / '+count+' 班':'無人觀察站';
    const prompt=end?advice(result):current?
      '第 '+n+' 班'+labels[plan[i]]+'。艙外 '+current.intensity+' 格，艙內 '+current.reading+' 格。':
      ready?'班表排好了。哪一班的艙內讀值最高？':previous?'選一班改工作，其他班保持原樣。':'排第 '+(at+1)+' 班。覆土後，從下一班起每層少 1 格。';
    const mood=end?result.passed?'good':'warn':'';
    const revision=previous&&plan.findIndex((job,k)=>job!==previous.plan[k]);
    // Compare only after the complete replay, never reveal the new dose early.
    const comparison=previous&&(end?
      '前次 → 本次　艙內 '+previous.total+'→'+result.total+' 格，回傳 '+previous.files+'→'+result.files+' 份':
      '前次 · 累計 '+previous.total+' 格，回傳 '+previous.files+' 份。一次只改一班。');
    const slots=outside.map((level,k)=>{
      const past=k<n,assigned=plan[k];
      const text=(k+1)+' 班';
      const value=assigned?labels[assigned]:'待選';
      const label=(revision===k?'已改動，':'')+(editing?'選第 ':'第 ')+text+'，艙外 '+level+' 格，'+value+
        (past?'，艙內 '+result.trace[k].reading+' 格':'');
      return button('s-slot',`<b>${text}</b><span class="s-bar" aria-hidden="true"><i style="height:${level*25}%"></i></span>
        <span>外 ${level}</span><strong class="${assigned||''}">${value}</strong>
        ${result?'<span>內 '+(past?result.trace[k].reading:'–')+'</span>':''}`,
        (revision===k?'class="changed" ':'')+'data-value="'+k+'" aria-label="'+label+'" aria-pressed="'+(k===i&&!end)+'" '+(!editing?'disabled':''));
    }).join('');
    const btn=(key,text,disabled=false)=>button(key,text,'class="main"'+(disabled?' disabled':''));
    return {body:`<div class="line"><h3>${seal.name}</h3><b class="${mood||'tag'}">${top}</b></div>
      <p class="feedback ${mood}" role="status">${prompt}</p>
      <div class="split storm">
        <div class="stack">
          <div>${shelter(current?.active||0,current?.intensity||0,current&&plan[i]==='send')}
          <small>${current?'生效 '+current.active+' 層 · 班末 '+current.layers+' 層':'月壤覆艙示意 · 格數為遊戲假設'}</small></div>
          <div class="s-score">
            <p>艙內累計 <b>${current?current.total+' 格':'—'}</b><small>最多 ${limit} 格</small></p>
            <p>回傳紀錄 <b>${current?current.files+' 份':'—'}</b><small>至少 ${minimumFiles} 份</small></p>
          </div>
        </div>
        <div class="stack">
          <b class="s-instructions">${editing?'外＝艙外預報，點班次可修改':'逐班讀值 · 外＝艙外，內＝艙內'}</b>
          <div class="s-plan">${slots}</div>
          ${editing?group('s-job','第 '+(i+1)+' 班的工作',['soil','send'],plan[at],k=>k==='soil'?'覆一層月壤':'回傳一份紀錄'):''}
          ${previous?`<p class="previous">${comparison}</p>`:
            '<p class="quiet">一班一件事。用月面碎屑覆艙可減少部分輻射。</p>'}
          ${!current?next():''}
        </div>
      </div>`,
      actions:playing?btn('s-pause','暫停'):
        button('stage-back','回分水')+button('s-info','原理')+
        (end?(result.passed&&next()?button('s-reset','重排')+button('s-edit','改一班')+next():button('s-reset','重排')+btn('s-edit','改一班')):
        (previous&&editing?button('s-cancel','取消'):'')+btn('s-play',current?'繼續':'快轉風暴',!ready))};
  }
  return {act,screen,stop};
}
