// Each place occurs once. A branch starts at a previously defined place ID.
// A "via" list is an invitation, not an unlock or progress rule.
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {lines} from './lines.mjs';
import {root} from './ground.mjs';
import {attach,unique} from './catalog.mjs';
import {stops} from '../../../city/first-route.js';

export const base='https://huangchiwei05180518-arch.github.io/learning-lab-explore/';
export function readStations(){
  const [first,...rest]=readFileSync(new URL('stations.tsv',import.meta.url),'utf8').trimEnd().split(/\r?\n/);
  const keys=first.split('\t');
  assert.deepEqual(keys,['place','mode','cue','goal','action','prompt','evidence','nextWork']);
  return rest.map(row=>{
    const cells=row.split('\t');
    assert.equal(cells.length,keys.length,row);
    assert.ok(cells.every(s=>s&&s.trim()===s&&!/^[=+@-]/.test(s)),row);
    return Object.fromEntries(keys.map((k,i)=>[k,cells[i]]));
  });
}
export function assemble(map,notes=readStations(),paths=lines){
  const places={},entries=unique(map.entries);
  const info=unique(notes,r=>r.place);
  const seen=new Set();
  const source=readFileSync(new URL('knowledge-city.html',root),'utf8').match(/id="island-version"[^>]*\/commit\/([0-9a-f]{40})/)[1];
  const activities=new Map(stops.map(([id,,min])=>[id,min]));
  unique(paths,r=>r.code);
  for(const line of paths){
    const {from,via,code}=line;
    assert.ok(via.length&&via.length<10,code);
    if(!seen.size){
      assert.equal(code,'A');assert.equal(from,'plaza');
      assert.deepEqual(via,stops.map(s=>s[0]));
    }else assert.ok(seen.has(from),'No transfer '+from);
    let prior=null;
    for(const [index,id]of [from,...via].entries()){
      if(!index&&seen.has(id)){places[id].transfer.push(code);prior=id;continue}
      assert.ok(!seen.has(id),'Repeated stop '+id);
      assert.ok(entries.has(id)&&info.has(id),'Unknown stop '+id);
      seen.add(id);
      const {href,name,group,floor,aliases,eco}=entries.get(id);
      const {place,...lesson}=info.get(id);
      places[id]={id,name,group,floor,aliases:aliases||[],eco,href,code,index,prior,
        minutes:activities.get(id)??null,transfer:[],...lesson};
      prior=id;
    }
  }
  assert.deepEqual([...seen].sort(),[...entries.keys()].sort());
  assert.deepEqual([...seen].sort(),[...info.keys()].sort());
  const links=attach(places);
  return {format:1,base,source,kind:'proposal',lines:paths,places,...links};
}
export function verify(course){
  const {lines:paths,places,materials,goals}=course;
  const list=Object.values(places);
  assert.equal(paths.length,10);assert.equal(list.length,49);
  assert.equal(list.filter(p=>p.eco).length,20);
  assert.equal(list.flatMap(p=>p.observations).length,55);
  assert.equal(list.filter(p=>p.id.startsWith('mountain-band-')).length,6);
  assert.equal(list.filter(p=>p.id.startsWith('ecosystem-')).length,14);
  assert.equal(list.reduce((n,s)=>n+(s.minutes||0),0),8);
  assert.equal(list.flatMap(p=>p.transfer).length,9);
  assert.equal(Object.keys(goals).length,45);
  const count={};
  for(const row of Object.values(materials))count[row.type]=(count[row.type]||0)+1;
  assert.equal(count.diagram,17);assert.equal(count.experiment,9);
  const natural=list.filter(s=>s.eco).map(p=>p.id);
  for(const p of list){
    assert.ok(!('point'in p)&&!('x'in p)&&!('z'in p));
    assert.ok(p.prompt.endsWith('？'),p.id+' prompt');
    const chain=new Set();
    for(let at=p;at;at=places[at.prior]){
      assert.ok(!chain.has(at.id));chain.add(at.id);
      for(const key of at.materials)assert.ok(materials[key],key);
      for(const key of at.goals)assert.equal(goals[key]?.place,at.id,key);
    }
    assert.ok(chain.has('plaza'),p.id+' disconnected');
  }
  assert.ok(natural.includes('ecosystem-grass')&&!natural.includes('power-hall'));
  assert.equal(places['art-gallery'].materials.includes('experiment:city-museum-shadow'),true);
  assert.equal(places.museum.materials.includes('experiment:city-museum-shadow'),true);
  assert.ok(!materials['scene:city-fire-lookout']);
  assert.ok(places.physics.href.endsWith('place=physics-lab'));
  assert.ok(materials['diagram:ecosystem-forest-story.html'].href.endsWith('scroll.html#diagram'));
  assert.ok(!materials['diagram:pesticide.html']);
  return count;
}
