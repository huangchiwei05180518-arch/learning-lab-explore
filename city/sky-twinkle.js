import {sample,air,exposures,contrast} from './scintillation.js';
import {complete,learned} from './learning-record.js';
import style from './sky-twinkle.css';

const chart=`<svg viewBox="0 0 316 116" role="img" aria-label="左邊是星光，右邊是四秒內模擬相對亮度的變化">
  <defs>
    <radialGradient id="tw-optic" cx=".38" cy=".35" r=".72">
      <stop stop-color="#15385c"/><stop offset=".67" stop-color="#0b203d"/><stop offset="1" stop-color="#050f23"/>
    </radialGradient>
    <radialGradient id="tw-glow"><stop offset=".09" stop-color="#fffceb"/><stop offset=".25" stop-color="#bbecff" stop-opacity=".78"/>
      <stop offset="1" stop-color="#80c6ff" stop-opacity="0"/></radialGradient>
    <linearGradient id="tw-fill" x2="0" y2="1"><stop stop-color="#5bedcd" stop-opacity=".2"/><stop offset="1" stop-color="#358ad6" stop-opacity=".01"/></linearGradient>
  </defs>
  <g transform="translate(57 57)">
    <circle r="51" stroke="#86a8b9" stroke-dasharray="1 5.676" stroke-width="3" fill="#071728"/>
    <circle r="47" stroke="#e6be75" fill="url(#tw-optic)"/>
    <path d="M0 -54v10 M0 54v-10 M-54 0h10 M54 0h-10" stroke="#ffcf82" stroke-width="1.6"/>
    <g id="tw-field"></g>
    <g id="tw-light">
      <circle r="16" fill="url(#tw-glow)"/>
      <path d="M-16 0L-1.2 -1.2L0 -19L1.2 -1.2L16 0L1.2 1.2L0 19L-1.2 1.2Z" fill="#ecf9ff"/>
      <circle r="2.9" fill="#fffbea"/>
    </g>
    <path d="M-16 -10v-6h6M10 -16h6v6M16 10v6h-6M-10 16h-6v-6" fill="none" stroke="#83e6d5" stroke-width=".8"/>
  </g>
  <g transform="translate(123 0)" fill="#cae2ed" font-size="10.5">
    <text y="15">模擬相對亮度</text><text x="183" y="15" text-anchor="end" fill="#99f5dc">平均 100%</text>
    <path d="M0 25H183M0 58H183M0 91H183M0 25V91M91.5 25V91M183 25V91" stroke="#92d3ee" opacity=".27" fill="none" stroke-dasharray="2 2"/>
    <path id="tw-shade" fill="url(#tw-fill)"/>
    <path id="tw-first" fill="none" stroke="#ffcd74" stroke-width="1.65" stroke-dasharray="3 2"/>
    <path id="tw-curve" fill="none" stroke="#77efd0" stroke-width="1.6" stroke-linejoin="round"/>
    <g id="tw-pointer"><path d="M0 24v68" stroke="#c0fff3" opacity=".65"/><circle r="2.6" fill="#fff"/></g>
    <text y="107">0</text><text x="91.5" y="107" text-anchor="middle">2</text><text y="107" x="183" text-anchor="end">4 秒</text>
  </g>
</svg>`;

const face=`<div class="tw-optic">
  <div class="tw-brow"><b id="tw-star">正在查星表…</b><span id="tw-place"></span>
    <button type="button" id="tw-motion">暫停</button></div>
  ${chart}
  <div class="tw-range"><span id="tw-reference">四秒慢放</span><span id="tw-reading"></span></div>
</div>
<div class="tw-tools">
  <label for="tw-air">大氣擾動</label>
  <input id="tw-air" type="range" min="0" max="4" step="1" value="2">
  <output for="tw-air" id="tw-level"></output>
  <span id="tw-duration">曝光時間</span>
  <div id="tw-times" role="group" aria-labelledby="tw-duration">
    ${exposures.map(t=>'<button type="button" data-ms="'+t+'">'+t+' 毫秒</button>').join('')}
  </div>
</div>
<div id="tw-note" role="status" aria-live="polite"></div>
<div class="tw-actions">
  <button type="button" id="tw-reset" hidden>重做</button>
  <button type="button" id="tw-save">記下這次</button>
</div>
<details id="tw-info">
  <summary>怎麼讀圖與資料來源</summary>
  <p id="tw-where"></p>
  <p>圓窗以恆星為中心，視野直徑 32°。星位依地點和世界時計算。光芒大小放大呈現亮暗變化，恆星本身沒有忽大忽小。</p>
  <p>實線是本次亮度，金色虛線是上次。兩條線都用 80% 至 120% 的刻度，中線為 100%。起伏用四秒內最亮與最暗的差表示，單位是百分點。</p>
  <p>這是示意實驗。固定同一段光，用三道疊加的波模擬亮暗，每 20 毫秒取一次各曝光時段的平均亮度。四秒的波形用十六秒播放。沒有接入即時氣象或實測亮度。</p>
  <p>空氣的折射率隨溫度等條件而變。不同方向的光束聚攏或分散，造成亮度閃爍。星像抖動、模糊則是另一種效果。</p>
  <p><a target="_blank" rel="noopener noreferrer" href="https://arxiv.org/abs/1506.06921">Osborn 等人（2015）第 2、3 節</a> ·
    <a target="_blank" rel="noopener noreferrer" href="https://www.eso.org/public/teles-instr/technology/adaptive_optics/">歐洲南方天文台</a></p>
  <p>星位由 Astronomy Engine 2.1.19（MIT）搭配 David Nash／Astronomy Nexus 的
    <a target="_blank" rel="noopener noreferrer" href="https://github.com/astronexus/HYG-Database/tree/c7f7f883fe678cc7680169a50ccd7dcc49b060ce/hyg">HYG 4.1</a>
    計算。精簡星表依 <a target="_blank" rel="noopener noreferrer" href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> 分享。</p>
</details>`;

