import * as T from '../../vendor/three.module.js';

// Walkable educational interior; dimensions and gravity are simplified.
// Keep one canvas and one WebGL context. The existing flight is suspended
// while this scene owns the renderer; return restores its exact held state.
export function mountStationTour({viewport,view,onExit}) {
  const life=new AbortController(),signal=life.signal;
  const root=document.createElement('section');
  root.className='station-tour';
  root.setAttribute('aria-label','太空站第一人稱參觀');
  root.tabIndex=0;
  root.style.cssText='position:absolute;inset:0;z-index:3;color:#effaff;font:600 14px/1.4 system-ui;pointer-events:none;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden';
  const button=(label,fn)=>{
    const b=document.createElement('button'); b.type='button';b.textContent=label;
    b.style.cssText='pointer-events:auto;min-height:44px;min-width:44px;padding:7px 10px;border:1px solid #90b8cc;border-radius:8px;background:#082b3be8;color:white;font:600 14px system-ui;touch-action:none';
    b.addEventListener('click',fn,{signal});return b;
  };
  const panel=document.createElement('div');
  panel.style.cssText='pointer-events:auto;align-self:center;margin:54px 8px 0;max-width:calc(100% - 16px);background:#092333ed;padding:8px 10px;border-radius:10px;display:flex;flex-wrap:wrap;gap:8px;align-items:center';
  const title=document.createElement('strong');title.textContent='太空站｜主走廊';
  const exit=button('回到停靠畫面',onExit);
  panel.append(title,exit);
  const lower=document.createElement('div');
  lower.style.cssText='margin:0 8px 8px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center;background:#092333dc;padding:8px;border-radius:10px;pointer-events:auto';
  const hint=document.createElement('span');
  hint.style.cssText='width:100%;text-align:center;font-size:12px';hint.textContent='WASD／方向鍵移動、Q/E 或拖曳轉頭。這是可行走的教學示意，實際微重力太空站內並非如此行走。';
  const guide=document.createElement('span');
  guide.className='station-guide';
  guide.style.cssText='flex-basis:100%;min-width:0;text-align:center;font-size:12px;line-height:1.4;font-weight:700;color:#f5fcff';
  const corridorGuide='入站：直走青綠門到觀景艙；右側琥珀門進微重力艙。';
  guide.textContent=corridorGuide;
  hint.textContent='WASD／方向鍵移動，Q/E 或拖曳轉頭。教學示意，非實際微重力走法。';
  lower.append(guide,hint);
  // Keep every control at a stable position throughout movement, including
  // when a hotspot becomes available. An activated pointer must start on
  // this button, never on a movement key that was released after arrival.
  let interactionArmed=false,lookArmed=false;
  const interact=button('查看艙內設備',e=>{
    const allowed=!interact.disabled&&!held.size&&(e.detail===0||interactionArmed);
    interactionArmed=false;
    if(allowed)inspect();
  });
  const rowButton=';flex:1 1 0;min-width:0;height:44px;box-sizing:border-box;white-space:normal;line-height:1.15;padding:5px 6px;font-size:13px;visibility:hidden;pointer-events:none';
  interact.style.cssText+=rowButton;
  interact.disabled=true;
  interact.addEventListener('pointerdown',e=>{
    lookArmed=false;
    interactionArmed=!interact.disabled&&!held.size&&e.isPrimary&&e.button===0;
  },{signal});
  interact.addEventListener('pointercancel',()=>interactionArmed=false,{signal});
  const lookEquipment=button('看向設備',e=>{
    const allowed=!lookEquipment.disabled&&!held.size&&!experimentOpen&&(e.detail===0||lookArmed);
    lookArmed=false;
    if(!allowed||active!=='microgravity')return;
    // Voluntary camera orientation: target the existing central rack.
    // The eye's position and collision region remain exactly as before.
    const dx=6.45-x,dz=-1.35-z,dy=1.35-1.55;
    yaw=Math.atan2(-dx,-dz);
    pitch=Math.atan2(dy,Math.hypot(dx,dz));
    root.focus({preventScroll:true});
  });
  lookEquipment.id='station-look-equipment';
  lookEquipment.style.cssText+=rowButton;
  lookEquipment.disabled=true;
  lookEquipment.addEventListener('pointerdown',e=>{
    interactionArmed=false;
    lookArmed=!lookEquipment.disabled&&!held.size&&!experimentOpen&&e.isPrimary&&e.button===0;
  },{signal});
  lookEquipment.addEventListener('pointercancel',()=>lookArmed=false,{signal});
  const roomActions=document.createElement('div');
  roomActions.className='station-room-actions';
  roomActions.style.cssText='width:min(100%,420px);display:flex;gap:6px;justify-content:center;align-items:center;min-height:44px';
  roomActions.append(interact,lookEquipment);
  const movement=document.createElement('div');movement.className='station-movement';
  movement.style.cssText='width:min(100%,320px);display:grid;grid-template-columns:repeat(3,minmax(44px,1fr));gap:6px';
  const moveLayout=new ResizeObserver(()=>{
    // Six across where they fit; a balanced 3 × 2 grid on narrow screens.
    const wide=lower.clientWidth-16>=314;
    movement.style.gridTemplateColumns='repeat('+(wide?6:3)+',minmax(44px,1fr))';
  });
  moveLayout.observe(lower);
  const card=document.createElement('div');
  card.style.cssText='display:none;pointer-events:auto;align-self:center;max-width:min(90%,440px);max-height:50%;overflow:auto;background:#092333f5;border-radius:10px;padding:12px;box-sizing:border-box;z-index:2';
  const overlay=document.createElement('div');
  overlay.style.cssText='position:absolute;inset:0;z-index:-1;pointer-events:auto;touch-action:none;cursor:grab';
  root.append(overlay,panel,card,lower);viewport.append(root);
  let closed=false,cleanupExperiment=null,serial=0,raf=0,observer,scene,camera,renderer;
  let x=0,z=3.6,yaw=0,pitch=0,drag,active='',experimentOpen=false;
  const held=new Set();let stamp=0;
  const places=[{kind:'observation',title:'觀景艙',x:0,z:-10.1,near:(x,z)=>Math.abs(x)<2.1&&z<-8.1},
    {kind:'microgravity',title:'微重力實驗艙',x:4.8,z:-1,near:(x,z)=>x>3.15&&Math.abs(z+1)<2.25}];
  function clearCard(){
    serial++;experimentOpen=false;cleanupExperiment?.();cleanupExperiment=null;
    card.style.display='none';card.replaceChildren();held.clear();
  }
  async function inspect(){
    const place=places.find(p=>p.kind===active);
    if(!place)return;
    clearCard();experimentOpen=true;const req=serial;
    card.style.display='block';
    const heading=document.createElement('h3');heading.textContent=place.title;
    const inner=document.createElement('div');inner.textContent='正在準備實驗…';
    card.append(heading,button('關閉實驗',()=>{clearCard();root.focus();}),inner);
    try{
      const m=await import('./station-experiments.js');
      if(closed||serial!==req)return;
      inner.replaceChildren();cleanupExperiment=m.mountStationExperiment(inner,place.kind);
    }catch(e){if(!closed&&serial===req)inner.textContent='實驗暫時無法載入，請關閉後再試；你仍可繼續參觀。';}
  }
  function fallback(){
    root.setAttribute('aria-label','太空站文字備援');
    root.style.background='#152f42';overlay.style.pointerEvents='none';title.textContent='太空站｜文字備援';
    hint.textContent='3D 暫無法顯示：從對接口沿主走廊前進，到觀景艙；右側是微重力實驗艙。以下是文字備援與可操作的兩個實驗，不是 3D 參觀。';
    moveLayout.disconnect();
    lower.replaceChildren(hint);
    for(const place of places){
      lower.append(button(place.kind==='observation'?'地球觀測實驗':'微重力實驗',()=>{active=place.kind;inspect();}));
    }
    root.addEventListener('keydown',e=>{
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(experimentOpen){clearCard();root.focus({preventScroll:true});}else onExit();}
    },{signal});
    root.focus({preventScroll:true});
    return destroy;
  }
  function destroy(){
    if(closed)return;closed=true;life.abort();cancelAnimationFrame(raf);observer?.disconnect();moveLayout.disconnect();
    clearCard();root.remove();
    scene?.traverse(obj=>{obj.geometry?.dispose();if(obj.material){for(const m of [].concat(obj.material)){m.map?.dispose();m.dispose();}}});
    view?.lunar?.record([]);
  }
  if(!view?.lunar)return fallback();
  renderer=view.lunar.renderer;
  try{
    scene=new T.Scene();scene.background=new T.Color(0x102432);
    camera=new T.PerspectiveCamera(68,1,.08,65);
    const material=(color)=>new T.MeshBasicMaterial({color});
    const mat={wall:material(0xc2d6df),floor:material(0x405967),trim:material(0x677e8d),dark:material(0x192f45),glass:material(0x14385c),teal:material(0x47b8b6),amber:material(0xe8ac60),white:material(0xf0f5fa),blue:material(0x327ac3),earth:material(0x397caa),land:material(0x709b70)};
    function box(w,h,d,x,y,z,m){let o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);scene.add(o);return o;}
    // In-world door plates generated locally with the existing renderer.
    // No external fonts, image fetches, or initial assets are added.
    function sign(label,color,x,y,z,angle){
      const textureSource=document.createElement('canvas');
      textureSource.width=224;textureSource.height=56;
      const ctx=textureSource.getContext('2d');
      if(!ctx)return; // text guide remains available if 2D canvas fails.
      ctx.fillStyle=color;ctx.fillRect(0,0,224,56);
      ctx.fillStyle='#102432';ctx.fillRect(3,3,218,50);
      ctx.fillStyle='#f5fcff';ctx.font='700 30px "Noto Sans TC","Microsoft JhengHei",sans-serif';
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,112,29,210);
      const map=new T.CanvasTexture(textureSource);
      map.colorSpace=T.SRGBColorSpace;
      map.generateMipmaps=false;map.minFilter=T.LinearFilter;
      const plate=new T.Mesh(new T.PlaneGeometry(2.32,.58),new T.MeshBasicMaterial({map,side:T.DoubleSide}));
      plate.position.set(x,y,z);plate.rotation.y=angle;plate.name=label;scene.add(plate);
    }
    // Corridor has a real open side hatch at the lab and open forward hatch.
    box(3.7,.15,17,0,-.08,-3.5,mat.floor);box(3.7,.18,17,0,2.7,-3.5,mat.wall);
    box(.18,2.7,17,-1.94,1.35,-3.5,mat.wall);
    box(.18,2.7,4.05,1.94,1.35,2.975,mat.wall);
    box(.18,2.7,8.9,1.94,1.35,-7.55,mat.wall);
    box(3.7,2.7,.18,0,1.35,5,mat.trim);
    // Handrails and repeating portal beams give depth cues.
    for(let k=0;k<7;k++){
      const v=4-2.05*k;
      box(.14,.17,.1,-1.75,1.12,v,mat.amber);box(.12,.12,1.8,-1.77,1.12,v-.9,mat.amber);
      box(.12,2.7,.12,-1.79,1.35,v,mat.trim);
      box(3.5,.1,.18,0,2.58,v,mat.white);
    }
    for(let k=0;k<12;k++)box(.08,.015,.45,0,.005,4-k*1.3,mat.teal);
    // Lab room has real side walls, rack depth and an open side doorway.
    box(5.2,.15,4.6,4.5,-.08,-1,mat.floor);
    box(5.2,.16,4.6,4.5,2.7,-1,mat.wall);
    for(const zz of [-3.3,1.3])box(5.2,2.7,.16,4.5,1.35,zz,mat.wall);
    box(.18,2.7,4.6,7.1,1.35,-1,mat.wall);
    for(let k=0;k<3;k++){
      box(.8,2,.65,6.45,1.05,-2.4+k*1.05,mat.dark);
      box(.65,.34,.04,5.99,1.52,-2.4+k*1.05,mat.teal);
    }
    box(.1,2.6,.18,2.02,1.3,-3.02,mat.amber);box(.1,2.6,.18,2.02,1.3,1.02,mat.amber);
    sign('微重力實驗艙','#e8ac60',1.83,2.31,-1,-Math.PI/2);
    // Observation cabin: black window wall with simplified globe outside.
    box(4.5,.15,4.5,0,-.08,-11.7,mat.floor);box(4.5,.16,4.5,0,2.7,-11.7,mat.wall);
    for(const xx of [-2.25,2.25])box(.16,2.7,4.5,xx,1.35,-11.7,mat.wall);
    box(4.5,.42,.2,0,.21,-13.96,mat.dark);box(4.5,.48,.2,0,2.46,-13.96,mat.dark);
    for(const xx of [-2.12,0,2.12])box(.12,2,.2,xx,1.32,-13.96,mat.dark);
    const earth=new T.Mesh(new T.SphereGeometry(3.5,20,12),mat.earth);
    earth.position.set(.5,-1.7,-20);scene.add(earth);
    const land=new T.Mesh(new T.SphereGeometry(.65,12,8),mat.land);land.position.set(.4,-.6,-16.85);land.scale.set(1.5,.55,.22);scene.add(land);
    box(3.6,.12,.16,0,2.58,-9.8,mat.teal);
    sign('觀景艙','#47b8b6',0,2.31,-9.2,0);
    view.lunar.record([scene]);
    const resize=()=>{const cv=renderer.domElement;camera.aspect=Math.max(1,cv.clientWidth)/Math.max(1,cv.clientHeight);camera.updateProjectionMatrix();};
    observer=new ResizeObserver(resize);observer.observe(viewport);resize();
    // Bound the eye to the walkable union, with clearance from wall/racks.
    const valid=(a,b)=>(Math.abs(a)<1.63&&b>-11.9&&b<4.65)||(a>=1.35&&a<5.8&&b>-2.72&&b<.72);
    function tick(now){
      if(closed)return;
      const dt=Math.min(.05,(now-(stamp||now))/1000);stamp=now;
      if(!experimentOpen){
        const h=k=>held.has(k);
        let forward=(h('w')||h('arrowup')?1:0)-(h('s')||h('arrowdown')?1:0);
        let side=(h('d')||h('arrowright')?1:0)-(h('a')||h('arrowleft')?1:0);
        yaw+=((h('q')?1:0)-(h('e')?1:0))*dt*1.8;
        const length=Math.hypot(forward,side)||1, distance=2.2*dt/length;
        const dx=(side*Math.cos(yaw)-forward*Math.sin(yaw))*distance;
        const dz=(-forward*Math.cos(yaw)-side*Math.sin(yaw))*distance;
        if(valid(x+dx,z))x+=dx;if(valid(x,z+dz))z+=dz;
      }
      camera.position.set(x,1.55,z);camera.rotation.set(pitch,yaw,0,'YXZ');
      const next=places.find(p=>p.near(x,z));
      active=next?.kind||'';title.textContent='太空站｜'+(next?.title||'主走廊');
      const copy=next?(next.kind==='microgravity'?'已抵達微重力艙，可選「看向設備」或自由轉頭，再操作實驗。':'已抵達觀景艙，可操作下方實驗。'):corridorGuide;
      if(guide.textContent!==copy)guide.textContent=copy;
      const ready=!!next;
      if(interact.disabled===ready){
        interact.disabled=!ready;
        interact.style.visibility=ready?'visible':'hidden';
        interact.style.pointerEvents=ready?'auto':'none';
        interactionArmed=false;
      }
      if(next)interact.textContent='操作'+next.title+'實驗';
      const canLook=next?.kind==='microgravity'&&!experimentOpen;
      if(lookEquipment.disabled===canLook){
        lookEquipment.disabled=!canLook;
        lookEquipment.style.visibility=canLook?'visible':'hidden';
        lookEquipment.style.pointerEvents=canLook?'auto':'none';
        lookArmed=false;
      }
      root.dataset.position=[x.toFixed(2),z.toFixed(2)].join(',');root.dataset.room=active||'corridor';
      root.dataset.yaw=yaw.toFixed(4);root.dataset.pitch=pitch.toFixed(4);
      renderer.setRenderTarget(null);renderer.clear(true,true,false);renderer.render(scene,camera);
      raf=requestAnimationFrame(tick);
    }
    for(const [label,key] of [['↑','w'],['↓','s'],['←','a'],['→','d'],['↶','q'],['↷','e']]){
      const b=button(label,e=>{e.preventDefault();e.stopPropagation();});b.setAttribute('aria-label',({w:'前進',s:'後退',a:'向左走',d:'向右走',q:'向左轉',e:'向右轉'})[key]);
      b.addEventListener('pointerdown',e=>{if(experimentOpen)return;e.preventDefault();interactionArmed=lookArmed=false;b.setPointerCapture(e.pointerId);held.add(key);},{signal});
      for(const name of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(name,()=>held.delete(key),{signal});
      movement.append(b);
    }
    lower.append(movement,roomActions);
    const keys=new Set(['w','a','s','d','q','e','arrowup','arrowdown','arrowleft','arrowright']);
    root.addEventListener('keydown',e=>{
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(experimentOpen){clearCard();root.focus({preventScroll:true});}else onExit();return;}
      if(e.target.closest('button,a,input,select')||experimentOpen)return;
      const key=e.key.toLowerCase();if(keys.has(key)){held.add(key);e.preventDefault();e.stopPropagation();}
    },{signal});
    window.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()),{signal});
    window.addEventListener('blur',()=>held.clear(),{signal});
    document.addEventListener('visibilitychange',()=>{held.clear();stamp=0;},{signal});
    overlay.addEventListener('pointerdown',e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY};overlay.setPointerCapture(e.pointerId);root.focus({preventScroll:true});},{signal});
    overlay.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;yaw-=(e.clientX-drag.x)*.006;pitch=Math.max(-1,Math.min(1,pitch-(e.clientY-drag.y)*.005));drag.x=e.clientX;drag.y=e.clientY;},{signal});
    for(const name of ['pointerup','pointercancel','lostpointercapture'])overlay.addEventListener(name,()=>drag=null,{signal});
    root.focus({preventScroll:true});raf=requestAnimationFrame(tick);
    return destroy;
  }catch(error){console.warn('Station tour unavailable',error);return fallback();}
}
