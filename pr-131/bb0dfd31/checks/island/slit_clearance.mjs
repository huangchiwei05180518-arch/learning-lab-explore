// After slit_plates.py, check projected real samples in CSS pixels against
// the visible controls. Run for each actual viewport, on the same revision.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PerspectiveCamera,Vector3} from '../../vendor/three.module.js';
import {slitView,detector} from '../../city/slit-apparatus.js';
const paths=process.argv.slice(2);
assert.ok(paths.length);
for(const path of paths){
  const doc=JSON.parse(readFileSync(path,'utf8'));
  const {boxes,samples}=doc.steps.find(s=>s.tag==='reopen');
  assert.ok(doc.passed&&samples.length===400);
  const [left,top,w,h]=boxes.world,ratio=Math.round(w)/Math.round(h);
  const {eye,at,fov}=slitView('apparatus',ratio,null,Math.round(h));
  const lens=new PerspectiveCamera(fov,ratio,.01,200);
  lens.position.set(...eye);lens.lookAt(...at);lens.updateMatrixWorld();
  let margin=Infinity;
  for(const [u,v] of samples){
    const p=new Vector3(detector.x,detector.y+(.5-v)*detector.height,detector.z+(.5-u)*detector.width).project(lens);
    assert.ok(Math.abs(p.x)<1&&Math.abs(p.y)<1);
    const x=left+w*(1+p.x)/2,y=top+h*(1-p.y)/2;
    for(const [a,b,d,e] of [boxes.plaza,boxes['scene-fullscreen']]){
      margin=Math.min(margin,Math.hypot(Math.max(a-x,0,x-a-d),Math.max(b-y,0,y-b-e)));
    }
  }
  console.log(doc.width,doc.height,'CSS px',doc.source.split('/').pop().slice(0,9),samples.length,'min gap',margin.toFixed(2));
  assert.ok(margin>3);
}
