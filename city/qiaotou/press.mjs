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
  box(0,-.2,0,8.4,.32,3.85,0x8a9a87);
  box(-2.45,1.39,0,3.45,.14,1.55,0x826743);
  box(2.27,1.39,0,3.15,.14,1.38,0x826743);
  for(const x of [-3.8,-1.25,1.1,3.65])for(const z of [-.64,.64])box(x,.67,z,.12,1.34,.13,0x565c4c);
  for(const z of [-.94,.94]){box(0,1.19,z,.37,2.42,.16,0x34514f);box(0,2.36,z,1.05,.17,.2,0x34514f);}
  for(const y of [1.14,1.89]){roller(0,y,0,.291,1.74,0x526564);roller(0,y,0,.124,2.12,0xb49965);}
  box(.48,.13,.29,1.9,.24,1.36,0x657b73);
  for(const z of [-.4,.98])box(.48,.37,z,1.91,.27,.1,0x526863);
  for(const x of [-.46,1.43])box(x,.37,.29,.1,.27,1.36,0x526863);
  if(!value){for(let i=0;i<5;i++)mesh(new T.CylinderGeometry(.051,.068,2.8,10).rotateZ(Math.PI/2),i%2?0x769644:0x5e782d,-2.04,1.515,(i-2)*.19);}
  else{
   for(let i=0;i<7;i++)box(1.92+i*.22,1.48+(i%3)*.037,(i%3-1)*.29,.51,.065,.28,i%2?0x937649:0xb59459);
   box(.48,.278,.29,1.68,.045,1.17,0xe8af32);
   for(const [x,z] of [[.34,.14],[.55,.29],[.25,.53]])mesh(new T.CylinderGeometry(.029,.025,.55,8).rotateZ(-.24),0xe8af32,x,.61,z);
  }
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
