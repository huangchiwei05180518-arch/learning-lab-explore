'use strict';
(()=>{
const $=id=>document.getElementById(id), canvas=$('sky'),ctx=canvas.getContext('2d');
let compact=false,mode='galaxy',yaw=-.3,pitch=.7,zoom=1,w=800,h=500,seed=20261118,drag=null,dragged=false;
let solarPan={x:0,y:0};
const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const gaussian=()=>Math.sqrt(-2*Math.log(Math.max(.0001,rnd())))*Math.cos(rnd()*6.283);
const stars=[];for(let i=0;i<6000;i++){
 const r=Math.sqrt(rnd())*1.1,arm=i%4,a=arm*Math.PI/2+Math.log(r+.13)*2.8+gaussian()*.14;
 stars.push({x:Math.cos(a)*r,y:gaussian()*.018,z:Math.sin(a)*r,s:rnd()*1.1+.2,c:i%8===0?'#ffdfbd':'#a8caf6',alpha:.16+rnd()*.67});
}
const diskPointCount=stars.length;
for(let i=0;i<1600;i++)stars.push({x:gaussian()*.17,y:gaussian()*.047,z:gaussian()*.08,s:rnd()+.3,c:'#ffe4c0',alpha:rnd()*.7+.1});
const backdrop=Array.from({length:160},()=>({x:rnd(),y:rnd(),s:rnd()*.8+.2,a:rnd()*.35+.08}));
// On-screen periods in seconds, compressed to make motion easy to compare.
const planets=[
  ['水星',.16,4,'#aaa59c','mercury',14,26],
  ['金星',.25,5,'#d5b37b','venus',22,-30],
  ['地球',.34,7,'#83c6df','earth',30,15],
  ['火星',.43,5,'#d48765','mars',43,16],
  ['木星',.59,14,'#d9b893','jupiter',62,10],
  ['土星',.75,10,'#d2c099','saturn',83,12],
  ['天王星',.91,8,'#9ddad9','uranus',112,-17],
  ['海王星',1.08,8,'#6c98de','neptune',153,16]
];
const solarBodies=[{id:'sun',name:'太陽',size:17,extent:1,spinPeriod:24,point:[0,0,0]}, ...planets.map(([name,orbit,size,,id,period,spinPeriod],i)=>{
  const angle=i*.91+.3;
  return {id,name,size,orbit,angle,period,spinPeriod,extent:id==='saturn'?2.32:1,point:[Math.cos(angle)*orbit,0,Math.sin(angle)*orbit]};
})];
const earthBody=solarBodies.find(body=>body.id==='earth');
const solarMotionPreference=matchMedia('(prefers-reduced-motion: reduce)');
let solarTime=0, solarPlaying=!solarMotionPreference.matches, solarFrame=null, solarLastFrame=null, solarInView=true;
const points={center:[0,0,0],arms:[-.62,0,-.43],sun:[.54,0,.35]};
const gaia = new Image();
gaia.addEventListener('load', () => { if (mode === 'galaxy') draw(); });
gaia.src = 'assets/space/milky-way-gaia.webp';

const closeup = $('bodyCloseup'), bodySelect = $('spaceBody'), bodyCanvas = $('spaceGlobe');
const bodyContext = bodyCanvas.getContext('2d');
const bodyColors = new Map([['sun','#ffca69'], ...planets.map(([, , , color, id]) => [id,color])]);
const failedModels = new Set();
let solarRenderer, solarModelTask, moonModelTask, modelYaw = -.32, modelPitch = .55, modelPointer;
const topics={
 center:['銀河系 / 中央區域','銀河中央不是太陽','中央較明亮的區域聚集大量恆星，並有棒狀結構。整個銀河系不是以太陽為中心；太陽只是其中一顆恆星。','這是結構導覽，不用亮度判斷星星的大小或真實密度。'],
 arms:['銀河系 / 盤面','旋臂不是實體的線','從上方看，恆星、氣體與塵埃形成盤面上的旋臂結構。改成斜看，就能比較盤面的薄與中央區域的隆起。','圖中的旋臂經過簡化，並不是所有旋臂的精確形狀與數量。'],
 sun:['銀河系 / 我們的位置','太陽系，在獵戶支臂附近','太陽系位於銀河盤面的獵戶支臂附近，距離銀河中央約 26,000 光年。它不是銀河中心，也不在銀河外面。','一光年，是光走一年的距離。點下方按鈕換到太陽系尺度。']
};
function sceneFit(){return compact?Math.min(w*.44,h*.48):Math.min(w,h)*.4}
function sceneOrigin(){return {x:w/2,y:h*(compact?.5:.43)}}
function project(x,y,z) {
  const X=x*Math.cos(yaw)-z*Math.sin(yaw), Z=x*Math.sin(yaw)+z*Math.cos(yaw);
  const Y=y*Math.cos(pitch)-Z*Math.sin(pitch), depth=y*Math.sin(pitch)+Z*Math.cos(pitch);
  const origin=sceneOrigin(), fit=sceneFit();
  const offset=mode==='solar'?solarPan:{x:0,y:0};
  return {x:origin.x+(X*zoom+offset.x)*fit,y:origin.y+(Y*zoom+offset.y)*fit,d:depth};
}

function solarPanAt(pan,fit,origin,ratio,from,to) {
  return {
    x:(pan.x-(from.x-origin.x)/fit)*ratio+(to.x-origin.x)/fit,
    y:(pan.y-(from.y-origin.y)/fit)*ratio+(to.y-origin.y)/fit
  };
}

function zoomSolarTo(next, from=sceneOrigin(), to=from) {
  solarPan=next<=1&&!$('solarFocus').value?{x:0,y:0}:solarPanAt(solarPan,sceneFit(),sceneOrigin(),next/zoom,from,to);
  zoom=next;
}

function moveSolarView(dx,dy) {
  const fit=sceneFit();
  solarPan={x:solarPan.x+dx/fit,y:solarPan.y+dy/fit};
}

function advanceSolarTime(seconds) {
  const followed=solarBodies.find(body=>body.id===$('solarFocus').value);
  const before=followed&&project(...followed.point);
  solarTime+=seconds;
  for (const body of solarBodies) {
    if (!body.period) continue;
    const angle=body.angle+2*Math.PI*(solarTime%body.period)/body.period;
    // Keep the same point object for a planet being dragged around as a pivot.
    body.point[0]=Math.cos(angle)*body.orbit;
    body.point[2]=Math.sin(angle)*body.orbit;
  }
  if (before) {
    const after=project(...followed.point);
    moveSolarView(before.x-after.x,before.y-after.y);
  }
}

function solarCanAnimate() {
  return mode==='solar'&&solarPlaying&&solarInView&&!document.hidden&&!closeup.open;
}

function scheduleSolarAnimation() {
  if (solarCanAnimate()) {
    if (solarFrame===null) solarFrame=requestAnimationFrame(animateSolarFrame);
  } else {
    if (solarFrame!==null) cancelAnimationFrame(solarFrame);
    solarFrame=null;
    solarLastFrame=null;
  }
}

function animateSolarFrame(now) {
  solarFrame=null;
  if (!solarCanAnimate()) return;
  if (solarLastFrame===null) solarLastFrame=now;
  const elapsed=now-solarLastFrame;
  if (elapsed>=1000/24) {
    solarLastFrame=now;
    advanceSolarTime(Math.min(elapsed,150)/1000);
    draw();
  }
  scheduleSolarAnimation();
}

function syncSolarPlayback() {
  const button=$('solarPlayback');
  button.hidden=mode!=='solar';
  button.textContent=solarPlaying?'暫停動畫':'播放動畫';
  scheduleSolarAnimation();
}

function pickSolarBody(anchor) {
  let closest=null, distance=Infinity;
  for (const body of solarBodies) {
    const {x,y}=project(...body.point);
    const offset=Math.hypot(anchor.x-x,anchor.y-y);
    if (offset<=Math.max(16,body.size*zoom)&&offset<distance) {
      closest=body;
      distance=offset;
    }
  }
  return closest;
}

function solarOrbitPivot(anchor=sceneOrigin()) {
  const selected=solarBodies.find(body=>body.id===$('solarFocus').value);
  if (selected) {
    const {x,y}=project(...selected.point);
    if (x>=0&&x<=w&&y>=0&&y<=h) return selected.point;
  }
  const closest=pickSolarBody(anchor);
  if (closest) return closest.point;

  // Invert the projection on the plane through the Sun at camera depth zero.
  const origin=sceneOrigin(), fit=sceneFit();
  const x=((anchor.x-origin.x)/fit-solarPan.x)/zoom;
  const y=((anchor.y-origin.y)/fit-solarPan.y)/zoom;
  const z=-y*Math.sin(pitch);
  return [x*Math.cos(yaw)+z*Math.sin(yaw),y*Math.cos(pitch),z*Math.cos(yaw)-x*Math.sin(yaw)];
}

function setSceneAngles(nextYaw,nextPitch,pivot=null) {
  const before=pivot&&project(...pivot);
  yaw=nextYaw;
  const minPitch=mode==='solar'?-Math.PI/2:.15;
  pitch=Math.max(minPitch,Math.min(Math.PI/2,nextPitch));
  if (before) {
    const after=project(...pivot);
    moveSolarView(before.x-after.x,before.y-after.y);
  }
}

function focusSolarBody(id) {
  const body=solarBodies.find(item=>item.id===id);
  if (!body) return;
  const targetZoom=clampZoom(Math.min(w,h)*.34/(body.size*body.extent));
  $('solarFocus').value=id;
  zoomSolarTo(targetZoom,project(...body.point),sceneOrigin());
  $('recenterSolar').hidden=false;
  $('sceneName').textContent='太陽系・'+solarBodyName(body);
  show(id);
  draw();
}
function glow(x,y,r,color){const grad=ctx.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,color);grad.addColorStop(1,'transparent');ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,r*2,r*2);}

