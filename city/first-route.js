import {learned} from './learning-record.js';
export const actions={physics:'electron-slits',museum:'city-museum-ribbon','power-hall':'city-power-five-stations'};
export const stops=[
  ['physics','物理實驗樓',3,'逐顆發射電子，比較三種落點'],
  ['museum','博物館',2,'沿扭轉帶的一條邊走'],
  ['power-hall','電力教學站',3,'跟著五站點亮燈具']
];
// Current-page UI choice only. All progress still comes from learning-record.
let trip=null;
export const routeChoice=()=>trip;
export const routeStops=()=>trip?.front||stops;
export function setTrip(plan){
  trip=plan;
  window.dispatchEvent(new Event('island-itinerary'));
}
const key='knowledge-island:first-route:visited';

export function firstRoute(after,visit,slot){
  const map=new Map();
  for(const button of document.querySelectorAll('#city-map-content [data-place-id]')){
    const id=button.dataset.placeId;
    if(!map.has(id))map.set(id,[]);
    map.get(id).push(button);
  }
  const cards=document.querySelectorAll('.hall-card[data-go]');
  const nav=document.createElement('nav');
  nav.className='first-route';
  nav.setAttribute('aria-label','知識島嶼新手路線');
  const title=document.createElement('strong'),status=document.createElement('span');
  title.textContent=slot?'新手三站 · 不用先備':'第一次逛知識島嶼？三站入門，不用先備。';
  status.setAttribute('role','status');
  nav.append(title,status);
  const links=stops.map(([id,name,minutes,goal],i)=>{
    const link=document.createElement('a');
    link.href='knowledge-city.html?place='+(id==='physics'?'physics-lab':id);
    const label=(i+1)+'．'+name,estimate=' 約'+minutes+'分鐘';
    if(slot){
      const time=document.createElement('small');
      time.textContent=estimate+' · '+goal;
      link.append(label,time);
    }else link.textContent=label+estimate+' · '+goal;
    if(visit)link.addEventListener('click',e=>{
      if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.button!==0)return;
      e.preventDefault();
      visit(id,true);
    });
    nav.append(link);
    for(const button of map.get(id)||[])button.prepend('推薦 '+(i+1)+' · ');
    return link;
  });
  if(slot)slot.replaceChildren(nav);else after.after(nav);
  const seen=new Set();
  function update(){
    const order=slot?routeStops():stops;
    const pending=order.find(([id])=>slot?!learned(actions[id]):!seen.has(id));
    const next=stops.indexOf(pending);
    status.textContent=next<0?(slot?'三項都完成了':'三站都抵達過了'):
      (slot?'下一項 · ':next===0?'先到':'下一站 · ')+stops[next][1];
    if(slot){
      const info=trip?.status();
      const start=document.querySelector('.island-intro [data-itinerary]');
      const entry=document.querySelector('#city-map [data-itinerary]');
      if(start)start.textContent=info?'看行程':'排行程';
      if(entry)entry.textContent=info?info.entry:'排行程 · 依主題算時間';
      if(info){
        title.textContent='行程 '+info.done+' / '+info.total;
        status.textContent=info.next?'下一項 · '+info.next:'已完成自選行程';
      }else title.textContent='新手三站 · 不用先備';
    }
    links.forEach((link,i)=>{
      link.classList.toggle('is-next',i===next);
      const [id,,minutes,goal]=stops[i];
      if(slot){
        const done=learned(actions[id]);
        link.toggleAttribute('data-learned',done);
        link.querySelector('small').textContent=(done?'✓ 已完成':seen.has(id)?'已抵達':'約'+minutes+'分鐘')+' · '+goal;
        if(seen.has(id))link.dataset.visited='true';
      }else if(seen.has(id)&&!link.dataset.visited){
        link.dataset.visited='true';link.append(' ✓ 已抵達');
      }
    });
    for(const card of cards){
      if(!seen.has(card.dataset.go)||card.dataset.visited)continue;
      card.dataset.visited='true';
      card.querySelector('div > span')?.append(' · 已抵達');
    }
    for(const [id,buttons] of map){
      if(!seen.has(id))continue;
      for(const button of buttons){
        if(button.dataset.visited)continue;
        button.dataset.visited='true';
        button.append(' ✓ 已抵達');
      }
    }
  }
  function restore(){
    try{for(const id of JSON.parse(sessionStorage.getItem(key)||'[]'))seen.add(id==='old-taichung-station'?'island-station':id);}catch{}
    update();
  }
  restore();
  window.addEventListener('pageshow',restore);
  if(slot){
    window.addEventListener('island-learned',update);
    window.addEventListener('island-itinerary',update);
  }
  return id=>{
    if(!map.has(id)||seen.has(id))return;
    seen.add(id);
    try{sessionStorage.setItem(key,JSON.stringify([...seen]));}catch{}
    update();
  };
}
