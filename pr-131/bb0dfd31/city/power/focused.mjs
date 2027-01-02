import {stationState} from './power-model.mjs';
const $=id=>document.getElementById(id),b=$('power-next'),stage=$('power-stage'),canvas=$('power-world');
const track=[...document.querySelectorAll('.power-track li')];
let i=0, draw=()=>{};
function display(){
 const s=stationState(i), lit=i===s.count-1;
 const status=lit?'燈亮了':'燈未亮';
 $('power-step').textContent='第 '+(i+1)+'／'+s.count+' 站 · '+s.stage.label+' · '+status;
 $('power-caption').textContent=s.stage.caption;
 $('power-body').textContent=s.stage.body;
 b.textContent=s.action;
 for(const [j,k] of track.entries()){
  k.toggleAttribute('data-passed',j<i);
  if(j===i)k.setAttribute('aria-current','step');else k.removeAttribute('aria-current');
 }
 canvas.setAttribute('aria-label','電力五站模型，目前在'+s.stage.label+'站，'+status);
}
b.onclick=()=>{i=stationState(i).next;display();draw();};b.disabled=false;display();
try{
 const [T,{softwareRenderer}]=await Promise.all([import('../../vendor/three.module.js'),import('../software.js')]);
 let rig, renderer,last=-1;
 const slots=[-4,-2,0,2,4], base=0x37675a, iron=0x44616d, gold=0xf0b738, steel=0x8caaa3;
 function make(){
  const group=new T.Group();
  function mesh(gen,c,x,y,z){
   const g=gen.index?gen.toNonIndexed():gen;if(g!==gen)gen.dispose();g.translate(x,y,z);
   group.add(new T.Mesh(g,new T.MeshBasicMaterial({color:c,side:T.DoubleSide})));
  }
  const box=(x,y,z,w,h,d,c)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z);
  const rod=(x,y,z,r,h,c)=>mesh(new T.CylinderGeometry(r,r,h,18),c,x,y,z);
  const sphere=(x,y,z,r,c)=>mesh(new T.SphereGeometry(r,20,12),c,x,y,z);
  function line(a,b,r,c){
   const p=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(p),mid=p.clone().lerp(q,.5);
   const geom=new T.CylinderGeometry(r,r,d.length(),8).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));
   mesh(geom,c,mid.x,mid.y,mid.z);
  }
  box(0,-.14,0,10.3,.19,3.35,0x96ad98);
  slots.forEach((x,j)=>{
   box(x,.025,0,1.72,.19,1.75,j===i?gold:j<i?0x578c73:0xb6c9bb);
   box(x,.145,0,1.46,.09,1.5,0xeff2df);
   if(j<4)box(x+1,.03,.0,.34,.075,.115,j<i?gold:steel);
  });
  // Turbine, abstract transmission pylon, transformer bank, power pole, lamp.
  const gen=-4;
  box(gen,.25,0,1.1,.15,.55,base);
  rod(gen,.64,0,.21,.65,iron);
  mesh(new T.CylinderGeometry(.38,.38,.28,22).rotateX(Math.PI/2),0x6b9690,gen,1.02,0);
  sphere(gen,1.02,.175,.104,gold);
  for(const a of [0,2.094,4.189])line([gen,1.02,.18],[gen+Math.cos(a)*.31,1.02+Math.sin(a)*.31,.18],.025,0xf1e2a1);
  const tx=-2;
  for(const z of [-.27,.27])for(const dx of [-.43,.43])line([tx+dx,.22,z],[tx+dx*.20,1.69,z*.35],.042,iron);
  for(const [y,d] of [[.76,.53],[1.26,.92],[1.55,.58]])box(tx,y,0,d,.07,.47,iron);
  box(0,.54,0,1.12,.63,.86,0x537a79);
  for(const dx of [-.31,0,.31]){rod(dx,.96,0,.075,.25,iron);rod(dx,1.01,0,.115,.04,steel);}
  const dist=2;
  rod(dist,.82,0,.072,1.23,0x936a4c);box(dist,1.36,0,.9,.06,.15,iron);
  for(const dx of [-.32,0,.32])rod(dist+dx,1.46,0,.051,.14,steel);
  for(const [x,z] of [[3.72,.24],[4.28,.18]])box(x,.24,z,.31,.15,.34,base);
  rod(4,.72,0,.052,.97,iron);
  box(4,1.21,0,.54,.08,.48,iron);
  sphere(4,1.04,0,.21,i===4?0xffd83e:0x888976);
  if(i===4){
   for(const a of [0,.9,2.15,3.4,4.45,5.55])
    line([4+Math.cos(a)*.27,.97,Math.sin(a)*.27],[4+Math.cos(a)*.44,.86,Math.sin(a)*.44],.024,0xffc832);
  }
  return group;
 }
 draw=()=>{
  const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
  if(i!==last){if(rig)for(const m of rig.children){m.geometry.dispose();m.material.dispose();}rig=make();renderer=softwareRenderer(canvas,rig);last=i;}
  const r=w/h, cam=new T.PerspectiveCamera(2*Math.atan(Math.max(.22,.45/r))*180/Math.PI,r,.08,90);
  cam.position.set(1.8,5.7,10.2);cam.lookAt(0,.55,0);cam.updateMatrixWorld();
  renderer.setSize(w,h);renderer.render(null,cam);
 };
 draw();new ResizeObserver(draw).observe(stage);
}catch{
 draw=()=>{};stage.hidden=true;$('power-fallback').hidden=false;
}
