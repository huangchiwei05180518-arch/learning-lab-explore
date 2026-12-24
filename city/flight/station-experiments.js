// Lazy, self-contained education panels for station arrival. No top-level DOM mutations.
const CSS = `
.ki-station-exp{box-sizing:border-box;max-width:100%;padding:12px;border-radius:12px;background:#142235;color:#f2f6ff;font:inherit;line-height:1.55;overflow-wrap:anywhere}
.ki-station-exp *, .ki-station-exp *::before,.ki-station-exp *::after{box-sizing:border-box}
.ki-station-exp h3{font-size:1.05rem;margin:0 0 .35em;color:#fff}
.ki-station-exp p{margin:.5em 0}
.ki-station-exp .kse-control{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:4px 8px;margin:12px 0}
.ki-station-exp .kse-control input{grid-column:1/-1;width:100%;min-width:0;min-height:44px;accent-color:#80e5ff}
.ki-station-exp .kse-control output{font-weight:bold;white-space:nowrap}
.ki-station-exp svg{display:block;width:100%;height:auto;max-width:100%;max-height:230px;background:#081323;border-radius:8px}
.ki-station-exp .kse-result{padding:8px;background:#213a50;border-radius:8px;color:#fff}
.ki-station-exp button{background:#355675;color:#fff;border:1px solid #9eb6ce;border-radius:8px;padding:8px 12px;min-height:44px;font:inherit}
.ki-station-exp a{color:#9deaff;text-decoration:underline}
.ki-station-exp :focus-visible{outline:3px solid #ffe083;outline-offset:3px}
.ki-station-exp .kse-source{font-size:.88em;color:#d4e2f4}
`;
let series=0;
function get(root,name){return root.querySelector('[data-kse="'+name+'"]')}
function attr(root,name,values){const e=get(root,name);for(const [k,v] of Object.entries(values)) e.setAttribute(k,String(v));}
function write(root,name,value){get(root,name).textContent=value}
function ctl(root, key, label, min, max, step, value, unit){
  const row=document.createElement('div');
  row.className='kse-control';
  const id='kse-'+(++series);
  const l=document.createElement('label'); l.htmlFor=id; l.textContent=label;
  const o=document.createElement('output'); o.setAttribute('for',id); o.setAttribute('data-kse',key+'-value'); o.textContent=value+' '+unit;
  const input=document.createElement('input');input.id=id;input.type='range';input.min=min;input.max=max;input.step=step;input.value=value;
  input.setAttribute('data-kse',key);
  row.append(l,o,input);get(root,'controls').append(row);return input;
}
function observation(root){
  root.insertAdjacentHTML('beforeend',`
<h3>觀測窗｜地球為什麼有弧度？</h3>
<p>從太空向下看，地球的邊緣是彎曲的。比較高度，再沿示意的一圈觀察日光如何切換。</p>
<div data-kse="controls"></div>
<svg viewBox="0 0 320 198" role="img" aria-label="球形地球上方觀測者的可見範圍剖面與地心角，以及日照的軌道示意">
 <circle cx="94" cy="99" r="65" fill="#276a9b" stroke="#9adbef" stroke-width="1.5"/>
 <path data-kse="cap" fill="#80e5ff" opacity=".5"/>
 <g stroke="#d8f8ff" stroke-dasharray="3 3"><line data-kse="ray1"/><line data-kse="ray2"/></g>
 <circle data-kse="viewer" r="4" fill="#ffe083"/>
 <g transform="translate(166 0)">
   <circle cx="77" cy="99" r="49" fill="#132438" stroke="#9adbef"/>
   <path d="M77 50 A49 49 0 0 0 77 148 Z" fill="#4f9ac3"/>
   <circle cx="77" cy="99" r="64" fill="none" stroke="#788ea6" stroke-dasharray="3 3"/>
   <path d="M2 81 h17 m-5 -4 l5 4 -5 4 M2 99 h17 m-5 -4 l5 4 -5 4 M2 117 h17 m-5 -4 l5 4 -5 4" stroke="#ffe083" fill="none" stroke-width="2"/>
   <circle data-kse="sat" r="4" stroke="#fff" stroke-width="1.5"/>
 </g>
 <g font-family="sans-serif" font-size="12" fill="#dbefff"><text x="9" y="185">可見範圍／地心角</text><text x="178" y="185">日照（俯視示意）</text></g>
</svg>
<p class="kse-result" data-kse="result" aria-live="polite"></p><button type="button" data-kse="reset">回到初始條件</button>
<p>試試看：把高度提高，切線所圍的地表是否變大？拖動時間，找出由亮轉暗和由暗轉亮的位置。</p>
<p class="kse-source">模型假設：地球為半徑 6,371 km 的球；高度控制只改左圖，右圖以約 90 分鐘一圈的獨立示意時間表示，陽光方向固定並假設軌道穿過地影。非等比例、非即時地球或太空站追蹤，也不預測實際日蝕時間。</p>
<p class="kse-source">來源：<a href="https://www.nasa.gov/international-space-station/space-station-facts-and-figures/" target="_blank" rel="noopener noreferrer">NASA 國際太空站事實資料</a>、<a href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html" target="_blank" rel="noopener noreferrer">NASA 地球資料表</a>；左圖由球面切線幾何推導；陰影是地心扇形剖面，不代表實際可見表面積。</p>`);
  const h=ctl(root,'height','觀測高度',100,600,50,400,'km');
  const t=ctl(root,'minute','示意時間',0,90,1,0,'min');
  function paint(){
    const height=+h.value,minute=+t.value,R=6371,r=65, cx=94,cy=99;
    const theta=Math.acos(R/(R+height)), sx=r*Math.sin(theta), sy=cy-r*Math.cos(theta);
    // Tangent geometry uses the same radius and altitude scale in the left diagram.
    const vy=cy-r*(1+height/R);
    attr(root,'viewer',{cx,cy:vy});attr(root,'ray1',{x1:cx,y1:vy,x2:cx-sx,y2:sy});attr(root,'ray2',{x1:cx,y1:vy,x2:cx+sx,y2:sy});
    attr(root,'cap',{d:'M '+(cx-sx)+' '+sy+' A '+r+' '+r+' 0 0 1 '+(cx+sx)+' '+sy+' L '+cx+' '+cy+' Z'});
    const a=Math.PI+minute/90*2*Math.PI, px=77+64*Math.cos(a),py=99+64*Math.sin(a);
    const shadow=px>77&&Math.abs(py-99)<49;
    attr(root,'sat',{cx:px,cy:py,fill:shadow?'#7287ff':'#ffe083'});
    write(root,'height-value',height+' km');write(root,'minute-value',minute+' min');
    write(root,'result','地心到可見地平線的角度約 '+(theta*180/Math.PI).toFixed(1)+'°；沿地表至地平線約 '+Math.round(R*theta).toLocaleString('zh-TW')+' km。此刻示意：'+(shadow?'進入地影（夜）':'受到陽光（晝）')+'。');
  }
  h.addEventListener('input',paint); t.addEventListener('input',paint);
  get(root,'reset').addEventListener('click',()=>{h.value=400;t.value=0;paint();});paint();
}
function microgravity(root){
  root.insertAdjacentHTML('beforeend',`
<h3>微重力台｜為什麼物品會浮起來？</h3>
<p>比較固定在地面上的盒子和一起自由落下的盒子；移動時間滑桿，看小球相對於盒子的位移。</p>
<div data-kse="controls"></div>
<svg viewBox="0 0 320 186" role="img" aria-label="左側固定盒子內小球落下；右側自由落下的盒子裡小球與盒子一起下落">
  <g fill="#1c3448" stroke="#9edbf9" stroke-width="1.5"><rect x="20" y="22" width="124" height="124" rx="8"/><rect x="176" y="22" width="124" height="124" rx="8"/></g>
  <g stroke="#748da5" stroke-dasharray="3 4"><path d="M30 51 h104 M186 51 h104"/></g>
  <line x1="12" y1="147" x2="150" y2="147" stroke="#f2f6ff" stroke-width="4"/>
  <circle data-kse="ground-dot" cx="82" cy="51" r="8" fill="#ffe083"/>
  <circle cx="238" cy="51" r="8" fill="#ffe083"/>
  <path d="M303 57 v25 m-5 -6 5 6 5 -6" fill="none" stroke="#80e5ff" stroke-width="2"/>
  <g font-family="sans-serif" font-size="13" fill="#dbefff" text-anchor="middle"><text x="82" y="169">地面固定盒</text><text x="238" y="169">自由落體盒</text></g>
</svg>
<p class="kse-result" data-kse="result" aria-live="polite"></p><button type="button" data-kse="reset">重新釋放小球</button>
<p>地面固定盒受到支撐，小球不再被支撐，所以相對盒子下落。理想自由落體盒與球有相同的重力加速度，相對位移為零。軌道中的太空站和物體也共同自由落體，並不是重力消失了。</p>
<p class="kse-source">模型假設：均勻重力、初始相對速度為零，不計空氣阻力、潮汐力、盒子的轉動及殘餘加速度；只模擬相對於盒子的短時間位移，圖中的右盒以自身座標顯示，不是靜止在地球上。真實軌道微重力非精確零。</p>
<p class="kse-source">來源：<a href="https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-microgravity-2/" target="_blank" rel="noopener noreferrer">NASA：What Is Microgravity?</a>。</p>`);
  const t=ctl(root,'elapsed','釋放後經過時間',0,.3,.01,0,'s');
  function paint(){const time=+t.value, displacement=.5*9.8*time*time;
    attr(root,'ground-dot',{cy:51+displacement*184});
    write(root,'elapsed-value',time.toFixed(2)+' s');
    write(root,'result','固定盒：相對盒子向下 '+displacement.toFixed(3)+' m（g = 9.8 m/s²）。自由落體盒：理想相對位移 0.000 m。');
  }
  t.addEventListener('input',paint);get(root,'reset').addEventListener('click',()=>{t.value=0;paint();});paint();
}
export function mountStationExperiment(container,kind){
  if(!container||typeof container.append!=='function') throw new TypeError('Station experiment requires a DOM container');
  if(kind!=='observation'&&kind!=='microgravity') throw new RangeError('Unknown station experiment: '+kind);
  const root=document.createElement('section');root.className='ki-station-exp';
  root.setAttribute('aria-label',kind==='observation'?'地球觀測實驗':'微重力實驗');
  const style=document.createElement('style');style.textContent=CSS;root.append(style);
  (kind==='observation'?observation:microgravity)(root);
  container.append(root);
  let disposed=false;return function cleanup(){if(!disposed){disposed=true;root.remove();root.replaceChildren()}};
}
