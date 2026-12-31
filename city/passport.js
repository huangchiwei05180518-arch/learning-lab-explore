import {diagrams} from '../diagram-entry.js?v=1';
import {firstGoals,ground,orbit} from './passport-targets.js';
import {actions,stops} from './first-route.js?v=island-streets-1';
import {passportSeals as challenges,plazaSeal,twinkleSeal,waferSeal,recallSeal,fieldDesks} from './challenge-labels.js?v=1';
import {waferStationById} from './architecture/wafer-plan.js';
import {learned,newestMarks} from './learning-record.js';
import {recommend} from './review-clock.js';
import {errands} from './errands.js';
import {plazaStart,doors,outsideDoor} from './places.js?v=island-streets-1';
import {spaceCentre,gridHall} from './architecture/sites.js';
import {stops as portStops} from './architecture/port-plan.js';
import {deckPath,deckPlan} from './flight/deck-route.js';

// These are links to measured actions, not another copy of the lessons.
// Never import an exhibit, flight geometry or the search index to show stamps.
const regions=['新手路線','太空中心','太空站'];
const symbols={
  star:'M22 1L26 16L42 21L26 26L22 43L18 26L2 21L18 16ZM35 2L37 7L42 9L37 11L35 16L33 11L28 9L33 7Z',
  camera:'M3 14Q3 10 7 10H13L16 5H28L31 10H37Q41 10 41 14V34Q41 38 37 38H7Q3 38 3 34ZM12 23A10 10 0 1 0 32 23A10 10 0 1 0 12 23ZM16 23A6 6 0 1 1 28 23A6 6 0 1 1 16 23ZM33 14H37V17H33Z',
  plane:'M22 2Q25 2 25 13V16L41 26V30L25 24V34L31 39V42L22 39L13 42V39L19 34V24L3 30V26L19 16V13Q19 2 22 2Z',
  badge:'M22 2L39 9V22Q39 34 22 42Q5 34 5 22V9ZM22 10L19 17L11 18L17 24L16 32L22 28L29 32L27 24L33 18L25 17Z',
  shoe:'M8 13L17 4L21 12L27 17L24 20L26 22L29 19L33 22L30 25L32 27L35 24Q43 26 41 32H21L11 24ZM3 17L7 15L10 26L21 34H41Q41 38 37 38H20L4 27ZM2 32H11V35H2Z',
  trail:'M8 4a5 5 0 1 1-.1 0M15 7H30Q43 7 43 16Q43 24 32 24H29V20H32Q39 20 39 16Q39 11 30 11H15ZM22 17a5 5 0 1 1-.1 0M15 24H11Q5 24 5 29Q5 34 12 34H29V38H12Q1 38 1 29Q1 20 11 20H15ZM36 31a5 5 0 1 1-.1 0',
  slits:'M7 4H11V13H7ZM7 18H11V26H7ZM7 31H11V40H7ZM16 4H21V13H16ZM16 18H21V26H16ZM16 31H21V40H16ZM27 16a3 3 0 1 0 .1 0M36 10a3 3 0 1 0 .1 0M33 25a4 4 0 1 0 .1 0',
  loop:'M3 23C4 8 15 8 22 17C33 5 42 13 41 24Q39 42 22 29Q8 41 3 23ZM10 22Q13 29 18 22Q12 15 10 22ZM26 22Q33 29 34 22Q31 15 26 22Z',
  lamp:'M15 30C14 25 8 23 8 16A14 14 0 1 1 36 16C36 23 30 25 29 30ZM15 33H29V37H15ZM18 39H26V42H18Z',
  cloud:'M10 27A8 8 0 0 1 10 11C15 0 28 2 31 13C43 12 46 27 34 27ZM8 31H37V34H8ZM4 37H27V40H4Z',
  rocket:'M22 2Q32 10 29 26L35 35L26 32H18L9 35L15 26Q12 10 22 2ZM22 12A4 4 0 1 0 22.1 12ZM19 35H25L22 42Z',
  orbit:'M4 29Q6 14 29 8Q48 5 39 20Q32 33 16 36Q2 39 4 29ZM9 28Q8 34 20 30Q35 24 36 14Q33 10 21 16Q10 21 9 28ZM22 13A9 9 0 1 0 22.1 13ZM34 5A5 5 0 1 0 34.1 5Z',
  radio:'M6 12L32 32Q10 41 6 12ZM21 16L31 10L34 13L24 19ZM16 30H22L26 39H10ZM29 4Q41 6 41 18H37Q37 9 29 8Z',
  window:'M13 3H31L41 14V31L31 41H13L3 31V14ZM22 9A13 13 0 1 0 22.1 9ZM9 25Q22 17 35 25L31 33H13Z',
  flame:'M21 2C22 15 10 14 13 24L7 19Q2 37 22 42Q46 33 32 14L30 21ZM22 23Q12 35 22 39Q30 35 22 23Z',
  legs:'M16 4H28V26H16ZM16 21L5 36H12L18 25ZM27 21L39 36H32L25 25ZM3 37H15V41H3ZM29 37H41V41H29Z',
  gauge:'M22 3A19 19 0 1 0 22.1 3ZM22 8A14 14 0 1 0 22.1 8ZM19 21L32 11L25 25L19 26ZM14 30H30V33H14Z',
  filter:'M8 4H36V10H8ZM8 34H36V40H8ZM11 13H16V31H11ZM19 13H25V31H19ZM28 13H33V31H28Z',
  drop:'M4 3H20V40H4ZM7 6H17V37H7ZM24 3H40V40H24ZM27 6H37V37H27ZM12 26A4 4 0 1 0 12.1 26ZM32 11A4 4 0 1 0 32.1 11Z',
  panel:'M14 13H30V31H14ZM2 7H12V37H2ZM32 7H42V37H32ZM20 3H24V11H20ZM20 33H24V41H20Z',
  earth:'M3 34Q22 9 41 34L36 38Q22 20 8 38ZM14 3A7 7 0 1 0 14.1 3ZM31 4L33 9L38 11L33 13L31 18L29 13L24 11L29 9Z'
};
const concepts=[
  ...stops.map(([place,source],i)=>({
    id:actions[place],source,place,area:0,name:firstGoals.get(actions[place]),icon:['slits','loop','lamp'][i],
    point:place==='power-hall'?gridHall.world(...gridHall.entrances[place]):doors.find(d=>d.id===place).site.world(0,.24)
  })),
  ...ground.map(([id,name,source,stop,icon,needs],desk)=>({
    id,name,source,area:1,place:'spaceport',stop,icon,needs,desk:stop===0?desk:undefined,
    point:spaceCentre.world(...portStops[stop].slice(1))
  })),
  ...orbit.map(([id,name,source,icon])=>({id,name,source,area:2,icon,place:'spaceport'}))
];
const key='knowledge-island:wishes:1';
const wishes=new Set();
function stored(){
  try{
    wishes.clear();
    const ids=JSON.parse(localStorage.getItem(key)||'[]');
    for(const item of concepts)if(ids.includes(item.id))wishes.add(item.id);
    return true;
  }catch{return false;}
}
let persistent=stored();