function paintGaiaDisk() {
  if (!gaia.naturalWidth) return false;
  // Match the Sun position in the labelled ESA image while keeping the guide's spatial targets.
  const sunDistance = Math.hypot(points.sun[0], points.sun[2]);
  const half = sunDistance * 540 / 214;
  const downX = points.sun[0] / sunDistance;
  const downZ = points.sun[2] / sunDistance;
  const corner = project((downZ - downX) * half, 0, (-downX - downZ) * half);
  const right = project((-downZ - downX) * half, 0, (downX - downZ) * half);
  const bottom = project((downZ + downX) * half, 0, (-downX + downZ) * half);
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.transform(right.x-corner.x, right.y-corner.y, bottom.x-corner.x, bottom.y-corner.y, corner.x, corner.y);
  ctx.drawImage(gaia, 0, 0, 1, 1);
  ctx.restore();
  return true;
}

function requestSolarModels() {
  if (solarModelTask) return solarModelTask;
  const refresh = () => {
    if (mode === 'solar') draw();
    if (closeup.open) paintCloseup();
  };
  solarModelTask = import('./galaxy-models.js').then(({createSolarRenderer}) => {
    solarRenderer = createSolarRenderer(refresh);
    return Promise.all([...bodyColors.keys()].map(id => solarRenderer.load(id).catch(() => {
      failedModels.add(id);
      refresh();
    })));
  }).catch(() => {
    for (const id of bodyColors.keys()) failedModels.add(id);
    refresh();
  });
  return solarModelTask;
}

