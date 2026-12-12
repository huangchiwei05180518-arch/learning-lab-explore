import {createWaferLine,stationIdForAction,waferSteps,waferWork} from './wafer-line-model.mjs?v=city-wafer-line-1-probe-compact-1';
import {evaluateOverlay,overlaySpecs} from './overlay.mjs?v=city-wafer-overlay-1';
const $=id=>document.getElementById(id), b=$('wafer-action'), slider=$('align'), stageEl=$('wafer-stage'), canvas=$('wafer-world');
let lab=createWaferLine(),draw=()=>{},current='load';
function align(){
 const d=evaluateOverlay(slider.value);
 $('align-result').textContent='偏移 '+d.offset+' 格 · 重疊 '+d.coverage+'%';
 slider.setAttribute('aria-valuetext',d.offset+' 格，重疊 '+d.coverage+'%');
}
const rejected=s=>['reject','electrical-reject'].includes(s.phase);
function show(r){
 const s=lab.snapshot(), next=s.next, station=waferSteps.find(x=>x.id===stationIdForAction(next));
 current=rejected(s)?s.stage:(station?.id??s.stage??'load');
 const shown=waferSteps.find(x=>x.id===current), number=waferSteps.indexOf(shown)+1;
 $('wafer-machine').textContent=shown.equipment;
 $('wafer-station').textContent='第 '+number+'／8 站 · '+shown.name;
 $('wafer-tip').textContent=rejected(s)?'本片已隔離。換片後重新從進料開始。':shown.tip;
 $('wafer-offset').hidden=next!=='expose';
 if(next==='expose')align();
 b.textContent=!next?'重新開始':rejected(s)?'換一片晶圓':next==='probe'?'進行晶圓電性分選':station.action;
 $('wafer-id').textContent='工件：'+(s.workId?s.workId+' · '+waferWork[s.phase].label:'尚未進料');
 if(r)$('wafer-result').textContent=r.reason;
 const map=$('wafer-map');map.hidden=!s.dies.length||!['probed','electrical-reject'].includes(s.phase);map.replaceChildren();
 if(!map.hidden)for(const d of s.dies){const li=document.createElement('li');li.textContent=d.coord+(d.passed?' 通過':' 未過')+(d.coord===s.selected?' · 選定':'');li.toggleAttribute('data-pass',d.passed);li.toggleAttribute('data-selected',d.coord===s.selected);map.append(li);}
 canvas.setAttribute('aria-label',shown.equipment+'的 3D 模型'+(s.workId?'；工件 '+s.workId:''));
 draw(s);
}
b.onclick=()=>{
 const s=lab.snapshot();
 if(!s.next){lab=createWaferLine();slider.value=overlaySpecs.initial;show({reason:'重新開始，還沒有進料。'});return;}
 if(s.next==='load')slider.value=overlaySpecs.initial;
 show(lab.perform(s.next, slider.value));
};
slider.oninput=()=>{align();draw(lab.snapshot());};
b.disabled=false;show();
try{
 const [T,{softwareRenderer},{buildWaferStationEquipment,buildWaferWorkpiece,waferStationById}]=await Promise.all([import('../vendor/three.module.js'),import('./software.js'),import('./wafer-equipment.js?v=focused-wafer-1')]);
 let oldKey='', rig, painter;
 function make(s){
  const group=new T.Group(),equipment=waferStationById.get(current);
  function mesh(shape,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
   const raw=shape();raw.scale(w,h,d);raw.rotateX(rx);raw.rotateY(ry);raw.rotateZ(rz);
   const geo=raw.index?raw.toNonIndexed():raw;if(geo!==raw)raw.dispose();
   geo.translate(x-equipment.x,y,z-equipment.z);
   group.add(new T.Mesh(geo,new T.MeshBasicMaterial({color,side:T.DoubleSide})));
  }
  const api={box:(...args)=>mesh(()=>new T.BoxGeometry(1,1,1),...args),rod:(...args)=>mesh(()=>new T.CylinderGeometry(.5,.5,1,16),...args)};
  api.box(0x9db19d,equipment.x,-.08,equipment.z,2.25,.14,2.12);
  buildWaferStationEquipment(api,current);
  if(s.workId)buildWaferWorkpiece(api,{station:current,phase:s.phase,offset:s.offset??0,dies:s.dies,selected:s.selected});
  if(s.next==='expose'){
   const x=equipment.x,z=equipment.z-.15,d=evaluateOverlay(slider.value);
   api.box(0x6b9ba3,x,1.25,z,.53,.035,.35);
   api.box(d.connectedInModel?0x7ec36e:0xffb531,x+d.offset*.035,1.29,z,.26,.042,.30);
  }
  return group;
 }
 draw=s=>{
  const w=stageEl.clientWidth,h=stageEl.clientHeight;if(!w||!h)return;
  const key=[current,s.workId,s.phase,s.next==='expose'?slider.value:''].join('/');
  if(key!==oldKey){
   if(rig)for(const m of rig.children){m.material.dispose();m.geometry.dispose();}
   rig=make(s);painter=softwareRenderer(canvas,rig);oldKey=key;
  }
  const side=waferStationById.get(current).side,r=w/h,cam=new T.PerspectiveCamera(2*Math.atan(Math.max(.31,.38/r))*180/Math.PI,r,.08,80);
  cam.position.set(side?side*2.7:1.7,2.9,side?2.5:-2.8);cam.lookAt(0,1,0);cam.updateMatrixWorld();
  painter.setSize(w,h);painter.render(null,cam);
 };
 draw(lab.snapshot());new ResizeObserver(()=>draw(lab.snapshot())).observe(stageEl);
}catch{draw=()=>{};stageEl.hidden=true;$('wafer-fallback').hidden=false;}
