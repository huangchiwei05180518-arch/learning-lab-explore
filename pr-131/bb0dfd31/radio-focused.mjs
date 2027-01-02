import {state,contrast} from './radio-model.js';
const $=id=>document.getElementById(id), stage=$('radio-stage'),canvas=$('radio-world');
const here=new URL(location.href);
let side=here.searchParams.get('side')==='far'?'far':'near',time=here.searchParams.get('time')==='night'?'night':'day',last=here.searchParams.get('compare')??'',draw=()=>{};
const buttons=[...document.querySelectorAll('[data-side],[data-time]')];
function update(save=false){
 const s=state(side,time),label=blocked=>blocked?'被月球遮蔽':'直接到達';
 $('earth-status').textContent=label(s.earthBlocked);$('sun-status').textContent=label(s.sunBlocked);
 $('radio-summary').textContent=contrast(side,time,last)||s.text;
 for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.side===side||b.dataset.time===time));
 const original=new URL('/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/radio.html',location.href);original.searchParams.set('side',side);original.searchParams.set('time',time);if(last==='side'||last==='time')original.searchParams.set('compare',last);$('original-radio').href=original.pathname+original.search;
 canvas.setAttribute('aria-label','月背無線電 3D：地球 '+label(s.earthBlocked)+'；太陽 '+label(s.sunBlocked));
 draw(s);
 if(save){const u=new URL(location.href);u.searchParams.set('side',side);u.searchParams.set('time',time);u.searchParams.set('compare',last);try{history.replaceState(history.state,'',u)}catch{}}
}
for(const b of buttons){
 b.onclick=()=>{const k=b.dataset.side?'side':'time';const v=b.dataset[k];if(k==='side'){if(side===v)return;side=v;}else{if(time===v)return;time=v;}last=k;update(true);};
 b.disabled=false;
}
update();
try{
 const [T,{softwareRenderer}]=await Promise.all([import('./vendor/three.module.js'),import('./city/software.js')]);
 let current='',rig,painter;
 function make(s){
  const g=new T.Group(), radius=1.08, sign=side==='near'?-1:1, earthColor=0x177cbb,sunColor=0xe88720;
  const vec=(...xyz)=>new T.Vector3(...xyz);
  function add(raw,color,x=0,y=0,z=0){
   const geo=raw.index?raw.toNonIndexed():raw;if(geo!==raw)raw.dispose();geo.translate(x,y,z);
   g.add(new T.Mesh(geo,new T.MeshBasicMaterial({color,side:T.DoubleSide})));
  }
  function sphere(p,r,c){add(new T.SphereGeometry(r,32,20),c,p.x,p.y,p.z);}
  function bar(a,b,r,c){
   const d=b.clone().sub(a), mid=a.clone().lerp(b,.5);
   if(d.length()<.001)return;
   add(new T.CylinderGeometry(r,r,d.length(),10).applyQuaternion(new T.Quaternion().setFromUnitVectors(vec(0,1,0),d.normalize())),c,mid.x,mid.y,mid.z);
  }
  const ant=vec(sign*.95,.59,.27);
  const tip=ant.clone().multiplyScalar(1.16);
  const earth=vec(-4.2,.48,.28);
  const sun=vec((time==='day'?sign:-sign)*3.2,.36,-2.18);
  sphere(vec(0,0,0),radius,0x8b95a3);sphere(earth,.43,0x3abbd9);sphere(sun,.29,0xffbb42);
  bar(ant,tip,.029,0xfaecd9);
  bar(tip.clone().add(vec(0,0,-.22)),tip.clone().add(vec(0,0,.22)),.034,0x293e52);
  sphere(tip,.073,0xfffbdb);
  function path(start,color,blocked){
   const dir=tip.clone().sub(start).normalize(),origin=start.clone().addScaledVector(dir,.46);
   let end=tip;
   if(blocked){
    const b=origin.dot(dir), disc=b*b-origin.lengthSq()+radius*radius;
    if(disc>0)end=origin.clone().addScaledVector(dir,-b-Math.sqrt(disc));
   }
   bar(origin,end,.035,color);
   if(blocked)sphere(end,.077,color);
  }
  path(earth,earthColor,s.earthBlocked);path(sun,sunColor,s.sunBlocked);
  return g;
 }
 draw=s=>{
  const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
  const key=side+'/'+time;
  if(key!==current){if(rig)for(const m of rig.children){m.geometry.dispose();m.material.dispose();}rig=make(s);painter=softwareRenderer(canvas,rig);current=key;}
  const r=w/h,cam=new T.PerspectiveCamera(2*Math.atan(Math.max(.29,.45/r))*180/Math.PI,r,.08,80);
  cam.position.set(.05,6.3,8.3);cam.lookAt(-.4,.12,-.47);cam.updateMatrixWorld();painter.setSize(w,h);painter.render(null,cam);
 };
 draw(state(side,time));new ResizeObserver(()=>draw(state(side,time))).observe(stage);
}catch{draw=()=>{};stage.hidden=true;$('radio-fallback').hidden=false;}