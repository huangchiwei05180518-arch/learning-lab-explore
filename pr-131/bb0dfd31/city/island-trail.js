import {trail,legText} from './path-hud.js';
import {learned} from './learning-record.js';
import {stops,actions,routeStops,routeChoice,firstPending} from './first-route.js?v=island-streets-1';
import {doors,halls,outsideDoor,canWalk} from './places.js?v=island-streets-1';
import {pathTo} from './architecture/visits.js';
import {gridHall} from './architecture/sites.js';
import {powerAnchor,powerBenches,powerPlan} from './power-hall.js?v=city-power-hall-1';

const style=`
#viewer>.lesson-trail{
  position:absolute;z-index:3;pointer-events:none;left:12px;bottom:76px;max-width:min(308px,100% - 112px);
  background:#062827ed;border:1px solid #73cfb380;border-radius:12px;box-shadow:0 3px 10px #00283024;
  box-sizing:border-box;padding:6px 9px 6px 78px;min-height:77px;color:white;
  font:600 14px/1.42 system-ui;text-align:left;align-content:center
}
.lesson-trail strong{display:block;color:var(--goal);font-weight:750}
#viewer>.lesson-trail[data-action]{min-height:0;bottom:7px;max-width:calc(100% - 24px);padding:6px 10px}
#viewer>.lesson-trail[data-action] strong{display:inline;margin-right:5px}
#viewer>.lesson-trail[data-action] .trail-map{display:none}
#viewer>.lesson-trail[data-action] .trail-leg{display:inline;margin-left:5px}
#viewer.museum-tour:has(#building-visit:not([hidden]))>.lesson-trail[data-action]{
  max-width:calc(100% - 119px);padding:4px 6px
}
@media(max-width:435px),(min-width:500px) and (max-height:460px){
  #viewer.museum-tour>.lesson-trail[data-action]:not([data-result]) strong{
    position:absolute;clip-path:inset(50%);white-space:nowrap;width:1px;height:1px;overflow:hidden
  }
}
@media(min-width:500px) and (max-height:460px){
  #viewer.museum-tour:has(#building-visit:not([hidden]))>.lesson-trail[data-action]{
    left:6px;bottom:72px;width:clamp(114px,50% - 171px,236px);line-height:1.21
  }
  #viewer.museum-tour:has(#building-visit:not([hidden]))>.lesson-trail[data-action] .trail-leg{
    display:block;margin:1px 0 0;line-height:1.28
  }
}
@media(max-width:520px){
  [data-large-hud] #viewer.museum-tour:has(#building-visit:not([hidden]))>.lesson-trail[data-action]{bottom:120px;max-width:calc(100% - 43px)}
}
/* Reuse the live route above the desk only after a completed comparison.
   Keep the middle of the top button row clear for both normal and expanded views. */
#city-scene:where(:not([data-recall])):where(:not(:has(#city-lab:is([data-reading],[data-pair]))))
#viewer.lab-active>.lesson-trail[data-result]:not([hidden]){
  display:block;top:12px;bottom:auto;left:50%;transform:translateX(-50%);white-space:nowrap;
  width:max-content;min-height:0;padding:4px 8px;font-size:14px;line-height:1.3;
  text-align:center;border-radius:9px
}
#city-scene #viewer.lab-active>.lesson-trail[data-result] .trail-leg{
  display:block;margin:1px 0 0;font-size:13px;line-height:1.25
}
@media(max-width:700px){
  #viewer.lab-active:has(>.lesson-trail[data-result]:not([hidden])) :is(#plaza,#scene-fullscreen){padding-inline:4px;min-width:48px}
  #viewer.lab-active:has(>.lesson-trail[data-result]:not([hidden])) .plaza-button span{display:none}
  #city-scene #viewer.lab-active>.lesson-trail[data-result]:not([hidden]){
    top:8px;max-width:calc(100% - 134px);padding:3px 5px;font-size:13px
  }
  #city-scene:is(:fullscreen,.scene-expanded) #viewer.lab-active>.lesson-trail[data-result]:not([hidden]){
    left:calc(50% - 14px);max-width:calc(100% - 156px)
  }
}
@media(max-width:370px),(max-height:430px) and (max-width:620px){
  #city-scene #viewer.lab-active>.lesson-trail[data-result] .trail-leg{font-size:12px}
}
#exhibit[open]:has(.ribbon-trace-action){
  display:grid;grid-template-rows:auto minmax(0,1fr) auto;overflow:hidden
}
#exhibit:has(.ribbon-trace-action)>.dialog-body{min-height:0;overflow:auto;overscroll-behavior:contain}
#exhibit>.lesson-transfer{display:none}
#exhibit:has(.ribbon-trace-action)>.lesson-transfer:not([hidden]){
  display:flex;flex-wrap:wrap;gap:2px 9px;justify-content:center;
  background:#062827;color:#ffd271;font:700 14px/1.5 system-ui;padding:8px 5px;
  box-shadow:0 -2px 8px #11383526
}
#exhibit>.lesson-transfer .trail-leg{color:#8befd4;font-variant-numeric:tabular-nums}
@media(max-width:360px),(max-height:590px){
  #exhibit:has(.ribbon-trace-action)>.dialog-head{padding-block:7px}
  #exhibit:has(.ribbon-trace-action)>.lesson-transfer:not([hidden]){font-size:12px;padding-block:6px}
}
#viewer>.trail-pin{--trail-top:133px;--trail-base:calc(100% - 176px)}
/* At the lamp and each bench the device key replaces the arrival hint.
   The trail still owns its map slot and resumes as soon as we step away. */
#viewer:has(#building-use[data-equipment^=studyGrid]:not([hidden]))>.lesson-trail[data-goal=power-hall],
#viewer.city-studying>:is(.lesson-trail,.trail-pin),
#viewer.city-demo>:is(.lesson-trail:not([data-action]),.trail-pin),
#viewer>.lesson-trail[hidden],#viewer>.lesson-trail [hidden]{display:none!important}
@media(max-width:520px){
  #viewer>.lesson-trail{left:7px;bottom:65px;max-width:calc(100% - 110px);font-size:13px;min-height:66px;padding:5px 6px 5px 65px}
  #viewer>.lesson-trail .trail-map{width:51px;height:54px}
  #viewer>.lesson-trail .trail-leg{font-size:12px}
}
@media(max-width:360px){
  #viewer>.lesson-trail{font-size:12px;padding-left:55px}
  #viewer>.lesson-trail .trail-map{left:5px;width:44px;height:50px}
  #viewer>.lesson-trail .trail-leg{font-size:11px}
}
@media(max-height:430px){
  #viewer>.lesson-trail{bottom:56px;min-height:60px;font-size:12px}
  #viewer>.trail-pin{--trail-top:100px;--trail-base:54%}
}
`;

