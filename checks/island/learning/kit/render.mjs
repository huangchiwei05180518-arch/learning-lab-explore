// Rebuild the portable book without a running city, assets or network.
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {strict as assert} from 'node:assert';
const local=name=>readFileSync(new URL(name,import.meta.url),'utf8');

export function render(folder){
  const kit=JSON.parse(readFileSync(join(folder,'kit.json'),'utf8'));
  assert.equal(kit.format,1);
  assert.equal(kit.base,'https://huangchiwei05180518-arch.github.io/learning-lab-explore/');
  assert.match(kit.source,/^[a-f0-9]{40}$/);
  const ids=new Set(kit.groups.map(g=>g.key));
  for(const example of kit.cases){
    assert.ok(ids.has(example.group));
    const [a,b]=example.data;
    assert.ok(Number.isFinite(a.value)&&Number.isFinite(b.value));
    assert.deepEqual(Object.keys(a.input).filter(k=>a.input[k]!==b.input[k]),[example.control]);
  }
  for(const entry of [...kit.cards,...kit.diagrams])assert.ok(entry.at.every(id=>kit.entries[id]));
  const data=JSON.stringify(kit).replaceAll('<','\\u003c');
  const output=local('desk.tpl').replace('@@STYLE@@',()=>local('desk.css'))
    .replace('@@LOGIC@@',()=>local('desk.js')).replace('@@DATA@@',()=>data);
  writeFileSync(join(folder,'notebook.html'),output);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)render(process.argv[2]);