function requestMoonModel() {
  moonModelTask ??= requestSolarModels().then(() => {
    if (!solarRenderer) throw Error('Solar renderer unavailable');
    return solarRenderer.load('moon', './assets/moon.glb');
  }).catch(() => {
    failedModels.add('moon');
    if (closeup.open) paintCloseup();
  });
}

function paintBodyFallback(target, {id,x,y,radius}, pitch) {
  if (id === 'saturn') {
    target.strokeStyle = '#bca77b';
    target.beginPath();
    target.ellipse(x, y, radius*2.32, Math.max(1, radius*2.32*Math.abs(Math.sin(pitch))), -.22, 0, 2*Math.PI);
    target.stroke();
  }
  const shade = target.createRadialGradient(x-radius*.27,y-radius*.33,0,x,y,radius);
  const color = id === 'moon' ? '#b5bcc6' : bodyColors.get(id);
  shade.addColorStop(0, color);
  shade.addColorStop(.52, color);
  shade.addColorStop(1, id === 'sun' ? '#bd5e28' : '#243244');
  target.fillStyle = shade;
  target.beginPath();
  target.arc(x, y, radius, 0, 2*Math.PI);
  target.fill();
}

function paintCloseup() {
  const {width,height} = bodyCanvas.getBoundingClientRect();
  if (!width || !height) return;
  const ratio = Math.min(devicePixelRatio || 1, 2);
  if (bodyCanvas.width !== Math.round(width*ratio) || bodyCanvas.height !== Math.round(height*ratio)) {
    bodyCanvas.width = Math.round(width*ratio);
    bodyCanvas.height = Math.round(height*ratio);
  }
  bodyContext.setTransform(ratio,0,0,ratio,0,0);
  bodyContext.clearRect(0,0,width,height);
  const id = bodySelect.value;
  const pair = id === 'earth';
  if (pair) requestMoonModel();
  const radius = Math.min(width,height) * (pair ? .25 : id === 'saturn' ? .19 : .36);
  const bodies = [{id, x:width*(pair ? .34 : .5), y:height/2, d:0, radius}];
  if (pair) bodies.push({id:'moon', x:width*.76, y:height/2, d:0, radius:radius*.27});
  for (const body of bodies) {
    if (!solarRenderer?.has(body.id)) paintBodyFallback(bodyContext, body, modelPitch);
  }
  solarRenderer?.render(bodyContext, bodies, {width,height,ratio,pitch:modelPitch,yaw:modelYaw});
  const loaded = bodies.every(body => solarRenderer?.has(body.id));
  $('spaceModelPair').hidden = !pair;
  const status = $('spaceModelStatus');
  status.textContent = loaded ? '拖曳旋轉，或使用方向鍵觀察。'
    : bodies.some(body => failedModels.has(body.id)) || solarRenderer?.unavailable ? '部分模型以簡圖顯示。' : '正在載入 NASA 模型。';
}

function moveCloseup(dx,dy) {
  modelYaw += dx;
  modelPitch = Math.max(-1.45,Math.min(1.45,modelPitch+dy));
  paintCloseup();
}

