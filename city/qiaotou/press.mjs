import {pressFrame,pressOutputs} from './press-rig.mjs';
import {pressReading} from './press-model.mjs';
const id=s=>document.getElementById(s);
const press=id('press'),reset=id('reset'),stage=id('press-stage'),canvas=id('press-scene');
let step=0, render=()=>{};
function update(){
 const r=pressReading(step);
 for(const key of ['juice','fiber'])id(key).textContent=r[key];
 id('press-status').textContent=r.status;
 press.setAttribute('aria-disabled',String(step===1));reset.setAttribute('aria-disabled',String(step===0));
 canvas.setAttribute('aria-label',step?'蔗汁流入下方槽，蔗渣由滾輪右側排出':'甘蔗從左側進入兩根壓榨滾輪');
}
function change(next){if(next!==step){step=next;update();render();}}
press.onclick=()=>change(1);reset.onclick=()=>change(0);
press.disabled=false;
try{
 const [T,{softwareRenderer}]=await Promise.all([import('../../vendor/three.module.js'),import('../software.js')]);
 let group,renderer,prepared=-1;
 function drawRig(value){
  const g=new T.Group();
  function mesh(geo,color,x,y,z){
   const geom=geo.index?geo.toNonIndexed():geo;
   if(geom!==geo)geo.dispose();
   geom.translate(x,y,z);g.add(new T.Mesh(geom,new T.MeshBasicMaterial({color,side:T.DoubleSide})));
  }
  const box=(x,y,z,w,h,d,c)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z);
  const roller=(x,y,z,r,d,c)=>mesh(new T.CylinderGeometry(r,r,d,32).rotateX(Math.PI/2),c,x,y,z);
  const stem=(c,x,y,z)=>mesh(new T.CylinderGeometry(.051,.068,2.8,10).rotateZ(Math.PI/2),c,x,y,z);
  const juice=(c,x,y,z)=>mesh(new T.CylinderGeometry(.029,.025,.55,8).rotateZ(-.24),c,x,y,z);
  pressFrame({box,roller});
  pressOutputs(value,{box,stem,juice});
  return g;
 }
 render=()=>{
  const w=stage.clientWidth,h=stage.clientHeight;
  if(!w||!h)return;
  if(prepared!==step){
   if(group)for(const m of group.children){m.geometry.dispose();m.material.dispose();}
   group=drawRig(step);renderer=softwareRenderer(canvas,group);prepared=step;
  }
  const r=w/h,camera=new T.PerspectiveCamera(2*Math.atan(Math.max(.30,.39/r))*180/Math.PI,r,.08,80);
  camera.position.set(3.35,5.4,8.7);camera.lookAt(0,.94,0);camera.updateMatrixWorld();
  renderer.setSize(w,h);renderer.render(null,camera);
 };
 render();new ResizeObserver(()=>render()).observe(stage);
}catch{
 render=()=>{};stage.hidden=true;id('press-fallback').hidden=false;
}
