// Node 22+. Test street geometry, without a server or fabricated room.
import assert from 'node:assert/strict';
import {Box3,Group,Raycaster,Vector3} from '../../vendor/three.module.js';
import {doors,canWalk,roomStep} from '../../city/places.js';
import {buildingById} from '../../city/landmarks.js';
import {defineSite} from '../../city/architecture/sites.js';
import {buildPavilion} from '../../city/architecture/plaza-forms.js';
import {lightLayer} from '../../city/architecture/shell.js';
import {sceneBytes,disposeBlock} from '../../city/architecture/resources.js';

for(const door of doors){
  const {site,id,half}=door;
  const moved=defineSite({id,origin:[0,0],position:[-54,91],heading:1.07,scale:1.05,footprint:site.footprint});
  // Include a relocated and rotated copy. No visibility, collision or
  // educational state from the full room belongs to its outside mesh.
  for(const layout of [site,moved]){
    const list=[],model=new Group();
    buildPavilion(list,{...door,site:layout});
    model.add(...list);
    model.updateMatrixWorld(true);
    const bounds=new Box3().setFromObject(model);
    // Front edges of the canopy and dormers must remain behind the
    // physical nameplate in both the real and the rotated placement.
    const [cx,cy,cz,,width]=buildingById.get(id).mount;
    const local=new Vector3();
    for(const mesh of list){
      const position=mesh.geometry.attributes.position;
      for(let i=0;i<position.count;i++){
        local.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld);
        const [u,v]=layout.local(local.x,local.z);
        if(Math.abs(u-cx)<=width/2+.13&&Math.abs(local.y-cy)<.49){
          assert.ok(v<cz-.012,id+' geometry projects through sign at '+v);
        }
      }
    }
    if(layout===site){
      for(let z=.32;z<=door.landing;z+=.14)
        for(const x of [-1,0,1])assert.ok(canWalk(...site.world(x,z)),id+' path to landing at '+z);
    }
    const stats=sceneBytes(model);
    assert.ok(list.length===3&&stats.textures===0,id+' facade should share finishes');
    assert.ok(list.some(m=>m.layers.isEnabled(lightLayer)));
    assert.ok(bounds.max.y<=door.roof-.05&&bounds.max.y>(door.annex?10:5),id+' height '+bounds.max.y);
    assert.ok(list.every(m=>m.material.userData.shared));
    const ray=(x,z,dx,dz,range)=>{
      const [u,v]=layout.world(x,z),[a,b]=layout.world(x+dx,z+dz);
      return new Raycaster(new Vector3(u,1.76,v),new Vector3(a-u,0,b-v).normalize(),.01,range*layout.scale)
        .intersectObjects(list,false);
    };
    for(const dx of [-half+.09,0,half-.09]){
      assert.equal(ray(dx,1.64,0,-1,1.697).length,0,id+' blocked at the threshold');
      if(layout===site){
        const [x,z]=site.world(dx,.219);
        assert.equal(roomStep({room:'',x,z,yaw:0},...site.world(dx,-.093)).room,id);
      }
    }
    for(const side of [1,-1]){
      // Look into and out of the same glazed side bay. Keep the original
      // bounds solid for a person walking against it at normal eye level.
      for(const [x,z,dir] of [[3.19,-1.11,1],[3.913,-1.11,-1]]){
        const contacts=ray(side*x,z,dir*side,0,.683);
        assert.ok(contacts.length&&contacts.every(h=>h.object.userData.architecture==='glass'),id+' side bay');
      }
      for(const dx of [2.375,2.803]){
        const hits=ray(side*dx,-3.138,0,1,.74);
        assert.ok(hits.length&&hits.every(h=>h.object.userData.architecture==='glass'),id+' rear');
      }
      if(layout===site)assert.equal(canWalk(...site.world(3.61*side,-1.11)),false);
    }
    console.log(id,layout===site?'plaza':'relocated',stats.triangles,'triangles',stats.total,'B',bounds.max.y.toFixed(3),'m');
    disposeBlock(model);
  }
}