bodySelect.addEventListener('change', () => {
  modelYaw = -.32;
  modelPitch = .55;
  focusSolarBody(bodySelect.value);
  paintCloseup();
});
$('openBodyCloseup').addEventListener('click', () => {
  requestSolarModels();
  if ($('solarFocus').value) bodySelect.value=$('solarFocus').value;
  closeup.showModal();
  scheduleSolarAnimation();
  paintCloseup();
});
closeup.addEventListener('close',scheduleSolarAnimation);
$('closeBodyCloseup').addEventListener('click', () => closeup.close());
bodyCanvas.addEventListener('keydown', event => {
  const steps = {ArrowLeft:[-.16,0],ArrowRight:[.16,0],ArrowUp:[0,.14],ArrowDown:[0,-.14]};
  const step = steps[event.key];
  if (!step || event.ctrlKey || event.metaKey || event.altKey) return;
  event.preventDefault();
  moveCloseup(...step);
});
bodyCanvas.addEventListener('pointerdown', event => {
  if (event.button !== 0 || modelPointer !== undefined) return;
  modelPointer = {id:event.pointerId,x:event.clientX,y:event.clientY};
  bodyCanvas.setPointerCapture(event.pointerId);
  bodyCanvas.focus({preventScroll:true});
});
bodyCanvas.addEventListener('pointermove', event => {
  if (event.pointerId !== modelPointer?.id) return;
  moveCloseup((event.clientX-modelPointer.x)*.009,(event.clientY-modelPointer.y)*.009);
  modelPointer.x = event.clientX;
  modelPointer.y = event.clientY;
});
bodyCanvas.addEventListener('lostpointercapture', () => { modelPointer = undefined; });
// If a visible planet is near the edge, place its full name on the inside.
// A planet panned off screen must not leave a floating label on the border.
function planetLabelX(x,radius,width,textWidth) {
  if(x<0 || x>width) return null;
  const gap=radius+5, inset=4, right=x+gap;
  return right+textWidth<=width-inset?right:Math.max(inset,x-gap-textWidth);
}
// At a narrow projection, two adjacent names can land on the same row or
// cover a different planet. Keep every visible name; prefer close labels.
function compactPlanetLabels(plan,width,height,origin){
 const box=(x,y,w,h)=>({x,y,w,h});
 const sun = origin.radius ?? 13;
 const used=[box(origin.x-sun,origin.y-sun,2*sun,2*sun),...plan.map(q=>box(q.x-q.r-2,q.y-q.r-2,2*q.r+4,2*q.r+4))];
 const area=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
 const result=[];
 for(const q of plan){
  if(!q.name || q.x<0 || q.x>width || q.y<0 || q.y>height)continue;
  const ideal=planetLabelX(q.x,q.r,width,q.tw),opposite=ideal<q.x?q.x+q.r+5:q.x-q.r-5-q.tw;
  let best=null;
  for(const dy of [0,-8,8,-16,16,-24,24])for(const [side,x] of [ideal,opposite].entries()){
   const rect=box(Math.max(3,Math.min(width-q.tw-3,x)),Math.max(2,Math.min(height-16,q.y-7+dy)),q.tw,14);
   const score=used.reduce((sum,b)=>sum+area(rect,b),0)*100+Math.abs(dy)+side*2;
   if(!best || score<best.score)best={rect,score};
  }
  used.push(best.rect);result.push({q,rect:best.rect});
 }
 return result;
}
function draw() {
  const sky = ctx.createRadialGradient(w*.5,h*.43,0,w*.5,h*.43,Math.max(w,h)*.57);
  sky.addColorStop(0,'#121c32');
  sky.addColorStop(1,'#070d18');
  ctx.fillStyle = sky;
  ctx.fillRect(0,0,w,h);
  for (const s of backdrop) {
    ctx.globalAlpha=s.a;
    ctx.fillStyle='#c6d8ed';
    ctx.beginPath();
    ctx.arc(s.x*w,s.y*h,s.s,0,7);
    ctx.fill();
  }
  ctx.globalAlpha=1;
  if (mode === 'galaxy') drawGalaxy();
  else drawSolar();
  updateMarkers();
}

function drawGalaxy() {
  const center = project(0,0,0);
  const hasDisk = paintGaiaDisk();
  const start = hasDisk ? diskPointCount : 0;
  for (let i = start; i < stars.length; i++) {
    const s = stars[i], p = project(s.x,s.y,s.z);
    ctx.globalAlpha = s.alpha * (hasDisk ? .12 : 1);
    ctx.fillStyle = s.c;
    ctx.fillRect(p.x,p.y,s.s*zoom,s.s*zoom);
  }
  ctx.globalAlpha = 1;
  glow(center.x,center.y,Math.min(w,h)*.065*zoom,hasDisk?'#ffe1b53a':'#ffe1b583');
  const sun = project(...points.sun);
  glow(sun.x,sun.y,17,'#ffc76b80');
  ctx.fillStyle='#ffe9b6';
  ctx.beginPath();
  ctx.arc(sun.x,sun.y,3.5,0,7);
  ctx.fill();
}

