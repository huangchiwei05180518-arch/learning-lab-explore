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
// Use CSS pixels from the live control layout, including enlarged text and
// landscape touch controls. Only the current scene contributes obstacles.
const controls='.location,#island-fps,#scene-fullscreen,#plaza,.city-hud button,'+
  '.viewer-bottom button,#island-stick,#walking-cue,#walk-next,#street-load,.lesson-trail';
export function hudRects(viewer,extra=''){
  const {left,top}=viewer.getBoundingClientRect();
  const boxes=[];
  for(const el of viewer.querySelectorAll(controls+(extra?','+extra:''))){
    if(el.hidden)continue;
    const r=el.getBoundingClientRect();
    if(r.width&&r.height)boxes.push([r.left-left-4,r.top-top-4,r.right-left+4,r.bottom-top+4]);
  }
  return boxes;
}

export const overlaps=([l,t,r,b],zones)=>zones.some(([a,c,d,e])=>l<d&&r>a&&b>c&&t<e);
export function fits(box,w,h,zones){
  return box[0]>=6&&box[2]<=w-6&&box[1]>=6&&box[3]<=h-6&&!overlaps(box,zones);
}

// Work out how much of the top row is actually available to the compass.
// A long location or the frame counter can take all of it.
export function topSlot(w,y,boxes){
  const row=boxes.filter(b=>b[1]<y+34&&b[3]>y).sort((a,b)=>a[0]-b[0]);
  let left=6,space=0,start=left;
  for(const [l,,r] of row.concat([[w-6,0,w]])){
    const end=Math.min(w-6,Math.floor(l));
    if(end-left>space){start=left;space=end-left;}
    left=Math.max(left,Math.ceil(r));
  }
  return {left:start,space};
}

// A turn arrow can slide along the frame. A label for an object stays
// over that object, or yields to a control. The action card remains.
export function cueSlot({w,h,x,y,width,height,edge},zones){
  const half=width/2;
  const u=Math.min(w-half-7,Math.max(half+7,x));
  const v=Math.min(h-(edge?7:15),Math.max(height+7,y));
  const clear=b=>fits([u-half,b-height,u+half,b+(edge?0:8)],w,h,zones);
  if(clear(v))return [u,v];
  if(edge){
    const ys=zones.flatMap(b=>[b[1]-1,b[3]+height+1]).sort((a,b)=>Math.abs(a-y)-Math.abs(b-y));
    for(const t of ys)if(clear(t))return [u,t];
  }
}

// Treat the habitat's preferred label positions as anchors. Preserve them
// whenever possible. In a tight view, keep the leader on the same specimen
// and look for the nearest clear patch beside a control or another label.
export function observationSlot({x,y},half,height,w,h,zones){
  const box=(u,v)=>[u-half,v-.94*height,u+half,v+.06*height];
  const clear=(u,v)=>fits(box(u,v),w,h,zones);
  if(clear(x,y))return [x,y];
  const xs=[x,half+7,w-half-7],ys=[y,.94*height+7,h-.06*height-7];
  for(const [a,b,c,d] of zones){
    if(a>x+half+106||c<x-half-106||b>y+106||d<y-height-106)continue;
    xs.push(a-half-1,c+half+1);ys.push(b-.06*height-1,d+.94*height+1);
  }
  let best,cost=106**2;
  for(const u of xs)for(const v of ys){
    const m=(u-x)**2+(v-y)**2;
    if(m<cost&&clear(u,v)){best=[u,v];cost=m;}
  }
  return best;
}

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
    if(pin.hidden)return;
    if(parent.id==='viewer'){
      const w=parent.clientWidth,h=parent.clientHeight;
      const width=pin.offsetWidth,height=pin.offsetHeight;
      const zone=cueSlot({w,h,x:front?v.left*w:side==='右'?w:0,
        y:front?v.top*h:h*.43,width,height,edge:!front},hudRects(parent));
      if(!zone){pin.hidden=true;return;}
      pin.style.left=zone[0]+'px';pin.style.top=zone[1]+'px';
      return;
    }
    pin.style.left='clamp(54px,'+(front?v.left*100:side==='右'?100:0)+'%,100% - 54px)';
    pin.style.top='clamp(var(--trail-top,92px),'+(front?v.top*100:43)+'%,var(--trail-base,63%))';
  }
  return {show,hide,conceal(){pin.hidden=true;}};
}
