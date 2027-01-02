import {lineBench as trial,measure,low,high,watts} from './line-model.js';

// Fixed axis limits keep a shorter wire, the saved result and a change of
// station directly comparable. Curves, operating points and dials use I=P/V.
const f=n=>String(+n.toFixed(2));
const x=v=>12+(v-low)*166/(high-low);
const settings=[['current','電流','A',10],['heat','發熱功率','W',200]];
const samples=Array.from({length:61},(_,i)=>low+(high-low)*i/60);
const charts=settings.map(([id,name,unit,max])=>{
  const y=r=>84-r[id]*72/max;
  const trace=long=>samples.map(v=>x(v).toFixed(2)+','+y(measure(v,long)).toFixed(2)).join(' ');
  return {id,name,unit,y,paths:[trace(false),trace(true)]};
});
const describe=r=>(r.long?'長線':'短線')+' · '+f(r.volts)+' V';
const chartHTML=({id,name})=>`
  <section class="lb-chart" data-curve="${id}">
    <div><b>${name}</b><output></output></div>
    <svg viewBox="0 0 190 96" role="img">
      <path d="M12 12H178M12 36H178M12 60H178M67 12V84M123 12V84" stroke="#d9e0d9" fill="none"/>
      <path d="M12 9V84H181" stroke="#8d9d99" fill="none"/>
      <polygon fill="currentColor" fill-opacity=".09"/>
      <polyline class="lb-old" fill="none" stroke="#536972" stroke-dasharray="4 4" stroke-width="1.7"/>
      <polyline class="lb-now" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="3.4"/>
      <line y2="84" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 2"/>
      <circle class="lb-point" r="5" stroke="#fff" stroke-width="1.6" fill="currentColor"/>
      <circle class="lb-ref" r="7.2" stroke="#445762" stroke-width="1.8" fill="none"/>
    </svg>
    <div class="lb-axis"><span>低</span><span>送出電壓 →</span><span>高</span></div>
  </section>`;

export function comparison(now,saved){
  const equal=now.volts===saved.volts;
  if(now.long!==saved.long){
    if(!equal)return '電壓和線長都變了。想只比線長，把電壓拉回記錄的位置。';
    return '同樣的電流通過'+(now.long?'較長':'較短')+'的線，電阻較'+(now.long?'大，發熱更多。':'小，發熱更少。');
  }
  if(equal)return '固定送出功率，往'+(now.volts===high?'低':'高')+'電壓拉。電流和發熱哪個變化比例較大？';
  if(now.volts===saved.volts*2)return '電壓加倍，電流剩一半，線路發熱功率只剩四分之一。';
  if(now.volts*2===saved.volts)return '電壓減半，電流變成兩倍，線路發熱功率變成四倍。';
  return now.volts>saved.volts?'電壓升高，電流減小。發熱功率下降的比例比電流更大。':
    '電壓降低，電流變大。發熱功率增加的比例比電流更大。';
}

