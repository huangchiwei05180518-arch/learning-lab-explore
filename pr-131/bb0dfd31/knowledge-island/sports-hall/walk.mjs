import * as T from '../../vendor/three.module.js';
import {softwareRenderer} from './software-view.mjs';
import {available,swimMove,swimStep,powerAt,shotFor,positionInFlight} from './activity.mjs';
import {height,spawn,stair,outer,inner,barriers,step,area,route} from './layout.mjs';
const $=id=>document.getElementById(id),canvas=$('view');
try { start(); } catch(e) { $('failure').hidden=false; $('feedback').textContent='這裡仍可讀樓層配置；在支援 WebGL 的瀏覽器可試走。'; $('tour').disabled=true; $('reset').disabled=true; console.error(e); }
function start(){
const scene=new T.Scene();
scene.background=new T.Color('#c6d7cd');scene.fog=new T.Fog('#c6d7cd',52,115);
let renderer;
const camera=new T.PerspectiveCamera(64,1,.08,150);camera.rotation.order='YXZ';
const mats=new Map();
function mat(c){if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));return mats.get(c)}
function box(x,y,z,w,h,d,c){const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);scene.add(m);return m;}
function ring(x,z,y,rad,c){const m=new T.Mesh(new T.RingGeometry(rad-.04,rad,40),mat(c));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);scene.add(m);return m;}
function lineX(x1,x2,z,y=.031,c='#e9e9cb',w=.065){box((x1+x2)/2,y,z,x2-x1,.018,w,c)}
function lineZ(x,z1,z2,y=.031,c='#e9e9cb',w=.065){box(x,y,(z1+z2)/2,w,.018,z2-z1,c)}
function rect(x1,x2,z1,z2,y,c){lineX(x1,x2,z1,y,c);lineX(x1,x2,z2,y,c);lineZ(x1,z1,z2,y,c);lineZ(x2,z1,z2,y,c)}
const ambient=new T.HemisphereLight('#fbf5e1','#6b8471',2.4);scene.add(ambient);
const sun=new T.DirectionalLight('#fff5db',2.3);sun.position.set(-18,26,15);scene.add(sun);
// Leave a true opening in the deck and substrate; the water was hidden under both floors in v2.
for(const [a,b,c,d] of [[-37,22,-24,30],[33,37,-24,30],[22,33,-24,-16],[22,33,7,30]])
 box((a+b)/2,-.28,(c+d)/2,b-a,.53,d-c,'#d5ddc8');
box(0,-.011,24.9,34,.02,9,'#c2caa9');
box(0,-.005,0,21.5,.02,31.1,'#c79463');
box(-27,-.006,-12,16,.018,18,'#669680');
box(-27,-.006,9.5,16,.018,20,'#78848c');
box(27,-.005,19.9,17.8,.02,11,'#c1ccc2');
for(const [a,b,c,d] of [[18.4,22,-23,13.6],[33,36.75,-23,13.6],[22,33,-23,-16],[22,33,7,13.6]]){
 box((a+b)/2,-.006,(c+d)/2,b-a,.018,d-c,'#bad1c8');
 for(let x=Math.ceil(a);x<b;x+=1)lineZ(x,c,d,.02,'#8ab0a5',.019);
 for(let z=Math.ceil(c);z<d;z+=1)lineX(a,b,z,.02,'#8ab0a5',.019);
}
for(const x of [-36.9,36.9])box(x,4.3,3,.3,8.6,53,'#849e8f');
box(0,4.4,-23.55,74,8.8,.4,'#aec5b6');
box(-20,3,29.6,34,6,.4,'#a8bfa9');box(20,3,29.6,34,6,.4,'#a8bfa9');
for(const x of [-31,-21,21,31])for(const z of [-21,28.9])box(x,4.8,z,.45,9.6,.45,'#4c6b60');
for(const z of [-21,-11,0,11,22,28])box(0,10.2,z,74,.19,.33,'#526b62');
for(const b of barriers){if(b.x1===22&&b.x2===33)continue;const full=b.x1>16||b.x2< -16;
 box((b.x1+b.x2)/2,1.83,(b.z1+b.z2)/2,b.x2-b.x1,full?3.66:3.1,b.z2-b.z1,b.x1>16?'#719e95':'#809988');}