function distance(goal,pose,deck){
  if(deck){
    if(goal.area!==2)return Infinity;
    let [x,z]=deck,length=0;
    for(const [a,b] of deckPath(deckPlan,x,z,goal.id)){
      length+=Math.hypot(a-x,b-z);x=a;z=b;
    }
    return length;
  }
  if(goal.area===2)return Infinity;
  if(goal.place===pose.room)return 0;
  const {x,z}=pose.room&&doors.some(d=>d.id===pose.room)?outsideDoor(pose.room):pose;
  return Math.hypot(x-goal.point[0],z-goal.point[1]);
}

function accessible(pose,deck,has){
  return concepts.filter(row=>(!row.needs||has(row.needs))&&Number.isFinite(distance(row,pose,deck)))
    .sort((a,b)=>distance(a,pose,deck)-distance(b,pose,deck));
}
export function nearby(pose,deck,has=learned){
  return accessible(pose,deck,has).filter(g=>!has(g.id)).slice(0,5);
}

function choose(row,{visitPlace,engine,afterLanding,expansion,state},station){
  if(station){
    station.dispatchEvent(new CustomEvent('island-priority',{detail:row.id}));
    return;
  }
  if(row.area!==1||!engine){visitPlace(row.place,true);return;}
  const opener=document.getElementById('building-use');
  const id=row.stop===0?'missionBoard':row.id;
  function operate(){
    if(opener.hidden||opener.dataset.equipment!==id)return;
    const panel=document.querySelector('.port-bench');
    if(!panel){expansion.openAtFixture(id,opener,row.desk);return;}
    // All three desks share the same control room and workbench.
    panel.querySelector('[data-kse="back"]')?.click();
    panel.querySelector('[data-desk="'+row.id+'"]')?.click();
    panel.querySelector('[data-kse="run"]')?.focus({preventScroll:true});
  }
  function walk(){
    return engine.toStation('spaceport',row.stop,()=>queueMicrotask(operate),true);
  }
  if(state.district==='spaceport'&&!state.arriving&&!state.roomUnavailable){
    expansion.closeMenu();
    if(!opener.hidden&&opener.dataset.equipment===id){operate();return;}
    if(walk())return;
  }
  visitPlace('spaceport',true);
  afterLanding(s=>{
    if(s.district==='spaceport'&&!s.roomUnavailable&&!s.arriving)walk();
  });
}

