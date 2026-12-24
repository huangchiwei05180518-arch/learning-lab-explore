import * as T from '../../vendor/three.module.js';
import {softwareRenderer} from '../software.js';
import {measure} from './model.mjs';
import {shadowFeedback} from './feedback.mjs?v=d3-shadow-1';
const $=id=>document.getElementById(id);
const slider=$('shadow-distance'),canvas=$('shadow-world'),stage=$('shadow-stage');
const H=2, screenX=6, source=new T.Vector3(0,H,0);
const silhouette=new T.Shape();
for(const [[y,z],i] of [[[-.5,-.15],0],[[-.28,-.15],1],[[0,-.32],2],[[.16,-.12],3],[[.33,-.14],4],[[.5,0],5],[[.36,.15],6],[[.17,.14],7],[[0,.34],8],[[-.15,.15],9],[[-.5,.15],10]]){
 i?silhouette.lineTo(z,y):silhouette.moveTo(z,y);
}
silhouette.closePath();
let view='side',state;
const box=(w,h,d)=>new T.BoxGeometry(w,h,d);
function makeRig(d){
 const m=measure(d), g=new T.Group();
 function mesh(geo,clr,x=0,y=0,z=0,q=null){
  const a=geo.index?geo.toNonIndexed():geo;
  if(a!==geo)geo.dispose();
  if(q)a.applyQuaternion(q);
  a.translate(x,y,z);
  const p=new T.Mesh(a,new T.MeshBasicMaterial({color:clr,side:T.DoubleSide}));
  g.add(p);
 }
 function ray(from,to){
  const mid=from.clone().lerp(to,.5),dir=to.clone().sub(from);
  const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.clone().normalize());
  mesh(new T.CylinderGeometry(.017,.017,dir.length(),7),0xc19332,mid.x,mid.y,mid.z,q);
 }
 function puppet(x,scale,color){
  const geom=new T.ShapeGeometry(silhouette);
  geom.scale(scale,scale,1);geom.rotateY(Math.PI/2);
  mesh(geom,color,x,H);
 }
 mesh(box(8.6,.12,5.5),0x7b8e83,3,-.09,0);
 mesh(box(7.4,.055,1.65),0xb69473,3,.03,0);
 for(let i=0;i<=6;i++)mesh(box(.022,.022,.55),0x322f2a,i,.075,.54);
 mesh(box(.38,1.81,.4),0x665744,0,.96,0);
 mesh(new T.SphereGeometry(.135,12,8),0xffce48,0,H,0);
 mesh(box(.095,H-.47,.16),0x986847,d,(H-.47)/2,0);
 puppet(d,1,0x482c35);
 mesh(box(.10,3.45,2.6),0xe6e2d1,screenX,H,0);
 puppet(screenX-.057,m.magnification,0x575365);
 for(const z of [-1.35,1.35])mesh(box(.115,3.65,.13),0x446168,screenX,H,z);
 for(const y of [H-1.77,H+1.77])mesh(box(.115,.1,2.83),0x446168,screenX,y,0);
 for(const s of [-1,1])ray(source,new T.Vector3(screenX-.064,H+s*m.shadowHeight/2,0));
 return {g,m};
}
function draw(){
 const d=Number(slider.value),v=measure(d);
 slider.setAttribute('aria-valuetext',d+' 格');
 $('shadow-d').textContent=d+' 格';
 $('shadow-h').textContent=v.shadowHeight+' 格';
 canvas.setAttribute('aria-label','皮影 3D 裝置，影偶離燈 '+d+' 格，影子 '+v.shadowHeight+' 格。');
 if(state?.d!==d){
  if(state)for(const m of state.g.children){m.geometry.dispose();m.material.dispose();}
  const {g}=makeRig(d);
  state={d,g,r:softwareRenderer(canvas,g)};
 }
 const w=stage.clientWidth,h=stage.clientHeight;
 if(!w||!h)return;
 const aim=new T.Vector3(view==='side'?3.0:6,view==='side'?1.65:2,0);
 const ratio=w/h, camera=new T.PerspectiveCamera(2*Math.atan(Math.max(view==='side'?.37:.59,.56/ratio))*180/Math.PI,ratio,.08,100);
 if(view==='side')camera.position.set(-1.1,5.9,8.1);
 else camera.position.set(4.12,2.35,2.85);
 camera.lookAt(aim);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 state.r.setSize(w,h);state.r.render(null,camera);
}
try{
 draw();slider.oninput=draw;slider.disabled=false;$('shadow-note').hidden=true;
 const obs=new ResizeObserver(draw);obs.observe(stage);
 for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{
  view=b.dataset.view;
  for(const t of document.querySelectorAll('[data-view]'))t.setAttribute('aria-pressed',String(t===b));
  draw();
 };
}catch{
 stage.hidden=true;slider.disabled=false;
 $('shadow-note').textContent='3D 裝置未載入。仍可移動滑桿比較 2、3、4 格的讀數。';
 slider.oninput=()=>{const n=Number(slider.value);slider.setAttribute('aria-valuetext',n+' 格');$('shadow-d').textContent=n+' 格';$('shadow-h').textContent=measure(n).shadowHeight+' 格';};
}

shadowFeedback(slider,$('shadow-feedback'));
