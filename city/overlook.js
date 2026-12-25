import {actions,routeChoice,stops} from './first-route.js?v=island-streets-1';
import {districtById} from './districts.js?v=island-streets-1';
import {outsideDoor,overview,halls} from './places.js?v=island-streets-1';
import {eyeHeight,walkingHeight} from './terrain.js?v=city-seabed-2';
import {firstGoals} from './passport-targets.js';

// Camera poses only. The visitor never moves, boards, or visits a room
// until the explicit landing. Preview the same low-detail streets.
const smooth=t=>t*t*(3-2*t);
const mix=(a,b,t)=>a+(b-a)*t;
// Do not let one stalled render or a background tab consume a whole
// descent. The two exit buttons remain live while frames are arriving.
export function advance(job,now){
  const step=now-(job.time??now);
  job.elapsed=(job.elapsed||0)+Math.max(0,Math.min(180,step));
  job.time=now;
  return Math.min(1,job.elapsed/job.duration);
}
export function blend(a,b,t,landing=false){
  if(t<=0)return a;
  if(t>=1)return b;
  // Turn above the roofs. Finish moving sideways before descending.
  const u=smooth(t),v=landing?smooth(Math.min(1,t*1.85)):u;
  const dy=b.yaw-a.yaw;
  const descent=smooth(Math.max(0,(t-.28)/.72));
  const y=landing&&a.y>b.y?b.y+5*Math.expm1(Math.log1p((a.y-b.y)/5)*(1-descent)):mix(a.y,b.y,u);
  // Keep looking at the door instead of the horizon above the roof.
  const pitch=landing?Math.atan2(5*Math.tan(b.pitch)+b.y-y,5):b.pitch;
  return {x:mix(a.x,b.x,v),z:mix(a.z,b.z,v),y,fov:mix(a.fov,b.fov,u),
    pitch:mix(a.pitch,pitch,landing?v:u),
    yaw:a.yaw+Math.atan2(Math.sin(dy),Math.cos(dy))*v};
}
export function high(point,aspect,zoom,centre=point,height=Infinity){
  const fov=48,tilt=.375;
  // Vary continuously down to a single roof, including portrait fullscreen.
  const t=zoom/100,wide=Math.pow(1-t,2.3);
  const fit=Math.min(1,Math.max(0,(aspect-.58)/.75));
  const span=mix(77,99,fit)*Math.pow(mix(.24,.18,fit),t);
  const range=span/(2*Math.tan(fov*Math.PI/360)*Math.max(.3,aspect/Math.min(1.37,Math.max(1,aspect))));
  // Keep the selected pin clear of the tools even on a short landscape phone.
  const k=2*Math.tan(fov*Math.PI/360);
  const limit=v=>v*k*range/(Math.cos(tilt)+v*k*Math.sin(tilt));
  const near=limit(Math.min(0,125/height-.5)),far=limit(Math.max(0,.5-102/height));
  const dz=Math.min(far,Math.max(near,(point.z-centre.z)*Math.min(wide*1.23,1)));
  const z=point.z-dz;
  const side=Math.max(0,.5-60/(height*aspect))*k*aspect*(range-dz*Math.sin(tilt));
  const x=point.x+Math.max(-side,Math.min(side,(centre.x-point.x)*wide));
  return {x,y:range*Math.cos(tilt),z:z+range*Math.sin(tilt),yaw:0,pitch:tilt-Math.PI/2,fov};
}
function initial(aspect){
  const {eye:[x,y,z],at:[a,b,c],fov}=overview(aspect);
  return {x,y,z,fov,yaw:Math.atan2(x-a,z-c),pitch:Math.atan2(b-y,Math.hypot(x-a,z-c))};
}
function destination(id,title){
  const hall=halls[id];
  const area=districtById.get(id);
  const [x,z,yaw,pitch]=hall?porch(id):area.entry;
  const [px,pz]=hall?[hall.sign[0],hall.sign[2]]:[area.x,area.z];
  return {id,title,x:px,z:pz,landing(aspect){
    return {x,y:walkingHeight(x,z)+eyeHeight,z,yaw,pitch,fov:aspect<1.1?72:64};
  }};
}
function porch(id){
  const {x,z,yaw,pitch}=outsideDoor(id);
  return [x,z,yaw,pitch];
}
export function routeIndex(target){
  if(!target)return 0;
  const i=stops.findIndex(([id])=>actions[id]===target.id);
  return i<0?stops.length:i;
}

