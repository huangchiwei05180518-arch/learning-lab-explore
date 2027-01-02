// The projection above the original sign must not obscure its icon or type.
// Test only this line's geometry, including the projection's end braces.
import assert from 'node:assert/strict';
import {Vector3,Raycaster,Group} from '../../../vendor/three.module.js';
import {buildingById} from '../../../city/landmarks.js';
import {eyeHeight} from '../../../city/terrain.js?v=city-seabed-2';
import {library,school,skyDeck,gym,spaceCentre} from '../../../city/architecture/sites.js';
import {readingGallery} from '../../../city/architecture/civic-landmarks/library.js';
import {libraryCrossing} from '../../../city/architecture/civic-landmarks/library-crossing.js';
import {studio} from '../../../city/architecture/studio.js';
import {disposeBlock} from '../../../city/architecture/resources.js';

// Only the optional meridian transfer has an extra step limit.
for(const link of [[],[library],[school,library],[library,gym],[skyDeck,spaceCentre],'',false,undefined])
  assert.equal(libraryCrossing(link),undefined);
assert.equal(libraryCrossing([library,skyDeck]),.14);
assert.equal(libraryCrossing([skyDeck,library]),.14);

const {mount,name}=buildingById.get('library');
const [u,y,z,,w]=mount,h=w/(1.54+.69*name.length);
const [x,v]=library.entrances.library;
const pieces=[],s=studio(pieces);
readingGallery(s);s.finish();
const group=new Group().add(...pieces);
group.updateMatrixWorld(true);
const solids=pieces.filter(p=>!p.material.transparent);
const origin=new Vector3(x,eyeHeight,v);
let samples=0;
for(let i=-25;i<=25;i++){
  for(let j=-7;j<=7;j++){
    const ray=new Vector3(u+i*w/50,y+j*h/14,z).sub(origin);
    const length=ray.length();
    const test=new Raycaster(origin,ray.normalize(),.001,length);
    assert.equal(test.intersectObjects(solids,false).length,0,'obscured sign at '+[i,j]);
    samples++;
  }
}
// Side frames stay outside the existing walking aisle.
let doors=0;
for(let i=-20;i<=20;i++)for(const level of [.25,.93,1.52,1.76,2.026]){
  const eye=new Vector3(x+i*.043,level,v);
  const test=new Raycaster(eye,new Vector3(0,0,1),0,.6-v);
  assert.equal(test.intersectObjects(solids,false).length,0,'threshold '+eye.toArray());
  doors++;
}
disposeBlock(group);
console.log(samples,'clear landmark rays,',doors,'clear door rays');
