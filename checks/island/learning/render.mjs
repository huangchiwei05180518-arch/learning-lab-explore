// Standalone renderer. Only files under this directory and two JSON snapshots
// are needed. The city, WebGL, the Git repository and npm are not required.
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {strict as assert} from 'node:assert';
const local=file=>readFileSync(new URL(file,import.meta.url),'utf8');
export function render(out){
  const read=name=>JSON.parse(readFileSync(join(out,name),'utf8'));
  const data=read('course.json'),geometry=read('ground.json');
  assert.equal(data.format,1);
  assert.equal(data.source,geometry.source,'Use the same version for both snapshots');
  assert.equal(data.base,'https://huangchiwei05180518-arch.github.io/learning-lab-explore/');
  for(const item of [...Object.values(data.places),...Object.values(data.goals),...Object.values(data.materials)]){
    assert.ok(new URL(item.href,data.base).href.startsWith(data.base),item.href);
  }
  for(const l of data.lines){
    assert.match(l.code,/^[A-Z]$/);
    for(const id of [l.from,...l.via]){
      assert.match(id,/^[a-z0-9-]+$/);
      assert.equal(data.places[id].id,id);
      assert.ok(geometry.landmarks[id]?.every(Number.isFinite));
    }
  }
  const safe=o=>JSON.stringify(o).replaceAll('<','\\u003c');
  const vars={COURSE:safe(data),MAP:safe(geometry),STYLE:local('guide.css'),LOGIC:local('guide.js')};
  const html=local('view.tpl').replace(/@@([A-Z]+)@@/g,(_,key)=>{assert.ok(vars[key],key);return vars[key]});
  writeFileSync(join(out,'island-learning.html'),html);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  assert.ok(process.argv[2],'Give a portable snapshot folder');render(process.argv[2]);
}
