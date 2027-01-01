// Read the published extracts, not a second article or passport catalogue.
// A route proposes associations. It never creates, grants or renames a live item.
import {strict as assert} from 'node:assert';
import {readFileSync,existsSync} from 'node:fs';
import {root} from './ground.mjs';
import {diagramEntry} from '../../../diagram-entry.js';
import {OBSERVATIONS} from '../../../ecology-profile-data.js';
import {firstGoals,ground,orbit} from '../../../city/passport-targets.js';
import {passportSeals} from '../../../city/challenge-labels.js';
import {stops,actions} from '../../../city/first-route.js';

function records(path,key){
  const line=readFileSync(new URL(path,root),'utf8').split('\n').find(s=>s.startsWith('const '+key+' ' )||s.startsWith('const '+key+'='));
  assert.ok(line,'Missing '+key);
  return JSON.parse(line.slice(line.indexOf('=')+1).trim().replace(/;$/,''));
}
export function unique(rows,by=r=>r.id){
  const table=new Map();
  for(const row of rows){
    const id=by(row);assert.ok(id&&!table.has(id),'Missing or duplicate '+id);
    table.set(id,row);
  }
  return table;
}
const idFor=row=>row.type+':'+row.id;
const catalog=records('content-catalog.js','labContentCatalog');
const lookup=records('content-route-data.js','labContentRoutes');
const cards=unique(records('knowledge-card-data.js','knowledgeCardRecords'));
export function cardFor(id){return cards.get(id)}
const search=unique(records('unified-search-data.js','unifiedSearchItems'),idFor);
const articles=unique(records('knowledge-article-index.js','knowledgeArticleListings'));
const sections=records('knowledge-article-index.js','knowledgeArticleSections');

