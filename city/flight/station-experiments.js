import {dropTest,gravityFields} from './station-physics.js';
import {bench} from './lab-kit.js';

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
const massNames={.25:'250 g',1:'1 kg',2:'2 kg'};
function release(v,paint,done){
  // One short, deliberately slowed animation. The slider and both 3D
  // instruments always use the same time sample, including on a slow GPU.
  let frame,first;
  const start=v.elapsed>=1.2?0:v.elapsed;
  function step(now){
    first??=now;
    v.elapsed=Math.min(120,Math.round(start*100+(now-first)/16))/100;
    if(v.elapsed===1.2)return done();
    paint();
    frame=requestAnimationFrame(step);
  }
  frame=requestAnimationFrame(step);
  return ()=>cancelAnimationFrame(frame);
}
function impact(t){
  return Number.isFinite(t)?t.toFixed(3)+' s':'不碰底';
}
function freeFall(v){
  const sample=dropTest(v),{a,b,body,g,first}=sample;
  const {push,gap,elapsed,free,mass}=v;
  const relative=free?'一起落下':'固定';
  const times='A '+impact(a.hit)+'，B '+impact(b.hit);
  const setup=body+' · '+gap.toFixed(2)+' m · B '+relative+'、'+massNames[mass]+'、'+push.toFixed(1)+' m/s';
  const summary=times+'。B 球受到的重力約 '+b.weight.toFixed(2)+' N';
  const result='相對盒子下移　A '+a.down.toFixed(3)+' m　B '+b.down.toFixed(3)+' m';
  const why=free?
    push?'B 球跟盒子一起加速，推一下就會以原來的相對速度漂向盒底。':
      'B 的盒子也在落下，球追不上盒底。太空人和太空站也一起繞地球落下，所以會飄。':
    push?'兩盒固定時，兩球加速一樣快。B 一開始就往下移，所以先到。':
      '兩盒都固定，從同一高度放手，重球和輕球一起到。重球受的引力大，也比較難加速。';
  const help='A 盒固定，B 盒'+relative+'。'+(push?'向下推 B 球。':'兩球同時放手。');
  return {...sample,result,help,answer:first,setup,summary,why:times+'。'+why};
}
function compareDrops(one,two){
  const v=one.values,w=two.values;
  const changed=['field','gap','mass','free','push'].filter(k=>v[k]!==w[k]);
  if(changed.length>1)return '這次改了幾項設定。試著只改一項，看它對碰底時間有多大影響。';
  switch(changed[0]){
    case 'mass':return 'B 球受到的重力變了，碰底時間卻沒變。相同條件下，質量不改變自由落體的加速度。';
    case 'free':return '比較 B。固定盒只讓球落下，自由落體盒連盒底都跟著球一起加速。';
    case 'push':return '推得越快，B 球越早碰底。即使和盒子一起落下，最初的相對速度也會保留。';
    case 'gap':return '比較 A。離盒底越遠，從靜止落下要花的時間越長。';
    default:return '比較 A。當地的重力加速度越小，落下相同距離花的時間越長。';
  }
}

function microgravity(root,onSample){
  const ui=bench(root,{
    id:'microgravity',name:'太空站 · 微重力實驗艙',
    defaults:{field:0,free:1,gap:.6,mass:1,push:0,elapsed:0},
    question:'哪一顆球會先碰到自己的盒底？',
    picks:['A 先','同時','B 先'],run:'釋放雙球',play:release,
    read:freeFall,compare:compareDrops,change:onSample
  });
  ui.select('field','重力環境',gravityFields.map(([name],i)=>[i,name]));
  ui.select('free','B 盒狀態',[[1,'自由落體'],[0,'固定不動']]);
  ui.range('gap','釋放高度',.1,.7,.05,'m',2);
  ui.range('push','推 B 球向下的初速',0,1.2,.6,'m/s',1);
  ui.select('mass','B 球質量',[[.25,'250 g'],[1,'1 kg'],[2,'2 kg']]);
  const field=document.createElement('p');
  field.className='kse-fine';field.style.gridColumn='auto';ui.controls.append(field);
  ui.range('elapsed','慢動作回放',0,1.2,.01,'s',2);
  const diagram=ui.notes('看兩球位置與計算方法',`
<svg viewBox="0 0 320 182" role="img" aria-label="各從盒內觀察，虛線為放手高度，黃球為目前位置">
  <g fill="#19344c" stroke="#98bed9" stroke-width="2">
    <rect x="22" y="17" width="120" height="126" rx="9"/><rect x="178" y="17" width="120" height="126" rx="9"/>
  </g>
  <path data-kse="level" stroke="#9fc5db" stroke-dasharray="4 4"/>
  <circle data-kse="ground-dot" cx="82" r="9" fill="#ffbe54"/>
  <circle data-kse="free-dot" cx="238" r="9" fill="#ffbe54"/>
  <g font-size="15" fill="#e4f9ff" text-anchor="middle">
    <text x="82" y="168">A 固定盒</text><text data-kse="box-b" x="238" y="168"></text>
  </g>
</svg>
<p>從盒內看，黃球從虛線處放手。兩盒固定時，換一顆比較重的 B 球，看看誰先碰底。再讓 B 盒跟球一起落下，推球一下，看看它會不會自己停下來。</p>
<p>高度從球的底部量到盒底。固定盒內的下移距離等於「初速 × 時間」再加「重力加速度 × 時間平方 ÷ 2」。球與盒一起落下時，後一項抵消，只剩初速造成的位移。球碰底就停，回放只顯示前 1.20 秒。</p>
<p class="kse-source">教學模型把每一盒當成觀察的基準，忽略空氣阻力、旋轉和兩側的引力差。離地 400 km 的固定盒是假設有外力托住它。這裡仍有很強的引力，繞地球自由落下的太空站裡才會出現近乎失重的感覺。</p>
<p class="kse-source">參考 <a href="https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-microgravity-2/" target="_blank" rel="noopener noreferrer">NASA 微重力說明</a>、<a href="https://science.nasa.gov/moon/facts/" target="_blank" rel="noopener noreferrer">NASA 月球資料</a>。用地球平均半徑 6,371 km 和距離平方反比估算高空重力。</p>`,!onSample);
  ui.onPaint(({a,b,g,gap})=>{
    const y=134-gap*145;
    attr(diagram,'level',{d:'M31 '+y+'h102 M187 '+y+'h102'});
    attr(diagram,'ground-dot',{cy:y+a.down*145});
    attr(diagram,'free-dot',{cy:y+b.down*145});
    write(diagram,'box-b',ui.values.free?'B 自由落體':'B 固定盒');
    field.textContent='A 球 1 kg。當地重力加速度 '+g.toFixed(2)+' m/s²。';
  });
  return ui.start();
}

export function mountStationExperiment(container,kind,onSample){
  if(!container||typeof container.append!=='function') throw new TypeError('Station experiment requires a DOM container');
  if(kind!=='observation'&&kind!=='microgravity') throw new RangeError('Unknown station experiment: '+kind);
  const root=document.createElement('section');root.className='ki-station-exp';
  root.setAttribute('aria-label',kind==='observation'?'地球觀測實驗':'微重力實驗');
  container.append(root);
  let cancel;
  if(kind==='microgravity')cancel=microgravity(root,onSample);
  else{
    const style=document.createElement('style');style.textContent=CSS;root.append(style);
    observation(root);
  }
  return ()=>{cancel?.();root.remove();root.replaceChildren();};
}
