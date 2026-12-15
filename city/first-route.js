const stops=[
  ['physics','物理實驗樓',3],
  ['museum','博物館',2],
  ['power-hall','電力教學站',3]
];
const key='knowledge-island:first-route:visited';

export function firstRoute(after,visit,slot){
  const map=new Map(Array.from(document.querySelectorAll('#city-map-content [data-place-id]'),el=>[el.dataset.placeId,el]));
  const nav=document.createElement('nav');
  nav.className='first-route';
  nav.setAttribute('aria-label','知識島嶼新手路線');
  const title=document.createElement('strong'),status=document.createElement('span');
  title.textContent='第一次逛知識島嶼？';
  status.setAttribute('role','status');
  nav.append(title,status);
  const links=stops.map(([id,name,minutes],i)=>{
    const link=document.createElement('a');
    link.href='knowledge-city.html?place='+(id==='physics'?'physics-lab':id);
    const label=(i+1)+'．'+name,estimate=' 約'+minutes+'分鐘';
    if(slot){
      const time=document.createElement('small');
      time.textContent=estimate;
      link.append(label,time);
    }else link.textContent=label+estimate;
    if(visit)link.addEventListener('click',e=>{
      if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.button!==0)return;
      e.preventDefault();
      visit(id,true);
    });
    nav.append(link);
    map.get(id)?.prepend('推薦 '+(i+1)+' · ');
    return link;
  });
  if(slot)slot.replaceChildren(nav);else after.after(nav);
  const seen=new Set();
  function update(){
    const next=stops.findIndex(([id])=>!seen.has(id));
    status.textContent=next<0?'三站都逛過了':(next===0?'先到':'下一站：')+stops[next][1];
    links.forEach((link,i)=>link.classList.toggle('is-next',i===next));
    for(const [id,button] of map){
      if(seen.has(id)&&!button.dataset.visited){
        button.dataset.visited='true';
        button.append(' ✓ 已訪');
      }
    }
  }
  function restore(){
    try{for(const id of JSON.parse(sessionStorage.getItem(key)||'[]'))seen.add(id);}catch{}
    update();
  }
  restore();
  window.addEventListener('pageshow',restore);
  return id=>{
    if(!map.has(id)||seen.has(id))return;
    seen.add(id);
    try{sessionStorage.setItem(key,JSON.stringify([...seen]));}catch{}
    update();
  };
}
