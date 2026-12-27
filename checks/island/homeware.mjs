import assert from 'node:assert/strict';
import {inspection} from './mall-clearance.mjs';
import {homeDeck,homeShelves} from '../../city/architecture/department-plan.js';
import {mall} from '../../city/architecture/mall.js';
import {Raycaster,Vector3,DoubleSide,MeshBasicMaterial} from '../../vendor/three.module.js';
const {blocked,aisle,report}=inspection();
const h=2.55;
for(const {x,bounds:[l,r,n,f]} of homeShelves){
  for(const u of [l+.139,x,r-.139]){
    blocked(u,f+.091,h);
    aisle(u,31.561,u,f+.135,h);
  }
}
for(const d of [-.234,0,.234]){
  aisle(-12.321,31.35+d,-6.284,31.35+d,h);
  aisle(-6.436+d,35.057,-6.436+d,31.315,h);
  aisle(-11.012+d,33.653,-11.012+d,31.315,h);
  aisle(-11.918,31.35+d,-5.416,31.35+d);
}
const list=[];for(const _ of mall(list)){}
const meshes=list.filter(m=>m.userData.architecture!=='light'&&!m.userData.active);
for(const m of meshes){
  m.material=new MeshBasicMaterial({side:DoubleSide});m.updateMatrixWorld();
}
let through=0;
for(let x=homeDeck[0]+.194;x<homeDeck[1]-.17;x+=.151){
  const hits=new Raycaster(new Vector3(x,1.74,31.149),new Vector3(0,1,0)).intersectObjects(meshes,false);
  assert.ok(hits.length&&hits[0].point.y>=2.358,'low beam');
  if(hits[0].object.userData.architecture==='glass'){
    assert.ok(Math.abs(hits[0].point.y-h)<.004);
    assert.ok(hits.some(r=>r.point.y>=5.72));
    through++;
  }
}
assert.ok(through>=30);
console.log(through,'lines through the glass floor to the vault');
report();