// Returning from a stamp only goes as far as the equipment. If we are
// already there, keep the view, focus the control and wait for a new action.
const gear={
  'sport-ski':'#play-ski','pilot-drone':'#play-drone',
  'pilot-crosswind':'#play-plane[data-at-plane]',
  'sport-carve':'#ride-board[data-at-track]', 'sport-vault':'#play-vault',
  'sport-cycle':'#ride-cycle[data-at-rack]', 'sport-rally':'#play-court[data-at-table]',
  'sport-shot':'#play-hoop[data-at-hoop]', 'sport-fence':'#play-fence[data-at-piste]'
};
function challengeDesk({place,id}){
  if(id===waferSeal.id&&learned(id))return [waferStationById.get('test').i,'studyWafer'];
  if(id==='fire-drive')return [2,'studyDrive'];
  if(place==='fire-station')return [0,'studyIntake'];
  if(place==='police-station')return [5,'studyTraffic'];
  if(place==='spaceport')return [portStops.length-2,'studyFlight'];
}
function revisit(goal,options){
  const {state:s,expansion}=options;
  if(goal===plazaSeal){followGoal(goal.id,options);return;}
  expansion.closeMenu();
  options.fitWalk?.();
  if(goal===recallSeal&&s.inRoom===goal.place){
    followGoal(goal.id,options);return;
  }
  const equipment=challengeDesk(goal)?.[1];
  const selector=gear[goal.id]||(equipment&&'#building-use[data-equipment="'+equipment+'"]');
  const control=selector&&document.querySelector(selector);
  if(control&&!control.hidden&&control.getClientRects().length&&(goal!==waferSeal||s.waferStation==='test')){
    control.focus({preventScroll:true});
    return;
  }
  // Use the normal walking route when standing at the relevant entrance.
  const indoor=goal.place==='sports'&&!['sport-carve','sport-vault'].includes(goal.id);
  const walk=fieldDesks.some(d=>d.seals.includes(goal))?s.district===goal.place:
    goal.place==='sports'?s.sports==='入口外'||(indoor&&s.sports==='1F · 大廳'):
    goal.place==='passenger-pier'?s.cycle==='pier':goal.id==='pilot-crosswind'?s.aircraft==='approach':s.district===goal.place;
  if(!walk||s.inspection||s.flying||s.roomUnavailable)options.visitPlace(goal.place,true);
  followGoal(goal.id,options);
}

// Preserve the normal boarding sequence for orbital goals. The station
// guide takes over after docking. A URL can never grant a measurement.
export function followGoal(id,options){
  const task=challenges.find(g=>g.id===id);
  if(task){
    if(task===plazaSeal){
      options.afterLanding(()=>options.openPlazaRecall?.());
      return;
    }
    if(task===recallSeal){
      options.afterLanding(s=>{
        if(s.inRoom===task.place&&!s.roomUnavailable&&!s.guiding)options.startRecall?.();
        else if(s.hall===task.place&&s.roomUnavailable)document.getElementById('near-action')?.focus();
      });
      return;
    }
    if(fieldDesks.some(d=>d.seals.includes(task))){
      options.afterLanding(s=>{
        if(s.district!==task.place||s.guiding||s.arriving)return;
        options.expansion.openField(task);
      });
      return;
    }
    if(task===twinkleSeal){
      options.afterLanding(s=>{
        if(s.district!==task.place||s.guiding||s.arriving)return;
        options.expansion.closeMenu();
        options.expansion.openStarMeter(document.getElementById('city-place-toggle'));
      });
      return;
    }
    if(task.id==='sport-ski'||task.id==='pilot-drone'){
      const field=task.id==='sport-ski'?'ski':'drone';
      options.afterLanding(s=>{
        if(!s[field]||s.guiding||s.arriving||s.roomUnavailable)return;
        options.expansion.closeMenu();
        document.querySelector(gear[task.id])?.focus({preventScroll:true});
      });
      return;
    }
    if(task.id==='pilot-crosswind'){
      options.afterLanding(s=>{
        if(!s.aircraft||s.guiding||s.arriving||s.roomUnavailable)return;
        options.expansion.closeMenu();
        if(s.aircraft==='stand')document.getElementById('play-plane')?.focus({preventScroll:true});
        else options.approachAircraft?.();
      });
      return;
    }
    if(task.id==='sport-cycle'){
      options.afterLanding(s=>{
        if(!s.cycle||s.guiding||s.arriving||s.roomUnavailable)return;
        options.expansion.closeMenu();
        options.approachCycle?.();
      });
      return;
    }
    if(task.place==='sports'){
      options.afterLanding(s=>{
        if(!s.sports||s.guiding||s.arriving||s.roomUnavailable)return;
        options.expansion.closeMenu();
        if(task.id==='sport-carve'||task.id==='sport-vault')options.approachSkate?.(task.id);
        else options.approachCourt?.(task.id==='sport-fence'?'fence':task.id==='sport-shot'?'basket':'serve');
      });
      return;
    }
    const desk=challengeDesk(task);
    if(!desk)return;
    const [stop,equipment]=desk;
    options.afterLanding(s=>{
      if(s.district!==task.place||s.guiding||s.arriving||s.roomUnavailable||!options.engine)return;
      options.expansion.closeMenu();
      options.engine.toStation(task.place,stop,()=>queueMicrotask(()=>{
        const go=document.getElementById('building-use');
        if(go?.dataset.equipment===equipment&&!go.hidden)go.focus({preventScroll:true});
      }),true);
    });
    return;
  }
  const row=concepts.find(g=>g.id===id&&g.area===1);
  if(!row)return;
  options.afterLanding(state=>{
    if(state.district!=='spaceport'||state.guiding||state.arriving)return;
    if(state.roomUnavailable||!options.engine){
      options.expansion.openAtFixture(row.stop===0?'missionBoard':row.id,document.getElementById('location'),row.desk);
    }else choose(row,{...options,state});
  });
}

