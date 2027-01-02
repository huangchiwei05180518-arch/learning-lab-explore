import {dropTest,gravityFields,horizonTest,sealTest,filterTest,energyTest} from './station-physics.js';
import {bench} from './lab-kit.js';

function get(root,name){return root.querySelector('[data-kse="'+name+'"]')}
function attr(root,name,values){const e=get(root,name);for(const [k,v] of Object.entries(values)) e.setAttribute(k,String(v));}
function write(root,name,value){get(root,name).textContent=value}

function observation(root,onSample,photo){
  function read(v){
    const data=horizonTest(v);
    const {degrees,distance,night}=data;
    const light=night?'地影中（夜）':'有陽光（晝）';
    const summary='地心角 '+degrees.toFixed(1)+'°，沿地表約 '+Math.round(distance)+' km。'+light;
    const answer=Math.sign(v.height-400)+1;
    const why=[
      '降低高度，視線較快碰到地表，所以能看到的範圍變小。',
      '高度沒變，地平線就一樣遠。試著改成 100 或 600 公里再拍一次。',
      '升高後，視線能越過原來的地平線，看到更遠的地表。'
    ][answer];
    return {...data,answer,summary,why,setup:v.height+' km · '+v.minute+' min',
      result:summary,help:'先猜，調高度看弧度，再改時間看地球明暗。'};
  }
  const ui=bench(root,{
    id:'observation',inputsFirst:true,name:'太空站 · 觀景艙',defaults:{height:400,minute:0},
    question:'和離地 400 公里比，地平線有多遠？',picks:['比較近','一樣遠','比較遠'],
    run:photo?'拍照比較':'記下觀測',read,change:onSample,photo,
    compare(a,b){
      const diff=Math.round(horizonTest(b.values).distance-horizonTest(a.values).distance);
      return diff?'第二次沿地表到地平線的距離'+(diff>0?'多':'少')+'了約 '+Math.abs(diff)+' km。':'兩張高度相同。時間可以改變是否照得到陽光，無法改變切線的長度。';
    }
  });
  ui.range('height','觀測高度',100,600,50,'km');
  ui.range('minute','軌道示意時間',0,90,1,'min');
  const fig=ui.extra;
  fig.insertAdjacentHTML('beforeend',`
<svg viewBox="0 0 320 198" role="img" aria-label="球形地球上方觀測者的可見範圍剖面與地心角，以及日照的軌道示意">
 <circle cx="94" cy="99" r="65" fill="#276a9b" stroke="#9adbef" stroke-width="1.5"/>
 <path data-kse="cap" fill="#80e5ff" opacity=".5"/>
 <g stroke="#d8f8ff" stroke-dasharray="3 3"><line data-kse="ray1"/><line data-kse="ray2"/></g>
 <circle data-kse="viewer" r="4" fill="#ffe083"/>
 <g transform="translate(166 0)">
   <circle cx="77" cy="99" r="49" fill="#132438" stroke="#9adbef"/>
   <path d="M77 50 A49 49 0 0 0 77 148 Z" fill="#4f9ac3"/>
   <path d="M77 50 h76 v98 H77Z" fill="#0d172d" opacity=".5"/>
   <circle data-kse="orbit" cx="77" cy="99" r="52" fill="none" stroke="#788ea6" stroke-dasharray="3 3"/>
   <path d="M2 81 h17 m-5 -4 l5 4 -5 4 M2 99 h17 m-5 -4 l5 4 -5 4 M2 117 h17 m-5 -4 l5 4 -5 4" stroke="#ffe083" fill="none" stroke-width="2"/>
   <circle data-kse="sat" r="4" stroke="#fff" stroke-width="1.5"/>
 </g>
 <g font-family="sans-serif" font-size="12" fill="#dbefff"><text x="9" y="185">可見範圍／地心角</text><text x="178" y="185">日照（俯視示意）</text></g>
</svg>
<p>左圖的白線剛好擦過地球表面，稱為切線。從地心看，兩條半徑分別指向腳下和地平線，夾出的角度就是地心角。右圖讓光從左邊照過來，時間調到 45 分鐘，看看地球擋住了什麼。</p>`);
  ui.notes('照片、軌道和計算方法',`
<p>照片是觀景窗的即時 3D 示意。調整的是模擬高度和地表日照。太空站仍停在 400 公里，關閉後恢復原先景色。離開艙內會釋放照片，本頁仍保留讀值。文字備援用剖面圖比較相同條件。</p>
<p>把地球當成半徑 6,371 公里的球。地心角的餘弦等於地球半徑除以「地球半徑加高度」。半徑乘上以弧度表示的地心角，就得到沿地表到地平線的距離。</p>
<p>日照示意把每一圈都用 90 分鐘表示，方便比較。假設陽光平行照進軌道平面。右圖的點進入地影時，地球遮住太陽。窗外地表用相同光向示意，不代表真實地點的日出時間。</p>
<p class="kse-source">參考 <a href="https://www.nasa.gov/international-space-station/space-station-facts-and-figures/" target="_blank" rel="noopener noreferrer">NASA 國際太空站資料</a>、<a href="https://science.nasa.gov/earth/facts/" target="_blank" rel="noopener noreferrer">NASA 地球資料</a>。</p>`);
  ui.onPaint(({angle,orbitRadius,x,y,night})=>{
    attr(root,'orbit',{r:orbitRadius});
    const sx=65*Math.sin(angle),sy=99-65*Math.cos(angle),vy=99-65*(1+ui.values.height/6371);
    attr(root,'viewer',{cx:94,cy:vy});
    attr(root,'ray1',{x1:94,y1:vy,x2:94-sx,y2:sy});
    attr(root,'ray2',{x1:94,y1:vy,x2:94+sx,y2:sy});
    attr(root,'cap',{d:'M '+(94-sx)+' '+sy+' A65 65 0 0 1 '+(94+sx)+' '+sy+' L94 99 Z'});
    attr(root,'sat',{cx:77+x,cy:99+y,fill:night?'#7287ff':'#ffe083'});
  });
  return ui.start();
}