rect(-9.5,9.5,-13.5,13.5,.027);
lineX(-9.5,9.5,0);ring(0,0,.032,1.85,'#ece5ca');
function cord(a,b,thick,color){
 const va=new T.Vector3(...a),vb=new T.Vector3(...b),dir=vb.clone().sub(va),m=box(...va.clone().lerp(vb,.5).toArray(),thick,dir.length(),thick,color);
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());
}
function basketNet(z){
 const n=12,tiers=[[2.90,.33,0],[2.74,.28,.5],[2.57,.24,0],[2.36,.21,.5]];
 const pt=(row,index)=>{const [y,r,turn]=tiers[row],a=(index+turn)*Math.PI*2/n;return [Math.cos(a)*r,y,z+Math.sin(a)*r]};
 for(let i=0;i<n;i++){
  cord(pt(0,i),pt(0,i+1),.035,'#d26a3c');
  cord(pt(3,i),pt(3,i+1),.019,'#e8eadf');
  for(let row=0;row<3;row++){cord(pt(row,i),pt(row+1,i),.018,'#f1efdf');cord(pt(row,i),pt(row+1,i+(row%2===0?-1:1)),.018,'#f1efdf');}
 }
}
for(const s of [-1,1]){
 const min=s===1?8.7:-13.5,max=s===1?13.5:-8.7;
 rect(-2.5,2.5,min,max,.032,'#f4e9d0');
 box(0,2.03,14.1*s,.16,4.05,.16,'#3f6356');
 box(0,3.25,12.85*s,1.85,1,.11,'#efefe4');
 ring(0,12.3*s,2.9,.34,'#d2693b');basketNet(12.3*s);
}
for(const x of [-31,-23]){
 rect(x-2.8,x+2.8,-18.5,-5.4,.031,'#dcead6');lineX(x-2.8,x+2.8,-12,.031,'#dcead6');box(x,.83,-12,5.7,.07,.08,'#e9e7d3');
 box(x-2.8,.77,-12,.12,1.55,.12,'#425d58');box(x+2.8,.77,-12,.12,1.55,.12,'#425d58');}
for(const x of [-31,-25,-20.5])for(const z of [3,9,15]){box(x,.23,z,2.3,.3,1.15,'#394f54');box(x,.77,z-.35,1.22,.88,.14,'#566a69');}
// Contrasting recessed water, cream coping and blue inner sidewalls.
box(27.5,-.18,-4.5,10.91,.15,22.91,'#247db6');
for(const [x,z,w,d] of [[22,-4.5,.31,23.26],[33,-4.5,.31,23.26],[27.5,-16,10.94,.31],[27.5,7,10.94,.31]]){
 box(x,-.20,z,w,.40,d,'#428db4');box(x,.039,z,w,.12,d,'#e9e8d2');
}
rect(22.16,32.84,-15.84,6.84,-.087,'#b2e2e4');
for(let i=0;i<22;i++){const z=-15.5+i*1.02,x=22.55+((i*17)%7)*1.42;
 lineX(x,x+.56,z,-.097,'#7bb5d0',.017);lineX(x+.12,x+.88,z+.12,-.096,'#60a9cd',.014);
}

