import {strict as assert} from 'node:assert';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {floor,root} from '../ground.mjs';
import {assemble,verify} from '../course.mjs';
import {cardFor,unique} from '../catalog.mjs';
import {anchors} from '../../../../city/physics-trail.js';
import {narration} from '../../../../city/physics-cues.js';
import {pairs} from './pairs.mjs';
import {readingCue} from '../../../../tools/topic-readings.mjs';

function input(name,keys){
  const [head,...rows]=readFileSync(new URL(name+'.tsv',import.meta.url),'utf8').trimEnd().split(/\r?\n/);
  assert.deepEqual(head.split('\t'),keys);
  return rows.map(row=>{
    const cells=row.split('\t');
    assert.ok(cells.length===keys.length&&cells.every(x=>x&&x.trim()===x),row);
    return Object.fromEntries(keys.map((key,i)=>[key,cells[i]]));
  });
}

function checkedAsset(image,photo){
  if(!image)return;
  const path=new URL(image.path,root);
  assert.ok(image.alt&&path.href.startsWith(root.href)&&existsSync(path),image.path);
  if(photo){
    assert.ok(image.credit&&image.licenseLabel);
    for(const k of ['license','source'])assert.equal(new URL(image[k]).protocol,'https:');
  }
  return image;
}
function word(item,places){
  const record=cardFor(item.id);
  assert.equal(record.name,item.name);
  const {description,reference,aliases,teaser,latin,photo,comparisonPhoto,diagram}=record;
  assert.ok(description&&teaser&&new URL(reference).protocol==='https:');
  const images=[checkedAsset(photo,true),checkedAsset(comparisonPhoto,true),checkedAsset(diagram,false)].filter(Boolean);
  assert.ok(images.length,item.id);
  const terms=places.flatMap(p=>p.observations.filter(s=>s.card==='card:'+item.id&&s.localLabel!==item.name).map(s=>s.localLabel));
  return {...item,description,reference,aliases,teaser,latin,images,terms};
}

export function extract(){
  const course=assemble(floor());
  verify(course);
  const {base,source,places,materials,goals}=course;
  const site=new Map();
  const list=Object.values(places);
  for(const p of list)for(const k of p.materials){
    if(!site.has(k))site.set(k,[]);
    site.get(k).push(p);
  }
  const topics=unique(input('reading',['diagram','observe','check']),v=>'diagram:'+v.diagram+'.html');
  const evidence={},cards=[],diagrams=[];
  function fingerprint(file){
    const body=readFileSync(new URL(file,root));
    evidence[file]=createHash('sha256').update(body).digest('hex');
    return body.toString();
  }
  for(const file of ['knowledge-card-data.js','content-route-data.js','unified-search-data.js','city/physics-trail.js','city/physics-cues.js','city/marker-bench.js'])fingerprint(file);
  for(const [key,item]of Object.entries(materials)){
    if(!['diagram','card'].includes(item.type))continue;
    const spots=site.get(key);
    assert.ok(spots?.length,key);
    const at=spots.map(p=>p.id);
    if(item.type==='card'){
      cards.push({...word(item,spots),at});
      continue;
    }
    const [path,hash]=item.href.split('#');
    const html=fingerprint(path);
    if(html.includes('<!-- dot:R1.1 -->')){
      assert.ok(!topics.has(key),'Do not duplicate the question from '+path);
      topics.set(key,readingCue(html));
    }
    const q=topics.get(key);
    assert.ok(q,'Missing reading cue for '+key);
    assert.equal(hash,'diagram',key);
    for(const anchor of ['diagram','sources']){
      assert.equal((html.match(new RegExp('\\bid=["\']'+anchor+'["\']','g'))||[]).length,1,item.href+'#'+anchor);
    }
    diagrams.push({...item,at,observe:q.observe,check:q.check,credits:path+'#sources'});
  }
  assert.equal(topics.size,diagrams.length);
  const keys=[...topics.keys()];
  diagrams.sort((a,b)=>keys.indexOf('diagram:'+a.id)-keys.indexOf('diagram:'+b.id));
  const scripts=unique(input('voice',['instrument','look','do','confirm']),v=>v.instrument);
  const voice=anchors().map(({id,title,y})=>{
    const draft=scripts.get(id);
    assert.ok(draft,'Missing prompt for '+id);
    const track=narration[id];
    if(track)assert.ok(track.transcript?.trim()&&existsSync(new URL(track.src,root)),id);
    return {id,title,floor:y>0?'2F':'1F',...draft,track:track?.src??null};
  });
  assert.equal(scripts.size,voice.length);
  const replay=pairs();
  const goal={physics:'electron-slits','wafer-hall':'city-wafer-line',observatory:'sky-twinkle',spaceport:'microgravity'};
  const dict=unique(replay.groups,g=>g.key);
  for(const g of replay.groups){
    const target=goals[goal[g.key]];
    assert.equal(target.place,g.key);
    assert.equal(places[g.key].name,g.name);
    g.href=target.href;
    g.goal=goal[g.key];
    g.sources=g.sources.map(ref=>ref.startsWith('https://')?{href:ref,name:'研究或教學依據'}:materials[ref]);
    assert.ok(g.sources.every(v=>v?.href),g.key);
    fingerprint(g.model);
  }
  unique(replay.cases);
  assert.ok(replay.cases.every(c=>dict.has(c.group)));
  const entries=Object.fromEntries(list.map(({id,name,code,index,href})=>[id,{id,name,href,station:code+'·'+index}]));
  const siteRoot='https://github.com/huangchiwei05180518-arch/learning-lab-explore/blob/'+source+'/';
  return {format:1,source,base,siteRoot,entries,...replay,diagrams,cards,voice,lab:goals['physics-recall'].href,evidence};
}
