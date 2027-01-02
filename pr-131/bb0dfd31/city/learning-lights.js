// Read-only projection of existing passport marks. Visits and class plans
// never light a lamp. A launch building has three separately earned circuits.
import {learned} from './learning-record.js';
import {actions,stops} from './first-route.js?v=island-streets-1';
import {firstGoals,ground,orbit} from './passport-targets.js';
import {moonSeals,fireSeals,civicSeals,sportSeals,coastSeals,pilotSeals,skiSeal,droneSeal,driveSeal,twinkleSeal,waferSeal,recallSeal,fieldDesks} from './challenge-labels.js?v=1';

const seals=rows=>rows.map(s=>[s.id,s.name]);
const sets=[
  ...stops.map(([id,name])=>[id,name,[[actions[id],firstGoals.get(actions[id])],
    ...seals(id===recallSeal.place?[recallSeal]:[])]]),
  ['spaceport','太空中心',ground],
  ['spaceport','太空站',orbit],
  ...[moonSeals,fireSeals,civicSeals,sportSeals].map(rows=>[rows[0].place,rows[0].zone,seals(rows)]),
  [coastSeals[0].place,'棧橋運動',seals(coastSeals)],
  [pilotSeals[0].place,pilotSeals[0].zone,seals(pilotSeals)],
  [skiSeal.place,skiSeal.zone,seals([skiSeal])],
  [droneSeal.place,droneSeal.zone,seals([droneSeal])],
  [driveSeal.place,driveSeal.zone,seals([driveSeal])],
  [twinkleSeal.place,twinkleSeal.zone,seals([twinkleSeal])],
  [waferSeal.place,waferSeal.zone,seals([waferSeal])],
  ...fieldDesks.map(d=>[d.place,d.zone,seals(d.seals)])
];
const levels=['暗','進行中','亮'];
const state=(n,total)=>n===total?2:n?1:0;
export function lightPlan(has=learned){
  const buildings=new Map(),circuits=[];
  for(const [place,name,tasks] of sets){
    const flags=tasks.map(([id])=>has(id));
    const done=flags.filter(Boolean).length;
    const part={place,name,tasks,flags,done,total:flags.length,level:state(done,flags.length),
      next:tasks[flags.indexOf(false)]?.[1]};
    circuits.push(part);
    if(!buildings.has(place))buildings.set(place,{parts:[],flags:[]});
    const group=buildings.get(place);
    group.parts.push(part);
    group.flags.push(...flags);
  }
  for(const group of buildings.values()){
    const {parts,flags}=group;
    group.level=state(flags.filter(Boolean).length,flags.length);
    // Extra practice has separate lamps. Keep the original fire, airport
    // and pier routes lit on passports that already completed them.
    if([driveSeal.place,pilotSeals[0].place,coastSeals[0].place].includes(parts[0].place)&&parts[0].level===2)group.level=2;
    group.label=levels[group.level];
    group.progress=parts.length===1?parts[0].done+' / '+parts[0].total:
      parts.filter(p=>p.level===2).length+' / '+parts.length+' 區';
  }
  return {buildings,circuits,lit:circuits.filter(t=>t.level===2).length};
}
export let lights=lightPlan(),edition=0;
globalThis.addEventListener?.('island-learned',()=>{
  lights=lightPlan();
  edition++;
});

export function lightDirectory(content){
  if(!content||document.getElementById('learning-lights'))return;
  const box=document.createElement('details');
  box.id='learning-lights';
  const title=document.createElement('summary');
  const note=document.createElement('p');
  note.textContent='每完成一項護照任務，入口就亮一格。整排全亮算一區。消防駕駛、航空和港灣原理展是加練，不影響原來的亮燈。太空站和月面從太空中心出發。';
  const list=document.createElement('div');
  box.append(title,note,list);
  const buttons=new Map();
  for(const el of content.querySelectorAll('button[data-place-id]')){
    const key=el.dataset.placeId;
    if(!lights.buildings.has(key))continue;
    if(!buttons.has(key))buttons.set(key,[]);
    buttons.get(key).push(el);
  }
  const rows=lights.circuits.map(({place,name})=>{
    const row=document.createElement('button');
    row.type='button';
    const head=document.createElement('b'),value=document.createElement('span'),hint=document.createElement('small');
    head.textContent=name;
    row.append(head,value,hint);
    row.addEventListener('click',()=>buttons.get(place)[0].click());
    list.append(row);
    return {row,value,hint};
  });
  function update(){
    const {circuits,lit,buildings}=lights;
    title.textContent='街區燈號　已亮 '+lit+' / '+circuits.length+' 區';
    for(const [key,entries] of buttons){
      const group=buildings.get(key);
      for(const button of entries){
        button.dataset.lamp=group.level;
        button.setAttribute('aria-description','入口燈'+group.label+'，'+group.progress);
      }
    }
    rows.forEach(({row,value,hint},i)=>{
      const {level,done,total,next}=circuits[i];
      row.dataset.lamp=level;
      value.textContent=done+' / '+total;
      hint.textContent=next?'下一項 · '+next:'已點亮 · 可重遊';
    });
  }
  update();
  window.addEventListener('island-learned',update);
  // On phones the drawer sits below the canvas. A rotation can otherwise
  // put the entire opened list below the fold. Keep the drawer in view,
  // retaining its own scroll position and the caller's focus.
  const drawer=content.closest('#city-map');
  function fit(){
    if(!box.open||drawer.hidden||!matchMedia('(max-width:700px),(max-height:500px)').matches)return;
    if(innerHeight<501){
      const first=box.getBoundingClientRect().top;
      const header=drawer.querySelector('header').getBoundingClientRect().bottom;
      if(first>header+2)drawer.scrollTop+=first-header-2;
    }
    const r=drawer.getBoundingClientRect();
    if(r.top<0||r.bottom>innerHeight)drawer.scrollIntoView({block:'nearest',behavior:'instant'});
  }
  box.addEventListener('toggle',fit);
  window.addEventListener('resize',fit);
  content.before(box);
}