for(const [z,dir] of [[6.9,1],[-15.9,-1]]){for(const x of [23.65,24.35]){box(x,.29,z,.06,.73,.06,'#e2eee6');box(x,.63,z+dir*.22,.06,.06,.44,'#e2eee6');}box(24,-.045,z,.74,.08,.21,'#dce7df');}
for(const x of [24.2,26.4,28.6,30.8]){
 lineZ(x,-15.72,6.72,-.067,'#e0ede3',.034);
 for(let i=0;i<30;i++){const z=-15.53+i*.75,nearEnd=i<4||i>25;box(x,-.054,z,.17,.116,.47,nearEnd?'#d47052':i%2?'#f0efe0':'#327aa8');}
}
sign('游泳池・五條泳道',27.5,3.1,-22,7.5);
for(const z of [16.1,17.3,18.5]){box(32,.92,z,3.3,1.8,1,'#b89b78');box(30.2,.41,z,2.2,.54,.5,'#94b0a2');}
// Upper walkway leaves the playing volume open all the way to the roof beams.
const bar='#436c5b',track='#a65d45',deck='#c58669';
const {x1,x2,z1,z2}=outer;
for(const [x,z,w,d] of [[0,18.3,32,5.4],[0,-18.3,32,5.4],[-13.4,0,5.2,31.2],[13.4,0,5.2,31.2]])box(x,height-.16,z,w,.32,d,deck);
for(const [l,r,n,s] of [[-14.9,14.9,-19.7,19.7],[-12.4,12.4,-17.4,17.4]])rect(l,r,n,s,height+.026,'#f7e7c8');
lineX(-2.3,2.3,19.5,height+.036,'#f8d381',.16);
function railX(a,b,z){box((a+b)/2,height+.94,z,b-a,.10,.10,bar);box((a+b)/2,height+.48,z,b-a,.055,.055,bar);for(let x=a+.12;x<b;x+=1.45)box(x,height+.49,z,.074,.98,.074,bar)}
function railZ(a,b,x){box(x,height+.94,(a+b)/2,.10,.10,b-a,bar);box(x,height+.48,(a+b)/2,.055,.055,b-a,bar);for(let z=a+.12;z<b;z+=1.45)box(x,height+.49,z,.074,.98,.074,bar)}
railX(-10.8,10.8,15.6);railX(-10.8,10.8,-15.6);railZ(-15.6,15.6,10.8);railZ(-15.6,15.6,-10.8);
railX(-16,-1.95,21);railX(1.95,16,21);railX(-16,16,-21);railZ(-21,21,16);railZ(-21,21,-16);
const count=23,run=stair.z2-stair.z1;
for(let i=0;i<count;i++){const h=(i+1)/count*height;box(0,h/2,stair.z2-(i+.5)/count*run,4,h,run/count+.02,'#a5ac89');lineX(-1.93,1.93,stair.z2-(i+.87)/count*run,h+.008,'#e3debc',.028);}
for(const x of [-1.96,1.96]){const midZ=(stair.z1+stair.z2)/2,p=box(x,height/2+.95,midZ,.085,.085,Math.hypot(height,run),bar);p.rotation.x=Math.atan2(height,run);}
function sign(t,x,y,z,w=4,rot=0){
 const c=document.createElement('canvas');c.width=768;c.height=160;
 const g=c.getContext('2d');g.fillStyle='#214f41';g.fillRect(0,0,768,160);g.fillStyle='#faf5dc';g.font='700 75px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(t,384,80);
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
 const plane=new T.Mesh(new T.PlaneGeometry(w,w*160/768),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}));plane.position.set(x,y,z);plane.rotation.y=rot;scene.add(plane);
}
sign('籃球場',-6,3.8,16.0,4.6);sign('2F 跑道',0,3.5,23,4.2);
sign('羽球場',-17.55,2.45,-9.7,4.7,Math.PI/2);sign('健身房',-17.55,2.45,11.5,4.7,Math.PI/2);
sign('更衣・淋浴',18,2.78,21,5.8,-Math.PI/2);sign('游泳池',24.5,2.59,13.9,5.2);
sign('環形跑道',0,height+1.53,18.8,4.2);sign('大廳',-5,3.2,28.95,4,Math.PI);
if(canvas.getContext('webgl2',{antialias:true})){renderer=new T.WebGLRenderer({canvas,antialias:true});canvas.dataset.renderer='webgl';}else{renderer=softwareRenderer(canvas,scene);canvas.dataset.renderer='canvas';}
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
const keys=new Set();
let p={...spawn,y:0},yaw=0,pitch=.02,last=0,tour=-1,visited=new Set(),laps=0,zone='';
let meterStart=null,flight=null,tries=0,makes=0,activityState='',localLapStart=null;
const actionButton=$('activity'),meter=$('meter'),ball=$('ball'),pointer=$('pointer');
const tags={basket:'準備投籃',southEntry:'下水',northEntry:'下水',southExit:'南側上岸',northExit:'北側上岸'};
function hint(){
 let a=tour>=0?'':available(p);
 if(a==='basket'&&meterStart!==null)a='shoot';
 if(flight&&a==='basket')a='';
 if(a!==activityState){activityState=a;actionButton.hidden=!a;actionButton.textContent=a==='shoot'?'出手':tags[a]||'';}
}
function act(){
 if(tour>=0)return;
 const a=available(p);if(a==='basket'){
  if(flight)return;
  const now=performance.now();
  if(meterStart===null){
   meterStart=now;meter.hidden=false;
   const shot=shotFor(p,.64);yaw=Math.atan2(p.x,p.z-shot.targetZ);pitch=.11;
   $('feedback').textContent='游標進到綠色區時，再按一次「出手」。';hint();
  }else{
   const power=powerAt((now-meterStart)/1000);meterStart=null;meter.hidden=true;
   flight={...shotFor(p,power),started:now,reported:false};tries+=1;hint();
  }
 }else if(a){
  const before=p.level;p=swimStep(p,a);
  if(p.level===3){localLapStart=a;pitch=-.03;yaw=a==='northEntry'?Math.PI:0;$('feedback').textContent='在水中前進，到對側池邊再按上岸。';}
  else if(before===3){pitch=.02;const crossed=(a==='northExit'&&localLapStart==='southEntry')||(a==='southExit'&&localLapStart==='northEntry');
   $('feedback').textContent=crossed?'游到對岸，已上岸。':'已回到池邊。';localLapStart=null;}
  hint();
 }
}
const ballWorld=new T.Vector3(),ballView=new T.Vector3();
function drawBall(now){
 if(!flight){ball.hidden=true;return;}
 const when=(now-flight.started)/1000;
 if(when>=flight.targetTime&&!flight.reported){if(flight.made)makes+=1;flight.reported=true;
  $('feedback').textContent=(flight.made?'投進了！':'沒進，再試一次。')+' 進球 '+makes+'／'+tries+'。';}
 if(when>flight.targetTime*1.47){flight=null;ball.hidden=true;return;}
 ballWorld.set(...positionInFlight(flight,when));ballView.copy(ballWorld).applyMatrix4(camera.matrixWorldInverse);
 if(ballView.z>=-.25){ball.hidden=true;return;}
 ballWorld.project(camera);
 if(Math.abs(ballWorld.x)>1||Math.abs(ballWorld.y)>1){ball.hidden=true;return;}
 ball.hidden=false;const dia=Math.min(55,canvas.clientHeight*.23/(-ballView.z*Math.tan(camera.fov*Math.PI/360)));
 ball.style.width=ball.style.height=dia+'px';
 ball.style.transform='translate('+((ballWorld.x+1)*canvas.clientWidth/2-dia/2)+'px,'+((1-ballWorld.y)*canvas.clientHeight/2-dia/2)+'px)';
}
const move=(x,z)=>{const next=p.level===3?swimMove(p,x,z):step(p,x,z);if(next)p=next;return!!next};
const setTour=on=>{tour=on?0:-1;$('tour').textContent=on?'停止導覽':'跟著參觀';$('tour').setAttribute('aria-pressed',String(on))};
function reset(){p={...spawn,y:0};yaw=0;pitch=.02;laps=0;visited.clear();meterStart=null;flight=null;localLapStart=null;tries=0;makes=0;meter.hidden=true;ball.hidden=true;setTour(false);$('laps').textContent='跑道：0 圈';$('feedback').textContent='已回到大廳。'}
function frame(now){
 requestAnimationFrame(frame);const dt=Math.min(.06,(now-(last||now))*.001);last=now;
 if(tour>=0){
 const [x,z,label]=route[tour],dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
 $('feedback').textContent=label;
 if(d<.18){if(++tour===route.length)setTour(false);}
 else {const a=Math.atan2(-dx,-dz),dd=Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw));yaw+=dd*Math.min(1,dt*5);pitch+=(p.level===2?-.11-pitch: .018-pitch)*Math.min(1,dt*3);const speed=Math.min(d,dt*10);move(p.x+speed*dx/d,p.z+speed*dz/d);}
 } else {
 const turn=(keys.has('arrowleft')?1:0)-(keys.has('arrowright')?1:0);yaw+=turn*dt*1.8;
 const f=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0),r=(keys.has('d')?1:0)-(keys.has('a')?1:0);
 if((f||r)&&meterStart===null){const d=dt*(p.level===3?3.9:keys.has('shift')?10:6)/Math.hypot(f,r),dx=(-Math.sin(yaw)*f+Math.cos(yaw)*r)*d,dz=(-Math.cos(yaw)*f-Math.sin(yaw)*r)*d;
 if(!move(p.x+dx,p.z+dz)){move(p.x+dx,p.z);move(p.x,p.z+dz);}}
 }
 if(p.level===2){if(p.x>11.5&&Math.abs(p.z)<5)visited.add('east');if(p.x< -11.5&&Math.abs(p.z)<5)visited.add('west');
 if(p.z< -16.2&&Math.abs(p.x)<6)visited.add('north');if(p.z>17&&Math.abs(p.x)<2&&visited.size===3){laps+=1;visited.clear();$('laps').textContent='跑道：'+laps+' 圈';}}
 else if(p.level===0&&visited.size)visited.clear();
 if(meterStart!==null){const val=powerAt((now-meterStart)/1000)*100;pointer.style.left=val+'%';meter.setAttribute('aria-valuenow',String(Math.round(val)));} hint();
 const a=p.level===3?'1F · 泳道':area(p);if(a!==zone){zone=a;$('zone').textContent=a;}
 camera.position.set(p.x,p.y+1.65,p.z);camera.rotation.y=yaw;camera.rotation.x=pitch;
 camera.updateMatrixWorld(true);renderer.render(scene,camera);drawBall(now);
}
function resize(){const w=canvas.clientWidth||1,h=canvas.clientHeight||1;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe(canvas);resize();requestAnimationFrame(frame);
const accepted=new Set(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift']);
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(!accepted.has(k)||e.metaKey||e.ctrlKey||e.altKey||e.target.closest('button,input,select,textarea,a'))return;e.preventDefault();if(tour>=0)setTour(false);keys.add(k);});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',()=>keys.clear());
for(const b of document.querySelectorAll('[data-move]')){
 b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);if(tour>=0)setTour(false);keys.add(b.dataset.move);});
 for(const event of ['pointerup','pointercancel','lostpointercapture']) b.addEventListener(event,()=>keys.delete(b.dataset.move));
 b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(tour>=0)setTour(false);keys.add(b.dataset.move)}});
 b.addEventListener('keyup',e=>{if(e.key==='Enter'||e.key===' ')keys.delete(b.dataset.move)});
}
let drag=null;
canvas.addEventListener('pointerdown',e=>{canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);if(tour>=0)setTour(false);drag={id:e.pointerId,x:e.clientX,y:e.clientY}});
canvas.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;yaw-=(e.clientX-drag.x)*.0056;pitch=Math.max(-1.05,Math.min(.92,pitch-(e.clientY-drag.y)*.0045));drag.x=e.clientX;drag.y=e.clientY});
for(const evt of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(evt,()=>{drag=null});
actionButton.addEventListener('click',act);
addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat&&e.target===canvas&&available(p)&&tour<0){e.preventDefault();act();}});
$('reset').addEventListener('click',reset);
$('tour').addEventListener('click',()=>{if(tour>=0)setTour(false);else{reset();setTour(true);}});
setTour(false);
}
