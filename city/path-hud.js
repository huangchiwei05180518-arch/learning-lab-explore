// A local plan in scene metres, looking down the Y axis. It borrows the
// active camera projection and movement clock, never a second render loop.
const skin=`
.trail-panel{--line:#71efcd;--goal:#ffd271;position:relative;pointer-events:none}
.trail-panel .trail-map{width:62px;height:62px;position:absolute;left:7px;top:50%;transform:translateY(-50%);border:1px solid #bdf6ff47;border-radius:10px;background:#081e2ce0}
.trail-panel .trail-leg{display:block;color:var(--line);font:650 13px/1.5 system-ui;font-variant-numeric:tabular-nums}
.trail-pin{position:absolute;z-index:3;color:#fff3be;pointer-events:none;display:flex;gap:4px;align-items:center;
  background:#152633e8;box-shadow:0 2px 8px #091b293b;border:1px solid #fbd273ad;
  padding:3px 7px;border-radius:8px;font:700 13px/1.35 system-ui;white-space:nowrap;transform:translate(-50%,-100%)}
.trail-pin::after{content:'';position:absolute;left:calc(50% - 5px);top:100%;border:5px solid transparent;border-top:7px solid #ffd271}
.trail-pin[data-edge]::after{display:none}
.trail-pin[hidden],.trail-panel [hidden]{display:none!important}
.station-place.trail-panel:not([data-end]){
  min-height:78px;padding-left:78px;max-width:min(392px,100%);text-align:left;align-content:center
}
.station-place.trail-panel:not([data-end]) .station-help{display:none}
.station-place.trail-panel .trail-map{left:7px}
@container deck (max-width:370px){
 .station-place.trail-panel:not([data-end]){width:100%;padding:5px 6px 5px 69px}
 .station-place.trail-panel .trail-map{width:54px;height:58px}
 .station-place.trail-panel .trail-leg{font-size:12px}
}
`;

function set(el,text){if(el.textContent!==text)el.textContent=text;}
// Labels and waypoints share the active camera. The renderer reuses its
// projection vector, so keep only the screen coordinates, never the vector.
export function projectPin(project,target){
  const {x,y,z}=project(...target);
  if(z< -1||z>1||Math.abs(x)>1||Math.abs(y)>1)return null;
  return {left:(x+1)*.5,top:(1-y)*.5};
}
// Use one walking clock for live directions and the paused exhibit footer.
export function legText({x,z},path,speed,caption){
  let distance=0;
  for(const [a,b] of path){
    distance+=Math.hypot(x-a,z-b);x=a;z=b;
  }
  return distance<.36?'已抵達 · 可操作':
    caption+' '+distance.toFixed(1)+' m · 約'+Math.ceil(distance/speed)+'秒';
}
export function trail(parent,panel){
  const style=document.createElement('style');
  style.textContent=skin;
  panel.classList.add('trail-panel');
  const map=document.createElement('span'),leg=document.createElement('span'),pin=document.createElement('span');
  leg.className='trail-leg';pin.className='trail-pin';pin.setAttribute('aria-hidden','true');
  map.setAttribute('aria-hidden','true');
  map.innerHTML=`<svg class="trail-map" viewBox="0 0 80 80" fill="none">
    <path fill="#396076" stroke="#98c8cf" stroke-width="1.2"/>
    <path stroke="var(--line)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <circle r="5" stroke="#0c2734" stroke-width="2" fill="var(--goal)"/>
    <path d="M0 -8L6 6L0 4L-6 6Z" fill="white" stroke="#062230" stroke-width="1.6"/>
  </svg>`;
  const [plan,line,goal,arrow]=map.firstChild.children;
  panel.append(style,map,leg);parent.append(pin);
  const hide=()=>{
    map.hidden=leg.hidden=pin.hidden=true;
    panel.dataset.end='';
  };
  hide();
  // Exterior lessons borrow the inset and its destination name. The space
  // station keeps its own deck plan without island-specific decoration.
  const destination=document.createElement('span');
  destination.className='trail-building';destination.hidden=true;
  map.append(destination);
  function show({x,z,yaw},path,polygons,target,project,label,speed,arrived=false,caption){
    if(!path.length){hide();return;}
    delete panel.dataset.end;
    leg.hidden=map.hidden=false;
    const route=[[x,z],...path];
    const points=route.concat(...polygons);
    const xs=points.map(p=>p[0]),zs=points.map(p=>p[1]);
    const l=Math.min(...xs),t=Math.min(...zs),w=Math.max(...xs)-l,h=Math.max(...zs)-t;
    const name=panel.dataset.building;
    destination.hidden=!name;
    if(name)set(destination,name);
    const scale=(name?42:58)/Math.max(w,h,4);
    const xy=([a,b])=>[40+(a-l-w/2)*scale,(name?30:40)+(b-t-h/2)*scale].map(v=>+v.toFixed(2));
    const draw=p=>'M'+p.map(xy).join('L');
    plan.setAttribute('d',polygons.map(p=>draw(p)+'Z').join(''));
    line.setAttribute('d',draw(route));
    const [gx,gy]=xy(route.at(-1));
    goal.setAttribute('cx',gx);goal.setAttribute('cy',gy);
    arrow.setAttribute('transform','translate('+xy(route[0])+') rotate('+(-yaw*180/Math.PI)+')');
    const [a,b]=path.find(([a,b])=>Math.hypot(x-a,z-b)>.27)||path.at(-1);
    const dx=a-x,dz=b-z,s=Math.sin(yaw),c=Math.cos(yaw);
    const angle=Math.atan2(c*dx-s*dz,-s*dx-c*dz);
    const side=angle>0?'右':'左';
    const aim=Math.abs(angle)>2.53?'往回走':Math.abs(angle)<.33?'往前走':Math.abs(angle)<1.24?side+'前方':'往'+side+'轉';
    set(leg,legText({x,z},path,speed,caption||(arrived?'可操作':aim)));
    const v=projectPin(project,target);
    const front=v&&v.left>.045&&v.left<.955&&v.top>.04&&v.top<.96;
    pin.hidden=arrived&&!front;
    pin.toggleAttribute('data-edge',!front);
    set(pin,front?label:(side==='右'?label+' ›':'‹ '+label));
    pin.style.left='clamp(54px,'+(front?v.left*100:side==='右'?100:0)+'%,100% - 54px)';
    pin.style.top='clamp(var(--trail-top,92px),'+(front?v.top*100:43)+'%,var(--trail-base,63%))';
  }
  return {show,hide,conceal(){pin.hidden=true;}};
}