function drawSolar() {
  requestSolarModels();
  const bodies = solarBodies.map(body=>({
    ...body,radius:body.size*zoom,
    spin:2*Math.PI*(solarTime%Math.abs(body.spinPeriod))/body.spinPeriod,
    ...project(...body.point)
  }));
  const [sun,...worlds]=bodies;
  for (const [,r] of planets) {
    ctx.strokeStyle='#7494ac56';
    ctx.beginPath();
    for (let j=0; j<=100; j++) {
      const angle=j/100*Math.PI*2;
      const p=project(Math.cos(angle)*r,0,Math.sin(angle)*r);
      if (j) ctx.lineTo(p.x,p.y);
      else ctx.moveTo(p.x,p.y);
    }
    ctx.stroke();
  }
  const visible=bodies.filter(({x,y,radius,extent})=>{
    const edge=radius*extent;
    return x+edge>=0&&x-edge<=w&&y+edge>=0&&y-edge<=h;
  });
  if (visible.includes(sun)) glow(sun.x,sun.y,44*zoom,'#ffb74d88');
  for (const body of visible) {
    if (!solarRenderer?.has(body.id)) paintBodyFallback(ctx,body,pitch);
  }
  solarRenderer?.render(ctx,visible,{width:w,height:h,ratio:Math.min(devicePixelRatio||1,2),pitch,yaw});
  if (zoom>3) return;
  ctx.font='12px system-ui';
  ctx.fillStyle='#c0ced9';
  const labels = worlds.map(body => ({
    ...body, name:body.id === 'earth' ? '' : body.name,
    r:body.radius * (body.id === 'saturn' ? 2.32 : 1), tw:ctx.measureText(body.name).width
  }));
  if (!compact) {
    for (const q of labels) {
      const x = planetLabelX(q.x,q.r,w,q.tw);
      if (x !== null && q.name) ctx.fillText(q.name,x,q.y+4);
    }
    return;
  }
  for (const {q,rect} of compactPlanetLabels(labels,w,h,sun)) {
    const y=rect.y+7;
    if (Math.abs(y-q.y)>9) {
      const x=q.x<rect.x?rect.x-2:rect.x+rect.w+2,dx=x-q.x,dy=y-q.y,d=Math.hypot(dx,dy)||1;
      ctx.strokeStyle='#77909f';
      ctx.beginPath();
      ctx.moveTo(q.x+dx/d*(q.r+2),q.y+dy/d*(q.r+2));
      ctx.lineTo(x,y);
      ctx.stroke();
    }
    ctx.fillText(q.name,rect.x,rect.y+11);
  }
}
// The phone target is a transparent 44px button centered on the same
// projected coordinate as the object, not a label anchored above that object.
const objectMarks={
 center:['銀河中央',points.center],sun:['太陽系位置',points.sun],
 earth:['地球與月球']
};
const markIds=()=>mode==='galaxy'?['center','sun']:['earth'];
function updateMarkers(){
 for(const id of markIds()){
  const mark=$('marker-'+id);if(!mark)continue;
  const p=project(...(id==='earth'?earthBody.point:objectMarks[id][1]));
  if (mode==='solar') mark.hidden=zoom>3||p.x<0||p.x>w||p.y<0||p.y>h;
  mark.style.left=(compact?p.x:Math.max(65,Math.min(w-65,p.x)))+'px';
  mark.style.top=(compact?p.y:Math.max(90,Math.min(h-145,p.y-32)))+'px';
 }
}
function setMarkers(){
 const ids=markIds();
 function make(id,onChart){
  const b=document.createElement('button');b.type='button';b.dataset.place=id;
  if(onChart){b.id='marker-'+id;b.className='marker '+id;}
  else b.className='key-button '+id;
  const name=document.createElement('span');name.textContent=objectMarks[id][0];name.className='mark-name';b.append(name);
  return b;
 }
 $('markers').replaceChildren(...ids.map(id=>make(id,true)));
 $('markerKey').replaceChildren(...ids.map(id=>make(id,false)));
}
function show(id,focus=false){if(mode==='solar'){showSolarReading(id);return;}const t=topics[id];if(!t)return;$('kicker').textContent=t[0];$('title').textContent=t[1];$('description').textContent=t[2];$('extra').replaceChildren();const p=document.createElement('p');p.className='fact';p.textContent=t[3];$('extra').append(p);$('actions').replaceChildren();
 const button=(text,fn)=>{const b=document.createElement('button');b.className='primary';b.textContent=text;b.onclick=fn;$('actions').append(b)};
 if(id==='sun')button('進入太陽系 →',()=>changeMode('solar'));
 else button('找到太陽系位置 →',()=>show('sun',true));
 document.querySelectorAll('[data-place]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.place===id)));
 history.replaceState(history.state,'','#'+id);if(focus){$('title').tabIndex=-1;$('title').focus({preventScroll:true});if(matchMedia('(max-width:800px)').matches)document.querySelector('.inspector').scrollIntoView({block:'start'});}}

function solarBodyName(body) {
  return body.id === 'earth' ? '地球與月球' : body.name;
}

function solarLink(label, href, className, retainSelection = true) {
  const link = document.createElement('a');
  const target = new URL(href, location.href);
  if (retainSelection) {
    target.searchParams.set('returnTo', location.pathname + location.search + location.hash);
  }
  link.href = target.pathname + target.search + target.hash;
  link.className = className;
  link.textContent = label;
  return link;
}

function showSolarReading(id) {
  const body = solarBodies.find(entry => entry.id === id);
  history.replaceState(history.state, '', '#solar-' + (body?.id ?? 'solar'));
  $('kicker').textContent = '太陽系導覽';
  $('title').textContent = body ? solarBodyName(body) : '太陽系總覽';
  $('description').textContent = body?.id === 'earth' ? '用近看模型比較地球與月球。'
    : body ? '' : '從星圖點選天體，或用上方選單近看。';
  $('extra').replaceChildren();
  const actions = $('actions');
  actions.replaceChildren();
  $('openBodyCloseup').hidden = !body;
  $('openBodyCloseup').textContent = body ? '近看' + solarBodyName(body) + '模型' : '近看天體模型';
  document.querySelectorAll('[data-place]').forEach(button =>
    button.setAttribute('aria-pressed', String(button.dataset.place === id)));
  const selection = id === 'earth' ? [['earth','地球'], ['moon','月球']]
    : body ? [[body.id, body.name]] : [];
  for (const [key, name] of selection) {
    const {article, series, experiment} = labSolarReading[key] ?? {};
    if (!article && !series && !experiment) continue;
    const block = document.createElement('div');
    block.className = 'solar-reading';
    const heading = document.createElement('h3');
    heading.textContent = name + '延伸探索';
    block.append(heading);
    if (article) {
      const label = (article.introduction ? '入門｜' : '') + article.name;
      block.append(solarLink(label, article.href, 'solar-article'));
      const summary = document.createElement('p');
      summary.textContent = article.summary;
      block.append(summary);
    }
    const links = document.createElement('div');
    links.className = 'solar-reading-links';
    if (series) links.append(solarLink('看全部' + series.name + '文章', series.href, 'secondary'));
    if (experiment) links.append(solarLink('做實驗｜' + experiment.name, experiment.href, 'secondary'));
    if (links.childElementCount) block.append(links);
    actions.append(block);
  }
  if (!actions.childElementCount) {
    actions.append(solarLink('瀏覽宇宙專題', 'universe.html#all-series', 'secondary', false));
  }
}
function measureScene() {
  const bounds=canvas.getBoundingClientRect();
  compact=matchMedia('(max-width:800px)').matches;
  w=bounds.width; h=bounds.height;
  const ratio=Math.min(devicePixelRatio||1,2);
  const width=Math.round(w*ratio), height=Math.round(h*ratio);
  if(canvas.width!==width||canvas.height!==height) {canvas.width=width;canvas.height=height}
  ctx.setTransform(ratio,0,0,ratio,0,0);
}

let formerGalaxy=null;
const scene=$('explore');
const moveFocusToDrawing=()=>{
  if(matchMedia('(max-width:800px)').matches)scene.scrollIntoView({block:'start',behavior:'instant'});
  $('sceneName').focus({preventScroll:true});
};
function changeMode(next,focus=true){
  window.galaxyArrival?.stop();
  const entering=focus&&mode==='galaxy'&&next==='solar';
  const flight=entering?window.galaxyArrival?.capture(canvas,project(...points.sun)):null;
  if(entering)formerGalaxy={yaw,pitch,zoom};
  mode=next;
  scene.dataset.mode=next;
  measureScene();
  solarPan={x:0,y:0};
  const prior=next==='galaxy'?formerGalaxy:null;
  yaw=prior?.yaw??(next==='galaxy'?-.3:-.2);pitch=prior?.pitch??(next==='galaxy'?.7:.45);zoom=prior?.zoom??1;
  setMarkers();
  const galaxy=next==='galaxy';
  $('guideTitle').textContent=galaxy?'銀河系裡的我們':'太陽系';
  $('sceneName').textContent=galaxy?'01 / 銀河系':'02 / 太陽系';
  $('guideIntro').textContent=galaxy?'旋臂是銀河盤面上一道道彎曲的星帶。第一次來，可以先按「找到太陽系位置」，再按「進入太陽系」。':'看行星沿軌道運行。點一顆天體就能拉近觀察。';
  $('reset').textContent=galaxy?'重設視角':'回到全景';
  $('reset').title=$('reset').textContent;
  $('openBodyCloseup').hidden=true;
  $('solarFocus').hidden=galaxy;
  $('solarFocus').value='';
  $('recenterSolar').hidden=true;
  $('expandSolar').hidden=galaxy;
  $('solarMotion').hidden=galaxy;
  $('solarMotion').value='orbit';
  $('mouseGesture').textContent=galaxy?'滑鼠拖曳旋轉，點圖後滾輪縮放。':'拖曳旋轉，按住 Shift 拖曳平移。點圖後可用滾輪拉近或拉遠。';
  $('sceneCredit').textContent=galaxy?'ESA Gaia 銀河示意・非實拍':'NASA 天體模型・大小、距離與速度經過簡化';
  canvas.setAttribute('aria-label',galaxy?'銀河系示意；方向鍵轉動、加減鍵縮放。聚焦後滾輪縮放，Esc 離開。':'太陽系示意；方向鍵從不同角度繞看，Shift 加方向鍵平移，加減鍵拉近或拉遠。可切換拖曳方式。');
  $('backGalaxy').hidden=galaxy;
  $('galaxyTextNav').hidden=!galaxy;
  $('textChoices').replaceChildren();
  const choices=galaxy?[['center','銀河中央'],['arms','旋臂與盤面'],['sun','太陽系位置']]:[];
  for(const[id,text]of choices){const b=document.createElement('button');b.dataset.place=id;b.textContent=text;$('textChoices').append(b)}
  show(galaxy?'sun':'solar',false);draw();
  if(focus)moveFocusToDrawing();
  flight?.(project(0,0,0));
  syncSolarPlayback();
}
// Input always wins over the optional camera move; no timer gates navigation.
for(const event of ['keydown','pointerdown','click','wheel','focusin']) {
  $('explore').addEventListener(event,()=>window.galaxyArrival?.stop(),{capture:true,passive:true});
}
$('explore').addEventListener('click',e=>{
  const button=e.target.closest('[data-place]');
  if (!button) return;
  if (mode==='solar') {
    if (button.id==='marker-earth') canvas.focus({preventScroll:true});
    focusSolarBody(button.dataset.place);
  } else show(button.dataset.place,true);
});
$('backGalaxy').onclick=()=>changeMode('galaxy');
$('solarPlayback').onclick=()=>{solarPlaying=!solarPlaying;syncSolarPlayback()};
document.addEventListener('visibilitychange',scheduleSolarAnimation);
solarMotionPreference.addEventListener('change',e=>{
  if (e.matches) {solarPlaying=false;syncSolarPlayback()}
});
new IntersectionObserver(([entry])=>{
  solarInView=entry.isIntersecting;
  scheduleSolarAnimation();
}).observe(canvas);
const solarFocus=$('solarFocus');
solarFocus.append(...solarBodies.map(body=>new Option(solarBodyName(body),body.id)));
solarFocus.onchange=()=>{if(solarFocus.value)focusSolarBody(solarFocus.value);else $('reset').click()};
$('reset').onclick=()=>{
  yaw=mode==='solar'?-.2:-.3; pitch=mode==='solar'?.45:.7; zoom=1; solarPan={x:0,y:0};
  solarFocus.value='';
  $('recenterSolar').hidden=true;
  if (mode==='solar') {
    $('sceneName').textContent='02 / 太陽系';
    show('solar');
  }
  draw();
};
$('recenterSolar').onclick=()=>{
  const body=solarBodies.find(item=>item.id===solarFocus.value);
  if (!body) return;
  const point=project(...body.point), center=sceneOrigin();
  moveSolarView(center.x-point.x,center.y-point.y);
  draw();
};
function choosePitch(angle) {
  setSceneAngles(yaw,angle,mode==='solar'?solarOrbitPivot():null);
  draw();
}
$('front').onclick=()=>choosePitch(Math.PI/2);
$('tilt').onclick=()=>choosePitch(.55);
$('zoomIn').onclick=()=>{adjustZoom(1);draw()};
$('zoomOut').onclick=()=>{adjustZoom(-1);draw()};
const expandedSolar=$('solarViewDialog');
const expandSolar=$('expandSolar'), exitExpandedSolar=$('exitExpandedSolar');
const scenePlaceholder=document.createElement('div');
scenePlaceholder.setAttribute('aria-hidden','true');
let touchBeforeExpansion=false;
expandSolar.onclick=()=>{
  if (mode!=='solar'||expandedSolar.open) return;
  touchBeforeExpansion=touchActive;
  scenePlaceholder.style.height=scene.getBoundingClientRect().height+'px';
  scene.before(scenePlaceholder);
  expandedSolar.append(scene);
  expandSolar.hidden=true;
  exitExpandedSolar.hidden=false;
  expandedSolar.showModal();
  setTouchActive(true);
  measureScene();
  draw();
  exitExpandedSolar.focus({preventScroll:true});
};
function leaveExpandedSolar() {
  expandedSolar.close();
  scenePlaceholder.replaceWith(scene);
  expandSolar.hidden=false;
  exitExpandedSolar.hidden=true;
  setTouchActive(touchBeforeExpansion);
  measureScene();
  draw();
  expandSolar.focus({preventScroll:true});
}
exitExpandedSolar.onclick=leaveExpandedSolar;
expandedSolar.addEventListener('cancel',e=>{
  e.preventDefault();
  leaveExpandedSolar();
});

// Wheel zoom is opt-in through canvas focus. Touch capture is explicitly enabled.
const pointers=new Map();let pinch=null,touchActive=false,solarTap=null;
const clampZoom=z=>Math.max(.7,Math.min(mode==='solar'?64:1.7,z));
const useSolarPan=event=>mode==='solar'&&(event.shiftKey||$('solarMotion').value==='pan');
function adjustZoom(direction) {
  if (mode==='solar') zoomSolarTo(clampZoom(zoom*1.35**direction));
  else zoom=clampZoom(zoom+.2*direction);
}
function canvasPoint(x,y) {
  const bounds=canvas.getBoundingClientRect();
  return {x:x-bounds.left,y:y-bounds.top};
}
function pinchState() {
  const [a,b]=pointers.values();
  return {span:Math.hypot(a.x-b.x,a.y-b.y),x:(a.x+b.x)/2,y:(a.y+b.y)/2};
}
const clearGesture=()=>{for(const id of [...pointers.keys()]){if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id)}pointers.clear();drag=null;pinch=null;solarTap=null};
const touchHint=$('touchHint'),pageTouchHint=touchHint.textContent;
const setTouchActive=active=>{
  const changed=active!==touchActive;
  touchActive=active;canvas.classList.toggle('touch-active',touchActive);
  $('touchMode').setAttribute('aria-pressed',String(touchActive));
  $('touchMode').textContent=touchActive?'恢復滑頁':'操作場景';
  if(changed)touchHint.textContent=touchActive
    ? mode==='solar'?'雙指縮放，單指依選單旋轉或平移。點「恢復滑頁」退出。':'場景操作中：單指旋轉，雙指縮放。點「恢復滑頁」退出。'
    : pageTouchHint;
  clearGesture();
};
$('touchMode').onclick=()=>setTouchActive(!touchActive);