const at=v=>58-(v-100)*1.65;
const curve=row=>'M'+row.values.map((v,i)=>(i*.915).toFixed(1)+' '+at(v).toFixed(1)).join('L');
const amount=n=>n.toFixed(1)+'%';
const reading=row=>amount(row.low)+'–'+amount(row.high);
const BASE=384*1024,LOOKUP=BASE+1839*384+14000;
// One in-memory observation. Reconstruct the two curves from numbers
// instead of holding onto the sky, graphics or any DOM nodes.
let retries=0,last;

// Reserve only this panel's storage. The paused city and telescope keep
// their own entries. Abort also owns any in-flight fetch or video decoder.
export function openMeter({body,field,play,signal,reserve,record}){
  const css=document.createElement('style'),host=document.createElement('section');
  css.textContent=style;host.className='tw-meter';
  body.replaceChildren(css,host);
  const cleanup=()=>{reserve(0);};
  const start=()=>{
    if(signal.aborted)return;
    if(!reserve(BASE)){
      host.textContent='可用空間不足。關閉目鏡後，從觀月台入口的測量板再試一次。';
      return;
    }
    signal.addEventListener('abort',cleanup,{once:true});
    host.innerHTML=face;
    const q=id=>host.querySelector('#tw-'+id);
    if(record.youtube){
      const link=document.createElement('a');
      link.href=record.youtube;link.target='_blank';link.rel='noopener noreferrer';
      link.className='tw-out';link.textContent='YouTube · '+record.film.title+' ↗';
      q('info').append(link);
    }
    const slider=q('air'),choices=Array.from(q('times').children);
    const reference=q('reference'),save=q('save'),reset=q('reset'),motion=q('motion');
    const note=q('note'),where=q('where'),light=q('light'),pointer=q('pointer');
    let first,current,ms=20,compared=false,edited=false,key;
    let ticker,frame=0,running=!matchMedia('(prefers-reduced-motion: reduce)').matches;
    function trace(){
      const level=(current.values[frame]-100)/20;
      pointer.setAttribute('transform','translate('+frame*.915+' 0)');
      pointer.lastElementChild.setAttribute('cy',at(current.values[frame]));
      light.setAttribute('transform','scale('+(1+level*.33)+')');
      light.setAttribute('opacity',.72+level*.3);
    }
    function animate(){
      clearInterval(ticker);
      motion.textContent=running?'暫停':'慢放';
      if(running&&!document.hidden)ticker=setInterval(()=>{frame=(frame+1)%200;trace();},80);
    }
    signal.addEventListener('abort',()=>{
      clearInterval(ticker);
      if(key)last={key,ms,strength:current.strength,compared,running,frame,
        first:first&&[first.strength,first.ms]};
    },{once:true});
    document.addEventListener('visibilitychange',animate,{signal});
    motion.onclick=()=>{edited=true;running=!running;animate();};
    function refresh(){
      current=sample(+slider.value,ms);
      const level=air[current.strength];
      slider.setAttribute('aria-valuetext',level);q('level').value=level;
      for(const b of choices)b.setAttribute('aria-pressed',String(+b.dataset.ms===ms));
      const line=curve(current);
      q('shade').setAttribute('d',line+'L183 91H0Z');
      q('curve').setAttribute('d',line);
      q('first').setAttribute('d',first?curve(first):'');
      trace();
      const pair=contrast(first,current);
      const same=first&&first.ms===ms&&first.strength===current.strength;
      reference.textContent=first?'上次 '+air[first.strength]+' · '+first.ms+' 毫秒':'四秒慢放';
      q('reading').textContent='本次 '+reading(current);
      host.classList.toggle('tw-has-first',!!first);
      host.classList.toggle('tw-finished',compared);
      reset.hidden=!first;
      save.disabled=!!first&&!pair.ready;
      save.textContent=!first?'記下這次':compared?'再測一組':'比較兩次';
      const hint=document.createElement('span');
      hint.textContent=compared?pair.conclusion:pair.hint;
      note.replaceChildren(hint);
      if(first){
        const result=document.createElement('strong');
        result.textContent=compared?
          '起伏'+pair.change+' · '+first.swing.toFixed(1)+' → '+current.swing.toFixed(1)+' 百分點':
          '上次 '+reading(first)+(same?' 已記下':'');
        note.prepend(result);
      }
      if(compared){
        reset.textContent='關閉';
        reset.setAttribute('aria-label','關閉測量板，回到原位');
        const seal=document.createElement('span');
        seal.className='tw-seal';seal.textContent='✓ '+record.name;
        note.append(seal);
      }else{
        reset.textContent='重做';reset.removeAttribute('aria-label');
      }
    }
    function change(){edited=true;compared=false;refresh();}
    function again(){first=null;change();slider.focus({preventScroll:true});}
    slider.oninput=change;
    for(const b of choices)b.onclick=()=>{ms=+b.dataset.ms;change();};
    reset.onclick=()=>{if(compared)host.closest('dialog').close();else again();};
    save.onclick=()=>{
      edited=true;
      if(compared)return again();
      if(!first){first=current;slider.focus({preventScroll:true});}
      else if(contrast(first,current).ready){
        compared=true;
        if(!learned(record.id))complete(record.id,true);
      }
      refresh();
    };
    refresh();animate();
    const localKey=(e)=>{
      if(e.code==='Space'||e.code.startsWith('Arrow'))e.stopPropagation();
    };
    host.addEventListener('keydown',localKey);
    function describe(point){
      key=point?[point.id,point.epoch,point.latitude,point.longitude].join('/'):'diagram';
      if(!edited&&key===last?.key){
        slider.value=last.strength;ms=last.ms;frame=last.frame;
        first=last.first&&sample(...last.first);
        compared=last.compared;running=last.running;
        refresh();animate();
      }
      q('field').replaceChildren();
      if(!point){
        q('place').textContent='';
        where.textContent='目前只示範光的明暗，沒有顯示天空位置。';
        where.nextElementSibling.hidden=true;
        const retry=document.createElement('button');
        retry.type='button';retry.id='tw-retry';retry.textContent='重試星表';retry.setAttribute('aria-label','星表未載入，重試星表');
        retry.onclick=()=>{retry.remove();lookup();};
        q('star').textContent='光學示意';
        q('place').append(retry);return;
      }
      const {name,alt,az,points,site,epoch,latitude,longitude,daylight,redirect}=point;
      q('star').textContent=name+' · 仰角 '+Math.round(alt)+'°';
      q('place').textContent=site+(daylight?' · 日間':'');
      where.nextElementSibling.hidden=false;
      where.textContent=(redirect?'原目標是其他天體或在地平線下，這次改選亮星。':'')+
        site+'（緯度 '+latitude+'°，經度 '+longitude+'°），'+new Date(epoch).toISOString().slice(0,16).replace('T',' ')+
        ' UTC。'+name+'的高度角為 '+alt.toFixed(1)+'°，方位角為 '+az.toFixed(1)+'°。'+
        (daylight?'白天顯示計算星位。切勿用望遠鏡直視太陽。':'');
      for(const [x,y,mag] of points){
        const dot=document.createElementNS('http://www.w3.org/2000/svg','circle');
        dot.setAttribute('cx',x*47);dot.setAttribute('cy',y*47);
        dot.setAttribute('r',Math.max(.4,1.48-.18*mag));
        dot.setAttribute('fill','#c3e1ff');dot.setAttribute('opacity',Math.min(1,1.16-.12*mag));
        q('field').append(dot);
      }
    }
    async function lookup(){
      if(field)return describe(field);
      if(!reserve(LOOKUP))return describe();
      q('star').textContent='正在查星表…';
      const path='./sky-ground.min.js?v=island-twinkle-1';
      let observation;
      try{
        const optics=await import(retries?path+'&retry='+retries:path);
        if(!signal.aborted)observation=await optics.observeStar(signal);
      }catch{if(!signal.aborted)retries++;}
      if(!signal.aborted){reserve(BASE);describe(observation);}
    }
    lookup();
  };
  if(!play||!play({record,host,signal,reserve,finish:()=>{start();host.querySelector('#tw-air')?.focus();}}))start();
}
