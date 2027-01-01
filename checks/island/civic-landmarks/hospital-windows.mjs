// Replace the old expectation of a see-through hospital with coverage of
// every door phase and both LODs. Use the actual opaque triangles.
import assert from 'node:assert/strict';
import {hospitalPlan as plan} from '../../../city/architecture/civic-landmarks/hospital-plan.js';
import {clinicPoints} from '../../../city/hospital-lobby.js';

export function hospitalWindows({site,course,near,model,hits,canWalk}){
  const {inner,outer,mid,entry,lock,hall}=plan;
  const check=(ok,x,z)=>assert.equal(!!ok,true,'clinic '+x+','+z);
  for(const x of [-1.22,-.871,0,.871,1.22]){
    for(let z=outer+2.2;z>=-.49;z-=.01)check(canWalk(...site.world(x,z)),x,z);
    check(hits([x,1.68,4.95],[x,1.68,-.427]),x,0);
  }
  for(const x of [-2.051,2.043]){
    const p=[x,1.68,.29],q=[x,1.68,1.64];
    assert.ok(hits(p,q)>0,'opaque hospital ribbon '+x);
    assert.ok(!canWalk(...site.world(x,hall.front+.09)),'solid wall');
  }
  assert.ok(hits([.633,7,-2.095],[.633,4.056,-2.095]),'hospital roof');
  if(!near)return;
  let rays=0;
  // The old west camera (-9.17, -1.22) now sits inside the pharmacy.
  // Aim at all three western exposures and retain the original distance
  // behind the compact unit when the old bays are selected.
  const care=plan.services,west=care?[
    [care.street[0]-.61,-1.22],[care.street[0]-.61,-5.87],
    [care.door.axis,4.4],[care.door.axis,outer+.35],[-7.11,4],[-10,care.street[2]-.65]
  ]:[[-9.17,-1.22]];
  // (-8.42) falls inside the continuous teaching space. Check the
  // old vantage there and re-anchor exterior rays to the actual crossing.
  const edu=site.gallery;
  const north=edu?[[0,-edu.aisle],[-5.65,edu.mid],[5.65,edu.mid]]:[[0,-8.42]];
  if(edu){
    const [x,z]=site.world(0,-8.42);
    assert.ok(course.interior.contains({x,z}),'indoor access through the old north wall');
    assert.ok(!hits([0,1.64,-8.42],[0,1.32,-2.773]),'open arch back to the torso');
  }
  for(const z of [outer+1.36,outer+.3,outer,mid+.22,mid,mid-.22,inner,inner-.23,-.64]){
    for(const ready of [false,true]){
      const [x,v]=site.world(0,z);
      course.interior.positionDoors(model,site,{x,z:v},ready);
      model.updateMatrixWorld(true);
      const blocked=axis=>hits([0,1.633,axis+.152],[0,1.633,axis-.152])>0;
      assert.ok(blocked(outer)||blocked(inner),'no sightline through both doors');
      if(care){
        const {axis}=care.door;
        const cut=sill=>hits([axis,1.66,sill+.16],[axis,1.66,sill-.16])>0;
        assert.ok(cut(outer)&&cut(inner),'the other entrance stays closed');
        const [wx,wz]=site.world(axis,z);
        course.interior.positionDoors(model,site,{x:wx,z:wz},ready);
        model.updateMatrixWorld(true);
        assert.ok(cut(outer)||cut(inner),'triage never visible from the street');
        if(!ready)assert.ok(cut(inner),'hold at triage threshold');
        if(z===outer)assert.ok(!cut(outer),'walk into triage vestibule');
        if(ready&&z===inner)assert.ok(!cut(inner),'walk through triage doors');
        assert.ok(blocked(outer)&&blocked(inner),'main entrance stays closed');
        for(const r of care.rooms){
          for(const eye of west){
            const [u,,w]=r.mount;
            assert.ok(hits([eye[0],1.64,eye[1]],[u,1.22,w]),'privacy from '+eye+' to '+r.id);
            rays++;
          }
        }
        course.interior.positionDoors(model,site,{x,z:v},ready);
        model.updateMatrixWorld(true);
      }
      if(!ready)assert.ok(blocked(inner),'waiting in vestibule');
      if(z===inner&&ready)assert.ok(!blocked(inner),'inner door opens');
      if(z===outer)assert.ok(!blocked(outer),'outer door opens');
      for(const eye of [[0,4.739],[-4.6,3],[3.54,4.73],[0,outer+.33],[6.024,-2.733],...west,...north]){
        for(const {position:[u,w]} of clinicPoints){
          assert.ok(hits([eye[0],1.64,eye[1]],[u,1.32,w]),'street eye '+eye+' sees '+[u,w]);
          rays++;
        }
      }
    }
  }
  for(let z=lock[3];z>-.45;z-=.0025){
    const [x,v]=site.world(0,z);
    assert.ok(course.interior.contains({x,z:v}),'no release inside the threshold '+z);
  }
  console.log(rays,'street-to-station rays meet an opaque wall or door');
}
