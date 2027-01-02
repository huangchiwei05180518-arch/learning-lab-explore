import {stops,actions,routeChoice,setTrip} from './first-route.js?v=island-streets-1';
import {firstGoals,ground,orbit} from './passport-targets.js';
import {learned} from './learning-record.js';
import {recallSeal} from './challenge-labels.js?v=1';

// Estimates describe a visit, never a countdown or a score. The first
// three estimates come from the existing entry cards. Keep each control
// desk with its prerequisite, and all orbital work behind one boarding.
const blocks=[
  ...stops.map(([place,title,time])=>({key:place,title,time,
    tasks:[{id:actions[place],name:firstGoals.get(actions[place]),time}]})),
  {key:'control',title:'任務控制室',parts:ground.filter(t=>t[3]===0)},
  {key:'crew',title:'太空衣與返回艙',parts:ground.filter(t=>t[3]===1||t[3]===2)},
  {key:'rocket',title:'發射與回收',parts:ground.filter(t=>t[3]>=3)},
  {key:'orbit',title:'太空站',parts:orbit}
];
for(const b of blocks)if(b.parts){
  b.tasks=b.parts.map(([id,name])=>({id,name,time:2}));
  b.time=b.tasks.length*2+(b.key==='orbit'?3:0);
}

export function planFor(keys,limit,has=learned){
  const groups=blocks.filter(b=>keys.includes(b.key));
  const tasks=groups.flatMap(b=>b.tasks);
  const front=stops.filter(([place])=>keys.includes(place));
  const total=tasks.length;
  const duration=groups.reduce((s,b)=>s+b.time,0);
  function status(){
    const waiting=tasks.filter(t=>!has(t.id));
    const done=total-waiting.length;
    const remaining=waiting.reduce((s,t)=>s+t.time,0)+
      (groups.includes(blocks.at(-1))&&orbit.some(([id])=>!has(id))?3:0);
    const next=waiting[0]?.name;
    return {done,total,remaining,next,target:waiting[0]||tasks[0],
      entry:next?'看行程 · 下一項 '+next+' · 約餘 '+remaining+' 分':'看行程 · '+total+' 項已完成'};
  }
  return {keys:groups.map(b=>b.key),limit,groups,front,duration,total,status};
}