const rect=([l,r,a,b])=>[[l,a],[r,a],[r,b],[l,b]];
const plaza=doors.map(({site})=>rect(site.bounds(site.footprint)));
const plazaCorners=[[-8,8.5],[8,8.5],[-8,2.3],[8,2.3],[0,2.3],[0,8.5]];
const entrance=gridHall.world(...gridHall.entrances['power-hall']);
const light=[powerAnchor.x,powerAnchor.z];
const hall=[rect(gridHall.bounds(gridHall.footprint))];
// The shopping street is on the far side of a continuous row of shops.
// Approach from the west footpath, never draw a chord through the mall.
export const westWalk=[[-8,8.5],[-17,13],[-17,39.8],entrance];
// Pick the remaining leg by projecting onto the marked street, including
// its first diagonal. Do not route someone back to an earlier junction.
export function remainingStreet(x,z,back=false){
  let best=Infinity,leg=0;
  for(let i=1;i<westWalk.length;i++){
    const [a,b]=westWalk[i-1],[u,v]=westWalk[i],dx=u-a,dz=v-b;
    const f=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
    const d=Math.hypot(x-a-dx*f,z-b-dz*f);
    if(d<=best){
      best=d;
      if(back)leg=i-(i>1&&Math.hypot(a-x,b-z)<.38?1:0);
      else leg=i+(i+1<westWalk.length&&Math.hypot(u-x,v-z)<.38?1:0);
    }
  }
  if(best>=1.34||z<westWalk[0][1]-.3)return null;
  return back?westWalk.slice(0,leg).reverse():westWalk.slice(leg);
}
const stages=powerBenches.map(b=>gridHall.world(...b.views[0]));
const gridDoor=gridHall.world(powerPlan.x,powerPlan.front+.48);