function diagramRoutes(){
  const previous=globalThis.knowledgeArticleSections;
  try{
    globalThis.knowledgeArticleSections=sections;
    const routes=[];
    for(const {id,name}of articles.values()){
      const segment=diagramEntry(id);
      if(!segment)continue;
      const href=segment.href;
      const file=href.split('#')[0];
      assert.equal(lookup.articles[id],file,'article route '+id);
      const body=readFileSync(new URL(file,root),'utf8');
      assert.match(body,/\bid=["']diagram["']/,'diagram '+file);
      assert.ok(search.has('article:'+id),'no article '+id);
      routes.push({type:'diagram',id,name,href});
    }
    return routes;
  }finally{
    if(previous===undefined)delete globalThis.knowledgeArticleSections;
    else globalThis.knowledgeArticleSections=previous;
  }
}
// Only cross-links proposed by the plan. Scene defaults, passport labels,
// destinations, observations and diagram anchors are pulled from the site.
const related={
  'physics':['diagram:quantum-double-slit.html','diagram:quantum-probability-amplitude.html','concept:quantum-interference'],
  'museum':['experiment:city-museum-shadow','experiment:qiaotou-sugar-press'],
  'art-gallery':['experiment:city-museum-shadow'],
  'hospital':['diagram:human-circulation.html','card:heart-valves','card:pulmonary-circuit','diagram:human-digestion.html'],
  'wafer-hall':['experiment:city-wafer-line',...['loading','film-resist','alignment-exposure','pattern-transfer','inspection-sorting','dicing','packaging','final-test'].map(k=>'card:wafer-'+k)],
  'sports':['concept:bioelectrical-impedance'],
  'garden':['card:ipm','card:natural-enemies'],
  'observatory':['experiment:city-observatory-sky','experiment:moon-phase','diagram:moon.html','card:moon-phase'],
  'spaceport':['experiment:radio','diagram:moon-research.html','card:synchronous-rotation','diagram:mars.html'],
  'mountain-band-rong':['card:forest-vegetation-belt'],
  'mountain-band-nan-oak':['card:cupule'],
  'mountain-band-mixed':['card:mixed-forest'],
  'mountain-band-tsuga':['card:seed-cone'],
  'mountain-band-fir':['card:treeline'],
  'mountain-band-alpine':['card:slope-aspect'],
  'ecosystem-lake':['diagram:ecosystem-lake-waterline.html','diagram:ecosystem-pond-birds.html'],
  'ecosystem-estuary':['diagram:ecosystem-estuary-shorebirds.html'],
  'ecosystem-coast':['card:intertidal-zone'],
  'ecosystem-nearshore':['card:coral-bleaching'],
  'ecosystem-ocean':['card:marine-snow','card:food-web']
};
function knownURL(href){
  const u=new URL(href,root);
  assert.ok(u.href.startsWith(root.href)&&existsSync(u),'missing target '+href);
}

export function attach(places){
  const contents=new Map(),reference=new Map(),gaps=[];
  const get=id=>{assert.ok(places[id],'No entrance for '+id);return places[id]};
  for(const entry of Object.values(places)){entry.materials=[];entry.goals=[];entry.observations=[]}
  const diagramIndex=unique(diagramRoutes(),idFor);
  const use=(id,ref)=>{
    const row=diagramIndex.get(ref)||search.get(ref);
    assert.ok(row,'Missing public item '+ref);
    const {type,name,href}=row;
    knownURL(href);
    if(!contents.has(ref))contents.set(ref,{type,id:row.id,name,href});
    const list=get(id).materials;
    if(!list.includes(ref))list.push(ref);
    return row;
  };
  for(const item of catalog.destinations){
    assert.equal(lookup.destinations[item.href]?.id,item.id);
    const record=search.get(idFor(item));
    if(item.searchHidden){assert.equal(record,undefined);continue}
    assert.equal(item.name,record?.name);assert.equal(item.href,record?.href);
    if(item.type==='scene'){
      const place=get(item.id);
      const hit=use(item.id,idFor(item));
      if(place.name!==hit.name)place.alternateName=hit.name;
      const article=item.reading?.article||lookup.scenes[item.href]?.article;
      if(item.reading?.term){
        assert.ok(diagramIndex.has('diagram:'+article));
        assert.equal(cards.get(item.reading.term)?.article.split('#')[0],article);
        use(item.id,'card:'+item.reading.term);
      }
      if(article&&diagramIndex.has('diagram:'+article))use(item.id,'diagram:'+article);
    }
  }
  for(const [id]of stops){
    const key=actions[id];assert.ok(firstGoals.has(key));
    use(id,'experiment:'+key);
  }
  for(const [id,refs]of Object.entries(related))for(const ref of refs)use(id,ref);
  for(const row of unique(OBSERVATIONS).values()){
    const key='card:'+row.card;
    const hit=use(row.scene,key);
    const at=hit.placements?.find(p=>p.id===row.id);
    assert.equal(at?.scene,row.scene,'wrong scene '+row.id);
    assert.equal(hit.name,cards.get(row.card)?.name);
    knownURL(at.href);
    get(row.scene).observations.push({id:row.id,card:key,localLabel:row.label,href:at.href});
    if(row.label!==hit.name){
      assert.ok(hit.aliases?.includes(row.label),'Check card alias '+row.label);
      gaps.push({place:row.scene,observation:row.id,label:row.label,name:hit.name});
    }
  }
  const all=[
    ...[...firstGoals].map(([id,name])=>({id,name,place:Object.keys(actions).find(k=>actions[k]===id),zone:'新手三站',experiment:true})),
    ...ground.map(([id,name,source])=>({id,name,source,place:'spaceport',zone:'太空中心'})),
    ...orbit.map(([id,name,source])=>({id,name,source,place:'spaceport',zone:'太空站'})),
    ...passportSeals
  ];
  unique(all,g=>g.name);
  for(const row of unique(all).values()){
    const {id,name,zone,place,source,aliases=[]}=row;
    const gate=get(place);
    const href=row.experiment?search.get('experiment:'+id)?.href:
      gate.href+'&goal='+encodeURIComponent(id);
    assert.ok(href);knownURL(href);
    if(row.experiment)assert.ok(gate.materials.includes('experiment:'+id));
    reference.set(id,{id,name,place,zone,source:source||gate.name,aliases,href});
    gate.goals.push(id);
  }
  for(const k of diagramIndex.keys())assert.ok(contents.has(k),'Unmapped '+k);
  for(const [id,p]of Object.entries(places)){
    knownURL(p.href);
    if(p.eco)assert.ok(p.materials.includes('scene:'+id));
  }
  return {materials:Object.fromEntries(contents),goals:Object.fromEntries(reference),nameReview:gaps};
}
