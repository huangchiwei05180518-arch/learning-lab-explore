import {Vector3} from '../vendor/three.module.js';
import {createRibbonPlayback} from './ribbon-view.js?v=ribbon-edge-1';
import {focusWork} from './gallery-focus.js?v=original-1';

const skin=`
#exhibit.in-room .ribbon-stage{cursor:crosshair;touch-action:none;user-select:none;overflow:hidden}
#exhibit.in-room .ribbon-stage svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#exhibit.in-room .ribbon-stage span{top:0;left:0}
#exhibit.in-room .ribbon-trace-start{width:29px;height:29px;border-width:3px;box-shadow:0 0 0 1.5px #073931,0 0 9px #23221888}
#exhibit.in-room .ribbon-trace-dot{width:17px;height:17px;border-width:2px;background:#44ffd4;box-shadow:0 0 0 1px #fff,0 0 11px #0bb896}
#exhibit.in-room .work-tools{grid-template-columns:minmax(0,1fr) auto;align-items:center;line-height:1.38}
#exhibit.in-room .work-tools>*{margin:0}
#exhibit.in-room .work-tools p:first-child{font-weight:700;font-size:clamp(1rem,2vw,1.18rem);grid-column:1/-1}
#exhibit.in-room .ribbon-trace-action{font:700 1rem/1.35 system-ui;padding:7px 13px;grid-column:2;grid-row:2;background:#116556}
#exhibit.in-room .ribbon-trace-action[aria-disabled=true]{background:#33534c;opacity:1}
#exhibit.in-room .ribbon-trace-status{grid-column:1/-1;min-height:2.76em;color:#17473d;background:#e4f1e8;border-radius:6px;padding:6px 10px;box-sizing:content-box}
#exhibit.in-room .rim-slide{min-width:0;display:flex;flex-direction:column;align-self:end;color:#28534a;font-size:.9rem;line-height:1.25}
#exhibit.in-room .rim-slide>span{display:flex;justify-content:space-between;font-variant-numeric:tabular-nums;gap:2px}
#exhibit.in-room .rim-slide input{min-width:0;width:100%;height:44px;margin:0;accent-color:#126c5c;cursor:ew-resize}
#exhibit.in-room .ribbon-caption b{color:#64f8d4}
#exhibit.in-room .ribbon-stage::after{
  content:"";display:block;position:absolute;inset:0;pointer-events:none;
  background:radial-gradient(ellipse at 50% 48%,transparent 43%,#33231112 71%,#301d123d);
}
@media(min-width:700px) and (min-aspect-ratio:6/5) and (min-height:482px){
  #exhibit.in-room .work-tools{grid-template-columns:1fr;gap:18px;padding:20px}
  #exhibit.in-room .work-tools p:first-child{font-size:1.38rem;text-wrap:balance}
  #exhibit.in-room .ribbon-trace-action{grid-column:1;grid-row:auto;min-height:52px}
  #exhibit.in-room .ribbon-trace-status{font-size:1.04rem;min-height:4.14em}
}
@media(max-width:379px),(max-height:425px){
  #exhibit.in-room .ribbon-trace-status{font-size:.9rem;padding:3px 6px}
  #exhibit.in-room .rim-slide{font-size:.84rem}
  #exhibit.in-room .ribbon-trace-action{font-size:.94rem;padding:6px 8px}
}
`;

// TubeGeometry has a duplicate seam at the end of each ring. The midpoint
// of opposite vertices is the centreline of the finished museum mesh.
// Both renderers use this exact polyline, including the transformed join.
export function rimPoints(model){
  const mesh=model.children.find(m=>m.material.userData.trace);
  if(!mesh)return null;
  const {center,radialSegments:n,tubularSegments:count}=mesh.material.userData.trace;
  const position=mesh.geometry.attributes.position;
  if(n%2||position.count!==(count+1)*(n+1))return null;
  mesh.updateWorldMatrix(true,false);
  const points=[];
  for(let i=0;i<=count;i++){
    const k=i*(n+1);
    const a=new Vector3().fromBufferAttribute(position,k);
    const b=new Vector3().fromBufferAttribute(position,k+n/2);
    points.push(a.lerp(b,.5).applyMatrix4(mesh.matrixWorld));
  }
  return {points,center:new Vector3().fromArray(center).applyMatrix4(mesh.matrixWorld)};
}

