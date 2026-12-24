// Optional comparisons use the same journal as the island and flight. The
// actual observation and the real-time send button stay usable on their own.
import {bench} from './lab-kit.js';
import {illumination,normalizedAngle} from '../../phase-math.js';
import {state as radioState} from '../../radio-model.js';
import {MEAN_KM,signalTime} from './lunar-course.js';

export function pair(angle,other){
  const moon=Math.round(1000*illumination(angle))/10;
  const earth=+(100-moon).toFixed(1);
  const light=other?earth:moon;
  return {moon,earth,light,answer:Math.sign(light-50)+1};
}

export function pathTest({route,distance,limit}){
  if(route===1)return {answer:0};
  const path=distance+(route===2?1000:0);
  const round=signalTime(path)*.002;
  return {round,answer:round<=limit?2:1};
}

function disk(percent,flip,x,colour){
  // Elliptical terminator on a unit sphere. The bright edges face
  // outwards for comparison, not the apparent tilt in a local sky.
  const half=24*(1-percent/50);
  return `<g transform="translate(${x} 32) scale(${flip} 1)">
    <circle r="24" fill="#132437" stroke="#7290a8"/><path fill="${colour}"
      d="M0 -24A24 24 0 0 1 0 24A${Math.abs(half)} 24 0 0 ${half<0?1:0} 0 -24"/>
  </g>`;
}

function phase(root,telescope,read){
  const here=['地球看月球','月球看地球'];
  const ui=bench(root,{
    id:telescope?'sky-pair':'crew-pair',name:(telescope?'觀月台':'地月旅程')+' · 地月亮面',
    defaults:{angle:90,other:0},inputsFirst:true,
    question:'換個位置看，亮面佔多少？',picks:['不到一半','一半','超過一半'],run:'比對亮面',
    read(v){
      const angle=telescope?read().angle:v.angle;
      const {other}=v;
      const s=pair(angle,other);
      const both='月球 '+s.moon+'%，地球 '+s.earth+'%';
      return {...s,summary:'看到的亮面 '+s.light+'%',setup:Math.round(angle*10)/10+'° · '+here[other],
        result:here[other]+'，亮面 '+s.light+'%',
        help:telescope?'用上方原有的月球位置滑桿，這裡換觀看方向。':'另調模型中的角度，不改上方的實際觀測時刻。',
        why:both+'。兩邊互看，月球看來越亮，地球看來就越暗。'};
    },
    compare:()=> '固定角度，只換方向。把陽光當成平行光，兩邊看到的亮面比例相加為 100%。'
  });
  if(!telescope)ui.range('angle','月球位置（示意）',0,360,1,'°');
  ui.select('other','觀看方向',[[0,here[0]],[1,here[1]]]);
  ui.onPaint(({moon,earth})=>{
    ui.chart.innerHTML=`<svg viewBox="0 0 270 84" role="img" aria-label="地月亮面比例，亮邊朝外示意">
      ${disk(moon,-1,67,'#f4e8d3')}${disk(earth,1,203,'#83cdf2')}
      <g text-anchor="middle" fill="#ecfafc" font-size="13">
      <text x="67" y="74">月球 ${moon}%</text><text x="203" y="74">地球 ${earth}%</text></g>
    </svg>`;
  });
  ui.start();
  if(telescope)return ()=>ui.set('angle',normalizedAngle(read().angle));
}

function receiver(root,read){
  const ui=bench(root,{
    id:'sky-radio',name:'觀月台 · 月背電波',defaults:{},
    question:'現在天線能直接收到誰的電波？',picks:['都沒有','地球','太陽','兩者'],run:'檢查路徑',
    read(){
      const {side,day}=read(),s=radioState(side,day),path=x=>x?'受遮蔽':'可直達';
      const summary='地球'+path(s.earthBlocked)+'，太陽'+path(s.sunBlocked);
      const setup=(side==='near'?'正面':'背面')+' · '+(day==='day'?'白天':'月夜');
      return {setup,answer:+(!s.earthBlocked)+2*(!s.sunBlocked),summary,result:setup,
        help:'用上面的正面、背面和晝夜按鈕，每次只換一個條件。',
        why:summary+'。正面或背面決定能否直視地球，當地是白天還是月夜決定能否直視太陽。'};
    },
    compare:()=> '月球背面也會有白天。擋住地球的訊號，不等於同時擋住太陽。'
  });
  ui.start();
  return ()=>ui.set('position',read().side+read().day);
}