const entries=Object.fromEntries(doors.map(d=>[d.id,d.site.world(0,.24)]));
const plazaWalk={via:plazaCorners,clearance:.045};
const speed=3.9;

// The inset draws the whole path. Speak only for the upcoming bend, from
// the same next waypoint the walker sees, not an extra set of geofences.
export function turnNotice({x,z},path,id){
  if(path.length<2)return '';
  const [[u,v],[a,b]]=path;
  if(Math.hypot(u-x,v-z)>speed*1.5)return '';
  const at=([e,n])=>Math.hypot(e-u,n-v)<.05;
  if(id==='museum'&&at(plazaCorners[4])&&a>u)return '過美術館往東';
  if(id!=='power-hall')return '';
  if(at(plazaCorners[1])&&a<u)return '沿廣場往西';
  if(at(westWalk[0])&&a<u)return '轉往學校西側';
  if(at(westWalk[1])&&b>v)return '沿步道往南';
  if(at(westWalk[2])&&a>u)return '路口往東轉';
  return '';
}

// Room poses are in a separate coordinate system. Start at the same
// outdoor landing as 出館. The modal can use this leg while WebGL is paused.
const legs=new Map();
export function exteriorLeg(room,to){
  const key=room+'/'+to;
  if(!legs.has(key)){
    const start=room==='street'?{x:westWalk[0][0],z:westWalk[0][1]}:outsideDoor(room);
    const grid=to==='power-hall',end=grid?westWalk[0]:entries[to];
    const path=pathTo(start,plazaWalk,['',...end],(_x,_z,_h,x,z)=>canWalk(x,z)?0:null);
    if(grid&&path.length)path.push(...westWalk.slice(1));
    legs.set(key,{start,path});
  }
  return legs.get(key);
}

// Check a line to the floor space used to view the object. A collision
// or another storey hides the floating target, not the route or its length.
export function sightToStop({x,z,elevation=0},[u,v],advance){
  if(elevation)return false;
  const n=Math.ceil(Math.hypot(u-x,v-z)/.16);
  let a=x,b=z;
  for(let i=1;i<=n;i++){
    const c=x+(u-x)*i/n,d=z+(v-z)*i/n;
    if(advance(a,b,elevation,c,d)!==elevation)return false;
    a=c;b=d;
  }
  return true;
}