export function openItinerary(options,refresh,loadPassport){
  const current=routeChoice();
  const initial=current?.keys||stops.map(([place])=>place);
  const scene=document.getElementById('city-scene');
  const view=document.createElement('dialog');
  view.className='island-plan';
  view.setAttribute('aria-labelledby','plan-name');
  view.innerHTML=`<style>${style}</style>
    <header><h2 id="plan-name">我的行程</h2><button type="button" data-dismiss autofocus>關閉</button></header>
    <div class="plan-body">
      <div class="plan-time">
        <label for="plan-range">想逛多久？</label>
        <output for="plan-range"></output>
        <input id="plan-range" type="range" min="2" max="35" step="1">
      </div>
      <div class="plan-presets">
        <button type="button" data-pick="intro">新手三站</button>
        <button type="button" data-pick="space">太空線</button>
        <button type="button" data-pick="all">全選</button>
        <button type="button" data-pick="none">清空</button>
      </div>
      <button type="button" data-maze>${recallSeal.name} · ${recallSeal.zone}六站　直接出發 →</button>
      <section class="plan-list" aria-label="勾選主題"></section>
      <p class="plan-explain">新手三站沿用入口估時。太空線每項抓 2 分，進太空站另留 3 分登艙和停靠。估時不含自由走動。套用後可從廣場的「地圖」開啟「鳥瞰」，飛到下一項。行程保留至重整，護照照常記錄。</p>
    </div>
    <footer>
      <div class="plan-status" role="status" aria-live="polite" aria-atomic="true">
        <div><strong></strong><span></span></div>
        <div class="plan-meter" aria-hidden="true"><i></i></div>
        <p></p>
      </div>
      <div class="plan-keys">
        <button type="button" data-keep></button>
        <button type="button" data-start></button>
      </div>
    </footer>`;
  const q=s=>view.querySelector(s);
  const start=q('[data-start]'),keep=q('[data-keep]'),range=q('#plan-range');
  const list=q('.plan-list');
  const items=blocks.map((b,i)=>{
    const el=document.createElement('label');
    el.className='plan-topic';
    el.innerHTML=`<input type="checkbox"><span><b></b><small></small></span><span class="plan-min"></span>`;
    const check=el.querySelector('input');
    check.value=b.key;
    check.checked=initial.includes(b.key);
    el.querySelector('b').textContent=b.title;
    el.querySelector('.plan-min').textContent=b.time+' 分';
    el.toggleAttribute('data-space',i>=stops.length);
    list.append(el);
    return {b,el,check};
  });
  range.value=current?.limit||8;
  const currentPlan=()=>planFor(items.filter(row=>row.check.checked).map(row=>row.b.key),+range.value);
  let busy=false;
  function update(){
    const plan=currentPlan(),{duration,total,limit}=plan;
    const {next,done,remaining}=plan.status();
    q('output').textContent=limit+' 分鐘';
    range.setAttribute('aria-valuetext',limit+' 分鐘');
    q('.plan-status strong').textContent=total+' 項 · 約 '+duration+' 分';
    const over=duration-limit;
    q('.plan-status span').textContent=!total?'':over>0?'多 '+over+' 分':over===0?'剛剛好':'還有 '+(-over)+' 分鐘';
    q('.plan-status').toggleAttribute('data-over',over>0);
    q('.plan-meter i').style.width=Math.min(100,duration/limit*100)+'%';
    for(const {b,el} of items){
      el.querySelector('small').textContent=b.tasks.map(t=>(learned(t.id)?'✓ ':'')+t.name).join('、');
    }
    const {state,engine}=options();
    const riding=state.rail?.aboard||state.shuttle?.aboard||scene.querySelector('#mission,.city-studying');
    const hint=!total?'勾選主題後就能出發。':!next?'所選展項已完成，可以再走一次。':
      (done?('已做 '+done+' 項，約餘 '+remaining+' 分。'):'')+'下一項 · '+next;
    q('.plan-status p').textContent=riding?'先收起設備或下車，再前往下一站。':hint;
    q('[data-maze]').disabled=busy||!!riding||!engine;
    start.disabled=busy||!total||!!riding;
    keep.disabled=busy||(!total&&!current);
    keep.textContent=total?'套用行程':'取消行程';
    start.textContent=busy?'準備路線…':!next&&total?'再去第一項':next&&orbit.some(([k])=>k===plan.status().target?.id)?'到太空中心登艙':'前往下一項';
  }
  function apply(plan){
    setTrip(plan.total?plan:null);
    refresh();
    view.close();
  }
  range.oninput=update;
  list.onchange=update;
  q('.plan-presets').onclick=e=>{
    const key=e.target.dataset.pick;
    if(!key)return;
    for(const {check,b} of items){
      const intro=stops.some(([k])=>k===b.key);
      check.checked=key==='all'||(key==='intro'&&intro)||(key==='space'&&!intro);
    }
    q('.plan-body').scrollTop=0;
    update();
  };
  keep.onclick=()=>apply(currentPlan());
  start.onclick=async()=>{
    const plan=currentPlan();
    if(!plan.total||busy)return;
    const target=plan.status().target;
    const direct=plan.front.find(([key])=>actions[key]===target.id);
    if(direct){
      apply(plan);
      options().visitPlace(direct[0],true);
      return;
    }
    try{
      busy=true;update();
      const {goToConcept}=await loadPassport();
      if(!view.open)return;
      const latest=currentPlan();
      if(latest.limit!==plan.limit||latest.keys.join()!=plan.keys.join()||
          latest.status().target?.id!==target.id){
        busy=false;update();return;
      }
      apply(plan);
      goToConcept(target.id,options());
    }catch{
      busy=false;update();
      q('.plan-status p').textContent='路線未載入。請再按一次，或套用行程後從地圖前往。';
    }
  };
  q('[data-dismiss]').onclick=()=>view.close();
  view.addEventListener('keydown',e=>e.stopPropagation());
  const cleanup=()=>{
    window.removeEventListener('island-learned',update);
    view.remove();
  };
  view.addEventListener('close',cleanup,{once:true});
  window.addEventListener('island-learned',update);
  scene.append(view);
  update();
  view.showModal();
}

