// In-scene field notebook. Keep only small, per-page work in progress.
// A close, navigation or late import can never submit a turn or a stamp.
import {complete,learned} from '../learning-record.js';
import {courtyard} from './field-art.js';
import {begin as prints} from './field-prints.js';
import {profiles} from './field-shelf.js';
import {notes} from './field-sources.js';
import style from './field.css';

const work=new Map(),pending=new Map(),attempts=new Map();
const games=new Map([['camp-day','cadet'],['camp-command','tokens']]);
const icon='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="16" cy="16" r="13"/><path d="M16 1v5m0 20v5M1 16h5m20 0h5M22 9l-3 10-10 4 4-10Z"/><path fill="currentColor" d="M22 9l-3 10-6-6Z"/></svg>';
function load(name){
  if(!pending.has(name)){
    const count=attempts.get(name)||0;
    const src=new URL('./'+name+'.min.js?v=1'+(count?'&retry='+count:''),import.meta.url);
    pending.set(name,import(src.href).catch(e=>{
      pending.delete(name);
      attempts.set(name,count+1);
      throw e;
    }));
  }
  return pending.get(name);
}

export function open(origin,ui,labels,close,place,goal,shift){
  const desk=labels.fieldDesks.find(d=>d.place===place);
  const {seals,zone}=desk,many=seals.length>1;
  const btn=ui.button;
  let key='',active,help=false,epoch=0,live=true;
  const view=ui.room({id:'field-room',title:zone,theme:style,origin,mark:icon,closeLabel:'回原處',act,
    stop(){live=false;screen.removeEventListener('change',size);leave();close();}});
  const label=view.q('header h2').lastChild;
  const screen=matchMedia('(max-width:720px) and (orientation:portrait)');
  const size=()=>view.dialog.style.setProperty('--challenge-height',screen.matches?'750px':'606px');
  screen.addEventListener('change',size);
  size();
  const header=text=>{label.textContent=text;view.dialog.setAttribute('aria-label',text);};
  function leave(){
    ++epoch;
    active?.dispose?.();
    active=null;help=false;
  }
  function show(page,step,body,actions,keep=false){
    if(!live)return;
    view.draw({page,step,body,actions,keep});
  }
  function menu(){
    leave();
    key='';
    header(zone);
    view.dialog.dataset.desk=place;
    const tasks=['核對身分、領裝備、跟節奏','熱源感測和預測攔截點','分辨真假訊號，守住天空'];
    const list=seals.map((s,i)=>btn('visit',`<span class="serial">${learned(s.id)?'✓':'0'+(i+1)}</span><span>${s.name}<small>${tasks[i]}</small></span>
      <span class="chevron" aria-hidden="true">›</span>`,`class="route" data-value="${s.id}"`)).join('');
    show('gate','中庭',`<section class="sheet gate"><figure class="print">${courtyard()}<figcaption>中庭體驗站 · 可從任何一站開始</figcaption></figure>
       <div class="console">${list}</div></section>`,shift?
        '<span class="note">島上情境練習</span><span class="push"></span>'+btn('duty',shift.label,'class="main"'):
        '<span class="note">選一站試試。遊戲數值皆為虛構。</span>');
  }
  function draw({page,step,art,body,note='',bar='',keep=false}){
    const actions=(many?btn('menu','中庭'):'')+btn('sources','資料')+'<span class="push"></span>'+bar;
    show(page,step,`<section class="sheet ${page}">
      <div class="scene">${art}${note?`<small class="kind">${note}</small>`:''}</div>
      <div class="console">${body}</div></section>`,actions,keep);
  }
  function references(){
    help=true;
    active?.suspend?.();
    const copy=[],links=[];
    for(const [name,info] of notes[key]){
      if(info.startsWith('https://')){
        links.push(`<a href="${info.replaceAll('&','&amp;')}" target="_blank" rel="noopener noreferrer">${name} ↗</a>`);
      }else copy.push(`<article><h4>${name}</h4><p>${info}</p></article>`);
    }
    show('sources',links.length?'參照':'規則',`<section class="sources"><div>${profiles(key)}${copy.join('')}</div><div>
      <h4>${links.length?'公開參照 · 另開分頁':'原創遊戲'}</h4>${links.join('')}
      <p class="quiet">插圖為知識島嶼原創示意。${links.length?'外部頁面各有其授權。':'三角、圓和菱形是遊戲圖符。'}</p></div></section>`,
      btn('resume','繼續體驗','class="main"'));
  }
  async function visit(id){
    const item=seals.find(s=>s.id===id);
    if(!item)return;
    leave();
    key=item.id;
    header(item.name);
    view.dialog.dataset.desk=key;
    const serial=epoch,game=games.get(key);
    let begin=prints;
    if(game){
      show('loading','準備中','<p role="status">正在準備'+item.name+'…</p>',btn('menu','回中庭'));
      try{
        const mod=await load(game);
        if(!live||epoch!==serial)return;
        begin=mod.begin;
        if(!view.q('#'+game+'-style')){
          const sheet=document.createElement('style');
          sheet.id=game+'-style';sheet.textContent=mod.styles;
          view.root.prepend(sheet);
        }
      }catch{
        if(!live||epoch!==serial)return;
        show('unavailable','等待連線','<p role="alert">這一站沒有載入。可以再試，或先看其他展項。</p>',
          btn('menu','回中庭')+btn('retry-load','重試','class="main"'));
        return;
      }
    }
    // Save only plain values. No old timers, elements or Three objects.
    if(!work.has(key))work.set(key,{});
    const data=work.get(key);
    const award=()=>{
      if(!live||help||epoch!==serial)return;
      complete(item.id,true);
      work.delete(item.id);
    };
    active=begin(key,data,{btn,draw,award,view});
    active.render();
  }
  function act(action,value,b){
    if(action==='resume'&&help){
      help=false;active.render();return;
    }
    if(!live||help)return;
    if(action==='duty'&&!key&&shift){view.dispose();shift.start();return;}
    if(action==='menu'&&many)return menu();
    if(action==='visit'&&!key)return visit(value);
    if(action==='retry-load')return visit(key);
    if(action==='sources'&&active)return references();
    if(action==='reset'&&active)return visit(key);
    active?.act(action,value,b);
  }
  if(goal&&seals.some(s=>s.id===goal))visit(goal);
  else if(many)menu();
  else visit(seals[0].id);
  return view;
}