export function mount(root){
  root.innerHTML=`<style>${style}</style>
    <div class="lb-choice" role="group" aria-label="選線路，導線材料和粗細相同">
      <button type="button" data-wire="short">短線</button>
      <button type="button" data-wire="long">長線</button>
    </div>
    <div class="lb-charts">${charts.map(chartHTML).join('')}</div>
    <label class="lb-slide"><b>送出電壓</b><output></output>
      <input type="range" min="${low}" max="${high}" step="10" aria-label="送出電壓">
    </label>
    <div class="lb-ruler"><span>低</span><span>高</span></div>
    <div class="lb-record"><span>● 現在</span><span data-remembered></span></div>
    <div class="lb-answer" role="status"></div>
    <div class="lb-actions"><button type="button" data-save>記住這組</button>
      <button type="button" data-values></button></div>
    <div class="lb-numbers" hidden></div>
    <details><summary>模型與依據</summary>
      教學用直流模型，固定電源送出的功率，接收端負載配合調整。兩段線材質、粗細相同，長線長度是短線的兩倍。電阻為去回整條線的總和，只計導線發熱。兩張圖都從下方的零開始，電流圖頂線為 10 A，發熱圖頂線為 200 W。換線後，虛線表示記錄時的曲線。實際電網多用交流，另有其他損耗。
      <a target="_blank" rel="noopener noreferrer" href="https://openstax.org/books/college-physics-2e/pages/20-4-electric-power-and-energy">OpenStax《College Physics 2e》20.4</a>
    </details>`;
  const q=s=>root.querySelector(s);
  const slider=q('input'),save=q('[data-save]'),figures=q('[data-values]');
  const check=(el,on)=>el.setAttribute('aria-pressed',String(on));
  function draw(){
    const {now,saved,figures:numeric}=trial;
    const label=n=>n<=140?'低':n<=210?'偏低':n<=290?'中等':n<=360?'偏高':'高';
    const voltage=n=>numeric?f(n)+' V':label(n);
    slider.value=String(now.volts);
    slider.setAttribute('aria-valuetext',voltage(now.volts));
    q('.lb-slide output').textContent=voltage(now.volts);
    for(const key of ['short','long']){
      const item=q('[data-wire='+key+']'),long=key==='long';
      check(item,now.long===long);
      item.textContent=(long?'長線':'短線')+(numeric?(long?' · 2 Ω':' · 1 Ω'):'');
    }
    for(const {id,name,unit,y,paths} of charts){
      const plot=q('[data-curve='+id+']');
      const get=s=>plot.querySelector(s);
      const path=paths[+now.long],previous=paths[+saved.long];
      const point=(el,data)=>{
        el.setAttribute('cx',x(data.volts));
        el.setAttribute('cy',y(data));
      };
      get('polygon').setAttribute('points','12,84 '+path+' 178,84');
      get('.lb-old').setAttribute('points',path===previous?'':previous);
      get('.lb-now').setAttribute('points',path);
      point(get('.lb-point'),now);point(get('.lb-ref'),saved);
      const rule=get('line');
      rule.setAttribute('x1',x(now.volts));rule.setAttribute('x2',x(now.volts));
      rule.setAttribute('y1',y(now));
      const trend=now[id]===saved[id]?'相同':now[id]>saved[id]?'較大':'較小';
      const readout=numeric?f(now[id])+' '+unit:trend;
      get('output').textContent=readout;
      get('svg').setAttribute('aria-label',name+'隨送出電壓升高而下降。現在'+readout+'，與記錄相比'+trend+'。');
    }
    const guide=n=>numeric?f(n)+' V':n===low?'低':'高';
    q('.lb-ruler').firstElementChild.textContent=guide(low);
    q('.lb-ruler').lastElementChild.textContent=guide(high);
    q('[data-remembered]').textContent='○ 記錄 · '+(numeric?describe(saved):(saved.long?'長線':'短線')+' · '+voltage(saved.volts));
    q('.lb-answer').textContent=comparison(now,saved);
    check(figures,numeric);
    figures.textContent=numeric?'收起數字':'看數字';
    const data=q('.lb-numbers');
    data.hidden=!numeric;
    data.innerHTML=`<strong>送出功率固定 ${watts} W</strong>
      <div>電流 = 功率 ÷ 電壓 = ${f(now.current)} A</div>
      <div>發熱功率 = 電流² × 電阻 = ${f(now.heat)} W</div>
      <div>接收端得到 ${f(now.received)} W</div>
      <div>○ 記錄　${f(saved.current)} A · 發熱 ${f(saved.heat)} W</div>`;
  }
  function set(volts,long){
    trial.adjust(volts,long);
    save.textContent='記住這組';draw();
  }
  slider.oninput=()=>set(slider.valueAsNumber,trial.now.long);
  for(const b of root.querySelectorAll('[data-wire]'))b.onclick=()=>set(trial.now.volts,b.dataset.wire==='long');
  save.onclick=()=>{trial.remember();save.textContent='✓ 已記住';draw();};
  figures.onclick=()=>{trial.figures=!trial.figures;draw();};
  draw();
}

