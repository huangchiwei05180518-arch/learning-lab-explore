// Loaded only from the final tester. These game weights are unitless.
// The teaching line's nine preset probe results are never scored or mutated.
import {complete,learned} from './learning-record.js';
import {waferSeal} from './challenge-labels.js?v=1';

const controls=[
  ['time','曝光時間',['很短','偏短','適中','偏長','很長'],5],
  ['heat','溫度',['很低','偏低','適中','偏高','很高'],4],
  ['clean','潔淨度',['多塵','微塵多','少塵','潔淨'],3]
];
const total=21,target=18;
export function newTrial(gown=false){
  return {settings:{time:1,heat:3,clean:gown?4:3},current:null,previous:null,count:0};
}
export function inspect(settings){
  const loss=controls.map(([id,,steps,weight])=>{
    const value=settings[id];
    if(!Number.isInteger(value)||value<1||value>steps.length)throw new RangeError(id);
    return weight*Math.abs(value-(id==='clean'?steps.length:3));
  });
  const good=Math.max(0,total-loss.reduce((a,b)=>a+b,0));
  return {settings:{...settings},good,loss,pass:good>=target};
}
const unchanged=t=>t.current&&controls.every(([id])=>t.current.settings[id]===t.settings[id]);
export function measure(t){
  if(unchanged(t))return false;
  t.previous=t.current;
  t.current=inspect(t.settings);
  t.count++;
  return true;
}
const short=result=>`${result.good} / ${total} 顆　${Math.round(100*result.good/total)}%`;
function hint(result){
  const which=result.loss.indexOf(Math.max(...result.loss));
  if(which===2)return '把潔淨度往上調，看看灰塵和合格數的變化。';
  if(which===1)return result.settings.heat<3?'溫度偏低，升溫後再測。':'溫度偏高，降溫後再測。';
  return result.settings.time<3?'曝光太短，拉長一點再測。':'曝光太久，縮短一點再測。';
}

function comparison(previous,current){
  if(!previous)return '';
  const changed=controls.filter(([id])=>previous.settings[id]!==current.settings[id]);
  if(changed.length!==1)return '這次調了多項。';
  const [id,label]=changed[0];
  const up=current.settings[id]>previous.settings[id],delta=current.good-previous.good;
  const how=id==='time'?(up?'拉長':'縮短'):(up?'提高':'降低');
  return label+how+'，'+(delta===0?'合格數一樣':(delta>0?'多 ':'少 ')+Math.abs(delta)+' 顆')+'。';
}

// A stable wafer map makes successive measurements visually comparable.
// The preview only shows the image at the microscope until a test is run.
const position=i=>i+1+(i>=3?1:0)+(i>=18?1:0);
const passes=(i,n)=>(i*8+3)%total<n;
export function monitorReading(trial){
  const {good,pass}=trial.current;
  const tiles=Array.from({length:total},(_,i)=>{
    const t=position(i);
    return [t%5-2,Math.floor(t/5)-2,passes(i,good)];
  });
  return {good,pass,tiles};
}
const mask=Array.from({length:total},(_,i)=>{
  const t=position(i);
  return `<g transform="translate(${19+21*(t%5)},${19+21*Math.floor(t/5)})">
    <rect x="-9.4" y="-9.4" width="18.8" height="18.8" rx="2"/>
    <path stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  </g>`;
}).join('');
const map=`<svg viewBox="0 0 122 122" role="img" aria-label="待檢測的晶圓">
  <defs><linearGradient id="wf-ring" x2="1" y2="1">
    <stop stop-color="#7dffff"/><stop offset=".33" stop-color="#d5beff"/>
    <stop offset=".67" stop-color="#4189bd"/><stop offset="1" stop-color="#ffeeaf"/>
  </linearGradient></defs>
  <circle cx="61" cy="61" r="58" fill="#29435f" stroke="url(#wf-ring)" stroke-width="4"/>
  <path d="M56 121 Q61 109 66 121" fill="#102638"/>
  <g class="wy-dies">${mask}</g></svg>`;
const dust=Array.from({length:9},(_,j)=>`<circle cx="${14+j*23%77}" cy="${13+j*17%71}" r="${2+j%3}"/>`).join('');
const sample=`<svg aria-hidden="true" viewBox="0 0 100 100">
  <rect x="3" y="3" width="94" height="94" rx="8" fill="#18515f" stroke="#749fa7"/>
  <path d="M14 40V15H37 M60 15H86V40 M14 60V85H37 M60 85H86V60" fill="none" stroke="#88fbdb" stroke-width="2"/>
  <path class="wy-trace" d="M18 50H35V25H46V75H57V35H68V50H82" stroke="#ffdd8b" fill="none"/>
  <g fill="#ec9368" stroke="#512e2e">${dust}</g>
</svg>`;

