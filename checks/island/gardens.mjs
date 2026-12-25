// Only physical openings and a few route landmarks. Course content lives
// in the same records as before, not in this geometry regression test.
import assert from 'node:assert/strict';
import * as T from '../../vendor/three.module.js';
import {blocks} from '../../city/architecture/blocks.js';
import {clinic,marketSite} from '../../city/architecture/sites.js';
import {arch} from '../../city/architecture/garden-forms.js';
import {sceneBytes,disposeBlock} from '../../city/architecture/resources.js';
import {canWalk} from '../../city/places.js';
import {builder,streetMeshes} from '../../city/district-world.js';
import {signLayer} from '../../city/architecture/waymarks.js';
import {batchMeshes} from '../../city/world.js';
import {buildingById,landmarks} from '../../city/landmarks.js';
import {screened,arrivalFocus} from '../../city/sky-tags.js';
import {porticoPiers} from '../../city/hospital-lobby.js';

const street=batchMeshes(streetMeshes(),24);
const words=street.children.filter(m=>m.userData.architecture==='street-letters');
assert.equal(words.length,1);
assert.ok(words[0].layers.isEnabled(signLayer)&&!words[0].layers.isEnabled(0));

for(const [site,key] of [[marketSite,'market'],[clinic,'hospital']]){
  const block=blocks.find(b=>b.site===site),course=await block.load();
  const market=site===marketSite;
  const local=([x,y,z])=>{
    const [u,v]=site.world(x,z);
    return new T.Vector3(u,(site.datum||0)+y*(site.heightScale||1),v);
  };
  const [x,z,yaw]=site.pose(site.entrances[key]);
  const mark=buildingById.get(key);
  assert.equal(arrivalFocus({x,z,yaw}),mark);
  assert.ok(canWalk(x,z)&&!site.roofAt(x,z),'open forecourt');
  for(const p of market?site.posts:porticoPiers)
    assert.ok(!canWalk(...site.world(...p)),'blocked post '+p);
  if(market){
    assert.ok(screened({x,y:1.63,z},buildingById.get('observatory'),landmarks.filter(d=>d.mount)),
      'the observatory cannot shine through the market');
    assert.ok(arch(10,33)[1]>arch(0,33)[1]+2);
    assert.ok(site.roofAt(...site.world(12.85,32.582))>4,'rear edge kept clear');
    assert.ok(site.roofAt(...site.world(12.85,31.56))<2,'court kept low');
  }
  const heights=[];
  for(const near of [false,true]){
    const list=[];
    if(near){for(const _ of course.build(list)){}}
    else block.preview(builder(list));
    const model=site.place(batchMeshes(list,block.tile));
    model.updateMatrixWorld(true);
    const bounds=new T.Box3().setFromObject(model);
    const height=bounds.max.y,bytes=sceneBytes(model).total;
    heights.push(height);
    console.log(site.id,near?'near':'street',height.toFixed(3),bytes,'B');
    assert.ok(height<site.roof&&height>site.roof-.45,'flight clearance '+height);
    const solids=[],glass=[];
    model.traverseVisible(m=>{
      if(m.isMesh)(m.material.transparent?glass:solids).push(m);
    });
    function hits(a,b,parts=solids){
      const origin=local(a),delta=local(b).sub(origin),end=delta.length();
      return new T.Raycaster(origin,delta.normalize(),0,end).intersectObjects(parts,false).length;
    }
    if(market){
      for(const run of [[12.865,40.019,37.291],[12.838,35.377,33.56],[12.826,32.662,31.551]]){
        const [x,z,t]=run;
        assert.ok(canWalk(...site.world(x,t)));
        assert.equal(hits([x,1.594,z],[x,1.594,t]),0,'aisle '+z);
      }
      assert.ok(hits([12.997,3.482,39.3],[12.997,3.482,36.83],glass),'daylight through the end wall');
      assert.ok(hits([11.875,5,34.875],[11.875,2.364,34.875]),'over the vegetable stall');
      assert.ok(hits([12.971,5,34.752],[12.971,3.136,34.752],glass),'sky over the aisle');
    }else{
      for(const dx of [-.871,0,.871]){
        assert.ok(canWalk(...site.world(dx,.898)));
        assert.equal(hits([dx,1.68,4.95],[dx,1.68,-.427]),0,'portico '+dx);
      }
      // The front glazing has visible surroundings, but blocks visitors.
      for(const dx of [-2.051,2.043]){
        const p=[dx,1.68,.29],q=[dx,1.68,1.64];
        assert.equal(hits(p,q),0,'no opaque infill '+dx);
        assert.ok(hits(p,q,glass),'pane '+dx);
        assert.ok(!canWalk(...site.world(dx,.914)),'window stop');
      }
      assert.ok(hits([.633,6,-2.095],[.633,4.056,-2.095]),'daylight monitor');
    }
    disposeBlock(model);
  }
  assert.ok(Math.abs(heights[0]-heights[1])<.098,'matching ridges');
}
console.log('PASS market, clinic, aisle, window stops, sign occlusion and flight clearance');
