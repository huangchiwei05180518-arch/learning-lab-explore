import {greenhouse,options,spans,required,solarDay,lightAt,modes} from './moon-garden.js';

const job={store:'儲電',reclaim:'回收水氣',heat:'只保溫',lamp:'保溫＋補光'};
const short={...job,reclaim:'回收',lamp:'補光'};
const title=i=>(lightAt(i)?'晝 ':'夜 ')+(1+i%(spans/2));
const period=n=>n===spans?String(solarDay):Number((n*solarDay/spans).toFixed(2))+'';
const sources=[
  ['NASA · 月球的平均太陽日','https://science.nasa.gov/svs/100-lunar-days-parts-i-and-ii-3/'],
  ['NASA · 太空站的植物生長艙','https://www.nasa.gov/exploration-research-and-technology/growing-plants-in-space/'],
  ['NASA · 月壤樣本中的植物研究','https://www.nasa.gov/humans-in-space/scientists-grow-plants-in-lunar-soil/']
];

// A cutaway of the sealed bay. The two cotyledons are present at entry.
// Each counted growth token adds one larger leaf.
function bay(value,night,mode,busy){
  const leaves=[[-57,11,1.02],[59,17,.96],[-33,21,1.06],[28,25,.95],[-9,33,.95],[8,39,.84]];
  const lamp=mode==='lamp';
  return `<svg class="g-bay${busy?' busy':''}" viewBox="0 0 380 164" role="img" aria-label="密閉溫室示意，${night?'月夜':'白晝'}，已有 ${value.leaves} 片新葉">
    <defs>
      <linearGradient id="glass" x2="0" y2="1"><stop stop-color="${night?'#081126':'#162b45'}"/><stop offset="1" stop-color="${night?'#234567':'#edc58f'}"/></linearGradient>
      <linearGradient id="light" x2="0" y2="1"><stop stop-color="#feaffe" stop-opacity=".6"/><stop offset="1" stop-color="#bd91ff" stop-opacity="0"/></linearGradient>
      <g id="leaf">
        <path d="M0 0Q-24-18-9-42L0-57Q14-42 14-26T0 0" fill="#69cf8f"/>
        <path d="M0-57Q20-31 10-14L0 0Z" fill="#379d77"/>
        <path d="M0 2V-49m0 20 6-7m-6 17-9-11" fill="none" stroke="#e3faa2" stroke-width="1.4"/>
      </g>
    </defs>
    <rect width="380" height="164" fill="url(#glass)"/>
    ${!night?'<circle cx="53" cy="40" r="15" fill="#fff3bd"/><circle cx="53" cy="40" r="27" fill="#fff3bd" opacity=".13"/>':''}
    <path fill="${night?'#1c2840':'#9e9290'}" d="M0 58l34 23 28-13 17 4 25-26 42 39 58 6 36-31 22 8 31-20 47 27 40-16v105H0"/>
    <path fill="${night?'#3c485c':'#d9c6ab'}" d="M0 94l78-13 96 11 41-3 31 5 60-17 74 4v83H0"/>
    <path d="M0 114q95-16 152 0t128-8l100-6v67H0Z" fill="#203345"/>
    <g stroke="#496376" fill="none"><path d="M0 99h380M89 0v108M291 0v108" stroke-width="10"/>
      <path d="M121 2v19h138V2m-207 111V89q0-4 6-4h8q6 0 6 5v40h44" stroke-width="5"/></g>
    <rect x="106" y="14" width="168" height="13" rx="4" fill="#29445b"/>
    <path d="M116 24H264" stroke="${night&&lamp?'#ffabe8':'#a3bac8'}" stroke-width="5"/>
    ${night&&lamp?'<path d="M116 27h148l44 103H72z" fill="url(#light)"/>':''}
    <rect x="13" y="63" width="34" height="77" rx="12" fill="#0b283e" stroke="#a8eaff" stroke-width="2"/>
    <rect x="18" y="${132-value.water*8}" width="24" height="${value.water*8}" rx="4" fill="#53cef9"/>
    <path d="M325 90h36v47h-36zM334 84h18v6h-18z" stroke="#ddcb84" stroke-width="2" fill="#0d223a"/>
    <path d="M331 131h24" stroke="#f6d173" stroke-width="${Math.min(9,value.power)*3.9}" transform="translate(0 -${Math.min(9,value.power)*2})"/>
    <path d="M188 121V${112-value.leaves*6}" stroke="#82c98d" stroke-width="5"/>
    <use href="#leaf" transform="translate(189 113) rotate(-72) scale(.43)"/>
    <use href="#leaf" transform="translate(188 110) rotate(75) scale(.48)"/>
    ${leaves.slice(0,value.leaves).map(([a,h,z])=>'<use href="#leaf" transform="translate(188 '+(118-h)+') rotate('+a+') scale('+z+')"/>').join('')}
    <rect x="106" y="117" width="169" height="31" rx="8" fill="#91adba"/>
    <path d="M110 121h161m-150 8h63" stroke="#304b58" stroke-width="4"/>
    <g fill="#b7f3ef"><circle cx="246" cy="133" r="4"/><circle cx="259" cy="133" r="4"/></g>
    <path d="M114 153h153" stroke="${night?'#ffad67':'#647b87'}" stroke-width="5" stroke-linecap="round"/>
    ${mode==='reclaim'?'<path d="M73 30q-13 18 0 18t0-18m-14 13q-10 14 0 14t0-14" fill="#90efff"/>':''}
  </svg>`;
}