export function mountTrail(viewer,engine,lesson,state,lab){
  const panel=document.createElement('div'),skin=document.createElement('style');
  const heading=document.createElement('strong'),tip=document.createElement('span');
  panel.className='lesson-trail';panel.hidden=true;
  heading.setAttribute('aria-live','polite');
  tip.setAttribute('role','status');skin.textContent=style;
  panel.append(skin,heading,tip);viewer.append(panel);
  const hud=trail(viewer,panel);
  // Native dialogs cover the viewer. Keep the same next leg visible in
  // the real dialog, below the conclusion, without moving the sculpture.
  const footer=document.createElement('div'),next=document.createElement('strong');
  const leg=document.createElement('span');
  footer.className='lesson-transfer';leg.className='trail-leg';
  footer.setAttribute('role','status');footer.hidden=true;
  footer.append(next,leg);document.getElementById('exhibit').append(footer);
  function syncFooter(){
    const pending=firstPending();
    footer.hidden=!learned(actions.museum)||!pending;
    if(footer.hidden)return;
    const [id,name]=pending,{start,path}=exteriorLeg('museum',id);
    next.textContent='下一站 '+name;
    leg.textContent=legText(start,path,speed,'出館後');
    footer.dataset.goal=id;
    const result=document.querySelector('#exhibit[open] .ribbon-trace-status');
    if(result){
      const body=result.parentElement;
      const delta=result.getBoundingClientRect().bottom-body.getBoundingClientRect().bottom;
      if(delta>0)body.scrollTop+=delta+5;
    }
  }
  syncFooter();
  let cache;
  function hide(){panel.hidden=true;hud.hide();cache=null;}
  function card(id,copy,atDesk=false,bend=''){
    const group=routeStops();
    const number=group.findIndex(row=>row[0]===id)+1;
    const result=atDesk&&id!=='physics'&&!!lab()&&lesson.comparison>=400;
    panel.toggleAttribute('data-result',result);
    const title=result?'下一站':bend?number+'/'+group.length+' · '+bend:number?'下一步 '+number+' / '+group.length:'目前展項';
    if(heading.textContent!==title)heading.textContent=title;
    if(tip.textContent!==copy)tip.textContent=copy;
    panel.hidden=false;panel.dataset.goal=id;
    panel.dataset.building=atDesk?'':stops.find(row=>row[0]===id)[1];
    panel.toggleAttribute('data-action',atDesk);
  }
  // Retain the next corner while travelling along a leg. Re-plan locally
  // only on a turn, a missed junction, or a substantial sideways step.
  function approach(p,end,advance){
    const {x,z}=p;
    if(cache&&cache.end===end){
      while(cache.steps.length>1&&Math.hypot(cache.steps[0][0]-x,cache.steps[0][1]-z)<.43){
        cache.origin=cache.steps.shift();
      }
      const [a,b]=cache.origin,[c,d]=cache.steps[0];
      const len=Math.hypot(a-c,b-d);
      if(len>.1&&Math.abs((x-a)*(d-b)-(z-b)*(c-a))/len<.65&&
        Math.hypot(c-x,d-z)<len+.72)return cache.steps;
    }
    const walk=end===entrance?{via:[light,gridDoor],clearance:.045}:plazaWalk;
    const steps=pathTo(p,walk,['',...end],advance);
    if(steps.length)cache={end,origin:[x,z],steps};
    return steps;
  }
  // A stationary turn or a redraw cannot uncover another room.
  let ray;
  function shield(p,room,point,advance){
    if(!ray||ray.room!==room||ray.x!==p.x||ray.z!==p.z||ray.h!==p.elevation||ray.u!==point[0]||ray.v!==point[1]){
      ray={room,x:p.x,z:p.z,h:p.elevation,u:point[0],v:point[1],blocked:!sightToStop(p,point,advance)};
    }
    if(ray.blocked)hud.conceal();
  }
  function frame(p,project,advance){
    const s=state(),{x,z}=p;
    const pending=firstPending();
    // Follow the sculpture bay across name and floor-label changes. The
    // spiral and other galleries have their own local directions.
    if(!pending||s.mode!=='walk'||s.roomUnavailable||s.arriving||s.flying||s.inspection||s.shuttle?.aboard||s.rail?.aboard||
       s.museumShadow==='porch'||s.inRoom&&!actions[s.inRoom]||
       s.guiding||(s.inRoom==='museum'&&s.galleryId!=='sculpture'))return hide();
    // The rear collection and the public walk have their own local guide.
    // Do not point through the hall wall to a lamp on the opposite street.
    if(s.power&&gridHall.local(x,z)[1]>gridHall.back)return hide();
    const onGrid=s.power||s.district==='power-hall';
    const here=s.inRoom||(onGrid?'power-hall':actions[s.door]?s.door:null);
    const id=here&&!learned(actions[here])?here:pending[0];
    // The side rooms have their own reachable devices. The old single-room
    // arrow could point through a solid partition. Keep the onward distance
    // after completion, and let the local walk guide the visitor to the desk.
    const workroom=s.inRoom==='physics';
    if(workroom&&!lab()&&!s.near&&id===here)return hide();
    const back=learned(actions['power-hall']);
    const street=(back||id==='power-hall')&&remainingStreet(x,z,back);
    if(s.district&&!onGrid&&!street)return hide();
    if(s.inRoom&&here!==id){
      const {start,path}=exteriorLeg(here,id);
      const compact=!!lab()||workroom;
      card(id,(compact?'':'出館去')+pending[1],compact);
      hud.show(start,path,id==='power-hall'?plaza.concat(hall):plaza,
        [halls[here].x,1.72,.08],project,'出館',speed,false,'出館後');
      if(compact)hud.conceal();
      else shield(p,here,[halls[here].x,-.1],advance);
      return;
    }
    // A visitor may complete the power gallery first. Follow the same
    // pavements in reverse instead of pointing through the row of shops.
    if(back&&(onGrid||street)){
      const outdoor=exteriorLeg('street',id);
      let path=street;
      if(!path){
        const entry=approach(p,entrance,advance);
        if(!entry.length)return hide();
        path=entry.concat(westWalk.slice(0,-1).reverse());
      }
      path=path.concat(outdoor.path);
      const compact=viewer.classList.contains('city-demo');
      card(id,(compact?'':'回廣場去')+pending[1],compact);
      hud.show(p,path,plaza.concat(hall),[path[0][0],1.3,path[0][1]],project,'轉彎處',speed,false,compact?'步行':null);
      if(compact)hud.conceal();
      return;
    }
    if(lab()){
      hud.hide();
      if(lesson.comparison!==null)card(id,'各組補到 400，對照落點',true);
      else card(id,lesson.hits?'按「同量比較」看三組落點':'開始發射，等第一個落點',true);
      return;
    }
    if(s.inRoom){
      const [u,v]=halls[id].station;
      const physics=id==='physics';
      const canUse=!!s.near;
      const cue=physics?'發射電子':canUse?'沿著《迴帶》走兩圈':'沿邊走兩圈';
      card(id,(canUse?'':'靠近後，')+cue,physics&&canUse);
      const end=[u,v+1.7],path=[end];
      if(z<v+1.3)path.unshift([u+(x<u?-2.36:2.36),v+1.7]);
      if(z<v-1.25&&Math.abs(x-u)<2.36)path.unshift([path[0][0],z]);
      hud.show(p,path,[rect([u-5,u+5,-10,0])],[u,1.84,v],project,physics?'雙縫實驗':'迴帶',speed,canUse);
      if(physics&&canUse)hud.conceal();
      else shield(p,here,end,advance);
      return;
    }
    if(onGrid){
      const ready=s.power==='observation';
      const to=lesson.stage<0?light:stages[(lesson.stage+1)%stages.length];
      const target=ready||s.travelling?to:light;
      const path=[target];
      if(!ready&&gridHall.local(x,z)[1]<powerPlan.front-.35)path.unshift(gridDoor);
      const name=target===light?'燈形標記':powerBenches[stages.indexOf(target)].label;
      card(id,ready?'看電力展示，從發電追到燈具':s.travelling?'前往'+name+'，看電能怎麼傳遞':'到燈形標記點燈');
      hud.show(p,path,hall,[target[0],.8,target[1]],project,name,speed,ready);
      shield(p,here,target,advance);
      return;
    }
    if((z<0&&!s.door)||z>44||Math.abs(x)>20)return hide();
    const grid=id==='power-hall';
    let path;
    if(grid&&street)path=street;
    else{
      if(z>13.8||Math.abs(x)>15)return hide();
      path=approach(p,grid?westWalk[0]:entries[id],advance);
      if(!path.length)return hide();
      if(grid)path=path.concat(westWalk.slice(1));
    }
    const corner=path.length>1;
    const [u,v]=path[0],name=stops.find(([k])=>k===id)[1];
    const bend=corner&&!routeChoice()?turnNotice(p,path,id):'';
    card(id,(s.door===id?'進':'到')+name+(grid?'點燈':id==='physics'?'發射電子':'看《迴帶》'),false,bend);
    hud.show(p,path,grid?plaza.concat(hall):plaza,[u,corner?1.25:2.25,v],project,bend||(corner?'轉彎處':name),speed,s.door===id);
    // Give the nearby nameplate priority while looking straight at a
    // door. The action card, direction, distance and inset stay visible.
    if(s.door||corner&&!bend&&!routeChoice())hud.conceal();
  }
  engine.showRoute(frame);
  const refresh=()=>{syncFooter();engine.showRoute(frame);};
  window.addEventListener('island-learned',refresh);
  window.addEventListener('island-itinerary',refresh);
}
