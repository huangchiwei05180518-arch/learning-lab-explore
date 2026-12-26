// Check construction from street and classroom, including the removable ceiling.
import assert from 'node:assert/strict';
import {Vector3,Raycaster} from '../../vendor/three.module.js';
import {school as site} from '../../city/architecture/sites.js';
import {blocks} from '../../city/architecture/blocks.js';
import {schoolCanopy} from '../../city/architecture/campus-forms.js';
import {builder} from '../../city/district-world.js';
import {batchMeshes} from '../../city/world.js';
import {disposeBlock} from '../../city/architecture/resources.js';
import {canWalk} from '../../city/places.js';

const block=blocks.find(b=>b.site===site);
const [l,r,n,f]=site.eaves;
assert.ok(n<-1.7&&r>6.7&&l< -6.7&&f>7.43);
const series=[];
for(const near of [false,true]){
  const list=[];
  if(near){
    for(const _ of (await block.load()).build(list)){}
  }else block.preview(builder(list));
  const model=batchMeshes(list,block.tile);
  model.updateMatrixWorld(true);
  const solids=model.children.filter(m=>m.visible&&m.isMesh&&!m.material.transparent&&!m.userData.active);
  const glass=model.children.filter(m=>m.userData.architecture==='glass');
  const hit=(x,y,z,u,v,w,d,parts=solids)=>new Raycaster(
    new Vector3(x,y,z),new Vector3(u,v,w),.001,d).intersectObjects(parts,false)[0]?.distance;
  const heights=[];
  for(let i=0;i<45;i++)for(let j=0;j<16;j++){
    const x=l+(r-l)*(i+.47)/45,z=n+(f-n)*(j+.57)/16;
    const y=5.436-hit(x,5.436,z,0,-1,0,1.65);
    // The two ventilating lanterns and clock gable pass through the sheet.
    if(!(z>-.637&&z<1.074&&Math.abs(x)>4.12&&Math.abs(x)<6.2))
      assert.ok(y>=schoolCanopy(x)-.005&&y<=schoolCanopy(x)+.148,[x,z,y]);
    assert.ok(y<site.roofAt(...site.world(x,z)));
    heights.push(y);
  }
  series.push(heights);
  let clear=0;
  for(const side of [-1,1]){
    let open=0;
    for(let i=0;i<51;i++)for(let j=0;j<7;j++){
      const x=side*(1.495+2.526*(i+.43)/51),y=3.338+.115*j;
      if(!hit(x,y,n,0,0,1,f-n))open++;
    }
    assert.ok(open>143,[near,side,open]);
    clear+=open;
  }
  let vents=0,windows=0;
  if(near){
    for(const sign of [-1,1])for(let k=0;k<22;k++){
      const x=sign*(1.432+k*.127);
      if(hit(x,1.688,-.577,0,0,1,.986,glass)&&!hit(x,1.688,-.577,0,0,1,.986)){
        windows++;
        assert.ok(!canWalk(...site.world(x,.102)));
      }
    }
    assert.ok(windows>=23,windows);
    for(let i=0;i<27;i++){
      const x=1.669+.09*i;
      const air=hit(x,2.784,3.854,0,1,0,2.573);
      if(air>1.24&&air<2.32)vents++;
    }
    assert.ok(vents>=16,vents);
    const open=solids.filter(m=>!m.userData.roofPanel);
    assert.ok(open.length<solids.length);
    for(const x of [-4.82,-3.77,-2.66,-1.29]){
      for(const z of [1.614,2.941,4.292]){
        assert.ok(hit(x,3.69,z,0,-1,0,.87));
        assert.equal(hit(x,3.69,z,0,-1,0,.87,open),undefined);
      }
    }
    for(const x of [.773,5.15])assert.ok(hit(x,3.69,3.852,0,-1,0,.87,open));
  }
  console.log(near?'near':'far',heights.length,'canopy heights',clear,'open truss rays',vents,'hatch rays',windows,'window rays');
  disposeBlock(model);
}
assert.ok(series[0].every((y,i)=>Math.abs(y-series[1][i])<.059));