// Itineraries use exactly the same destinations and instrument controls
// as passport actions. Boarding and docking are still deliberate choices.
export function goToConcept(id,options){
  const row=concepts.find(g=>g.id===id);
  if(!row)return;
  const station=document.querySelector('.station-tour[data-position]');
  if(row.area===2&&!station){
    options.visitPlace(row.place,true);
    return;
  }
  if(row.area===1&&!options.engine){
    options.visitPlace(row.place,true);
    followGoal(id,options);
    return;
  }
  choose(row,options,station);
}

// Retrying a rejected ES module needs a new URL. Reuse the successful promise.
let discovery,failed=false;
function readClues(){
  const file='./discovery.js?v=1';
  return discovery??=import(failed?file+'&retry='+Date.now():file)
    .catch(error=>{discovery=null;failed=true;throw error;});
}

export function openPassport(options,fromTicket=false){
  const {engine,state}=options;
  const station=document.querySelector('.station-tour[data-position]');
  const deck=station?.dataset.position.split(',').map(Number);
  const transit=!deck&&(document.querySelector('#mission')||state.rail?.aboard||state.shuttle?.aboard||
    document.querySelector('#viewer.city-studying'));
  const p=engine?.snapshot();
  const pose=p?.mode==='walk'?p:plazaStart;
  if(persistent)persistent=stored();
  const dialog=document.createElement('dialog');
  dialog.className='island-passport';
  dialog.setAttribute('aria-labelledby','passport-title');
  dialog.innerHTML=`<style>${css}</style>
    <header><div><small>知識島嶼　／　${station?'站內':'探索'}</small><h2 id="passport-title">學習護照</h2></div>
    <button type="button" class="pp-book" aria-controls="passport-list" hidden>印章</button>
    <button type="button" class="pp-close" autofocus>關閉</button></header>
    <div class="pp-tabs" role="group" aria-label="篩選學習目標">
      <button type="button">現在去得到</button><button type="button">分區</button><button type="button">想學清單</button><button type="button" data-pp-diagrams>圖解</button><button type="button" data-pp-discover>發現</button>
    </div>
    <div class="pp-regions" role="group" aria-label="選擇區域" hidden></div>
    <div class="pp-lead"><p class="pp-note" role="status"></p><button class="pp-invite" type="button" hidden></button></div>
    <div class="pp-list" id="passport-list"></div>
    <footer>剪影代表還沒完成。記號、收藏和複習進度只存於此瀏覽器。</footer>`;
  const q=s=>dialog.querySelector(s);
  const tabs=[...dialog.querySelectorAll('.pp-tabs button')],box=q('.pp-list');
  const book=q('.pp-book');
  const earned=challenges.filter(g=>learned(g.id));
  book.hidden=!earned.length;
  book.textContent='印章 '+earned.length;
  let previousTab;
  book.onclick=()=>{
    if(tab===6)tab=previousTab;
    else{previousTab=tab;tab=6;}
    render();
  };
  let tab=fromTicket?5:0,area=station?2:state.district==='spaceport'?1:0;
  function make(parent,text,fn){
    const button=document.createElement('button');
    button.type='button';button.textContent=text;button.onclick=fn;
    parent.append(button);return button;
  }
  const zones=regions.map((label,i)=>make(q('.pp-regions'),label,()=>{area=i;render();}));
  let stopReading,turn=0;
  function leavePage(){
    turn++;
    stopReading?.();stopReading=null;
  }
  function discover(){
    const at=turn,note=q('.pp-note');
    q('footer').hidden=true;
    note.textContent='正在準備線索…';
    box.replaceChildren();
    readClues().then(({showDiscovery})=>{
      if(!dialog.open||at!==turn)return;
      stopReading=showDiscovery({box,note,goals:[...concepts,...challenges],learned,station,district:state.district});
    },()=>{
      if(!dialog.open||at!==turn)return;
      note.textContent='線索尚未載入，其他護照功能可以照常用。';
      make(box,'重試載入線索',discover);
    });
  }
  const invite=q('.pp-invite');
  invite.onclick=()=>{tab=5;render();box.querySelector('h3').focus();};
  function showErrand(){
    const zone=station?1:0,job=errands.offer(zone),active=errands.active;
    const goal=concepts.find(g=>g.id===job.id);
    const here=zone===job.zone&&!transit;
    const rest=active?.rest;
    q('footer').hidden=false;
    q('.pp-note').textContent='自由逛　／　接一件　／　歇腳';
    const card=document.createElement('section');
    card.className='pp-assignment';
    card.dataset.phase=rest?'rest':active?'work':'free';
    card.dataset.job=job.id;
    box.append(card);
    function line(tag,copy){
      const el=document.createElement(tag);
      el.textContent=copy;card.append(el);return el;
    }
    line('small',rest?'已完成　·　休息站':(job.zone?'站內委託':'島上委託')+'　·　'+goal.source);
    line('h3',job.title).tabIndex=-1;
    if(!rest){
      if(!active)line('p',job.story);
      line('strong',job.aim+'，並猜對一次。');
    }
    if(active?.reading){
      line('p',active.note);
      line('blockquote',active.reading.setup+'。'+active.reading.summary+'。');
    }
    const done=()=>{
      errands.finish();
      dialog.close();
    };
    if(rest){
      line('p','這份紀錄已交回。可以在這裡歇腳，也能到車站前的休息棚收工。下一件等你自己開啟。');
      make(card,'原地歇腳，繼續逛',done).className='pp-go';
    }else{
      if(here){
        make(card,active?'回到設備':'接下委託',()=>{
          errands.begin(zone);dialog.close();
          if(!fromTicket)goToConcept(job.id,options);
        }).className='pp-go';
      }else line('p',job.zone?'進入太空站後再回來。':'回島下車後再回來。');
      if(active)make(card,'先放下，不扣進度',done);
      else line('p','不計時，隨時可以先放下。關閉網頁就會結束這輪委託。');
    }
    make(card,'回護照清單',()=>{tab=0;render();invite.focus();}).className='pp-back';
  }
  function showStamps(){
    const away=station||transit||state.arriving||state.guiding||!engine;
    q('footer').hidden=false;
    q('.pp-note').textContent=station?'回島後就能再去各個場地。':
      transit||state.arriving||state.guiding?'抵達後再選回場地。':
      !engine?'進入立體場景後就能回場地。':'最新取得的印章排在前面。';
    const stamps=new Map(earned.map(goal=>[goal.id,goal]));
    for(const id of newestMarks()){
      const goal=stamps.get(id);
      if(!goal)continue;
      const row=document.createElement('div');
      row.className='pp-receipt';
      const ink=goal===plazaSeal?symbols.trail:goal===recallSeal?symbols.slits:goal===waferSeal?symbols.panel:goal.id===twinkleSeal.id?symbols.star:goal.place==='spaceport'?symbols.rocket:goal.place==='fire-station'?symbols.flame:
        goal.place==='police-station'||goal.place==='camp-visitor'?symbols.badge:goal.place==='aviation-terminal'?symbols.plane:
        goal.id==='port-hf3'?symbols.window:
        goal.id==='pilot-drone'?symbols.camera:symbols.shoe;
      row.innerHTML='<svg viewBox="0 0 44 44" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="'+ink+'"/></svg>';
      const details=document.createElement('div');
      const title=document.createElement('strong'),source=document.createElement('small');
      title.dataset.seal=id;
      const kind=document.createElement('span');
      kind.textContent='✓ '+goal.zone+' · ';
      const name=document.createElement('b');
      name.textContent=goal.name;
      title.append(kind,name);
      source.textContent=goal.source;
      details.append(title,source);
      row.append(details);
      if(!away){
        const go=make(row,goal===plazaSeal?'再回想':goal.place==='spaceport'?'去登艙':'回場地',()=>{
          dialog.close();
          revisit(goal,options);
        });
        go.className='pp-go';
        go.dataset.return=id;
        go.setAttribute('aria-label',go.textContent+'，'+goal.source+'，'+goal.name);
      }
      if(goal.place==='spaceport'){
        const route=document.createElement('p');
        route.textContent=goal.instruction;
        row.append(route);
      }
      box.append(row);
    }
  }
  function render(){
    leavePage();
    book.setAttribute('aria-pressed',String(tab===6));
    tabs.forEach((el,i)=>el.setAttribute('aria-pressed',String(tab===i)));
    if(tab===1)zones.forEach((el,i)=>{
      const all=concepts.filter(g=>g.area===i);
      el.textContent=regions[i]+' '+all.filter(g=>learned(g.id)).length+'/'+all.length;
      el.setAttribute('aria-pressed',String(area===i));
    });
    q('.pp-regions').hidden=tab!==1;
    invite.hidden=tab!==0||(transit&&!errands.active);
    invite.textContent=errands.active?(errands.active.rest?'歇腳收工 ›':'查看委託 ›'):station?'站內委託 ›':'島上委託 ›';
    invite.toggleAttribute('data-ready',!!errands.active);
    const available=tab||transit?[]:accessible(pose,deck,learned);
    const first=recommend(available,learned);
    const rows=tab?concepts.filter(g=>tab===2?wishes.has(g.id):g.area===area):
      first?[first.goal,...available.filter(g=>g!==first.goal&&!learned(g.id))].slice(0,5):[];
    q('.pp-note').textContent=tab===2?'可隨時按星號取消收藏。':tab===1?'完成操作才會留下記號。':
      transit?'旅程途中可以先收藏，進站或下車後再選目標。':
      errands.active?.rest?'委託達成，歇一下吧。':errands.active?'進行中 · '+errands.active.job.title:
      errands.last?.shelter?'已在站前棚下歇腳。':
      first?'先挑一件，等得久的會往前排。':'都已完成，今天沒有待複習的項目。';
    box.replaceChildren();box.scrollTop=0;
    if(tab===5)return showErrand();
    if(tab===4)return discover();
    if(tab===6)return showStamps();
    if(tab===3){
      const entries=diagrams();
      q('.pp-note').textContent=entries.length?'在原地開啟圖解，關閉後回到這份清單。':'圖解目錄暫時未載入。';
      q('footer').hidden=true;
      for(const topic of new Set(entries.map(e=>e.topic))){
        const heading=document.createElement('h3');
        heading.textContent=topic;box.append(heading);
        for(const entry of entries.filter(e=>e.topic===topic)){
          const read=make(box,entry.name,()=>options.expansion.openDiagram(entry.id,read,'學習護照・'+topic));
          read.dataset.diagram=entry.id;
        }
      }
      return;
    }
    q('footer').hidden=false;
    function addSeals(){
      if(earned.length){
        const seals=document.createElement('details');
        seals.className='pp-seals';seals.open=true;
        seals.innerHTML='<summary>任務印章 · '+earned.length+'</summary>';
        for(const goal of earned){
          const mark=document.createElement('span');
          mark.dataset.seal=goal.id;
          mark.textContent='✓ '+goal.zone+' · '+goal.name;
          seals.append(mark);
        }
        box.append(seals);
      }
    }
    if(!rows.length){
      const empty=document.createElement('p');
      empty.textContent=tab===2?'還沒有收藏。按下目標旁的星號，就能在這裡找到它。':
        transit?'切到「分區」查看各站。':station?'站內五項都完成了。':'附近任務已完成。可從分區查看太空站。';
      box.append(empty);
    }
    for(const goal of rows){
      const {name,id,icon,source}=goal,done=learned(id);
      const distanceHere=distance(goal,pose,deck);
      const here=Number.isFinite(distanceHere)&&!transit;
      const item=document.createElement('article');
      item.dataset.concept=id;item.toggleAttribute('data-earned',done);
      item.innerHTML=`<span class="pp-stamp" aria-hidden="true"><svg viewBox="0 0 44 44"><path fill-rule="evenodd" fill="currentColor" d="${symbols[icon]}"/></svg></span>
        <div><strong>${done?'✓ ':''}${name}</strong><small>${regions[goal.area]} · ${goal.stop===0?'控制室／':''}${source}</small></div>`;
      if(goal===first?.goal){
        const flag=document.createElement('b');
        item.dataset.priority=first.kind;
        flag.className='pp-first';
        flag.textContent=first.kind==='retry'?'再試一次 · 上次預測和結果不同':
          first.kind==='due'?'複習 · 再量一次看看':'先探索'+(first.waited?' · 已等 '+first.waited+' 天':'');
        item.querySelector('div').prepend(flag);
      }
      const pending=goal.needs&&!learned(goal.needs);
      const meta=document.createElement('small');
      if(pending)meta.textContent='建議先到航線台推算高度';
      else if(here)meta.textContent=distanceHere<.6?'就在這裡':(deck?'步行約 ':'直距約 ')+Math.ceil(distanceHere)+' m';
      else meta.textContent=goal.area===2?'從太空中心登艙，停靠後進站':'返回島上後可前往';
      item.querySelector('div').append(meta);
      if(id==='electron-slits'){
        const read=make(item.querySelector('div'),'雙縫圖解',()=>
          options.expansion.openDiagram('quantum-double-slit.html',read,'學習護照・'+name));
        read.className='pp-read';
      }
      const star=make(item,'',()=>{
        if(wishes.has(id))wishes.delete(id);else wishes.add(id);
        try{localStorage.setItem(key,JSON.stringify([...wishes]));}catch{persistent=false;}
        if(tab===2){
          const next=item.nextElementSibling||item.previousElementSibling;
          if(next){item.remove();next.querySelector('.pp-star').focus();}
          else{render();tabs[2].focus();}
        }else adjust();
        storageNote();
      });
      star.className='pp-star';
      function adjust(){
        const yes=wishes.has(id);
        star.textContent=yes?'★':'☆';
        star.setAttribute('aria-label',(yes?'取消收藏':'收藏')+name);
        star.setAttribute('aria-pressed',String(yes));
      }
      adjust();
      if(here&&(!station||!done||goal===first?.goal)){
        const label=done&&goal===first?.goal?'複習':station?'引導':goal.area===1&&distanceHere<.6?'操作':'前往';
        const go=make(item,label,()=>{
          dialog.close();goToConcept(id,options);
        });
        go.className='pp-go';go.setAttribute('aria-label',go.textContent+source+' · '+name);
      }
      box.append(item);
    }
    if(tab===0)addSeals();
  }
  function storageNote(){
    if(!persistent)q('footer').textContent='無法存入瀏覽器，僅保留本頁紀錄。';
  }
  q('.pp-close').onclick=()=>dialog.close();
  tabs.forEach((b,i)=>b.onclick=()=>{tab=i;render();});
  dialog.addEventListener('keydown',e=>e.stopPropagation());
  dialog.addEventListener('close',()=>{leavePage();dialog.remove();},{once:true});
  document.getElementById('city-scene').append(dialog);
  render();storageNote();dialog.showModal();
}

