import {mountRibbonTrace} from './ribbon-view.js?v=ribbon-edge-lab-1';
const by=id=>document.getElementById('ribbon-lab-'+id);
const stage=by('stage'),button=by('advance'),status=by('status'),rotation=by('angle');
stage.hidden=false;
let clear;
function start(){
  clear=mountRibbonTrace({stage,canvas:by('canvas'),start:by('start'),marker:by('marker'),button,status,rotation});
  if(!clear)throw Error('unavailable');
  by('fallback').hidden=true;button.hidden=false;by('angle-label').hidden=false;
}
try{start();}catch{
  stage.hidden=true;status.textContent='這個瀏覽器目前無法操作 3D 模型。可從示意圖看出帶子扭轉半圈後接回自身。';
}
window.addEventListener('pagehide',()=>{clear?.();clear=null;});
window.addEventListener('pageshow',event=>{if(event.persisted&&!stage.hidden&&!clear)start();});
