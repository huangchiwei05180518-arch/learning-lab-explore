// Small regression fixtures and deliberate failures. The full geometry
// consistency check is part of build.mjs, including its --check mode.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {audit,overlaps} from './audit.mjs';
import {source,openings,polygon,project,sampler} from './source.mjs';
import {field,lookup} from './survey.mjs';
import {terrainHeight} from '../../../city/terrain.js';
import {defineSite,stationSite as rail} from '../../../city/architecture/sites.js';
import {streetStep,flightClear,roofAt} from '../../../city/walk.js';

const read=file=>readFileSync(new URL('../../../'+file,import.meta.url),'utf8');
const name='knowledge-island-spatial-planning';
const skillPath='.agents/skills/'+name+'/SKILL.md';
const skill=read(skillPath),html=read('island-plan.html');
assert.ok(read('AGENTS.md').includes('('+skillPath+')'));
assert.ok(skill.startsWith('---\nname: '+name+'\ndescription: '));
const d=JSON.parse(html.split('id="survey">')[1].split('</script>')[0]);
assert.match(d.version,/^\d+\.\d+\.\d+$/);
assert.ok(skill.includes('**v'+d.version+'**'));
assert.ok(!read('knowledge-city.html').includes('island-plan.html'));
assert.ok(!/<script[^>]* src=|<link[^>]+stylesheet/.test(html));
assert.ok(!/__PLAN_\w+__/.test(html));

const part=polygon([0,1,0,1]),tilted=defineSite({
  id:'probe',origin:[0,0],position:[1.18,1.18],heading:Math.PI/4
});
assert.ok(!overlaps(part,polygon([1,2,0,1])),'touching edges');
assert.ok(overlaps(part,polygon([.999,2,.06,.97])),'thin crossing');
// The axis-aligned bounding boxes cross but the corner is empty.
assert.ok(!overlaps(part,project(tilted,[-.2,.2,-.2,.2])));
assert.ok(overlaps(part,project(tilted,[-.28,.28,-.28,.28])));
const grid=field([-1,1,-1,1],.5,(x,z)=>x<0?0:z<0?1:2);
for(const [x,z,v] of [[-1,-1,0],[0,-1,1],[0,0,2],[1,.5,0],[0,1,0]]){
  assert.equal(lookup(grid,x,z),v);
}
const {terrain,pass,stream,roof,air}=d.fields,near=sampler();
for(const [i,j] of [[0,0],[0,1],[terrain.cols-1,terrain.rows-1],[Math.floor(terrain.cols/2),47]]){
  const h=terrain.delta.slice(j*terrain.cols,j*terrain.cols+i+1).reduce((a,b)=>a+b,0);
  assert.equal(h,Math.round(10*terrainHeight(terrain.left+i+.5,terrain.north+j+.5)));
}
for(const key of ['market','clothing-shop','metro-centre','sports','spaceport','ecosystem-ocean']){
  const p=d.entries.find(e=>e.id===key),[u,v]=p.point;
  const center=(x,a)=>a+(Math.floor((x-a)/pass.step)+.5)*pass.step;
  const x=center(u,pass.left),z=center(v,pass.north);
  assert.equal(lookup(pass,x,z),+(streetStep(x,z,0,x,z)===0));
  assert.equal(d.owners[lookup(stream,x,z)-1]||'',near(x,z));
  assert.equal(lookup(roof,x,z),Math.ceil(roofAt(x,z)*10));
  assert.equal(lookup(air,x,z),d.lifts.find(l=>flightClear(x,z,l))||0);
  assert.equal(lookup(d.fields.gaps,x,z),0);
}

// Both stations use the rail block. Each dashed entrance on the map
// belongs to its own door, including on the return from the other station.
for(const [id,rect] of [['island-station',rail.lane],['island-sports',rail.northWalk]]){
  const entry=d.entries.find(p=>p.id===id);
  assert.ok(rail.within(...entry.point,rect),id);
  const expected=project(rail,rect);
  assert.equal(entry.approach.length,expected.length);
  expected.forEach(([x,z],i)=>{
    const [a,b]=entry.approach[i];
    assert.ok(Math.hypot(x-a,z-b)<.0001,'entrance overlay '+id);
  });
}

// Deliberately damage private copies. Each fixture must fail at its own
// assertion, before a truncated or invalid plan can be written to disk.
const base={...d,...await openings(source())};
function reject(change,reason){
  const sample=structuredClone(base);
  change(sample);
  assert.throws(()=>audit(sample),reason);
}
reject(q=>q.entries.push(q.entries[0]),/duplicate landing ID/);
reject(q=>q.entries.find(p=>p.id==='market').at='mall',/wrong arrival market/);
reject(q=>q.entries.find(p=>p.id==='physics').href='knowledge-city.html?place=bad',/link physics/);
reject(q=>q.parts.push({...q.parts.find(p=>p.id==='school'),id:'library'}),/same-level collision/);
reject(q=>q.doors[0].point[0]+=1,/invalid opening/);
reject(q=>q.links[0].to='missing',/unknown endpoint/);
reject(q=>q.links[0].line[0][1]+=1,/link endpoints/);
reject(q=>{q.links=[];},/disconnected walking graph/);
console.log('PASS skill, entry, detached plan, rotations, grid edges, six field probes, eight negative fixtures');