function relay(root){
  const paths=['直達','月球擋住','有中繼'];
  const ui=bench(root,{
    id:'lunar-delay',name:'地月旅程 · 通訊路徑',inputsFirst:true,
    defaults:{distance:MEAN_KM,route:0,limit:2},
    question:'呼叫後，能在期限內收到回覆嗎？',picks:['不通','超時','收到'],run:'比較訊號',
    read(v){
      const {round,answer}=pathTest(v);
      const summary=round?'來回 '+round.toFixed(3)+' 秒':'兩端之間沒有可用的路徑';
      return {answer,summary,result:summary,setup:paths[v.route]+' · '+v.distance+' km · 等 '+v.limit.toFixed(1)+' s',
        help:'這是獨立試算。旅程仍用上方的直接通話，月背會失聯。',
        why:['月球會擋住直達的訊號，等得再久也收不到。','訊號還在路上。距離越遠，來回就要等越久。','訊號來得及往返。'][answer]+
          (v.route===2?'假設中繼站同時看得到兩端，繞送能避開遮蔽，但路程更遠。':'')};
    },
    compare:()=>'先固定距離，換路徑試試。沒有路徑和來不及回覆是兩種情況。'
  });
  ui.select('route','訊號路徑',paths.map((s,i)=>[i,s]));
  ui.select('distance','單程距離',[[400,'400 km'],[350000,'350,000 km'],[MEAN_KM,'384,400 km'],[405000,'405,000 km']]);
  ui.range('limit','等候上限',.1,3.5,.1,'s',1);
  ui.notes('中繼與時間怎麼算？','<p>用光速每秒 299,792.458 公里估算。中繼站在兩端之間轉送訊息，本題假設每程多繞 1,000 公里，忽略設備處理時間。這是教學設定。</p><p><a href="https://www.nasa.gov/communicating-with-missions/" target="_blank" rel="noopener noreferrer">NASA 太空通訊</a></p>');
  ui.start();
}

export function addComparison(container,kind,read){
  const details=document.createElement('details'),summary=document.createElement('summary');
  const root=document.createElement('div'),style=document.createElement('style');
  details.dataset.compare=kind;
  style.textContent=`
    details[data-compare]{width:100%;flex-basis:100%;align-self:stretch}
    details[data-compare]>summary{min-height:44px;align-content:center;cursor:pointer;font-size:14px;font-weight:700}
    details[data-compare] .ki-station-exp{padding:10px;background:#0d2236;border-radius:9px;max-width:550px}
    details[data-compare] .ki-station-exp :is(p,label,h3){color:#e6f6ff;line-height:1.45}
    details[data-compare] .ki-station-exp select{max-width:100%;font-size:14px}
    details[data-compare] .ki-station-exp .kse-verdict{background:#17364e;color:#edf8ff;padding:8px}
    details[data-compare] .ki-station-exp .kse-control{display:grid}
    details[data-compare] :is(.kse-log>button,.kse-log-button,h3){scroll-margin-top:70px}
    #lunar .mission-drawer [data-compare] .ki-station-exp button{padding:5px;font-size:14px}
    #lunar .mission-drawer [data-compare] .ki-station-exp button:is([aria-pressed=true],.kse-run){background:#80ead9;color:#0a263d}
    #lunar .mission-drawer [data-compare] .ki-station-exp button.kse-run{background:#ffce7b}
    details[data-compare] .ki-station-exp .kse-row{display:flex}
    details[data-compare] .ki-station-exp .kse-row button{padding:5px 2px}
    details[data-compare] .ki-station-exp .kse-choice{grid-column:1/-1}
    details[data-compare] .ki-station-exp details summary{color:#a7d6f4}
  `;
  summary.textContent={phase:'換到月球看地球',radio:'預測電波與記錄',call:'試算直達、遮蔽與中繼',pair:'改月球位置做對照'}[kind];
  root.className='ki-station-exp';
  details.append(summary,root,style);container.append(details);
  let mounted=false,update;
  details.ontoggle=()=>{
    if(!details.open||mounted)return;
    mounted=true;
    update=kind==='radio'?receiver(root,read):kind==='call'?relay(root):phase(root,kind==='phase',read);
    update?.();
  };
  return ()=>update?.();
}