export function showTrial(host,t,update){
  host.className='wf-yield';
  host.innerHTML=`<style>${css}</style>
    <section aria-label="新一片模擬晶圓">
      <div class="wy-target">模擬新批次　目標 ${total} 顆中至少 ${target} 顆合格</div>
      <div class="wy-deck">
        <figure>${map}<figcaption>合格分布</figcaption></figure>
        <figure>${sample}<figcaption>圖案預覽</figcaption></figure>
      </div>
    </section>
    <section aria-label="遊戲參數">
      <div class="wy-sliders">${controls.map(([id,title,steps])=>`
        <label><span>${title}</span>
          <input type="range" min="1" max="${steps.length}" step="1" aria-label="${title}" name="${id}">
          <strong></strong>
        </label>`).join('')}
      </div>
      <div role="status" aria-atomic="true"><div class="wy-score"></div><div class="wy-hint"></div></div>
      <button type="button" class="wy-run"></button>
    </section>
    <details><summary>查看簡化計分</summary>
      <p>遊戲分數只用來比較兩次設定。每片各有 21 顆，合格顆數除以 21 得良率。曝光、溫度各離中間一格扣 5、4 顆，潔淨度每降一格扣 3 顆，最低為零。</p>
      <p>穿無塵衣會提高首次潔淨度一格。分數與第五站的示範分選圖分開計算。所有格數與門檻都是遊戲設定，不能用來推算工廠良率。</p>
    </details>`;
  const pick=q=>host.querySelector(q);
  const run=pick('.wy-run'),score=pick('.wy-score'),note=pick('.wy-hint'),wafer=pick('svg');
  const sliders=Array.from(host.querySelectorAll('input'));
  const squares=Array.from(host.querySelectorAll('.wy-dies g'));
  function draw(){
    const {current,previous,settings}=t,same=unchanged(t);
    const {time,heat,clean}=settings;
    for(const [i,[id,,terms]] of controls.entries()){
      const text=terms[settings[id]-1];
      sliders[i].setAttribute('aria-valuetext',text);
      sliders[i].nextElementSibling.textContent=text;
    }
    const pattern=pick('.wy-trace');
    pattern.style.filter=`blur(${Math.abs(time-3)*1.2+Math.abs(heat-3)*.8}px)`;
    pattern.style.strokeWidth=String(4+(time-3)*1.45);
    host.querySelectorAll('.wy-deck svg g circle').forEach((spot,i)=>{
      spot.style.display=i<(4-clean)*3?'':'none';
    });
    wafer.setAttribute('aria-label',same?'合格 '+short(current):'等待檢測，灰格尚未判定');
    squares.forEach((tile,i)=>{
      const ok=passes(i,current?.good);
      tile.setAttribute('fill',!same?'#6885a2':ok?'#75dfc5':'#faad8c');
      const mark=tile.lastElementChild;
      mark.setAttribute('stroke',ok?'#143e42':'#7c3122');
      mark.setAttribute('d',!same?'':ok?'M-5 0L-1 4L5-4':'M-4-4L4 4M4-4L-4 4');
    });
    const last=same?previous:current;
    const prior=last?'上次 '+last.good+' 顆':'';
    score.textContent=same?'第 '+t.count+' 次　'+short(current):current?'調整中':'待檢測';
    if(prior){
      const memo=document.createElement('span');
      memo.textContent=prior;
      score.append(memo);
    }
    host.dataset.result=!same?'ready':current.pass?'pass':'retry';
    note.textContent=!same?(current?'這次改了哪些條件？測一次再比較。':'先測一次，再改一個條件比較。')
      :comparison(previous,current)+(current.pass?'達標，護照已蓋章。':'未達標。'+hint(current));
    run.textContent=!current?'檢測良率':same?'改一個條件再測':'重新檢測';
    run.setAttribute('aria-disabled',String(!!same));
  }
  sliders.forEach((input,i)=>{
    const id=controls[i][0];
    input.value=t.settings[id];
    input.addEventListener('input',()=>{t.settings[id]=input.valueAsNumber;draw();});
  });
  run.addEventListener('click',()=>{
    if(!measure(t))return;
    if(t.current.pass&&!learned(waferSeal.id)){
      complete(waferSeal.id,true);
    }
    update();draw();
  });
  draw();
}