// Each stop uses readings in physical units. The set points are for this
// fictional teaching station; no thresholds are spacecraft procedures.
const staff={
  hatch:{
    name:'對接口 · 艙壓表',question:'兩邊的空氣會把艙蓋推向哪裡？',picks:['飛船','平衡','站內'],
    defaults:{pressure:94,diameter:1},run:'量壓差',label:'兩側氣壓',
    inputs:[['pressure','飛船氣壓',85,110,1,'kPa'],['diameter','圓形艙蓋直徑',.6,1.4,.1,'m',1]],
    hint:'太空站維持 101 kPa。先量一次，再讓兩邊氣壓一樣。',
    read(v){
      const {difference,force}=sealTest(v);
      const newtons=Math.round(Math.abs(force));
      return {answer:Math.sign(difference)+1,needle:(v.pressure-85)/25,neutral:16/25,
        setup:'飛船 '+v.pressure+' kPa · 直徑 '+v.diameter.toFixed(1)+' m',
        summary:'壓差 '+Math.abs(difference)+' kPa，合力 '+newtons.toLocaleString('zh-TW')+' N',
        why:difference?'壓力高的那邊推得更用力。同樣的壓差，大艙蓋受的力更大。':'兩側仍有空氣，只是兩邊推力一樣大，互相抵消了。'};
    },
    compare:'壓差不變時，直徑加倍，面積和合力都會變成四倍。兩側氣壓相等時，合力才是零。',
    notes:'合力等於兩側的壓差乘上圓面積。1 kPa 是每平方公尺 1,000 牛頓。這裡只比較氣體的作用力，沒有模擬機械鎖或開門程序。'
  },
  air:{
    name:'主走廊 · 空氣處理機',question:'這台設備處理得完大家呼出的二氧化碳嗎？',
    picks:['不夠','剛好','有餘量'],defaults:{people:4,capacity:3},run:'跑一天',label:'處理能力',
    inputs:[['people','艙內人數',1,6,1,'人'],['capacity','每日可移除量',1,8,1,'kg']],
    hint:'假設每人一天呼出 1 kg 二氧化碳。多來一位，濾床還夠用嗎？',
    read(v){
      const {surplus,left}=filterTest(v);
      return {answer:Math.sign(surplus)+1,needle:v.capacity/8,neutral:v.people/8,
        setup:v.people+' 人 · 每日最多移除 '+v.capacity+' kg',
        summary:'新增 '+v.people+' kg，移除 '+Math.min(v.people,v.capacity)+' kg，累積 '+left+' kg',
        why:left?'移除量跟不上呼出的量，二氧化碳就會在密閉艙裡累積。':surplus?'處理量有餘裕。用不完的能力不會把二氧化碳變成負數。':'剛好能移除今天新增的量，再多一人就會有累積。'};
    },
    compare:'比較兩次的累積量。人數增加時，如果處理能力沒有跟著增加，多出的氣體就留在艙裡。',
    notes:'實際太空站會從循環的艙內空氣移除二氧化碳。每人產生量會隨活動改變，這裡只算一天新增的質量，不能用來判斷空氣是否安全。'
  },
  power:{
    name:'主走廊 · 太陽能配電盤',question:'太陽能板現在夠用嗎？',picks:['要用電池','剛好','可充電'],
    defaults:{angle:60,load:6},run:'查供電',label:'發電功率',
    inputs:[['angle','陽光偏離正面的角度',0,90,5,'°'],['load','設備用電功率',1,10,1,'kW']],
    hint:'正對陽光發電 8 kW。改變板面角度，再試著開更多設備。',
    read(v){
      const {generation,balance}=energyTest(v);
      return {answer:Math.sign(balance)+1,needle:generation/10,neutral:v.load/10,
        setup:'偏角 '+v.angle+'° · 用電 '+v.load+' kW',
        summary:'發電 '+generation.toFixed(2)+' kW，'+(balance<0?'缺少 ':'剩餘 ')+Math.abs(balance).toFixed(2)+' kW',
        why:balance<0?'板面越斜，接到的光越少。轉向太陽或減少用電，就能少用一些電池。':balance?'供應大於需求，多出的電力可以送去替電池充電。':'現在收支平衡。一旦進入地影，就要改由電池供電。'};
    },
    compare:'比較偏角 0° 和 60°。同樣的板面在 60° 只攔到一半的光，發電功率也減半。',
    notes:'假設陽光強度固定，板面沒有遮蔽，發電功率等於正對太陽時的功率乘上偏角的餘弦。忽略轉換損耗和電池容量。'
  }
};
function duty(root,id,onSample){
  const unit=staff[id];
  const ui=bench(root,{...unit,id,inputsFirst:true,name:'太空站 · '+unit.name,change:onSample,
    read(v){
      const data=unit.read(v);
      return {...data,help:unit.hint,result:data.summary};
    },
    compare:()=>unit.compare
  });
  for(const field of unit.inputs)ui.range(...field);
  ui.chart.innerHTML=`<div class="kse-fine">${unit.label}　細線是${id==='air'?'每日呼出量':id==='hatch'?'站內氣壓':'用電需求'}</div>
    <svg viewBox="0 0 312 26" aria-hidden="true">
      <rect x="8" y="8" width="296" height="10" rx="3" fill="#25485c"/>
      <rect data-kse="meter" x="8" y="8" height="10" rx="3"/>
      <path data-kse="target" stroke="white" stroke-width="3"/>
    </svg>`;
  ui.onPaint(({needle,neutral})=>{
    attr(root,'meter',{width:needle*296,fill:needle<neutral?'#ffbf6b':'#7ff5db'});
    attr(root,'target',{d:'M '+(8+neutral*296)+' 3 v20'});
  });
  const url=id==='air'?'reference/environmental-control-and-life-support-systems-eclss':'international-space-station/space-station-facts-and-figures';
  ui.notes('了解計算與限制','<p>'+unit.notes+'</p><p>本島設備的數值是教學假設。參考 <a target="_blank" rel="noopener noreferrer" href="https://www.nasa.gov/'+url+'/">NASA 太空站設備說明</a>。</p>');
  return ui.start();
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
      '兩盒都固定，兩球從同一高度同時放手，就會同時碰底。就算改變 B 球的質量，下落的加速度仍相同。';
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
    id:'microgravity',name:'太空站 · 微重力實驗艙',firstVariable:'gap',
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
  field.className='kse-fine';field.style.gridColumn='auto';
  const guided=ui.main.classList.contains('kse-guided');
  (guided?ui.chart:ui.controls).append(field);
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
    if(guided)ui.help.append(' ',field.textContent);
  });
  return ui.start();
}

export function mountStationExperiment(container,kind,onSample,photo){
  if(!container||typeof container.append!=='function')throw new TypeError('Station experiment requires a DOM container');
  const title=kind==='observation'?'地球觀測實驗':kind==='microgravity'?'微重力實驗':staff[kind]?.name;
  if(!title)throw new RangeError('Unknown station experiment: '+kind);
  const root=document.createElement('section');
  root.className='ki-station-exp';root.setAttribute('aria-label',title);
  container.append(root);
  const cancel=kind==='microgravity'?microgravity(root,onSample):
    kind==='observation'?observation(root,onSample,photo):duty(root,kind,onSample);
  return ()=>{cancel();root.remove();root.replaceChildren();};
}
