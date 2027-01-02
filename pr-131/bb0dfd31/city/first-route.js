import {learned} from './learning-record.js';
export const actions={physics:'electron-slits',museum:'city-museum-ribbon','power-hall':'city-power-five-stations'};
export const stops=[
  ['physics','物理實驗樓',3,'逐顆發射電子'],
  ['museum','博物館',2,'沿《迴帶》找邊'],
  ['power-hall','電力教學站',3,'走五站點亮燈']
];
// Current-page UI choice only. All progress still comes from learning-record.
let trip=null;
export const routeChoice=()=>trip;
// Put the guide away independently of both this visit's itinerary and
// the existing three measurements. Never infer a stop from a URL or GPS.
const preference='knowledge-island:plaza-guide';
let free=false;
try{free=localStorage.getItem(preference)==='off';}catch{}
export const freeWalk=()=>!trip&&free;
export const routeStops=()=>trip?.front||(free?[]:stops);
export const nextInPlaza=()=>stops.find(([id])=>!learned(actions[id]));
// The inset and the street strip share the same unfinished activity.
// Only replace general directions at the shared plaza fork. Leave local
// activities, transit, custom plans and unguided walks to their own signs.
export const firstPending=()=>routeStops().find(([key])=>!learned(actions[key]));
export function plazaDirection(s){
  if(s.inRoom||s.door||s.district||s.elevation||s.guiding||trip||
     (s.centerWay!=='plaza'&&s.centerWay!=='plaza-exit'))return '';
  const id=firstPending()?.[0];
  if(id==='power-hall')return s.centerWay==='plaza-exit'?
    '沿學校西側往南，到商場轉向電力教學站。':'去電力教學站，先走到學校西側。';
  if(id==='museum'&&s.centerWay==='plaza')return '博物館在美術館東側，進館看《迴帶》。';
  return '';
}
export function setFreeWalk(value){
  if(trip||free===value)return;
  free=value;
  try{localStorage.setItem(preference,free?'off':'on');}catch{}
  window.dispatchEvent(new Event('island-itinerary'));
}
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
  const control=slot&&document.createElement('button');
  const mapControl=slot&&document.querySelector('#city-map [data-first-guide]');
  title.textContent=slot?'新手三站':'第一次逛知識島嶼？三站入門，不用先備。';
  status.setAttribute('role','status');
  if(control){
    control.type='button';control.dataset.firstGuide='';
    const row=document.createElement('header');
    row.append(title,status,control);
    nav.append(row);
  }else nav.append(title,status);
  const links=stops.map(([id,name,minutes,goal],i)=>{
    const link=document.createElement('a');
    link.href='knowledge-city.html?place='+(id==='physics'?'physics-lab':id);
    const label=(i+1)+'．'+name,estimate=' 約'+minutes+'分鐘';
    if(slot){
      // update() supplies both the initial duration and later visit state.
      link.append(label,document.createElement('small'));
    }else link.textContent=label+estimate+' · '+goal;
    if(visit)link.addEventListener('click',e=>{
      if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.button!==0)return;
      e.preventDefault();
      if(slot)setFreeWalk(false);
      visit(id,true);
    });
    nav.append(link);
    for(const button of map.get(id)||[])button.prepend('推薦 '+(i+1)+' · ');
    return link;
  });
  if(slot)slot.replaceChildren(nav);else after.after(nav);
  const seen=new Set();
  function update(){
    const pending=slot?(trip?trip.front.find(([id])=>!learned(actions[id])):nextInPlaza()):
      stops.find(([id])=>!seen.has(id));
    const next=stops.indexOf(pending);
    status.textContent=next<0?(slot?'三項都完成了':'三站都抵達過了'):
      (slot?(freeWalk()?'續走 · ':'下一站 · '):next===0?'先到':'下一站 · ')+stops[next][1];
    if(slot){
      const info=trip?.status();
      const start=document.querySelector('.island-intro [data-itinerary]');
      const entry=document.querySelector('#city-map [data-itinerary]');
      if(start)start.textContent=info?'看行程':'排行程';
      if(entry)entry.textContent=info?info.entry:'排行程 · 依主題算時間';
      if(info){
        title.textContent='行程 '+info.done+' / '+info.total;
        status.textContent=info.next?'下一項 · '+info.next:'已完成自選行程';
      }else title.textContent='新手三站';
      const done=!nextInPlaza();
      for(const button of [control,mapControl]){
        if(!button)continue;
        button.hidden=!!info&&(!done||button===control);
        button.toggleAttribute('data-plaza-recall',done);
        const label=done?'回想三站':free?'續走主線':'先自由逛';
        button.textContent=button===mapControl&&!done&&!free?'收起主線':label;
        button.title=done?'回想在廣場三站做過的事':free?'從下一個未完成的地方繼續':'收起提示，保留進度';
        if(done)button.setAttribute('aria-haspopup','dialog');
        else button.removeAttribute('aria-haspopup');
      }
    }
    links.forEach((link,i)=>{
      link.classList.toggle('is-next',i===next&&(!slot||!freeWalk()));
      const [id,,minutes,goal]=stops[i];
      if(slot){
        const done=learned(actions[id]);
        link.toggleAttribute('data-learned',done);
        link.querySelector('small').textContent=(done?'✓ 已完成':seen.has(id)?'已抵達':'約'+minutes+'分鐘')+'\n '+goal;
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
