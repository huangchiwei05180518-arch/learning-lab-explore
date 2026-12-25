// Verify the publisher's minified modules are the MIT pair from the same
// three@0.180.0 archive as the editable upstream files. No network required.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';

const root=new URL('../../',import.meta.url);
const read=relative=>readFileSync(new URL(relative,root),'utf8');
const entry=read('knowledge-city.html');
const {imports}=JSON.parse(entry.match(/<script type="importmap">([\s\S]+?)<\/script>/)[1]);
const hashes={
  'three.module.js':'c8211c69345d2e9949dc7a8ac969380497aa0600a5a8ac6a459c8cd02dd9cb8a',
  'three.core.js':'eb077d2417f61d3e6d9264c317cabc4ea35769ed6b0ab533067292a550784c20',
  'three.module.min.js':'e2b5ee6bccd38fd6d8a2428546b83c5f2426d84b152ef82be8055556e3b40eb6',
  'three.core.min.js':'61ba0df005b05991361d040d8ff670e1aadfd0ce7aeebd1fdb0725957a8957de',
  'THREE-LICENSE.txt':'bfe119ea4fd413f5f7ca3fcd63adb0c4a073ed39daa2fe7d3e6b769e21272601'
};
for(const [file,digest] of Object.entries(hashes)){
  assert.equal(createHash('sha256').update(read('vendor/'+file)).digest('hex'),digest,file);
}
for(const base of ['module','core']){
  const source='./vendor/three.'+base+'.js';
  const compact=source.replace('.js','.min.js');
  assert.equal(imports[source],compact);
  if(base==='module')assert.equal(imports.three,compact);
  const a=await import(new URL(source,root)),b=await import(new URL(compact,root));
  assert.deepEqual(Object.keys(a),Object.keys(b),'same public names');
  assert.equal(a.REVISION,'180');
  assert.equal(a.REVISION,b.REVISION);
  console.log(base,Object.keys(a).length,'exports');
}
// Bare imports (loaders) and legacy relative imports must share constructors.
const api=await import(new URL(imports.three,root));
const core=await import(new URL(imports['./vendor/three.core.js'],root));
assert.equal(api.Mesh,core.Mesh);
assert.equal(api.Texture,core.Texture);
assert.equal(api.BufferGeometry,core.BufferGeometry);
const mesh=new api.Mesh(new api.BoxGeometry(2,1,3),new api.MeshBasicMaterial());
mesh.rotation.y=Math.PI/2;
const box=new core.Box3().setFromObject(mesh);
assert.ok(box.getSize(new api.Vector3()).distanceTo(new api.Vector3(3,1,2))<1e-6);
mesh.material.dispose();
mesh.geometry.dispose();
console.log('PASS exact r180 files, license, imports, one core and bounds');
