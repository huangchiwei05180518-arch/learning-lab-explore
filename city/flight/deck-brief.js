import {sequence,labels,shortName,drawDeckMap} from './deck-screen.js';
import {deckPath,deckPlan} from './deck-route.js';
import {measured,readings} from './mission-log.js';

// These are the relations already used by station-physics.js, with the
// same units and assumptions as their controls. They do not run a test.
const relations={
  hatch:'艙蓋合力（N）＝ 壓差（Pa）× 面積（m²）',
  air:'每日累積 ＝ 呼出量超過移除量的部分。每人每日暫按 1 kg 計。',
  microgravity:'球相對盒子的加速度 ＝ 球的加速度 − 盒子的加速度',
  power:'發電功率 ＝ 8 kW × cos（偏角）',
  observation:'cos（地心角）＝ 6,371 ÷（6,371 ＋ 高度）　長度用 km'
};
// Only the last note for each instrument is retained in the current page.
// No changes to visit, passport or experiment state when browsing a plan.
const notes=new Map();

export function brief(root,{x,z,active,goal,walking,choose,close}){
  const add=(parent,type,text,cls='')=>{
    const el=document.createElement(type);
    el.textContent=text;
    if(cls)el.className=cls;
    parent.append(el);
    return el;
  };
  const dialog=add(root,'dialog','','deck-brief');
  dialog.setAttribute('aria-label','艙內任務板');
  const head=add(dialog,'header','');
  add(head,'strong','艙內任務板');
  const done=sequence.filter(measured);
  add(head,'span',done.length+' / '+sequence.length+' 已測');
  const back=add(head,'button','關閉');
  const body=add(dialog,'div','','db-body');
  const front=add(body,'div','','db-stops');
  const map=add(front,'canvas','');
  map.width=256;map.height=484;map.setAttribute('aria-hidden','true');
  const list=add(front,'div','','db-list');
  list.setAttribute('role','group');
  list.setAttribute('aria-label','檢查設備與讀值');
  const info=add(body,'div','','db-info');
  const where=add(info,'strong','','db-where');
  const rule=add(info,'p','','db-rule');
  const log=add(info,'div','','db-log');
  log.setAttribute('aria-live','polite');
  const label=add(info,'label','');
  const field=add(label,'input','');
  field.placeholder='寫備忘，重新整理會清除';
  field.type='text';field.maxLength=64;field.autocomplete='off';
  const go=add(info,'button','','db-go');
  let selected;
  const keys=sequence.map((id,i)=>{
    const key=add(list,'button','');
    key.dataset.point=id;
    const count=readings(id).length;
    add(key,'span',String(i+1));
    add(key,'strong',labels[id]);
    const status=add(key,'small',count?'✓ '+count+' 組':'未測');
    key.toggleAttribute('data-done',!!count);
    key.setAttribute('aria-label',labels[id]+'，'+(count?'已測 '+count+' 組':status.textContent));
    key.onclick=()=>display(id);
    return key;
  });
  function display(id){
    selected=id;
    const here=!walking||id===active;
    const data=readings(id);
    for(const b of keys)b.setAttribute('aria-pressed',String(b.dataset.point===id));
    const ctx=map.getContext('2d');
    if(ctx)drawDeckMap(ctx,{x,z,goal:id,done},2);
    const route=[[x,z],...deckPath(deckPlan,x,z,id)];
    let metres=0;
    for(let i=1;i<route.length;i++){
      metres+=Math.hypot(route[i][0]-route[i-1][0],route[i][1]-route[i-1][1]);
    }
    const distance=!walking?'文字備援':here?'就近操作':metres.toFixed(1)+' m · 約 '+Math.ceil(metres/2.2)+' 秒';
    where.textContent=shortName[id]+'　'+distance;
    rule.textContent=relations[id];
    log.replaceChildren();
    if(!data.length)add(log,'p','還沒有讀值。先量一次，再改一項設定比較。');
    for(const [i,{setup,summary}] of data.reverse().entries()){
      const row=add(log,'p','');
      add(row,'b',i===0?'最近':'上次');
      row.append(' '+setup,document.createElement('br'),summary);
    }
    log.scrollTop=0;
    field.setAttribute('aria-label',labels[id]+'備忘，重新整理會清除');
    field.value=notes.get(id)??'';
    go.textContent=here?'操作'+labels[id]:data.length?'再去'+labels[id]:'引導至'+labels[id];
    dialog.dataset.point=id;
  }
  field.oninput=()=>notes.set(selected,field.value);
  function dismiss(next){
    if(!dialog.isConnected)return;
    dialog.close();
    dialog.remove();
    close();
    if(next)choose(next);
  }
  go.onclick=()=>dismiss(selected);
  back.onclick=()=>dismiss();
  dialog.oncancel=e=>{e.preventDefault();dismiss();};
  dialog.onkeydown=e=>{
    if(e.key==='Escape'){e.preventDefault();dismiss();}
    e.stopPropagation();
  };
  display(goal||active);
  dialog.showModal();
  back.focus({preventScroll:true});
  return ()=>{dialog.close();dialog.remove();};
}
