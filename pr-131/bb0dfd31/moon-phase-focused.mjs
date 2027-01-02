import {illumination,phaseName,drawPhaseDisk} from './phase-math.js';
import {phaseFrom,withPhase} from './phase-observation.js';
const $=id=>document.getElementById(id), slider=$('moon-angle'), stage=$('moon-stage'),canvas=$('moon-world'),disk=$('moon-disk');
let angle=phaseFrom(new URL(location.href)),plot=()=>{};
function display(value,save=false){
 angle=Number(value);slider.value=angle;const name=phaseName(angle),percent=Math.round(illumination(angle)*100);
 $('moon-name').textContent=name;$('moon-percent').textContent='可見月面受光約 '+percent+'%';
 slider.setAttribute('aria-valuetext',angle+' 度，'+name+'，受光 '+percent+'%');
 disk.setAttribute('aria-label','從地球看：'+name+'，受光 '+percent+'%');
 for(const b of document.querySelectorAll('[data-angle]'))b.setAttribute('aria-pressed',String(Number(b.dataset.angle)===angle||Number(b.dataset.angle)===0&&angle===360));
 $('moon-original').href='/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/moon-phase.html?angle='+angle;
 const ctx=disk.getContext('2d');if(ctx)drawPhaseDisk(ctx,angle*Math.PI/180);
 plot();if(save){const url=withPhase(new URL(location.href),angle);if(url)try{history.replaceState(history.state,'',url);}catch{}}
}
slider.oninput=()=>display(slider.value);slider.onchange=()=>display(slider.value,true);
for(const b of document.querySelectorAll('[data-angle]')){b.onclick=()=>display(b.dataset.angle,true);b.disabled=false;}
display(angle);slider.disabled=false;
try{
 const [T,{softwareRenderer}]=await Promise.all([import('./vendor/three.module.js'),import('./city/software.js')]);
 let previous,group,renderer;
 function build(){
  const g=new T.Group(), theta=angle*Math.PI/180;
  function add(raw,c,x=0,y=0,z=0){
   const geo=raw.index?raw.toNonIndexed():raw;if(geo!==raw)raw.dispose();geo.translate(x,y,z);
   g.add(new T.Mesh(geo,new T.MeshBasicMaterial({color:c,side:T.DoubleSide})));
  }
  function globe(radius,light,dark,x,y,z){
   add(new T.SphereGeometry(radius,20,14,Math.PI/2,Math.PI),light,x,y,z);
   add(new T.SphereGeometry(radius,20,14,-Math.PI/2,Math.PI),dark,x,y,z);
  }
  add(new T.TorusGeometry(2.63,.024,6,72).rotateX(Math.PI/2),0x739b93,0,.03,0);
  globe(.63,0x67c6e4,0x32688b,0,.06,0);
  globe(.33,0xece2bf,0x657583,2.63*Math.cos(theta),.15,-2.63*Math.sin(theta));
  for(const z of [-1.12,0,1.12]){
   add(new T.CylinderGeometry(.031,.031,1.28,9).rotateZ(Math.PI/2),0xe7a531,4.23,.18,z);
   add(new T.ConeGeometry(.115,.26,12).rotateZ(Math.PI/2),0xffbd44,3.46,.18,z);
  }
  return g;
 }
 plot=()=>{
  const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
  if(previous!==angle){
   if(group)for(const m of group.children){m.geometry.dispose();m.material.dispose();}
   group=build();renderer=softwareRenderer(canvas,group);previous=angle;
  }
  const r=w/h,cam=new T.PerspectiveCamera(2*Math.atan(Math.max(.33,.42/r))*180/Math.PI,r,.08,90);
  cam.position.set(.8,7,6.6);cam.lookAt(.82,0,0);cam.updateMatrixWorld();
  renderer.setSize(w,h);renderer.render(null,cam);
  canvas.setAttribute('aria-label','3D 地月軌道：'+angle+' 度，'+phaseName(angle)+'，右側陽光照向左方');
 };
 plot();new ResizeObserver(plot).observe(stage);
}catch{
 plot=()=>{};stage.hidden=true;$('moon-fallback').hidden=false;
}