function feedback(run){
  const {state,trace,failed,passed}=run;
  if(passed)return '一個太陽日完成。白天回收水氣能省水，但也耗電。夜裡先保溫，有餘電才能補光。';
  const last=trace.at(-1);
  if(failed==='leaves')return '撐到天亮了，少 '+(required-state.leaves)+' 片新葉。夜間只保溫不長新葉，試著把一段改成補光。';
  if(failed){
    const water=failed==='water';
    return title(last.index)+' 少 '+last.short+' 格'+(water?'水。選前面的白晝，試著多回收水氣。':'電。試著白天多儲電，或少補光一次。');
  }
  return lightAt(state.elapsed)?'白晝有陽光。保留電力，還是用電回收水氣？':'月夜來了。溫室要用電保溫，補光才能繼續長新葉。';
}

export function gardenDesk({button},seal,done,redraw){
  let plan=[],trial=greenhouse([]),previous=null,editing=-1,timer=0,info=false;
  const stop=()=>{clearTimeout(timer);timer=0;};
  function act(name,value){
    if(timer)return;
    if(name==='g-note'){info=!info;redraw();return;}
    if(info)return;
    if(name==='g-suggest'&&trial.failed){
      if(trial.failed==='water')editing=plan.indexOf('store');
      else if(trial.failed==='leaves')editing=plan.indexOf('heat');
      else editing=plan.filter(x=>x==='lamp').length===3?plan.lastIndexOf('lamp'):plan.indexOf('reclaim');
      if(!trial.trace[editing])editing=trial.trace.length-1;
      redraw();return;
    }
    if(name==='g-slot'&&trial.trace[Number(value)]){editing=Number(value);redraw();return;}
    if(name==='g-cancel'){editing=-1;redraw();return;}
    if(name==='g-reset'){plan=[];trial=greenhouse(plan);previous=null;editing=-1;redraw();return;}
    if(name!=='g-pick')return;
    const index=editing<0?plan.length:editing;
    if(!options(index).includes(value)||plan[index]===value||index>=spans||
        (editing<0&&(trial.failed||trial.passed)))return;
    const advance=()=>{
      stop();
      if(editing>=0){
        previous={...trial,index};
        plan[index]=value;
      }else{
        plan.push(value);
      }
      trial=greenhouse(plan);
      editing=-1;
      if(trial.passed)done(seal.id);
      redraw();
    };
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)advance();
    else{timer=setTimeout(advance,700);redraw(true);}
  }

  function screen(){
    if(info)return {body:`<h3>為什麼要熬這麼長的夜？</h3>
      <p>從月面同一處的正午到下一個正午，平均約 ${solarDay} 個地球日，叫一個月球太陽日。本關從日出算到下次日出，時間壓縮成等長六段，假設晝夜各半。月面各地的實際日照會不同。</p>
      <div class="box stack"><b>真正的生長艙</b><p>太空站有使用 LED 燈的生長艙。水、養分、根部的空氣和溫度都需要照顧。科學家在地球上用月壤樣本讓植物發芽，幼苗卻出現壓力反應。這裡畫的是有供水設備的密閉溫室。</p></div>
      <h3>格數和葉片怎麼算？</h3>
      <p>這關另給 7 格水，電池從空開始。白晝每段可得 3 格電、耗 2 格水。若花 2 格電回收 1 格水，淨增 1 格電、淨耗 1 格水。</p>
      <p>月夜每段保溫用 1 格電和 1 格水。補光再加 1 格電。有自然光或補光就多一片新葉。資源不足的時段不結算。點班表任一已選時段可改一項，先前做過的後續選擇會一起重算。</p>
      <p>格數、時間分段和葉片數是遊戲設定，不能用來預測真實產量。第二關固定練習 28 個地球日，與這裡的平均太陽日分開計算。</p>
      ${sources.map(([t,u])=>'<a href="'+u+'" target="_blank" rel="noopener noreferrer">'+t+' ↗</a>').join('')}`,
      actions:button('g-note','回溫室','class="main"')};

    const {state,trace,passed,failed}=trial;
    const end=!!(failed||passed),edit=editing>=0;
    const pos=edit?editing:state.elapsed;
    const sample=edit?trace[pos].before:state;
    const phase=Math.min(pos,spans-1);
    const prompt=timer?'快轉中，正在結算水和電…':edit?
      '改「'+title(pos)+'」。原本選'+job[plan[pos]]+'，換一項會重算後面的選擇。':feedback(trial);
    const show=edit||!end;
    const current=edit?'改 '+title(pos):passed?'五關完成':failed?'回看時段':title(pos);
    const mood=edit?'tag':passed?'good':failed?'warn':'tag';
    // Compare the very same interval, even after the player has moved on.
    let comparison='';
    if(previous&&!edit){
      const {index}=previous;
      const a=previous.trace[index],b=trace[index];
      const delta=(label,metric)=>label+' '+a.after[metric]+'→'+b.after[metric];
      const reading=a.missed||b.missed?(a.missed?'中斷':'完成')+'→'+(b.missed?'中斷':'完成'):
        delta('水','water')+'，'+delta('電','power')+' 格';
      comparison='改動前後 · '+title(index)+' 末　'+reading;
    }
    const cells=Array.from({length:spans},(_,i)=>{
      const row=trace[i],tag=short[plan[i]]||'—';
      const active=i===pos&&(show||failed);
      return button('g-slot','<b>'+title(i)+'</b><span>'+tag+'</span>',
        `data-value="${i}" aria-pressed="${!!active}" class="${lightAt(i)?'day':'night'}${row?.missed?' dry':i===previous?.index?' changed':''}"
        ${!row||timer?'disabled':''} aria-label="${title(i)} ${tag}${row?'，修改時段':''}"`);
    }).join('');
    return {body:`<div class="line"><h3>${seal.name}</h3><b class="${mood}">${current}</b></div>
      <p role="status" class="feedback ${edit||!end?'':mood}">${prompt}</p>
      <div class="split g-main"><div class="stack">
        ${bay(sample,!lightAt(phase)&&pos<spans,plan[pos-1],timer)}
        <div class="g-status">
          <span>水 <b>${sample.water}</b> 格</span><span>電 <b>${sample.power}</b> 格</span>
          <span>新葉 <b>${sample.leaves}</b> / ${required} 片</span>
        </div>
        <div class="line g-clock"><b>${period(sample.elapsed)} / ${solarDay} 地球日</b><small>${edit?'時段開始前':'壓縮時間'}</small></div>
      </div>
      <div class="stack">
        <div class="g-timeline">${cells}</div>
        ${show?`<div class="choice g-modes">${options(phase).map(k=>{
          const opt=modes[k];
          return button('g-pick','<b>'+job[k]+'</b><span>水 −'+opt.water+'　電 '+(opt.power>0?'＋':'−')+Math.abs(opt.power)+'</span><span>'+(opt.leaf?'新葉 ＋1':'不長新葉')+'</span>',
            `data-value="${k}" ${timer||plan[phase]===k?'disabled':''}`);
        }).join('')}</div>`:''}
        ${comparison?`<p class="previous">${comparison}</p>`:''}
        <p class="quiet">${passed&&!edit?'✓ 第五枚章已收進學習護照。':'撐過六段，至少長 5 片新葉。'}點已選的時段可以改一項。</p>
        <small>溫室示意 · 格數與葉片為遊戲設定。</small>
      </div></div>`,
      actions:timer?'<div class="note">正在推進時間…</div>':
        button('stage-back','回風暴')+button('g-note','原理')+
        (edit?button('g-cancel','取消'):passed?button('g-reset','再試一次'):failed?
        button('g-suggest','改一項','class="main"'):
        '<div class="note">選一項，快轉一段</div>')};
  }
  return {screen,act,stop};
}
