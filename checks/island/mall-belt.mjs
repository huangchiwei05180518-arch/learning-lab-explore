// Board through the original mall corridor at either end. The same visitor
// elevation must work for collision, resume and the interpolated eye line.
import assert from 'node:assert/strict';
import {mall} from '../../city/architecture/sites.js';
import {canWalk} from '../../city/places.js';
import {createEquipment} from '../../city/architecture/equipment.js';
import {belt,cinemaStair,mallWalkElevation,stairEyeLevel,ridingBelt,validMallElevation}
  from '../../city/mall-stairs.js';
const {left,bottom,top,level,steps}=cinemaStair;
const mid=(left+belt.left)/2;
const face=(x,z,y)=>{const [a,b]=mall.world(x,z);return {x:a,z:b,elevation:y,mode:'walk',room:'',flying:false};};
const local=p=>mall.local(p.x,p.z);
const limits=[1/60,.16,.25];
let runs=0,frames=0;
for(const dir of [1,-1])for(const d of [0,-.153,.153]){
  const x=mid+d;
  const z0=dir>0?bottom-.031:top+.031,h0=dir>0?0:level;
  assert.ok(h0||canWalk(...mall.world(x,z0)));
  const z1=z0+.051*dir,y1=mallWalkElevation(x,z0,h0,x,z1);
  assert.notEqual(y1,null);
  const p=face(x,z1,y1),equipment=createEquipment(p,null,()=>{});
  const tread={position:{set(...v){this.offset=v;}},userData:{motion:'escalator'}};
  equipment.register(tread);
  equipment.sync(true,true);
  assert.equal(equipment.moving,false,'never take over an automatic route');
  equipment.sync(true,false);
  assert.equal(equipment.moving,true,'boarding starts the motor');
  const floors=new Set();
  let z=z1,eye=stairEyeLevel(x,z,y1),n=0;
  while(equipment.moving){
    floors.add(Math.round(p.elevation*100));
    assert.equal(mallWalkElevation(x,z,p.elevation,-4,z),null,'through handrail');
    const time=limits[n%limits.length];
    equipment.update(time);
    equipment.apply();
    const [u,v]=local(p);
    assert.ok((v-z)*dir>0&&Math.abs(v-z)<belt.tread);
    assert.ok(Math.abs(u-x)<1e-5&&validMallElevation(u,v,p.elevation));
    const h=stairEyeLevel(u,v,p.elevation);
    assert.ok((h-eye)*dir>=-1e-5&&Math.abs(h-eye)<=belt.riser+.0001);
    const [,a,b]=tread.position.offset;
    assert.ok(a<=0&&a>=-belt.riser&&b<=0&&b>=-belt.tread);
    z=v;eye=h;
    equipment.sync(true,false);
    assert.ok(++n<180);
  }
  assert.equal(floors.size,steps);
  assert.equal(p.elevation,dir>0?level:0);
  assert.equal(ridingBelt(x,z),false);
  const snapshot={...p};
  equipment.update(3);
  assert.deepEqual(p,snapshot);
  equipment.unregister(tread);
  Object.assign(p,face(x,z1,y1));
  equipment.sync(true);
  assert.ok(equipment.moving);
  equipment.reset();
  assert.ok(!equipment.moving,'return releases the belt');
  runs++;frames+=n;
}
console.log('OK',runs,'escalator passages',frames,'frames,',steps,'riser levels per passage, clear on exit');
