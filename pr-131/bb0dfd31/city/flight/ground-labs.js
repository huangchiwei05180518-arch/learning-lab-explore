import {bench} from './lab-kit.js';
import {operations} from './ground-tasks.js';
import {coast,cloud,tracking} from './ground-physics.js';

const style=`
#city-scene.port-open{
  height:min(98dvh,950px);display:flex;flex-direction:column;background:#0d2332;
  border-color:#2d5064;--rail:clamp(300px,35vw,434px)
}
#city-scene.port-open:is(:fullscreen,.scene-expanded){height:100dvh}
#city-scene.port-open>#viewer{height:clamp(130px,34dvh,380px);flex:none;min-height:0}
#city-scene.port-open>#campus-wayfinding,
#city-scene.port-open #viewer :is(.pad,.city-hud,#building-visit,#city-place-action){display:none!important}
#city-scene.port-open>.port-bench{
  order:2;display:flex;flex-direction:column;flex:1 1 0;overflow:hidden;min-height:0;
  color:#f2f8ff;background:#0b2031;scrollbar-color:#3e6378 #0d2536;
  scroll-padding:62px 0 20px;padding-bottom:max(12px,env(safe-area-inset-bottom));
}
.port-bench .port-head,.port-bench .port-switch{flex:none;display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.port-bench .port-head{
  position:sticky;top:0;z-index:1;background:#102e44;border-bottom:1px solid #385568;
  justify-content:space-between;padding:5px 10px;color:#92e8d6;font:700 15px/1.28 system-ui
}
.port-bench .port-head strong{flex:1}
.port-bench .port-switch{padding:8px 9px 0}
.port-bench .port-switch[hidden]{display:none}
.port-bench .port-switch button,.port-bench .port-switch select{flex:1;min-width:0}
.port-bench :is(.port-head,.port-switch) :is(button,select){
  background:#173c52;border:1px solid #5b8197;border-radius:8px;color:white;
  font:650 14px/1.2 system-ui;min-height:44px;padding:6px 8px;cursor:pointer
}
.port-bench .port-switch button[aria-pressed=true]{background:#ffd18b;color:#39280f;border-color:transparent}
.port-bench .ki-station-exp{width:min(100%,620px);margin-inline:auto;padding:8px 11px}
@media(max-height:720px){.port-bench .ki-station-exp{font-size:13px;padding:5px 7px}
  #city-scene.port-open>.port-bench{padding-bottom:4px}
  #city-scene.port-open>#viewer{height:26dvh}}
.port-bench .kse-result{white-space:pre-line}
.port-bench svg text{fill:#d1e8f5;font:600 13px system-ui}
@media(min-width:960px),(min-width:550px) and (orientation:landscape) and (max-height:540px){
  #city-scene.port-open{padding-right:var(--rail);height:min(91dvh,850px)}
  #city-scene.port-open>#viewer{flex:1;height:auto}
  #city-scene.port-open>.port-bench{position:absolute;inset:0 0 0 auto;width:var(--rail)}
}
@media(orientation:landscape) and (max-height:540px){
  #city-scene.port-open{--rail:min(42vw,345px);height:100dvh}
  .port-bench .ki-station-exp{padding:2px 6px;font-size:12px}
  .port-bench .port-switch,.port-bench .port-head{padding:2px 6px}
  .port-bench .kse-work:has(.kse-verdict:not([hidden])) .kse-result{display:none}
}
`;