// This stylesheet arrives with the optional planner, never the cold entrance.
const style=`
#city-scene .island-plan{
  box-sizing:border-box;position:fixed;inset:0;margin:auto;padding:0;
  width:min(545px,calc(100dvw - 20px));height:min(752px,calc(100dvh - 26px));
  max-height:calc(100dvh - 12px);max-width:none;border:none;border-radius:18px;
  color:#183d39;background:#fcfcf4;box-shadow:0 20px 88px #09292263;
  overflow:hidden;font:500 15px/1.45 system-ui,sans-serif;text-align:left;
  font-variant-numeric:tabular-nums
}
.island-plan[open]{display:flex;flex-direction:column}
.island-plan::backdrop{background:#0929238c}
.island-plan *{box-sizing:border-box}
.island-plan :is(p,h2){margin:0}
.island-plan header,.island-plan footer{flex:none;padding:12px 17px}
.island-plan header{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #cfdbcd}
.island-plan h2{font:790 21px/1.35 system-ui}
.island-plan button{
  min-width:44px;min-height:44px;touch-action:manipulation;cursor:pointer;
  color:#174f44;background:#fcfff6;border:1px solid #91aea1;
  border-radius:10px;font:690 14px/1.25 system-ui;padding:6px 11px;
}
.island-plan button:disabled{opacity:.53;cursor:default}
.island-plan :is(button,input):focus-visible{outline:3px solid #cd600f;outline-offset:1px}
.island-plan .plan-body{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:16px 17px}
.plan-time{display:grid;grid-template-columns:auto auto;align-items:center;font-weight:720}
.plan-time output{text-align:right;font-size:17px;color:#125b4e}
.island-plan input{accent-color:#14664e;cursor:pointer}
.plan-time input{padding:0;margin:0;height:44px;grid-column:1/-1;width:100%}
.plan-presets{display:grid;grid-template-columns:1.25fr 1fr .84fr .84fr;gap:6px}
.plan-presets button{font-size:14px;padding-inline:4px}
.island-plan button:enabled:hover{color:#173b34;background:#ddeee0}
.plan-list{display:grid;gap:7px;margin:15px 0}
.plan-topic{
  display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;
  border:1px solid #d4dfd3;border-radius:11px;background:white;padding:10px;cursor:pointer
}
.plan-topic input{width:21px;height:21px;margin:0}
.plan-topic b,.plan-topic small{display:block}
.plan-topic small{font-size:13px;color:#41615c;margin-top:1px}
.plan-topic:has(:checked){background:#e9f5e9;border-color:#418979}
.plan-topic[data-space]:has(:checked){background:#e9f1f7;border-color:#4e7b98}
.plan-topic[data-space] input{accent-color:#285c7f}
.plan-min{font-size:14px;font-weight:730;white-space:nowrap}
.island-plan .plan-explain{font-size:13px;color:#49655c;line-height:1.65}
.island-plan footer{background:#eef4e9;box-shadow:0 -4px 15px #15352c0e;border-top:1px solid #c1d3c5}
.plan-status>div:first-child{display:flex;align-items:center;justify-content:space-between}
.plan-status strong{font-size:17px}
.plan-status span{font-size:14px;font-weight:690;color:#14594d}
.plan-status .plan-meter{height:6px;background:#cdddcf;border-radius:20px;margin:7px 0}
.plan-meter i{display:block;height:100%;background:#116453;border-radius:20px}
.plan-status[data-over] span{color:#934313}
.plan-status[data-over] i{background:#ba5923}
.plan-status p{font-size:14px;line-height:1.45}
.plan-keys{display:grid;grid-template-columns:minmax(0,.95fr) minmax(0,1.25fr);gap:8px;margin-top:9px}
.island-plan button[data-start]{color:white;background:#154c42;border-color:#154c42}
.island-plan button[data-start]:enabled:hover{background:#0d362f;color:white}
@media(max-width:365px),(max-height:610px){
  #city-scene .island-plan{width:calc(100dvw - 12px);height:calc(100dvh - 12px);border-radius:12px}
  .island-plan header,.island-plan footer{padding:5px 9px}
  .island-plan .plan-body{padding:8px 9px}
  .island-plan button{font-size:13px;padding:5px}
  .island-plan .plan-topic{padding:8px;gap:7px}
  .plan-status p{font-size:13px}
}
@media(min-width:550px) and (max-height:510px){
  #city-scene .island-plan[open]{display:grid;grid-template-columns:1fr minmax(219px,37%);grid-template-rows:auto minmax(0,1fr)}
  .island-plan header{grid-column:1/-1}
  .island-plan footer{display:flex;flex-direction:column;justify-content:center;border:none;border-left:1px solid #bfd1c2}
  .island-plan .plan-keys{display:flex;flex-direction:column-reverse;gap:6px}
  .island-plan .plan-body{padding-top:5px}
  .island-plan .plan-status strong{font-size:15px}
}
`;
