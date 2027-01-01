// node checks/island/plan/build.mjs [--check]
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {strict as assert} from 'node:assert';
import {gzipSync} from 'node:zlib';
import {source,openings} from './source.mjs';
import {survey} from './survey.mjs';
import {routes} from './network.mjs';
import {gaps} from './clearance.mjs';
import {audit} from './audit.mjs';

const here=name=>new URL(name,import.meta.url);
const read=name=>readFileSync(here(name),'utf8');
const out=here('../../../island-plan.html');
const skill=read('../../../.agents/skills/knowledge-island-spatial-planning/SKILL.md');
// The authoritative revision starts a line in the main skill. A reference
// can legitimately point back to an older edition of the acceptance rules.
const editions=[...skill.matchAll(/^(?:規則版號 )?\*\*v(\d+\.\d+\.\d+)\*\*/gm)];
assert.equal(editions.length,1,'Expected a single version heading in the spatial planning skill');
const version=editions[0][1];
const d=gaps(routes(survey(await openings(source()))));
d.audit=audit(d);
d.version=version;
console.log('Survey',JSON.stringify(d.audit));
const data=JSON.stringify(d,(k,v)=>{
  if(typeof v!=='number')return v;
  assert.ok(Number.isFinite(v),'Non-finite '+k);
  return Math.round(v*1e5)/1e5;
}).replaceAll('<','\\u003c');
if(process.env.PLAN_SNAPSHOT)writeFileSync(process.env.PLAN_SNAPSHOT,data);
function embed(html,slot,value){
  assert.equal(html.split(slot).length,2,slot);
  return html.replace(slot,()=>value);
}
// Keep the detached viewer offline, including the browser tab icon.
const icon=read('../../../knowledge-city.html').match(/<link rel="icon"[^>]*>/g);
assert.ok(icon?.length===1&&icon[0].includes('href="data:image/'),'Expected one embedded island icon');
let html=embed(read('template.html'),'__PLAN_ICON__',icon[0]);
for(const [slot,content] of [['__PLAN_STYLE__',read('plan.css')],['__PLAN_VERSION__',version],
  ['__PLAN_DATA__',data],['__PLAN_VIEW__',read('map.js')],['__PLAN_UI__',read('ui.js')]]){
  html=embed(html,slot,content.trimEnd());
}
if(process.argv.includes('--check')){
  assert.ok(readFileSync(out,'utf8')===html,'Rebuild with node checks/island/plan/build.mjs');
}else writeFileSync(out,html);
console.log(fileURLToPath(out),Buffer.byteLength(html),'bytes,',gzipSync(html).length,'gzip for local size checks only');