const desks=['weather','missionBoard','tracking'];
// References to this visit's settings. Reading a neighbour's defaults
// neither creates a visit nor records an experiment on their behalf.
const plan=Object.fromEntries(desks.map(id=>[id,operations[id].defaults]));
let linked=true,peak=coast(plan.missionBoard).peak;
function compareDesks(id,v){
  plan[id]=v;
  const next=coast(plan.missionBoard).peak;
  if(next!==peak)linked=true;
  peak=next;
  const {speed,height}=plan.tracking;
  const track={speed,height:linked?peak:height};
  const {circular,answer}=tracking(track);
  const sky=['雲在西','雲遮場','雲在東'][cloud(plan.weather).answer];
  const values=id==='tracking'?track:v;
  const s=operations[id].read(values);
  const at=(linked?'航線':'自訂')+Number(track.height.toFixed(1))+' km';
  const line=sky+' · '+at+' · '+speed.toFixed(2)+['＜','＝','＞'][answer]+circular.toFixed(2)+' km/s';
  return {...s,values,result:s.summary+'\n'+line};
}
function sketch(v,sample){
  // Graphics contain no user-supplied text. The adjacent live reading is
  // also available without vision; the drawing is its visual equivalent.
  const {meter,angle,bearing,offset,arm}=sample;
  let content;
  if(meter){
    const [value,ref,max,caption,target,band,edge]=meter;
    const x=v=>12+v/max*286;
    content=`<text x="12" y="19">● ${caption}</text><text x="298" y="19" text-anchor="end">│ ${target}</text>
      <rect x="12" y="33" width="286" height="8" rx="4" fill="#29465b"/>
      ${band?`<rect x="${x(value-band)}" y="27" width="${x(2*band)-12}" height="20" rx="8" fill="#538c97"/>`:
        `<rect x="12" y="33" width="${x(value)-12}" height="8" rx="4" fill="#49b6b1"/>`}
      <path d="M${x(ref)} 24v26" stroke="white" stroke-width="3"/>
      ${edge?`<path d="M${x(edge)} 27v21" stroke="#f9c87a" stroke-dasharray="3 2"/><text x="14" y="65">100 km</text><text x="${x(ref)}" y="65" text-anchor="middle">400 km</text>`:''}
      <circle cx="${x(value)}" cy="37" r="6" fill="#ffe193" stroke="#664826"/>`;
  }else if(angle!=null){
    const R=465,x=25,y=560;
    const p=a=>[x+R*Math.sin(a),y-R*Math.cos(a)];
    const w=[x,y-R*(1+v.height/6371)],t=p(angle),m=p(bearing);
    content=`<circle cx="${x}" cy="${y}" r="${R}" fill="#185c87" stroke="#6ccbe2" stroke-width="2"/>
      <path d="M${w}L${m}" stroke="#f8cb7a" stroke-width="2" stroke-dasharray="5 3"/>
      <path d="M${w}L${t}" stroke="#82f9db" stroke-width="2"/>
      <circle cx="${w[0]}" cy="${w[1]}" r="5" fill="#eefaff"/>
      <circle cx="${t[0]}" cy="${t[1]}" r="5" fill="#82f9db"/>
      <circle cx="${m[0]}" cy="${m[1]}" r="6" fill="#ffcd6d" stroke="#573813"/>
      <text x="8" y="34">舷窗</text><text x="290" y="30" text-anchor="end">綠線止於地平線</text>`;
  }else{
    const mass=106+18*offset,foot=106+18*arm;
    content=`<path d="M52 126L${mass} 20L160 126" fill="#204b67" stroke="#84cace" stroke-width="3"/>
      <path d="M28 126H275" stroke="#97bfde"/><path d="M52 126H160" stroke="#70ecce" stroke-width="6"/>
      <path d="M${mass} 20V126" stroke="#bedcec" stroke-dasharray="4 4"/>
      <path d="M${mass} 20L${foot} 126" stroke="#ffcc80" stroke-width="3"/>
      <circle cx="${mass}" cy="20" r="7" fill="#c4edff"/><circle cx="${foot}" cy="126" r="6" fill="#ffcc80"/>
      <text x="9" y="25">風 →</text><text x="179" y="68">合力落點</text>`;
  }
  const h=meter?meter[6]?70:57:angle!=null?156:143;
  return `<svg viewBox="0 0 310 ${h}" aria-hidden="true">${content}</svg>`;
}

export function groundLabs(panel,key,desk,close,flat=false){
  const add=(tag,copy,cls,where=panel)=>{
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(copy)el.textContent=copy;
    where.append(el);return el;
  };
  const button=(where,label,fn)=>{
    const b=add('button',label,'',where);b.type='button';b.onclick=fn;return b;
  };
  const area=panel.parentElement;
  area.classList.add('port-open');
  panel.replaceChildren();
  add('style',style);
  const head=add('div','','port-head'),title=add('strong','','',head);
  const end=button(head,'收起設備',close);
  const tabs=add('div','','port-switch');
  const content=add('div','','ki-station-exp');
  let cleanup;
  function select(id){
    cleanup?.();content.replaceChildren();panel.scrollTop=0;
    panel.dataset.operation=id;
    const op=operations[id],name=desks.includes(id)?'任務控制室 · '+op.name:op.name;
    content.setAttribute('aria-label',name);
    title.textContent=(flat?'平面備援 · ':'')+name;
    for(const b of tabs.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.desk===id));
    const ui=bench(content,{
      ...op,id,inputsFirst:true,name:'太空中心 · '+name,
      read(v){
        if(desks.includes(id))return {...compareDesks(id,v),help:op.help};
        const s=op.read(v);
        return {...s,result:s.summary,help:op.help};
      },
      compare(a,b){
        const keys=Object.keys(b.values).filter(k=>a.values[k]!==b.values[k]);
        return keys.length===1?'只改了「'+op.inputs.find(row=>row[0]===keys[0])[1]+'」，可以直接比兩筆讀值。':
          '兩個條件都改了。試著固定其中一個，找出另一個的影響。';
      }
    });
    if(id==='tracking'){
      const source=button(ui.controls,'',()=>{
        linked=!linked;
        ui.set('height',ui.values.height);
      });
      source.dataset.kse='height-source';
      ui.onPaint(()=>{
        source.textContent=linked?'航線 '+peak.toFixed(1)+' km · 改用自訂高度':'套用航線最高點 '+peak.toFixed(1)+' km';
        ui.controls.querySelector('[data-kse="height"]').parentElement.hidden=linked;
      });
    }
    for(const [key,name,...params] of op.inputs){
      if(Array.isArray(params[0]))ui.select(key,name,params[0]);
      else ui.range(key,name,...params);
    }
    ui.onPaint(sample=>{ui.chart.innerHTML=sketch(ui.values,sample);});
    ui.notes('模型假設和資料來源','<p>'+op.tip+'</p><p>參考 <a target="_blank" rel="noopener noreferrer" href="'+op.source[0]+'">'+op.source[1]+'</a></p>');
    cleanup=ui.start();
  }
  if(flat){
    const list=add('select','','',tabs);
    list.setAttribute('aria-label','選擇地面設備');
    for(const [id,op] of Object.entries(operations))list.add(new Option(op.name,id));
    list.value=key;list.onchange=()=>select(list.value);
  }else if(key==='missionBoard'){
    for(const id of desks)button(tabs,operations[id].name,()=>select(id)).dataset.desk=id;
  }else tabs.hidden=true;
  select(key==='missionBoard'&&!flat?desks[desk]||key:key);
  end.focus({preventScroll:true});
  area.scrollIntoView({block:'start',behavior:'instant'});
  return ()=>{cleanup?.();area.classList.remove('port-open');};
}