const css=`
#exhibit.city-resource-dialog:has(.wf-yield){
  width:min(740px,100% - 24px);max-height:94dvh;overscroll-behavior:contain
}
#exhibit-body:has(.wf-yield){padding:12px 16px}
.wf-yield{display:grid;grid-template-columns:1fr 1.1fr;gap:4px 20px;align-items:center;
  text-align:left;line-height:1.45;font-size:16px;color:#183d3e}
.wf-yield section{min-width:0}
.wf-yield .wy-target{text-align:center;font-size:15px;font-weight:700;margin-bottom:7px}
.wf-yield .wy-deck{background:radial-gradient(ellipse at 20% 0,#20475d,#102638);
  border-radius:12px;display:grid;grid-template-columns:1.35fr 1fr;align-items:end;gap:8px;padding:12px}
.wf-yield .wy-deck figure{margin:0;text-align:center;min-width:0}
.wf-yield .wy-deck svg{width:100%;margin:auto}
.wf-yield .wy-deck figcaption{font-size:14px;color:#e3f7ea;line-height:1.6;margin-top:3px}
.wf-yield .wy-sliders label{display:grid;grid-template-columns:4em 1fr 3em;gap:6px;align-items:center;cursor:pointer}
.wf-yield .wy-sliders strong{text-align:right;color:#125945}
.wf-yield input[type=range]{display:block;min-width:0;width:100%;height:44px;margin:0;accent-color:#166050;cursor:pointer;touch-action:pan-y}
.wf-yield .wy-score{display:flex;flex-wrap:wrap;align-items:center;gap:0 8px;font-weight:750;font-size:15px;font-variant-numeric:tabular-nums}
.wf-yield .wy-score span{white-space:nowrap;font-size:14px;font-weight:550}
.wf-yield [role=status]{background:#e4efe7;border-left:4px solid #29715d;
  padding:8px 10px;margin:4px 0 9px;border-radius:4px;font-size:15px;min-height:5.36em}
.wf-yield[data-result=retry] [role=status]{background:#ffedcf;border-color:#bb5e2e;color:#733516}
.wf-yield .wy-run{color:#fff;border:0;background:#165b51;font:inherit;font-weight:700;width:100%;border-radius:8px;min-height:46px;cursor:pointer}
.wf-yield .wy-run[aria-disabled=true]{background:#dbe5de;color:#455d54;cursor:default}
.wf-yield details{grid-column:1/-1;font-size:15px}
.wf-yield summary{color:#315d55;min-height:40px}
@media(max-width:680px) and (min-height:501px),(max-width:549px){
  .wf-yield{display:block}
  .wf-yield .wy-deck{grid-template-columns:1fr 1fr;max-width:392px;margin:0 auto 4px;padding:8px}
  .wf-yield .wy-deck svg{height:clamp(88px,17dvh,154px)}
  #exhibit-body:has(.wf-yield){padding:8px 12px}
}
@media(max-height:680px){
  #exhibit.city-resource-dialog:has(.wf-yield){width:min(750px,100% - 12px);max-height:97dvh}
  #exhibit:has(.wf-yield) .dialog-head{padding:4px 12px}
  #exhibit:has(.wf-yield) .dialog-head button{min-height:44px}
  #exhibit:has(.wf-yield) .dialog-head h2{font-size:17px}
  #exhibit:has(.wf-yield) .dialog-head p{margin:0;font-size:12px}
  #exhibit-body:has(.wf-yield){padding:5px 10px}
  .wf-yield .wy-deck{padding:6px;gap:5px}
  .wf-yield [role=status]{padding:5px 8px;font-size:14px;line-height:1.36;min-height:4.84em;margin:0 0 5px}
  .wf-yield .wy-sliders label{font-size:15px}
  .wf-yield .wy-run{min-height:44px}
  .wf-yield .wy-target{margin-bottom:4px;font-size:14px}
  .wf-yield details summary{font-size:14px}
}
@media(min-width:550px) and (max-height:500px){
  .wf-yield{gap:0 14px;grid-template-columns:1fr 1.14fr}
  .wf-yield .wy-deck svg{max-height:40dvh}
  .wf-yield details{grid-row:2;grid-column:1/-1}
  .wf-yield details summary{padding-block:4px;min-height:32px}
  .wf-yield [role=status]{min-height:4.2em}
}`;
