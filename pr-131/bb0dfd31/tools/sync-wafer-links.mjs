// Project the existing D4 experiment into the legacy route caches and
// bookmarks, without migrating other records. Run with --check after D4.
import {strict as assert} from 'node:assert';
import {readFileSync,writeFileSync} from 'node:fs';
import d4 from './generate-d4-qiaotou-pilot.cjs';
import {waferSeal} from '../city/challenge-labels.js';

const root=new URL('../',import.meta.url);
const read=file=>readFileSync(new URL(file,root),'utf8');
const source=JSON.parse(read('data/d4-qiaotou-pilot.json'));
const row=d4.records(source).find(r=>r.id===waferSeal.id);
assert.equal(row.href,'knowledge-city.html?exhibit='+waferSeal.place);
const files=['content-catalog.js','unified-search-data.js','index.html'];
const result=d4.generate({migration:source.migration,records:[row]},files.map(read));
const pending=new Map(files.map((name,i)=>[name,result[i]]));
for(const name of ['content-route-data.js','knowledge-explore-data.js','articles.html']){
  const s=read(name).replace('wafer-experiment.html',row.href);
  assert.equal(s.split(row.href).length,2,name);
  assert(!s.includes('wafer-experiment.html'));
  pending.set(name,s);
}

for(const old of ['wafer-experiment.html','wafer-experiment/index.html',
    'experiments/semiconductor-fab.html','experiments/semiconductor-fab/index.html']){
  const href='../'.repeat(old.split('/').length-1)+row.href;
  pending.set(old,`<!doctype html>
<html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>前往${row.name}</title></head>
<body><main><h1>${row.name}</h1><a href="${href}">進入知識島嶼的晶圓學習館</a></main>
<script>
const next=new URL(document.querySelector('main a').href);
for(const [key,value] of new URLSearchParams(location.search)){
  if(!['place','exhibit','goal','view'].includes(key))next.searchParams.append(key,value);
}
next.hash=location.hash;
location.replace(next.href);
</script></body></html>
`);
}
for(const [file,output]of pending)if(read(file)!==output){
  assert(!process.argv.includes('--check'),'Run node tools/sync-wafer-links.mjs for '+file);
  writeFileSync(new URL(file,root),output);
}
console.log(row.id,'→',row.href,'and four legacy addresses');