const style=`
#exhibit.city-resource-dialog:has(.line-bench){width:min(564px,96vw);max-height:94dvh;color:#173d39;background:#f6f5ec}
#exhibit:has(.line-bench) .dialog-head{padding:9px 15px;background:#123d3b;color:#fffcef}
#exhibit:has(.line-bench) .dialog-head p{color:#b5e3d7;font-weight:600}
#exhibit:has(.line-bench) .dialog-head h2{font-size:18px}
#exhibit:has(.line-bench) .dialog-body{padding:0}
#exhibit:has(.line-bench) button{min-height:44px}
.line-bench{padding:15px;font:500 15px/1.46 system-ui,sans-serif;color:#173d39}
.line-bench *{box-sizing:border-box}
.line-bench button{font:inherit;font-weight:750;color:inherit;background:#fffef8;border:1px solid #8fac9f;border-radius:9px}
.line-bench :is(button,input,summary):focus-visible{outline:3px solid #d89036;outline-offset:-3px}
.line-bench :is(.lb-actions,.lb-choice,.lb-charts){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.line-bench .lb-choice{border:1px solid #c1d2c7;border-radius:13px;background:#e2ebe4;gap:3px;padding:3px}
.line-bench .lb-choice button{background:transparent;border:1px solid transparent;font-size:14px}
.line-bench .lb-choice button[aria-pressed=true]{border-color:#abc2b7;background:#fffef9;box-shadow:0 2px 3px #1742360d}
.line-bench .lb-choice button[aria-pressed=true]::before{content:'✓　'}
.line-bench .lb-charts{margin:12px 0}
.line-bench .lb-chart{background:#fffefa;color:#007871;border:1px solid #d1ded4;border-radius:12px;padding:9px}
.line-bench [data-curve=heat]{color:#ae4617}
.line-bench .lb-chart>div,.line-bench .lb-record,.line-bench .lb-ruler{display:flex;align-items:center;justify-content:space-between;gap:3px}
.line-bench .lb-chart output{font-variant-numeric:tabular-nums;font-weight:700}
.line-bench .lb-chart svg{display:block;width:100%;height:auto}
.line-bench .lb-chart .lb-axis,.line-bench .lb-ruler{font-size:12px;color:#47645e}
.line-bench .lb-slide{display:grid;grid-template-columns:1fr auto;font-size:15px;font-weight:750;align-items:center}
.line-bench .lb-slide output{color:#165d54}
.line-bench .lb-slide input{grid-column:1/-1;width:100%;height:44px;margin:0;cursor:pointer;accent-color:#0e6c61}
.line-bench .lb-ruler{margin-top:-6px}
.line-bench .lb-record{color:#46615b;font-size:13px;margin:8px 0}
.line-bench .lb-answer{font-size:15px;font-weight:690;min-height:4.62em;border-left:4px solid #dda248;padding:10px 12px;background:#fff1ce;border-radius:0 8px 8px 0;margin-bottom:10px;display:flex;align-items:center}
.line-bench .lb-actions button:first-child{background:#11594f;color:white;border-color:transparent}
.line-bench .lb-numbers{font-size:14px;line-height:1.53;padding:10px 13px;background:#e2ede6;border-radius:9px;margin:10px 0 0;font-variant-numeric:tabular-nums}
.line-bench .lb-numbers div:last-child{border-top:1px dashed #91afa0;margin-top:5px;padding-top:5px}
.line-bench details{font-size:13px;color:#46605b}
.line-bench details summary{min-height:44px;align-content:center}
.line-bench details a{display:block;padding:8px 0;color:#12594c}
@media(max-width:430px),(max-height:740px){
 .line-bench{padding:10px 12px 2px;font-size:14px}
 .line-bench .lb-chart{padding:7px;font-size:13px}
 .line-bench .lb-answer{font-size:14px;padding:7px 9px}
 .line-bench .lb-charts{gap:6px;margin:8px 0}
 .line-bench .lb-chart svg{max-height:89px}
}
@media(max-height:650px),(max-width:350px){
 .line-bench{padding:7px 9px}
 .line-bench .lb-chart{font-size:12px;padding:5px}
 .line-bench .lb-answer{font-size:13px;margin-bottom:6px;min-height:3.9em}
 .line-bench .lb-charts{margin:6px 0}
 .line-bench .lb-record{margin:3px 0 5px}
 .line-bench .lb-slide{font-size:14px}
 #exhibit:has(.line-bench) .dialog-head{padding:5px 12px}
 #exhibit:has(.line-bench) .dialog-head h2{font-size:16px}
 .line-bench .lb-numbers{font-size:13px;line-height:1.42}
}
`;