export function plinthLens(eye,{center,points},stage){
  // Keep front and rear distinct. A visitor approaching from the side
  // looks obliquely at the same near face, never through the pedestal.
  const yaw=Math.atan2(eye.x-center.x,eye.z-center.z);
  const front=Math.cos(yaw)>=0;
  const azimuth=front?0:Math.sign(yaw)*Math.PI;
  const direction=azimuth+Math.max(-.62,Math.min(.62,(yaw-azimuth)*.62));
  const distance=3.92;
  const aim=center.clone();
  aim.y-=.49;
  const temp=new Vector3();
  return camera=>{
    camera.position.set(center.x+distance*Math.sin(direction),1.79,center.z+distance*Math.cos(direction));
    camera.lookAt(aim);
    // Frame the actual edge. The rear face leans towards the camera at
    // the join, so leaving a fixed percentage can crop the white ring.
    camera.updateMatrixWorld();
    const w=Math.max(52,stage.clientWidth),h=Math.max(52,stage.clientHeight);
    let extent=Math.max(2.53,2.22/camera.aspect)/distance;
    points.forEach((p,i)=>{
      temp.copy(p).applyMatrix4(camera.matrixWorldInverse);
      const padding=i?13:21;
      extent=Math.max(extent,Math.abs(temp.y/temp.z)/(1-2*padding/h),
        Math.abs(temp.x/temp.z)/camera.aspect/(1-2*padding/w));
    });
    camera.fov=360/Math.PI*Math.atan(extent);
  };
}
export function mountPlinth({dialog,view,rim,append,onComplete}){
  const stage=append('div');stage.className='ribbon-stage';
  const trail=document.createElementNS('http://www.w3.org/2000/svg','svg');
  trail.setAttribute('aria-hidden','true');
  const line=document.createElementNS(trail.namespaceURI,'polyline');
  line.setAttribute('fill','none');line.setAttribute('stroke','#4cffe0');
  line.setAttribute('stroke-width','4');line.setAttribute('stroke-linecap','round');
  line.setAttribute('stroke-linejoin','round');trail.append(line);stage.append(trail);
  const start=append('span','',stage),dot=append('span','',stage);
  start.className='ribbon-trace-start';dot.className='ribbon-trace-dot';
  const caption=append('div','◯ 白圈是起點　',dialog);caption.className='ribbon-caption work-key';
  append('b','●',caption);append('span',' 青點沿邊走',caption);
  const controls=append('div');controls.className='work-tools';
  append('p','沿著亮邊走，幾圈能回到起點？',controls);
  const label=append('label','',controls);label.className='rim-slide';
  const guide=append('span','拖青點',label),count=append('span','',guide);
  const slider=append('input','',label);
  slider.type='range';slider.min=0;slider.max=200;slider.value=0;
  slider.setAttribute('aria-label','沿著亮邊移動青點');
  const button=append('button','',controls);
  button.type='button';button.className='ribbon-trace-action';
  const status=append('p','',controls);status.className='ribbon-trace-status';
  status.setAttribute('role','status');
  let lap=0,projected=[],scale=0;
  const last=rim.points.length-1;
  function place(node,x,y){
    node.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)';
  }
  function draw(n){
    lap=n;
    const text=n.toFixed(2)+' 圈';
    if(count.textContent!==text){
      slider.value=String(Math.round(n*100));
      slider.setAttribute('aria-valuetext',text);
      count.textContent=text;
    }
    if(!projected.length)return;
    const end=n*last/2,j=Math.floor(end),a=projected[j],b=projected[Math.min(last,j+1)];
    const x=a.x+(b.x-a.x)*(end-j),y=a.y+(b.y-a.y)*(end-j);
    place(dot,x,y);
    const trace=projected.slice(Math.ceil(Math.max(0,end-7)),j+1).map(v=>v.x+','+v.y);
    trace.push(x+','+y);line.setAttribute('points',trace.join(' '));
  }
  function project(camera){
    const w=stage.clientWidth,h=stage.clientHeight;
    projected=rim.points.map(p=>{
      const a=p.clone().project(camera);
      return {x:(1+a.x)*w/2,y:(1-a.y)*h/2};
    });
    scale=Math.min(w,h);
    place(start,projected[0].x,projected[0].y);
    draw(lap);
  }
  const playback=createRibbonPlayback({
    draw,report(info){
      button.textContent=info.button;
      button.setAttribute('aria-disabled',String(info.running));
      status.textContent=info.status;
      if(lap===2&&!info.running)onComplete();
    },
    frame:cb=>requestAnimationFrame(cb),cancel:id=>cancelAnimationFrame(id),
    reduced:()=>matchMedia('(prefers-reduced-motion: reduce)').matches
  });
  button.onclick=playback.advance;
  let limit=1;
  // Stop at the opposite side on the first gesture. Moving backward or
  // pausing an automatic lap never discards the current position.
  function seek(n){
    if(n<1)limit=1;
    playback.seek(Math.min(limit,n));
    slider.value=String(Math.round(lap*100));
  }
  function begin(){limit=lap<1?1:2;}
  slider.onpointerdown=begin;
  slider.onkeydown=event=>{if(!event.repeat)begin();};
  slider.oninput=()=>seek(slider.valueAsNumber/100);
  slider.onchange=begin;
  let finger=null;
  function follow(event,first=false){
    const r=stage.getBoundingClientRect();
    const x=event.clientX-r.left,y=event.clientY-r.top;
    let nearest=Infinity,pos=lap;
    for(let i=0;i<last;i++){
      const a=projected[i],b=projected[i+1];
      const u=b.x-a.x,v=b.y-a.y;
      const t=Math.max(0,Math.min(1,((x-a.x)*u+(y-a.y)*v)/(u*u+v*v||1)));
      const n=2*(i+t)/last;
      // At a projected crossing, favour the segment nearest the active dot.
      if(n>limit||Math.abs(lap-n)>(first?.24:.38))continue;
      const score=Math.hypot(x-a.x-t*u,y-a.y-t*v)+Math.abs(lap-n)*scale*.07;
      if(score<nearest){nearest=score;pos=n;}
    }
    if(nearest>Math.max(28,scale*.08))return false;
    seek(Math.round(pos*100)/100);return true;
  }
  stage.onpointerdown=e=>{
    if(finger!==null||e.button!==0||!projected.length)return;
    begin();
    if(!follow(e,true))return;
    finger=e.pointerId;stage.setPointerCapture(finger);
  };
  stage.onpointermove=e=>{if(finger===e.pointerId)follow(e);};
  stage.onlostpointercapture=()=>{finger=null;};
  const close=focusWork({dialog,stage,view,aim:plinthLens(view.camera.position,rim,stage),project,css:skin});
  return {button,stop(){playback.stop();close();}};
}