canvas.addEventListener('pointerdown',e=>{
  if (mode==='solar') {
    solarTap=null;
    if (e.button===0&&e.isPrimary!==false&&!e.shiftKey) {
      const body=pickSolarBody(canvasPoint(e.clientX,e.clientY));
      if(body&&body.id!==$('solarFocus').value)solarTap={body,pointer:e.pointerId,x:e.clientX,y:e.clientY};
    }
  }
  if((e.pointerType==='touch'&&!touchActive)||e.button!==0)return;
  canvas.focus({preventScroll:true});
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  canvas.setPointerCapture(e.pointerId);
  if(pointers.size===2){pinch=pinchState();drag=null}
  else if(pointers.size===1) {
    const pivot=mode==='solar'?solarOrbitPivot(canvasPoint(e.clientX,e.clientY)):null;
    drag={x:e.clientX,y:e.clientY,pivot};
  }
});
canvas.addEventListener('pointermove',e=>{
  if (solarTap?.pointer===e.pointerId&&Math.hypot(e.clientX-solarTap.x,e.clientY-solarTap.y)>6) solarTap=null;
  if(!pointers.has(e.pointerId))return;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if (pointers.size>=2) {
    const next=pinchState();
    if (pinch?.span>0) {
      const scale=clampZoom(zoom*next.span/pinch.span);
      if (mode==='solar') zoomSolarTo(scale,canvasPoint(pinch.x,pinch.y),canvasPoint(next.x,next.y));
      else zoom=scale;
    }
    pinch=next;
    draw();
    return;
  }
  if(!drag)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(Math.hypot(dx,dy)<3 || solarTap)return;
  if(useSolarPan(e))moveSolarView(dx,dy);
  else setSceneAngles(yaw+dx*.006,pitch+dy*.006,drag.pivot);
  drag.x=e.clientX;
  drag.y=e.clientY;
  draw();
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{
  if (solarTap?.pointer===e.pointerId) {
    const tap=solarTap;
    solarTap=null;
    if (type==='pointerup'&&mode==='solar'&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<=6)focusSolarBody(tap.body.id);
  }
  pointers.delete(e.pointerId);pinch=null;drag=null;
});
canvas.addEventListener('wheel',e=>{
  if(document.activeElement!==canvas||e.ctrlKey||e.metaKey)return;
  const next=clampZoom(zoom*Math.exp(-e.deltaY*(e.deltaMode===1?.04:.0015)));
  if(next===zoom)return;
  e.preventDefault();
  if(mode==='solar')zoomSolarTo(next,canvasPoint(e.clientX,e.clientY));
  else zoom=next;
  draw();
},{passive:false});
canvas.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]};
  const step=directions[e.key];
  if (step) {
    const [x,y]=step;
    if(useSolarPan(e))moveSolarView(-x*34,y*34);
    else setSceneAngles(yaw+x*.12,pitch+y*.1,mode==='solar'?solarOrbitPivot():null);
  } else if(e.key==='+'||e.key==='=')adjustZoom(1);
  else if(e.key==='-')adjustZoom(-1);
  else if(e.key==='Escape'){
    if(expandedSolar.open)leaveExpandedSolar();
    else {setTouchActive(false);canvas.blur()}
  }
  else return;
  e.preventDefault();draw();
});
canvas.addEventListener('blur',clearGesture);
new ResizeObserver(()=>{measureScene();draw()}).observe(canvas);
new ResizeObserver(() => { if (closeup.open) paintCloseup(); }).observe(bodyCanvas);
const hash=location.hash.slice(1);
if(hash.startsWith('solar-')){
 changeMode('solar',false);
 focusSolarBody(hash.slice('solar-'.length));
}else{
 setMarkers();
 if(Object.hasOwn(topics,hash))show(hash,true);
 draw();
}
})();