const css=`
#city-scene .island-passport{
  position:fixed;inset:0;padding:0;margin:auto;box-sizing:border-box;
  width:min(510px,96vw);max-width:96vw;height:min(715px,93dvh);max-height:93dvh;
  border:0;border-radius:19px;overflow:hidden;color:#153a36;
  background:#faf9f0;font:500 15px/1.42 system-ui,sans-serif;box-shadow:0 22px 82px #001a245c
}
.island-passport[open]{display:flex;flex-direction:column}
.island-passport::backdrop{background:#00192283}
.island-passport *{box-sizing:border-box}
.island-passport header,.island-passport .pp-tabs,.island-passport .pp-regions{display:flex;align-items:center;gap:6px}
.island-passport header{padding:14px 18px 13px;justify-content:space-between;color:white;background:#123c39}
.island-passport header small{letter-spacing:.1em;color:#92e9c8;font-size:12px}
.island-passport h2{font:780 25px/1.3 system-ui;margin:0;color:white}
.island-passport button{
  font:700 14px/1.2 system-ui;min-width:44px;min-height:44px;cursor:pointer;border-radius:9px;
  color:#133d36;background:#f9faf1;border:1px solid #99b5a8;padding:5px 10px
}
.island-passport button:focus-visible{outline:3px solid #db8221;outline-offset:-3px}
.island-passport button:hover{box-shadow:inset 0 0 0 2px #deb46a}
.island-passport .pp-tabs,.island-passport .pp-regions{padding:12px 13px 0}
.island-passport .pp-regions{padding-top:5px}
.island-passport .pp-regions[hidden]{display:none}
.island-passport :is(.pp-tabs,.pp-regions) button{flex:1;white-space:nowrap;padding:5px}
.island-passport .pp-tabs button[aria-pressed=true],.island-passport .pp-go{background:#16594e;color:white;border-color:transparent}
.island-passport .pp-regions button[aria-pressed=true]{color:#0a483e;background:#d2efe2;border-color:#166454}
.island-passport .pp-note{margin:0;padding:9px 16px;color:#3b5b53;font-size:13px}
.island-passport .pp-lead{display:flex;align-items:center;justify-content:space-between}
.island-passport .pp-lead:has(.pp-invite:not([hidden])){padding-right:10px;margin-bottom:5px}
.island-passport .pp-lead button{flex:none;min-height:44px;border:0;padding:4px 8px;color:#16594e;background:#e3f0e7}
.island-passport .pp-lead button[data-ready]{background:#ffe49a;color:#5c3810}
.island-passport .pp-assignment{background:#e1eee8;border:1px solid #b0c8bf;border-radius:15px;padding:16px;overflow-wrap:anywhere;touch-action:manipulation}
.island-passport .pp-assignment small{font-size:13px;font-weight:720;letter-spacing:.04em;color:#365e54}
.island-passport .pp-assignment h3{color:#123c39;font-size:1.4rem;margin:6px 0}
.island-passport .pp-assignment p{font-size:14px;margin:8px 0;color:#30554f}
.island-passport .pp-assignment strong{display:block;padding:12px 0;border-top:1px dashed #79a59a}
.island-passport .pp-assignment blockquote{margin:6px 0 8px;border-left:3px solid #ce913d;padding:7px 12px;background:#fffdf3;font-size:14px}
.island-passport .pp-assignment button{display:block;width:100%;margin-top:6px}
.island-passport .pp-assignment .pp-back{background:none;border:0}
.island-passport .pp-assignment[data-phase=rest]{background:#ffefc8;border-color:#d6bd8d}
@media(max-width:356px),(max-height:650px){
 .island-passport .pp-assignment{padding:10px}
 .island-passport .pp-assignment h3{font-size:1.2rem}
 .island-passport .pp-assignment strong{padding:6px 0}
 .island-passport .pp-assignment p{font-size:13px}
}
.island-passport .pp-list{padding:0 13px 10px;flex:1;overflow:auto;overscroll-behavior:contain}
.island-passport .pp-tabs button{flex:1 1 auto}
.island-passport .pp-seals{background:#f4edd7;padding:9px 12px;border-radius:12px;margin-bottom:8px}
.island-passport .pp-seals summary{font-weight:700;color:#675024;cursor:pointer}
.island-passport .pp-seals [data-seal]{display:inline-block;border:1px solid #956a33;border-radius:7px;color:#744b17;padding:4px 7px;margin:6px 6px 0 0;font:700 13px/1.4 system-ui}
.island-passport .pp-book{margin-left:auto;color:#ffe4a1;border-color:#ddc384;background:transparent}
.island-passport .pp-book[aria-pressed=true]{color:#473212;background:#ffe4a1}
.island-passport .pp-receipt{
  display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:9px;padding:14px 10px;
  margin-bottom:9px;background:#fffae9;border:1px solid #d9c69d;border-radius:12px
}
.island-passport .pp-receipt svg{
  color:#914819;width:clamp(34px,12vw,50px);padding:5px;border:3px double;border-radius:50%;
  outline:1px dashed;outline-offset:2px;transform:rotate(-12deg);margin-inline:3px
}
.island-passport .pp-receipt strong{font-size:16px;color:#6b350e;text-wrap:balance}
.island-passport .pp-receipt strong span{font-size:13px;color:#804619}
.island-passport .pp-receipt b{white-space:nowrap}
.island-passport .pp-receipt p{grid-column:1/-1;padding-top:8px;margin:0;border-top:1px dashed #cabc90;font-size:13px}
.island-passport .pp-receipt small{display:block;color:#495e56;margin-top:3px;font-size:13px}
.island-passport .pp-receipt button{flex:none}
.island-passport .pp-list h3{margin:8px 0;color:#37615c;font:700 .92rem system-ui}
.island-passport .pp-list [data-diagram]{
  display:flex;align-items:center;justify-content:space-between;gap:.5rem;width:100%;
  margin-bottom:7px;background:white;text-align:left;line-height:1.45;padding:10px 12px
}
.island-passport .pp-list [data-diagram]::after{content:'›';color:#245f52;font-size:1.2rem}
.island-passport .pp-list .pp-read{padding:2px 6px;margin-top:3px;font-size:13px}
.island-passport .pp-list article{
  display:flex;align-items:center;gap:8px;background:#fffef9;margin:0 0 8px;
  border:1px solid #d7e0d8;border-radius:13px;padding:10px;min-height:85px
}
.island-passport article div{flex:1;min-width:0}
.island-passport .pp-list article[data-priority]{border:2px solid #b44339;background:#fff9f4}
.island-passport .pp-first{display:inline-block;color:#86271e;background:#ffe2d7;font-size:12px;line-height:1.42;padding:3px 7px;border-radius:7px;margin-bottom:4px}
.island-passport .pp-list article[data-priority=new]{border-color:#bd851f;background:#fffcef}
.island-passport [data-priority=new] .pp-first{background:#ffebac;color:#6a4203}
.island-passport article strong{display:block;font:750 16px/1.42 system-ui;color:#133f39}
.island-passport article small{display:block;font-size:13px;color:#48635b}
.island-passport article small:last-child{color:#895018}
.island-passport .pp-stamp{
  display:grid;place-items:center;background:#dae4df;color:#47675f;flex:none;
  width:49px;height:55px;border:1px dashed #6b8d80;border-radius:50% 50% 9px 9px
}
.island-passport .pp-stamp svg{width:77%;height:77%}
.island-passport [data-earned] .pp-stamp{background:#0f564a;color:#ffe29c;box-shadow:inset 0 0 0 3px #0f564a,inset 0 0 0 4px #f5c375;border:0}
.island-passport .pp-star{background:transparent;border:0;padding:0;color:#48635b;font-size:26px}
.island-passport .pp-star[aria-pressed=true]{color:#a15a08;background:#fff0bf}
.island-passport footer{color:#456158;border-top:1px solid #d3e0d3;margin:0;padding:11px 16px;font-size:12px}
@media(max-width:420px){
 .island-passport :is(.pp-tabs,.pp-regions){padding-inline:8px;gap:4px}
 .island-passport :is(.pp-tabs,.pp-regions) button{font-size:13px;padding:3px}
 .island-passport .pp-list{padding-inline:8px}
 .island-passport .pp-list article{padding:8px 6px;gap:4px}
 .island-passport .pp-stamp{width:40px;height:48px}
 .island-passport .pp-go{padding:5px 7px}
 .island-passport article small{font-size:12px}
 .island-passport article strong{font-size:15px}
}
@media(max-width:356px){
 .island-passport .pp-tabs{gap:3px;padding-inline:6px}
 .island-passport .pp-tabs button{padding-inline:1px}
}
@media(max-height:560px){
 .island-passport header{padding:4px 9px}
 .island-passport :is(footer,header small){display:none}
 .island-passport :is(.pp-tabs,.pp-regions){padding-top:5px}
 .island-passport .pp-note{padding-block:4px}
}
`;