export function openOverlook(viewer,options,loadPassport,onClose){
  const {engine}=options();
  const planned=routeChoice()?.status();
  const target=planned?.target;
  const port=districtById.get('spaceport');
  const places=stops.map(([id,name])=>destination(id,name));
  places.push(destination(port.id,port.name));
  function middle(axis){
    const p=places.map(s=>s[axis]);
    return (Math.min(...p)+Math.max(...p))/2;
  }
  const centre={x:middle('x'),z:middle('z')};
  const start=routeIndex(target),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let index=start,current=places[start],animation=null,last=null,closed=false,preparing=false;
  let land;
  const panel=document.createElement('dialog');
  panel.className='street-map';
  panel.setAttribute('aria-label','鳥瞰街區與行程起點');
  panel.innerHTML=`<style>${style}</style>
    <header>
      <span class="map-north" aria-label="上方是北方"><i></i>北</span>
      <div class="map-lens">
        <button type="button" aria-label="拉遠" data-out>−</button>
        <input aria-label="鳥瞰遠近" type="range" min="0" max="100" step="1" value="19">
        <button type="button" aria-label="拉近" data-in>＋</button>
      </div>
      <button type="button" data-close>回廣場</button>
    </header>
    <div class="map-point"><b></b><i></i></div>
    <footer>
      <button type="button" data-prev aria-label="上一個起點">‹</button>
      <button type="button" data-goal autofocus><small></small><strong></strong></button>
      <button type="button" data-next aria-label="下一個起點">›</button>
    </footer>
    <span class="lab-sr-only" role="status"></span>`;
  const q=s=>panel.querySelector(s);
  const zoom=q('input'),go=q('[data-goal]'),status=q('[role=status]');
  let panelHeight;
  function bounds(){
    const r=viewer.getBoundingClientRect();
    panelHeight=r.height;
    Object.assign(panel.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
  }
  function plane(aspect){return high(current,aspect,+zoom.value,centre,panelHeight);}
  function label(){
    const chosen=index===start&&target;
    const detail=chosen?target.name:firstGoals.get(actions[current.id])||'任務大廳';
    const hint=chosen?(planned.next?'行程起點':'再看一次'):'自由探索';
    const flying=animation?.landing;
    q('.map-point b').textContent=current.title;
    q('small').textContent=hint+' · '+detail;
    q('strong').textContent=preparing?'準備路線…':flying?'直接抵達':('飛到'+current.title+' ↗');
    status.textContent=(flying?'前往':hint+' ')+current.title+'，'+detail;
    for(const el of panel.querySelectorAll('button:not([data-goal],[data-close]),input'))el.disabled=!!flying||preparing;
    go.disabled=preparing;
  }
  function draw(camera,now){
    const a=camera.aspect,job=animation;
    const to=job?.landing?current.landing(a):plane(a);
    let t=1;
    if(job){
      t=advance(job,now);
      if(t>=1){
        animation=null;
        panel.removeAttribute('data-moving');
        if(job.landing)queueMicrotask(arrive);
        else queueMicrotask(()=>{if(!closed&&!animation)engine.streetMap(program);});
      }
    }
    last=job?blend(job.from||initial(a),to,t,job.landing):to;
    camera.position.set(last.x,last.y,last.z);
    camera.rotation.set(last.pitch,last.yaw,0,'YXZ');
    camera.fov=last.fov;
  }
  const main=q('.map-point');
  const pins=places.map((place,i)=>{
    const b=document.createElement('button');
    b.className='map-neighbour';b.type='button';
    b.setAttribute('aria-label','選擇'+place.title);
    b.textContent=place.title;
    b.onclick=()=>{
      if(animation||preparing)return;
      go.focus({preventScroll:true});
      change(i-index);
    };
    b.hidden=true;
    panel.insertBefore(b,main);
    return b;
  });
  const widths=places.map(p=>Math.max(68,p.title.length*15+20));
  let point;
  function locate(camera){
    if(animation||closed||panel.hasAttribute('data-flight'))return;
    const w=panel.clientWidth,h=panel.clientHeight;
    if(!w||!h)return;
    point??=camera.position.clone();
    const occupied=[];
    // Project actual doors on the live camera. Secondary buttons yield
    // to the selection, the zoom bar and the action rail on small screens.
    for(const place of [current,...places.filter(p=>p!==current)]){
      const i=places.indexOf(place),primary=i===index;
      if(primary)pins[i].hidden=true;
      const el=primary?main:pins[i];
      point.set(place.x,0,place.z).project(camera);
      const x=(point.x+1)*w/2,y=(1-point.y)*h/2;
      const r=widths[i]/2;
      let box=[x-r,x+r,primary?y-57:y-44,y+9];
      if(!primary){
        const free=()=>box[0]>=4&&box[1]<=w-4&&box[2]>=63&&box[3]<=h-85&&
          occupied.every(([l,r,t,b])=>box[0]>r+3||box[1]<l-3||box[2]>b+3||box[3]<t-3);
        const below=!free();
        if(below)box=[x-r,x+r,y+14,y+58];
        if(!free()){el.hidden=true;continue;}
        el.toggleAttribute('data-below',below);
      }
      el.hidden=false;
      el.style.left=x+'px';el.style.top=y+'px';
      occupied.push(box);
    }
  }
  const program={draw,locate,moving:()=>!!animation};
  function glide(landing=false){
    if(landing&&reduced){arrive();return;}
    animation=reduced?null:{from:last,landing,duration:landing?1650:last?850:1420};
    panel.toggleAttribute('data-moving',!!animation);
    panel.toggleAttribute('data-flight',landing);
    label();
    engine.streetMap(program);
  }
  const observer=new ResizeObserver(bounds);
  function quit(){
    if(closed)return;
    closed=true;
    observer.disconnect();
    window.removeEventListener('scroll',bounds,true);
    viewer.removeAttribute('data-overlook');
    engine.streetMap(null);
    if(panel.open)panel.close();
    panel.remove();
    onClose();
    const button=document.getElementById('city-map-toggle');
    button.focus({preventScroll:true});
    viewer.scrollIntoView({block:'nearest',behavior:'instant'});
  }
  function arrive(){
    if(closed)return;
    quit();
    land();
  }
  function change(delta){
    if(preparing||animation?.landing)return;
    index=(index+delta+places.length)%places.length;
    current=places[index];
    glide();
  }
  function lens(delta){
    if(preparing||animation?.landing)return;
    zoom.value=+zoom.value+delta;
    animation=null;
    panel.removeAttribute('data-moving');
    engine.streetMap(program);
  }
  go.onclick=async()=>{
    if(preparing||closed)return;
    if(animation?.landing){arrive();return;}
    land=()=>options().visitPlace(current.id,true);
    if(index===start&&target&&current.id==='spaceport'){
      preparing=true;label();
      try{
        const {goToConcept}=await loadPassport();
        if(closed)return;
        land=()=>goToConcept(target.id,options());
      }catch(error){
        if(closed)return;
        preparing=false;label();
        q('strong').textContent='重試太空路線';
        status.textContent='路線載入失敗，請再試一次。';
        go.focus();
        return;
      }
      preparing=false;go.disabled=false;go.focus();
    }
    glide(true);
  };
  q('[data-close]').onclick=quit;
  q('[data-prev]').onclick=()=>change(-1);
  q('[data-next]').onclick=()=>change(1);
  q('[data-out]').onclick=()=>lens(-15);
  q('[data-in]').onclick=()=>lens(15);
  zoom.oninput=()=>lens(0);
  panel.onwheel=e=>{if(e.ctrlKey)return;e.preventDefault();if(e.deltaY)lens(e.deltaY>0?-6:6);};
  panel.onkeydown=e=>{
    if(e.key==='Escape'){e.preventDefault();quit();return;}
    if(e.ctrlKey||e.metaKey||e.altKey||e.target===zoom)return;
    const act={'ArrowLeft':()=>change(-1),'ArrowRight':()=>change(1),
      '+':()=>lens(10),'=':()=>lens(10),'-':()=>lens(-10)}[e.key];
    if(act){e.preventDefault();act();}
  };
  panel.oncancel=e=>{e.preventDefault();quit();};
  panel.onclose=quit;
  viewer.append(panel);
  bounds();panel.showModal();
  viewer.setAttribute('data-overlook','');
  observer.observe(viewer);
  window.addEventListener('scroll',bounds,true);
  glide();
  return quit;
}

const style=`
body:has(.street-map[open]){overflow:hidden}
#city-scene:has(.street-map[open]){position:fixed;inset:0;z-index:1010;width:100%;height:100dvh;border:none;border-radius:0;max-width:none}
#city-scene #viewer[data-overlook]{width:100%;height:100dvh;min-height:0;max-height:none;flex:0 0 100%}
#city-scene:has(.street-map[open])>:not(#viewer){visibility:hidden}
#city-scene .street-map{position:fixed;inset:auto;padding:0;margin:0;overflow:clip;min-width:0;min-height:0;max-width:none;max-height:none;border:0;box-shadow:none;outline:none;color:white;background:transparent;font-family:inherit;container-type:inline-size;user-select:none}
.street-map::backdrop{background:#092c3017}
.street-map[open]{display:flex;justify-content:space-between;flex-direction:column;align-items:center}
.street-map header,.street-map footer,.street-map .map-lens,.map-north{display:flex;justify-content:space-between;align-items:center;gap:4px}
.street-map header{width:100%;box-sizing:border-box;padding:max(9px,env(safe-area-inset-top)) max(9px,env(safe-area-inset-right)) 9px max(9px,env(safe-area-inset-left));background:linear-gradient(#132d4166,transparent)}
.street-map button,.street-map .map-lens,.map-north,.street-map footer{background:#123c40f7;color:#fffdf4;border:1px solid #f0fcf497;border-radius:14px;box-shadow:0 3px 14px #09252d3b}
.street-map button{line-height:1.2;min-width:44px;min-height:44px;padding:4px 10px;cursor:pointer;font:inherit;font-weight:700;font-size:15px}
.street-map button:focus-visible,.street-map input:focus-visible{outline:3px solid #ffca61;outline-offset:-3px}
.street-map input{width:clamp(50px,17cqw,185px);margin:0;height:44px;cursor:ew-resize;accent-color:#f7c269}
.street-map .map-lens{gap:0}
.street-map .map-lens button,.street-map footer button{box-shadow:none;background:transparent;border:none;font-size:22px;padding:4px}
.street-map button:hover:not(:disabled){background:#226263}
.map-north{padding:0 11px;min-height:44px;font-size:14px;font-weight:bold}
.map-north i,.map-north i:before{display:block;width:13px;height:22px;background:#f7efe3;clip-path:polygon(50% 0,100% 100%,50% 74%,0 100%)}
.map-north i:before{content:"";background:#efaa45;clip-path:inset(0 50% 0 0)}
.street-map footer{margin:0 5px max(10px,env(safe-area-inset-bottom));max-width:calc(100% - 10px);padding:4px;gap:1px}
.street-map footer button[data-goal]{display:grid;gap:2px;min-width:min(56cqw,222px);padding:7px 10px;font-size:16px;font-weight:bold;border-radius:10px;background:#ffd47c;color:#153835}
.street-map [data-goal] small{font-size:12px;font-weight:500}
.street-map footer button[data-goal]:hover:not(:disabled){background:#ffe7b6}
.street-map button:disabled{opacity:.55}
.street-map .map-point{position:absolute;pointer-events:none;display:grid;justify-items:center;left:50%;top:50%;transform:translate(-50%,-100%);filter:drop-shadow(0 3px 3px #06241f6b)}
.street-map .map-point b{padding:6px 11px;line-height:1.2;border-radius:8px;background:#143d40;color:white;font-size:14px}
.street-map .map-point i{width:3px;height:25px;background:white}
.street-map .map-point:after{content:"";position:absolute;bottom:0;transform:translateY(50%);width:10px;height:10px;border-radius:100%;background:#f7ad33;border:3px solid white;box-shadow:0 0 0 5px #24666270}
.street-map button.map-neighbour{position:absolute;white-space:nowrap;width:max-content;transform:translate(-50%,-100%);background:#fffcf0e8;color:#154247;border-color:#faf9ed;padding:0 8px;font-size:13px;font-weight:700;border-radius:15px}
.street-map button.map-neighbour[data-below]{transform:translate(-50%,14px)}
.street-map button.map-neighbour[data-below]:after{top:-19px;box-shadow:0 10px 0 -3px white}
.street-map button.map-neighbour:hover:not(:disabled){color:white}
.street-map button.map-neighbour:after{content:"";position:absolute;bottom:-5px;left:50%;transform:translateX(-50%);height:8px;width:8px;background:#277568;border:2px solid white;border-radius:100%}
.street-map[data-moving] :is(.map-point,.map-neighbour),.street-map[data-flight] :is(.map-lens,[data-prev],[data-next],.map-north){visibility:hidden}
@media(max-height:430px){.street-map header{padding:4px 6px}.street-map footer{margin-bottom:max(4px,env(safe-area-inset-bottom))}}
`;
