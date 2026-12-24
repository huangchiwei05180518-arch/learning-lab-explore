import {trail} from './path-hud.js';
import {learned} from './learning-record.js';
import {stops,actions} from './first-route.js?v=island-streets-1';
import {doors,halls} from './places.js?v=island-streets-1';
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
#viewer>.trail-pin{--trail-top:133px;--trail-base:calc(100% - 176px)}
#viewer:is(.city-studying,.city-demo)>:is(.lesson-trail,.trail-pin),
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
export function remainingStreet(x,z){
  let best=Infinity,leg=0;
  for(let i=1;i<westWalk.length;i++){
    const [a,b]=westWalk[i-1],[u,v]=westWalk[i],dx=u-a,dz=v-b;
    const f=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
    const d=Math.hypot(x-a-dx*f,z-b-dz*f);
    if(d<=best){
      best=d;leg=i+(i+1<westWalk.length&&Math.hypot(u-x,v-z)<.38?1:0);
    }
  }
  return best<1.34&&z>=westWalk[0][1]-.3?westWalk.slice(leg):null;
}
const stages=powerBenches.map(b=>gridHall.world(...b.views[0]));
const gridDoor=gridHall.world(powerPlan.x,powerPlan.front+.48);

export function mountTrail(viewer,engine,lesson,state,lab){
  const panel=document.createElement('div'),skin=document.createElement('style');
  const heading=document.createElement('strong'),tip=document.createElement('span');
  panel.className='lesson-trail';panel.hidden=true;
  tip.setAttribute('role','status');skin.textContent=style;
  panel.append(skin,heading,tip);viewer.append(panel);
  const hud=trail(viewer,panel);
  let cache;
  function hide(){panel.hidden=true;hud.hide();cache=null;}
  function card(id,copy,atDesk=false){
    const number=stops.findIndex(row=>row[0]===id)+1;
    const title='下一步 '+number+' / '+stops.length;
    if(heading.textContent!==title)heading.textContent=title;
    if(tip.textContent!==copy)tip.textContent=copy;
    panel.hidden=false;panel.dataset.goal=id;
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
    const steps=pathTo(p,{via:plazaCorners,clearance:.045},['',...end],advance);
    if(steps.length)cache={end,origin:[x,z],steps};
    return steps;
  }
  const entries=Object.fromEntries(doors.map(d=>[d.id,d.site.world(0,.24)]));
  function frame(p,project,advance){
    const s=state(),{x,z}=p;
    const street=learned(actions.physics)&&learned(actions.museum)&&!learned(actions['power-hall'])&&remainingStreet(x,z);
    if(s.mode!=='walk'||s.roomUnavailable||s.arriving||s.flying||s.inspection||s.shuttle?.aboard||s.rail?.aboard||
      s.museumShadow||s.inRoom&&!actions[s.inRoom]||s.district&&!s.power&&!street&&s.district!=='power-hall')return hide();
    const onGrid=s.power||s.district==='power-hall';
    const id=s.inRoom||(onGrid?'power-hall':actions[s.door]?s.door:stops.find(([k])=>!learned(actions[k]))?.[0]);
    if(!id||learned(actions[id]))return hide();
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
      card(id,(canUse?'':'靠近後，')+(physics?'操作雙縫，發射電子':'近看《迴帶》，沿邊走兩圈'));
      const end=[u,v+1.7],path=[end];
      if(z<v+1.3)path.unshift([u+(x<u?-2.36:2.36),v+1.7]);
      if(z<v-1.25&&Math.abs(x-u)<2.36)path.unshift([path[0][0],z]);
      hud.show(p,path,[rect([u-5,u+5,-10,0])],[u,1.84,v],project,physics?'雙縫實驗':'迴帶',3.9,canUse);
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
      hud.show(p,path,hall,[target[0],.8,target[1]],project,name,3.9,ready);
      return;
    }
    if(z<0||z>44||Math.abs(x)>20)return hide();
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
    card(id,(s.door===id?'進':'到')+name+(grid?'點燈':id==='physics'?'發射電子':'看《迴帶》'));
    hud.show(p,path,grid?plaza.concat(hall):plaza,[u,corner?1.25:2.25,v],project,corner?'轉彎處':name,3.9,s.door===id);
  }
  engine.showRoute(frame);
  window.addEventListener('island-learned',()=>engine.showRoute(frame));
}
