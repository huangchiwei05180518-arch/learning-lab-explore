#!/usr/bin/env node
'use strict';
// New D4 display-catalog migration: experiments plus selected articles.
// Same source path is retained to avoid two authoritative sources. The old single
// record shape is accepted when running against an older snapshot. No private data.
// Usage: node tools/generate-d4-qiaotou-pilot.cjs [--check]
// Edit data/d4-qiaotou-pilot.json only, then regenerate/check. If rendered display
// values change, bump affected catalog/search/article-index dependency URLs before
// publication. Unmigrated records, metadata and routes are left untouched.
const fs = require('node:fs');
const path = require('node:path');
const paths = ['content-catalog.js','unified-search-data.js','index.html','knowledge-article-index.js','mountain-bands-data.js','explore.html','concept-diagram-data.js','concept-probability-density.html','concept-expectation-value.html','knowledge-card-data.js','quantum-graph-data.js','series-moon.html','series-quantum.html','series-mars.html','universe.html'];
const fields = ['name','summary','cover','href'];
function one(text, regex, label) {
  const matches = Array.from(text.matchAll(regex));
  if (matches.length !== 1) throw new Error(label + ': expected exactly one match, got ' + matches.length);
  return matches[0];
}
function records(source) {
  if(typeof source.migration !== 'string' || !source.migration.trim()) throw new Error('Missing migration description');
  let rows;
  if (Array.isArray(source.records)) {
    if (!['migration,records','articles,migration,records','migration,records,scenes','articles,migration,records,scenes','guides,migration,records','articles,guides,migration,records','guides,migration,records,scenes','articles,guides,migration,records,scenes'].includes(Object.keys(source).filter(k=>!['mathConcepts','cardDisplays','quantumConcepts','series'].includes(k)).sort().join())) throw new Error('Unexpected source fields');
    rows=source.records;
  } else {
    // Compatible with the original, one-record source.
    if(source.id !== 'qiaotou-sugar-press') throw new Error('Invalid legacy source');
    const {migration,...row}=source;
    rows=[{...row,homeFallback:true}];
  }
  if(!rows.length || new Set(rows.map(x=>x.id)).size!==rows.length) throw new Error('Empty or duplicated D4 records');
  for(const row of rows) {
    if(!/^[a-z0-9-]+$/.test(row.id)||typeof row.homeFallback!=='boolean' ||
       Object.keys(row).sort().join()!==['id','homeFallback',...fields].sort().join() ||
       fields.some(k=>typeof row[k]!=='string'||!row[k].trim())) throw new Error('Invalid record: '+row.id);
    if(!/^[A-Za-z0-9][A-Za-z0-9_./-]*$/.test(row.cover)||row.cover.includes('..')) throw new Error('Unsafe image path');
    if(!/^[A-Za-z0-9][A-Za-z0-9_./-]*(?:\?[A-Za-z0-9_./%=&-]+)?(?:#[A-Za-z0-9_.%-]+)?$/.test(row.href)||row.href.includes('..')) throw new Error('Unsafe relative route');
  }
  return rows;
}
function recordSpan(text,id,type='experiment') {
  const match = one(text,new RegExp('\\{"id":"'+id+'",','g'),type+' '+id);
  const start = match.index;
  let depth=0, quoted=false, escaped=false;
  for(let i=start;i<text.length;i++) {
    const char=text[i];
    if(quoted) {
      if(escaped) escaped=false;
      else if(char==='\\') escaped=true;
      else if(char==='"') quoted=false;
      continue;
    }
    if(char==='"') quoted=true;
    else if(char==='{') depth++;
    else if(char==='}'&&--depth===0) {
      const end=i+1,record=JSON.parse(text.slice(start,end));
      if(record.id!==id||(type!==null&&record.type!==type)) throw new Error('Unexpected record: '+id);
      return {start,end,record};
    }
  }
  throw new Error('Unterminated record: '+id);
}
function patchRecord(text,row,search) {
  const {start,end,record}=recordSpan(text,row.id);
  for(const key of fields) {
    if(!Object.hasOwn(record,key)) throw new Error('Missing field '+key+' in '+row.id);
    record[key]=row[key];
  }
  if(search) {
    if(!Object.hasOwn(record,'src')) throw new Error('Missing search image field');
    record.src=row.cover;
  }
  // Existing credits and aliases are preserved. A future cover change requires
  // separate review of rights/attribution before changing the image.
  return text.slice(0,start)+JSON.stringify(record)+text.slice(end);
}
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const homePattern=id=>new RegExp('<li class="home-card" data-home-item="'+id.replaceAll('.', '\\.')+'">[\\s\\S]*?<\\/li>','g');
function patchHome(text,row) {
  const re=homePattern(row.id);
  if(!row.homeFallback) {
    if([...text.matchAll(re)].length) throw new Error('Unexpected existing homepage fallback for '+row.id);
    return text; // no invented card
  }
  const m=one(text,re,'homepage fallback '+row.id);
  let card=m[0];
  const edits=[
    [/(<a class="home-card-link" href=")([^"]*)(")/g,row.href],
    [/(<img src=")([^"]*)(")/g,row.cover],
    [/(<h3>)([\s\S]*?)(<\/h3>)/g,row.name],
    [/(<p class="home-card-summary">)([\s\S]*?)(<\/p>)/g,row.summary]
  ];
  for(const [re,value] of edits) {
    one(card,re,'fallback display '+row.id);
    card=card.replace(re,(_whole,prefix,_old,suffix)=>prefix+esc(value)+suffix);
  }
  return text.slice(0,m.index)+card+text.slice(m.index+m[0].length);
}
function invariant(oldText,newText,index,row) {
  if(index>=3){if(oldText!==newText)throw new Error('Unmanaged index changed by experiment');return;}
  if(index===2) {
    if(!row.homeFallback) {
      if(oldText!==newText) throw new Error('Invented homepage content');
      return;
    }
    const re=homePattern(row.id);
    if(oldText.replace(re,'__D4_CARD__')!==newText.replace(re,'__D4_CARD__')) throw new Error('Other fallback HTML changed');
    const mask=text=>one(text,re,'fallback invariant')[0].replace(/(<a class="home-card-link" href=")[^"]*(")/g,'$1__FIELD__$2').replace(/(<img src=")[^"]*(")/g,'$1__FIELD__$2').replace(/(<h3>)[\s\S]*?(<\/h3>)/g,'$1__FIELD__$2').replace(/(<p class="home-card-summary">)[\s\S]*?(<\/p>)/g,'$1__FIELD__$2');
    if(mask(oldText)!==mask(newText)) throw new Error('Nonmanaged fallback fields changed');
    return;
  }
  const a=recordSpan(oldText,row.id),b=recordSpan(newText,row.id);
  if(oldText.slice(0,a.start)!==newText.slice(0,b.start)||oldText.slice(a.end)!==newText.slice(b.end)) throw new Error('Other records changed');
  for(const key of [...fields,...(index===1?['src']:[])]) {delete a.record[key];delete b.record[key];}
  if(JSON.stringify(a.record)!==JSON.stringify(b.record)) throw new Error('Nonmanaged fields changed in '+row.id);
}
function applyRow(row,inputs) {
  const output=[patchRecord(inputs[0],row,false),patchRecord(inputs[1],row,true),patchHome(inputs[2],row),...inputs.slice(3)];
  output.forEach((value,i)=>invariant(inputs[i],value,i,row));
  return output;
}

// Articles use a different schema in each pre-existing output. Keep the
// listing's stable href/full cover and the home reader/resized thumbnail as
// explicit variants in ONE source record. Do not modify section text or other
// view/hero metadata, article aliases, attribution, or route maps.
function articleRecords(source) {
  if(source.articles===undefined)return [];
  if(!Array.isArray(source.articles))throw new Error('Invalid article records');
  const rows=source.articles;
  if(new Set(rows.map(x=>x.id)).size!==rows.length)throw new Error('Duplicated article record');
  const relative=/^[A-Za-z0-9][A-Za-z0-9_./-]*$/;
  const required=['id','homeFallback','thumb','reader',...fields];
  for(const row of rows){
    if(!/^[a-z0-9-]+\.html$/.test(row.id)||typeof row.homeFallback!=='boolean'||
       required.some(k=>!Object.hasOwn(row,k))||
       Object.keys(row).some(k=>![...required,'homeSummary','catalogFields'].includes(k))||
       (Object.hasOwn(row,'homeSummary')&&(!row.homeFallback||typeof row.homeSummary!=='string'||!row.homeSummary.trim()))||
       (Object.hasOwn(row,'catalogFields')&&(!Array.isArray(row.catalogFields)||row.catalogFields.length>1||row.catalogFields.some(k=>!['listingTitle','summary'].includes(k))))||
       fields.some(k=>typeof row[k]!=='string'||!row[k].trim())||
       !['cover','href'].every(k=>relative.test(row[k])&&!row[k].includes('..'))||
       !(row.thumb===null||typeof row.thumb==='string'&&relative.test(row.thumb)&&!row.thumb.includes('..'))||
       !(row.reader===null||typeof row.reader==='string'&&relative.test(row.reader)&&!row.reader.includes('..')))throw new Error('Invalid article '+row.id);
  }
  return rows;
}
function articleSpan(text,id,index){
  const safe=id.replaceAll('.', '\\.');
  const re=index===0?new RegExp('"'+safe+'":\\{','g'):new RegExp('\\{"type":"article","id":"'+safe+'",','g');
  const m=one(text,re,'article '+id);
  const start=index===0?m.index+m[0].length-1:m.index;
  let depth=0,quoted=false,escaped=false;
  for(let i=start;i<text.length;i++){
    const char=text[i];
    if(quoted){
      if(escaped)escaped=false;
      else if(char==='\\')escaped=true;
      else if(char==='"')quoted=false;
      continue;
    }
    if(char==='"')quoted=true;
    else if(char==='{')depth++;
    else if(char==='}'&&--depth===0){
      const end=i+1,record=JSON.parse(text.slice(start,end));
      if(record.type!=='article'||index!==0&&record.id!==id)throw new Error('Unexpected article record');
      return {start,end,record};
    }
  }
  throw new Error('Unterminated article '+id);
}
function articleFields(index,row){
  if(index===0){
    const values={listingTitle:row.name,summary:row.summary};
    return Object.fromEntries((row.catalogFields??['listingTitle','summary']).map(k=>[k,values[k]]));
  }
  const values={name:row.name,summary:row.summary,src:row.cover,href:row.href};
  if(index===1&&row.thumb!==null)values.thumb=row.thumb;
  return values;
}
function patchArticle(text,row,index){
  const a=articleSpan(text,row.id,index),r=a.record;
  if(index===0){
    if((r.reader??null)!==row.reader)throw new Error('Reader route must match the existing catalog; review route separately: '+row.id);
    const managed=Object.keys(articleFields(index,row));
    for(const k of ['listingTitle','summary'])if(Object.hasOwn(r,k)!==managed.includes(k))throw new Error('Existing catalog field shape changed; review separately: '+row.id+' '+k);
  }
  if(index===1&&Object.hasOwn(r,'thumb')!==(row.thumb!==null))throw new Error('Existing search thumbnail field shape changed; review separately: '+row.id);
  for(const [key,value] of Object.entries(articleFields(index,row))){
    if(!Object.hasOwn(r,key))throw new Error('Missing '+key+' for '+row.id);
    r[key]=value;
  }
  return text.slice(0,a.start)+JSON.stringify(r)+text.slice(a.end);
}
function articleInvariant(oldText,newText,index,row){
  if(index>=4){if(oldText!==newText)throw new Error('Band data changed by article');return;}
  if(index===2){invariant(oldText,newText,index,row);return;}
  const a=articleSpan(oldText,row.id,index),b=articleSpan(newText,row.id,index);
  if(oldText.slice(0,a.start)!==newText.slice(0,b.start)||oldText.slice(a.end)!==newText.slice(b.end))throw new Error('Unmanaged article records/sections changed');
  for(const field of Object.keys(articleFields(index,row))){delete a.record[field];delete b.record[field];}
  if(JSON.stringify(a.record)!==JSON.stringify(b.record))throw new Error('Unmanaged article fields changed: '+row.id);
}
function applyArticle(row,inputs){
  if(inputs.length<4||inputs.length>5)throw new Error('Article listing index required');
  const home={...row,summary:row.homeSummary??row.summary,cover:row.thumb??row.cover,href:row.reader??row.href};
  const out=[patchArticle(inputs[0],row,0),patchArticle(inputs[1],row,1),patchHome(inputs[2],home),patchArticle(inputs[3],row,3),...inputs.slice(4)];
  out.forEach((value,i)=>articleInvariant(inputs[i],value,i,row));
  return out;
}
function testArticle(row,source,first){
  // Mutate each public display field in memory, keeping explicit reader and
  // thumbnail variants as distinct concepts, then verify exact restoration.
  const tests={name:'D4_ARTICLE_TEST_'+row.id,summary:'D4_ARTICLE_TEST & <test>',cover:'assets/d4-article-full.webp',href:'d4-article-test.html',thumb:'assets/d4-article-thumb.webp'};
  if(row.thumb===null)delete tests.thumb;
  if(Object.hasOwn(row,'homeSummary'))tests.homeSummary='D4_ARTICLE_HOME_TEST & <short>';
  for(const [key,value] of Object.entries(tests)){
    const changed={...row,[key]:value};
    const trial=generate({...source,articles:articleRecords(source).map(x=>x.id===row.id?changed:x)},first);
    trial.forEach((v,i)=>articleInvariant(first[i],v,i,row));
    for(const i of [0,1,3]){
      const values=articleFields(i,changed),r=articleSpan(trial[i],row.id,i).record;
      for(const [f,v] of Object.entries(values))if(r[f]!==v)throw new Error('Article variant missed '+f);
    }
    if(row.homeFallback){
      const home=one(trial[2],homePattern(row.id),'article trial card')[0];
      if(!home.includes('<h3>'+esc(changed.name)+'</h3>')||!home.includes('<p class="home-card-summary">'+esc(changed.homeSummary??changed.summary)+'</p>')||
         !home.includes('href="'+esc(changed.reader??changed.href)+'"')||!home.includes('src="'+esc(changed.thumb??changed.cover)+'"'))throw new Error('Article home variant missed');
    }else if(trial[2]!==first[2])throw new Error('Trial created absent article card');
    if(key==='homeSummary'&&[0,1,3].some(i=>trial[i]!==first[i]))throw new Error('Home summary variant changed other surfaces');
    if(key==='summary'&&Object.hasOwn(row,'homeSummary')&&trial[2]!==first[2])throw new Error('Canonical summary overwrote home variant');
    if(key==='name'&&row.catalogFields&&!row.catalogFields.includes('listingTitle')&&trial[0]!==first[0])throw new Error('Absent catalog listingTitle was invented');
    if(key==='summary'&&row.catalogFields&&!row.catalogFields.includes('summary')&&trial[0]!==first[0])throw new Error('Absent catalog summary was invented');
    if(JSON.stringify(generate(source,trial))!==JSON.stringify(first))throw new Error('Article trial restore mismatch');
  }
}

// Scenes use the same display schema as destinations, but keep the scene type,
// existing thumbnail shape, geographic metadata, reading links and observations.
// Do not merge the in-world short name or observation narrative into the listing.
function sceneRecords(source){
  if(source.scenes===undefined)return [];
  if(!Array.isArray(source.scenes))throw new Error('Invalid scene records');
  const rows=source.scenes;
  if(new Set(rows.map(x=>x.id)).size!==rows.length)throw new Error('Duplicated scene record');
  for(const row of rows){
    if(!/^(ecosystem|mountain-band)-[a-z0-9-]+$/.test(row.id)||typeof row.homeFallback!=='boolean'||
       ['id','homeFallback','thumb',...fields].some(k=>!Object.hasOwn(row,k))||
       Object.keys(row).some(k=>!['id','homeFallback','thumb','bandKey',...fields].includes(k))||
       (Object.hasOwn(row,'bandKey')&&(!/^[a-z-]+$/.test(row.bandKey)||row.id!=='mountain-band-'+row.bandKey))||
       fields.some(k=>typeof row[k]!=='string'||!row[k].trim())||
       !/^[A-Za-z0-9][A-Za-z0-9_./-]*$/.test(row.cover)||row.cover.includes('..')||
       !/^[A-Za-z0-9][A-Za-z0-9_./-]*(?:\?[A-Za-z0-9_./%=&-]+)?(?:#[A-Za-z0-9_.%-]+)?$/.test(row.href)||row.href.includes('..')||
       !(row.thumb===null||typeof row.thumb==='string'&&/^[A-Za-z0-9][A-Za-z0-9_./-]*$/.test(row.thumb)&&!row.thumb.includes('..')))throw new Error('Invalid scene '+row.id);
  }
  return rows;
}
function sceneFields(row,index){
  const values=Object.fromEntries(fields.map(k=>[k,row[k]]));
  if(index===1){
    values.src=row.cover;
    if(row.thumb!==null)values.thumb=row.thumb;
  }
  return values;
}
function patchScene(text,row,index){
  const {start,end,record}=recordSpan(text,row.id,'scene');
  if(index===1&&Object.hasOwn(record,'thumb')!==(row.thumb!==null))throw new Error('Existing scene thumbnail shape changed: '+row.id);
  for(const [k,v] of Object.entries(sceneFields(row,index))){
    if(!Object.hasOwn(record,k))throw new Error('Missing scene field '+k+' in '+row.id);
    record[k]=v;
  }
  return text.slice(0,start)+JSON.stringify(record)+text.slice(end);
}
function sceneInvariant(before,after,index,row){
  if(index>=5){if(before!==after)throw new Error('Scene changed guide HTML');return;}
  if(index===4){if(row.bandKey)bandInvariant(before,after,row);else if(before!==after)throw new Error('Unmanaged band data changed');return;}
  if(index===3){if(before!==after)throw new Error('Scene changed article index');return;}
  if(index===2){invariant(before,after,index,row);return;}
  const a=recordSpan(before,row.id,'scene'),b=recordSpan(after,row.id,'scene');
  if(before.slice(0,a.start)!==after.slice(0,b.start)||before.slice(a.end)!==after.slice(b.end))throw new Error('Other scene records changed');
  for(const key of Object.keys(sceneFields(row,index))){delete a.record[key];delete b.record[key];}
  if(JSON.stringify(a.record)!==JSON.stringify(b.record))throw new Error('Nonmanaged scene fields changed: '+row.id);
}
// Six mountain-band introductions reuse their existing body text as listing
// summaries. Only a declared band's body string is managed here; its shorter
// title, hint, tags, scene links and notices remain independent.
function bandSpan(text,row){
  const key=row.bandKey;
  const startMatch=one(text,new RegExp('"'+key+'":\\s*\\{','g'),'band '+key);
  const start=startMatch.index+startMatch[0].length-1;
  let depth=0,quoted=false,escaped=false;
  for(let i=start;i<text.length;i++){
    const char=text[i];
    if(quoted){if(escaped)escaped=false;else if(char==='\\')escaped=true;else if(char==='"')quoted=false;continue;}
    if(char==='"')quoted=true;
    else if(char==='{')depth++;
    else if(char==='}'&&--depth===0){
      const end=i+1,raw=text.slice(start,end),obj=JSON.parse(raw);
      if(typeof obj.body!=='string')throw new Error('Existing band body missing');
      const match=one(raw,/"body"\s*:\s*("(?:[^"\\]|\\.)*")/g,'band body '+key);
      const fieldStart=start+match.index+match[0].lastIndexOf(match[1]);
      return {start:fieldStart,end:fieldStart+match[1].length,body:obj.body};
    }
  }
  throw new Error('Unterminated band '+key);
}
function patchBand(text,row){
  const span=bandSpan(text,row);
  return text.slice(0,span.start)+JSON.stringify(row.summary)+text.slice(span.end);
}
function bandInvariant(before,after,row){
  const a=bandSpan(before,row),b=bandSpan(after,row);
  if(before.slice(0,a.start)!==after.slice(0,b.start)||before.slice(a.end)!==after.slice(b.end))throw new Error('Other band fields or records changed');
}
function applyScene(row,inputs){
  if(inputs.length<4||inputs.length>5||row.bandKey&&inputs.length!==5)throw new Error('Scene listing or band inputs required');
  const home={...row,cover:row.thumb??row.cover};
  const out=[patchScene(inputs[0],row,0),patchScene(inputs[1],row,1),patchHome(inputs[2],home),inputs[3]];
  if(inputs.length===5)out.push(row.bandKey?patchBand(inputs[4],row):inputs[4]);
  out.forEach((v,i)=>sceneInvariant(inputs[i],v,i,row));
  return out;
}
function testScene(row,source,first){
  const tests={name:'D4_SCENE_TEST_'+row.id,summary:'D4_SCENE_TEST & <test>',cover:'assets/d4-scene-test.webp',href:'d4-scene-test.html'};
  if(row.thumb!==null)tests.thumb='assets/d4-scene-thumb.webp';
  for(const [key,value] of Object.entries(tests)){
    const changed={...row,[key]:value};
    const trial=generate({...source,scenes:sceneRecords(source).map(x=>x.id===row.id?changed:x)},first);
    trial.forEach((v,i)=>sceneInvariant(first[i],v,i,row));
    for(const i of [0,1]){
      const record=recordSpan(trial[i],row.id,'scene').record;
      for(const [f,v] of Object.entries(sceneFields(changed,i)))if(record[f]!==v)throw new Error('Scene variant missed '+f);
    }
    if(row.homeFallback){
      const home=one(trial[2],homePattern(row.id),'scene trial card')[0];
      if(!home.includes('<h3>'+esc(changed.name)+'</h3>')||!home.includes('<p class="home-card-summary">'+esc(changed.summary)+'</p>')||
         !home.includes('href="'+esc(changed.href)+'"')||!home.includes('src="'+esc(changed.thumb??changed.cover)+'"'))throw new Error('Scene home variant missed');
    } else if(trial[2]!==first[2])throw new Error('Trial created absent scene card');
    if(row.bandKey&&bandSpan(trial[4],row).body!==changed.summary)throw new Error('Band body variant missed');
    if(row.bandKey&&key!=='summary'&&trial[4]!==first[4])throw new Error('Non-summary changed band body');
    if(JSON.stringify(generate(source,trial))!==JSON.stringify(first))throw new Error('Scene trial restore mismatch');
  }
}

// Existing guide catalog and search share display fields. Explore has a
// static full card and home has only the existing topic shortcut href.
// Keep their original labels, alt/caption, action and search attribution.
function guideRecords(source){
  const rows=source.guides??[];
  if(!Array.isArray(rows)||new Set(rows.map(r=>r.id)).size!==rows.length)throw new Error('Invalid guide records');
  const existing={ecosystems:['生態','探索臺灣生態剖面'],'human-body':['人體','探索 3D 人體'],galaxy:[null,'打開銀河系導覽 →'],quantum:['物理','進入量子實驗室'],'knowledge-city':['知識島嶼','進入知識島嶼']};
  for(const row of rows){
    if(!Object.hasOwn(existing,row.id)||Object.keys(row).sort().join()!==['id','homeLabel','action',...fields].sort().join()||
       existing[row.id][0]!==row.homeLabel||existing[row.id][1]!==row.action||
       fields.some(k=>typeof row[k]!=='string'||!row[k].trim())||
       !['cover','href'].every(k=>/^[A-Za-z0-9][A-Za-z0-9_./-]*$/.test(row[k])&&!row[k].includes('..')))throw new Error('Invalid existing guide '+row.id);
  }
  return rows;
}
function guideValues(row,index){
  return index===0?Object.fromEntries(fields.map(k=>[k,row[k]])):{name:row.name,summary:row.summary,href:row.href,src:row.cover};
}
function patchGuideRecord(text,row,index){
  const {start,end,record}=recordSpan(text,row.id,index===0?null:'guide');
  if(index===0&&record.action!==row.action)throw new Error('Guide action drift '+row.id);
  for(const [k,v] of Object.entries(guideValues(row,index))){
    if(!Object.hasOwn(record,k))throw new Error('Missing guide '+k);
    record[k]=v;
  }
  return text.slice(0,start)+JSON.stringify(record)+text.slice(end);
}
function guideCards(text,row){
  const cards=[...text.matchAll(/<a class="topic-card" href="[^"]*">[\s\S]*?<\/a>/g)].filter(m=>m[0].includes('<strong>'+esc(row.action)+'</strong>'));
  if(cards.length!==1)throw new Error('Existing explore guide slot '+row.id);
  return cards[0];
}
function guideTopic(text,row){
  const section=row.id==='knowledge-city'?/<section class="home-topics-section" aria-labelledby="scenes-title">[\s\S]*?<\/section>/g:/<!-- guide-catalog:start -->[\s\S]*?<!-- guide-catalog:end -->/g;
  const m=one(text,section,'homepage topics');
  const links=[...m[0].matchAll(/<a href="[^"]*">[^<]*<\/a>/g)].filter(x=>x[0].endsWith('>'+esc(row.homeLabel)+'</a>'));
  if(links.length!==1)throw new Error('Existing topic shortcut '+row.id);
  return {index:m.index+links[0].index,text:links[0][0]};
}
function patchGuideExplore(text,row){
  const m=guideCards(text,row);let card=m[0];
  for(const [re,value] of [[/(<a class="topic-card" href=")[^"]*(")/g,row.href],[/(<img src=")[^"]*(")/g,row.cover],[/(<h3>)[\s\S]*?(<\/h3>)/g,row.name],[/(<p>)[\s\S]*?(<\/p>)/g,row.summary]]){
    one(card,re,'guide display '+row.id);
    card=card.replace(re,(_all,a,b)=>a+esc(value)+b);
  }
  return text.slice(0,m.index)+card+text.slice(m.index+m[0].length);
}
function patchGuideHome(text,row){
  if(row.homeLabel===null)return text; // universe shortcut leads to the separate universe overview, not galaxy
  const m=guideTopic(text,row),link=m.text.replace(/(<a href=")[^"]*(")/,(_all,a,b)=>a+esc(row.href)+b);
  return text.slice(0,m.index)+link+text.slice(m.index+m.text.length);
}
function guideInvariant(before,after,row,index){
  if(index>=6){if(before!==after)throw new Error('Guide changed math data');return;}
  if(index===3||index===4){if(before!==after)throw new Error('Unmanaged guide output');return;}
  if(index===2){
    if(row.homeLabel===null){if(before!==after)throw new Error('Unrelated universe shortcut changed');return;}
    const a=guideTopic(before,row),b=guideTopic(after,row);
    const strip=(s,m)=>s.slice(0,m.index)+m.text.replace(/(<a href=")[^"]*(")/,'$1__FIELD__$2')+s.slice(m.index+m.text.length);
    if(strip(before,a)!==strip(after,b))throw new Error('Unmanaged home topic modified');
    return;
  }
  if(index===5){
    const a=guideCards(before,row),b=guideCards(after,row);
    const mask=s=>s.replace(/(<a class="topic-card" href=")[^"]*(")/g,'$1__FIELD__$2').replace(/(<img src=")[^"]*(")/g,'$1__FIELD__$2').replace(/(<h3>)[\s\S]*?(<\/h3>)/g,'$1__FIELD__$2').replace(/(<p>)[\s\S]*?(<\/p>)/g,'$1__FIELD__$2');
    if(before.slice(0,a.index)!==after.slice(0,b.index)||before.slice(a.index+a[0].length)!==after.slice(b.index+b[0].length)||mask(a[0])!==mask(b[0]))throw new Error('Unmanaged explore guide changed');
    return;
  }
  const a=recordSpan(before,row.id,index===0?null:'guide'),b=recordSpan(after,row.id,index===0?null:'guide');
  if(before.slice(0,a.start)!==after.slice(0,b.start)||before.slice(a.end)!==after.slice(b.end))throw new Error('Other guide record changed');
  for(const k of Object.keys(guideValues(row,index))){delete a.record[k];delete b.record[k];}
  if(JSON.stringify(a.record)!==JSON.stringify(b.record))throw new Error('Nonmanaged guide metadata changed');
}
function applyGuide(row,inputs){
  if(inputs.length!==6)throw new Error('Existing guide explore HTML required');
  const out=[patchGuideRecord(inputs[0],row,0),patchGuideRecord(inputs[1],row,1),patchGuideHome(inputs[2],row),inputs[3],inputs[4],patchGuideExplore(inputs[5],row)];
  out.forEach((v,i)=>guideInvariant(inputs[i],v,row,i));
  return out;
}
function testGuide(row,source,first){
  for(const [key,value] of Object.entries({name:'D4 guide & <literal>',summary:'D4 summary & <literal>',cover:'assets/d4-guide-proof.webp',href:'d4-guide-proof.html'})){
    const changed={...row,[key]:value},trial=generate({...source,guides:guideRecords(source).map(x=>x.id===row.id?changed:x)},first);
    trial.forEach((v,i)=>guideInvariant(first[i],v,row,i));
    for(const i of [0,1]){const record=recordSpan(trial[i],row.id,i===0?null:'guide').record;for(const [k,v] of Object.entries(guideValues(changed,i)))if(record[k]!==v)throw new Error('Guide missed '+k);}
    const card=guideCards(trial[5],row)[0];
    if(!card.includes('href="'+esc(changed.href)+'"')||!card.includes('src="'+esc(changed.cover)+'"')||!card.includes('<h3>'+esc(changed.name)+'</h3>')||!card.includes('<p>'+esc(changed.summary)+'</p>'))throw new Error('Guide explore missed');
    if(row.homeLabel!==null&&!guideTopic(trial[2],row).text.includes('href="'+esc(changed.href)+'"'))throw new Error('Guide topic href missed');
    if(row.homeLabel===null&&trial[2]!==first[2])throw new Error('Unrelated universe shortcut changed');
    if(JSON.stringify(generate(source,trial))!==JSON.stringify(first))throw new Error('Guide restore mismatch');
  }
}


// Existing general mathematics concepts share catalogue, search, diagram
// and static concept-page text. The quantum-context graph prose is separate.
// Fixed page/fragment identities remain unchanged; related link labels follow
// the other general concept name. Image credit and source stay intact.
const mathFields=['name','summary','cover','alt','example','applicationSummary'];
const mathIds=['math-probability-density','math-expectation-value'];
function mathRecords(source){
  const rows=source.mathConcepts??[];
  if(!Array.isArray(rows)||new Set(rows.map(r=>r.id)).size!==rows.length)throw new Error('Invalid math concepts');
  for(const row of rows){
    if(!mathIds.includes(row.id)||Object.keys(row).sort().join()!==['id','href',...mathFields].sort().join()||
       row.href!=='concept-'+row.id.slice(5)+'.html#'+row.id.slice(5)||
       mathFields.some(k=>typeof row[k]!=='string'||!row[k].trim())||
       !/^[A-Za-z0-9][A-Za-z0-9_./-]*$/.test(row.cover)||row.cover.includes('..'))throw new Error('Invalid existing math concept '+row.id);
  }
  return rows;
}
function objectAt(text,start){
  let depth=0,quoted=false,escaped=false;
  for(let i=start;i<text.length;i++){
    const char=text[i];
    if(quoted){if(escaped)escaped=false;else if(char==='\\')escaped=true;else if(char==='"')quoted=false;}
    else if(char==='"')quoted=true;
    else if(char==='{')depth++;
    else if(char==='}'&&--depth===0)return {start,end:i+1,record:JSON.parse(text.slice(start,i+1))};
  }
  throw new Error('Unterminated math object');
}
function mathSpan(text,row,index){
  const id=row.id.slice(5);
  const re=index===0?new RegExp('"'+id+'":\\{"name":','g'):index===1?new RegExp('\\{"type":"concept","id":"'+row.id+'",','g'):new RegExp('"'+row.id+'":\\s*\\{','g');
  const m=one(text,re,'math '+row.id+' '+index),start=index===1?m.index:m.index+m[0].indexOf('{');
  return objectAt(text,start);
}
function mathPatchRecord(text,row,index){
  const {start,end,record}=mathSpan(text,row,index);
  if(index===6){
    let raw=text.slice(start,end);
    for(const [k,v] of [['src',row.cover],['alt',row.alt]]){
      const re=new RegExp('("'+k+'"\\s*:\\s*)("(?:[^"\\\\]|\\\\.)*")','g');
      one(raw,re,'math diagram '+k);
      raw=raw.replace(re,(_all,a)=>a+JSON.stringify(v));
    }
    return text.slice(0,start)+raw+text.slice(end);
  }
  if(record.href!==row.href)throw new Error('Fixed math route mismatch');
  for(const k of ['name','summary']){if(!Object.hasOwn(record,k))throw new Error('Missing math '+k);record[k]=row[k];}
  const nested=index===0?record:record.inlineConcept;
  for(const k of ['example','applicationSummary']){if(!Object.hasOwn(nested,k))throw new Error('Missing math '+k);nested[k]=row[k];}
  if(index===1){record.src=row.cover;record.alt=row.alt;}
  return text.slice(0,start)+JSON.stringify(record)+text.slice(end);
}
function mathPage(text,row,own){
  const id=row.id.slice(5);
  const edits=own?[
    [/(<title>)[^<]*(｜互動知識實驗室<\/title>)/g,row.name],
    [/(<h1>)[\s\S]*?(<\/h1>)/g,row.name],
    [/(<h1>[\s\S]*?<\/h1><p>)[\s\S]*?(<\/p>)/g,row.summary],
    [/(<figure[^>]*><img src=")[^"]*(")/g,row.cover],
    [/(<figure[^>]*><img[^>]* alt=")[^"]*(")/g,row.alt],
    [/(<p><strong>例：<\/strong>)[\s\S]*?(<\/p>)/g,row.example],
    [/(<h2>應用：量子力學<\/h2><p>)[\s\S]*?(<\/p>)/g,row.applicationSummary]
  ]:[[new RegExp('(<a href="'+row.href.replaceAll('.','\\.')+'">)[\\s\\S]*?(<\\/a>)','g'),row.name]];
  if(own&&!text.includes('id="'+id+'"'))throw new Error('Missing fixed page anchor '+id);
  for(const [re,v] of edits){one(text,re,'math page '+row.id);text=text.replace(re,(_all,a,b)=>a+esc(v)+b);}
  return text;
}
function applyMath(row,inputs){
  if(inputs.length!==9)throw new Error('Existing math pages and diagram required');
  const own=mathIds.indexOf(row.id)+7,other=own===7?8:7;
  const out=inputs.slice();for(const i of [0,1,6])out[i]=mathPatchRecord(inputs[i],row,i);
  out[own]=mathPage(inputs[own],row,true);out[other]=mathPage(inputs[other],row,false);
  return out;
}
function testMath(row,source,first){
  const variant={name:'D4 name & <test>',summary:'D4 summary & <test>',cover:'assets/d4-math-test.svg',alt:'D4 alt & "test"',example:'D4 example & <test>',applicationSummary:'D4 application & <test>'};
  for(const [key,value] of Object.entries(variant)){
    const changed={...row,[key]:value},trial=generate({...source,mathConcepts:mathRecords(source).map(x=>x.id===row.id?changed:x)},first);
    if(trial.slice(2,6).some((v,i)=>v!==first[i+2]))throw new Error('Unrelated prior files changed');
    const c=mathSpan(trial[0],row,0).record,s=mathSpan(trial[1],row,1).record,d=mathSpan(trial[6],row,6).record;
    const origC=mathSpan(first[0],row,0).record,origS=mathSpan(first[1],row,1).record,origD=mathSpan(first[6],row,6).record;
    const vals=[c.name,c.summary,c.example,c.applicationSummary,s.name,s.summary,s.src,s.alt,s.inlineConcept.example,s.inlineConcept.applicationSummary,d.src,d.alt];
    const target=[changed.name,changed.summary,changed.example,changed.applicationSummary,changed.name,changed.summary,changed.cover,changed.alt,changed.example,changed.applicationSummary,changed.cover,changed.alt];
    if(JSON.stringify(vals)!==JSON.stringify(target))throw new Error('Math variant missed');
    for(const k of ['name','summary','example','applicationSummary']){delete c[k];delete origC[k];}
    for(const k of ['name','summary','src','alt']){delete s[k];delete origS[k];}
    for(const k of ['example','applicationSummary']){delete s.inlineConcept[k];delete origS.inlineConcept[k];}
    for(const k of ['src','alt']){delete d[k];delete origD[k];}
    if(JSON.stringify([c,s,d])!==JSON.stringify([origC,origS,origD]))throw new Error('Math nonmanaged metadata changed');
    const own=mathIds.indexOf(row.id)+7,other=own===7?8:7;
    if(trial[own]===first[own]||((trial[other]!==first[other])!==(key==='name')))throw new Error('Math page change mismatch');
    if(!trial[own].includes(esc(value)))throw new Error('Math display missed without escaping');
    if(JSON.stringify(generate(source,trial))!==JSON.stringify(first))throw new Error('Math restore mismatch');
  }
}


// Existing card records provide the reader/interactive library; search
// repeats the same name, teaser, detail and diagram. BIA is deliberately
// a concept entry, not an additional card result. Only BIA repeats alt in
// the concept diagram map; the wafer card's own alt stays unchanged.
const cardDisplayTypes={'bioelectrical-impedance':'concept','wafer-loading':'card','wafer-film-resist':'card','wafer-pattern-transfer':'card','wafer-dicing':'card','wafer-packaging':'card','wafer-final-test':'card','wafer-inspection-sorting':'card','wafer-alignment-exposure':'card','taro':'card','fabric-blood-stain':'card','bath-itch':'card','platelets':'card','cold-trap':'card','giant-impact':'card','magnetosphere':'card','magnetotail':'card','isotope':'card','magnetosheath':'card','neutral-hydrogen':'card','wavelength':'card','solar-wind':'card','ionosphere':'card','chemosynthesis':'card','photosynthesis':'card','food-web':'card','forest-type':'card','slope-aspect':'card','vascular-cambium':'card','hydrothermal-vent':'card','synchronous-rotation':'card','symbiotic-algae':'card','rhizome':'card','organic-detritus':'card','moonquake':'card','heart-valves':'card','pulmonary-circuit':'card','gut-peristalsis':'card','intestinal-villi':'card','pesticide-resistance':'card','ipm':'card','bt':'card','pesticide-fate':'card','pesticide-selectivity':'card','preharvest-interval':'card','pesticide-mrl':'card','lunar-mare':'card','intertidal-zone':'card','stolon':'card','bamboo':'card','bird':'card','epiphyte':'card','turbidity':'card','barnacle-cirri':'card','tide-pool':'card','cattail':'card','formosan-landlocked-salmon':'card','red-cypress':'card','ring-cupped-oak':'card','camphor-tree':'card','eastern-spot-billed-duck':'card','wandering-glider':'card','kandelia-obovata':'card','miscanthus':'card','beach-morning-glory':'card','mixed-forest':'card','seed-cone':'card','deep-sea-anglerfish':'card','roots':'card','mudskipper':'card','yushan-rhododendron':'card','alpine-accentor':'card','copepods':'card','vivipary':'card','moon-phase':'card','marine-snow':'card','lunar-regolith':'card','caddisfly-case':'card','atomic-clock':'card','antenna-array':'card','treeline':'card','coral-bleaching':'card','radio-telescope':'card','fibrous-roots':'card','giant-tubeworm':'card','diadema-sea-urchin':'card','indo-pacific-sergeant':'card','taiwan-quillwort':'card','fiddler-crab':'card','ulva':'card','limpet':'card','taiwan-maple':'card','formosan-macaque':'card','dragonfly-nymph':'card','bird-nest-fern-antiquum':'card','antlion':'card','barnacle':'card','diatoms':'card','mikado-pheasant':'card','pallas-squirrel':'card','oriental-skylark':'card','swinhoes-pheasant':'card','natural-enemies':'card','soft-coral':'card','reef-building-coral':'card','taiwan-juniper':'card','taiwan-fir':'card','caddisfly-larva':'card','common-moorhen':'card','little-egret':'card','taiwan-pond-lily':'card','kentish-plover':'card','black-faced-spoonbill':'card','forest-vegetation-belt':'card','cupule':'card','habitat':'card','lunar-impact-crater':'card','brown-dipper':'card','formosan-alder':'card'};
const attachedDisplayIds=new Set(['cold-trap','giant-impact','magnetosphere','magnetotail','isotope','magnetosheath','neutral-hydrogen','wavelength','solar-wind','ionosphere','chemosynthesis','photosynthesis','food-web','forest-type','slope-aspect','vascular-cambium','hydrothermal-vent','synchronous-rotation','symbiotic-algae','rhizome','organic-detritus','moonquake','heart-valves','pulmonary-circuit','gut-peristalsis','intestinal-villi','pesticide-resistance','ipm','bt','pesticide-fate','pesticide-selectivity','preharvest-interval','pesticide-mrl','lunar-mare','intertidal-zone','stolon','bamboo','bird','epiphyte','turbidity','barnacle-cirri','tide-pool','cattail','formosan-landlocked-salmon','red-cypress','ring-cupped-oak','camphor-tree','eastern-spot-billed-duck','wandering-glider','kandelia-obovata','miscanthus','beach-morning-glory','mixed-forest','seed-cone','deep-sea-anglerfish','roots','mudskipper','yushan-rhododendron','alpine-accentor','copepods','vivipary','moon-phase','marine-snow','lunar-regolith','caddisfly-case','atomic-clock','antenna-array','treeline','coral-bleaching','radio-telescope','fibrous-roots','giant-tubeworm','diadema-sea-urchin','indo-pacific-sergeant','taiwan-quillwort','fiddler-crab','ulva','limpet','taiwan-maple','formosan-macaque','dragonfly-nymph','bird-nest-fern-antiquum','antlion','barnacle','diatoms','mikado-pheasant','pallas-squirrel','oriental-skylark','swinhoes-pheasant','natural-enemies','soft-coral','reef-building-coral','taiwan-juniper','taiwan-fir','caddisfly-larva','black-faced-spoonbill','forest-vegetation-belt','cupule','habitat','lunar-impact-crater','brown-dipper','formosan-alder']);
const attachedPhotoArtworkIds=new Set(['lunar-mare','intertidal-zone','stolon']);
// Photo-primary records keep the attribution-bound original photo path fixed.
const attachedPhotoPrimaryIds=new Set(['bamboo','bird','epiphyte','turbidity','barnacle-cirri','tide-pool','cattail','formosan-landlocked-salmon','red-cypress','ring-cupped-oak','camphor-tree','eastern-spot-billed-duck','wandering-glider','kandelia-obovata','miscanthus','beach-morning-glory','mixed-forest','seed-cone','deep-sea-anglerfish','roots','mudskipper','yushan-rhododendron','alpine-accentor','copepods','fiddler-crab','ulva','limpet','taiwan-maple','formosan-macaque','bird-nest-fern-antiquum','antlion','barnacle','diatoms','mikado-pheasant','pallas-squirrel','oriental-skylark','swinhoes-pheasant','taiwan-juniper','taiwan-fir','caddisfly-larva','common-moorhen','little-egret','taiwan-pond-lily','kentish-plover','black-faced-spoonbill','cupule','habitat','lunar-impact-crater','brown-dipper','formosan-alder']);
// These existing cards use a real photo in search and an unrelated original diagram in the reader.
const attachedPhotoDiagramLockedIds=new Set(['vivipary','moon-phase','marine-snow','lunar-regolith','caddisfly-case','atomic-clock','antenna-array','treeline','coral-bleaching','radio-telescope','fibrous-roots','giant-tubeworm','diadema-sea-urchin','indo-pacific-sergeant','taiwan-quillwort','dragonfly-nymph','natural-enemies','soft-coral','reef-building-coral']);
// Only these existing photo-only comparison pairs have separate credited photographs.
const attachedPhotoComparisonLockedIds=new Set(['antlion','barnacle','diatoms','mikado-pheasant','pallas-squirrel','swinhoes-pheasant','soft-coral','reef-building-coral','taiwan-juniper','taiwan-fir','caddisfly-larva']);
// Four existing reader cards have no primary article/standalone fields; keep exact absence.
const detachedPhotoLockedIds=new Set(['common-moorhen','little-egret','taiwan-pond-lily','kentish-plover']);
const lockedDistinctCardCovers=Object.freeze({'kentish-plover':'assets/catalog-covers/kentish-plover-outline.webp',"forest-vegetation-belt":"assets/forest-story-conditions.svg","cupule":"assets/forest-story-leaf-acorn.svg","habitat":"assets/catalog-covers/habitat-profile.webp","lunar-impact-crater":"assets/catalog-covers/lunar-crater-section.webp"});
const distinctCardCover=id=>Object.hasOwn(lockedDistinctCardCovers,id);
const distinctDiagramOnlyIds=new Set(['forest-vegetation-belt']);
const cardPhotoLocked=id=>attachedPhotoPrimaryIds.has(id)||attachedPhotoDiagramLockedIds.has(id)||distinctDiagramOnlyIds.has(id);
// Only the two existing reader expand routes are allowed; article text and path stay exact.
const attachedExpandedArticleRoutes=Object.freeze({"oriental-skylark":"ecosystem-dune-story.html?expand=擎天崗為什麼有這片開闊草坡？#habitats","swinhoes-pheasant":"ecosystem-forest-story-scroll.html?expand=林地上的藍腹鷴在找什麼？#story-habitats","cupule":"ecosystem-forest-story-scroll.html?expand=%E9%9D%92%E5%89%9B%E6%AB%9F%E6%9E%9C%E5%AF%A6%E7%9A%84%E5%B0%8F%E5%B8%BD%E5%AD%90%E6%98%AF%E4%BB%80%E9%BA%BC%EF%BC%9F#story-habitats"});
function cardDisplayRecords(source){
  const rows=source.cardDisplays??[];
  if(!Array.isArray(rows)||new Set(rows.map(r=>r.id)).size!==rows.length)throw new Error('Invalid card display records');
  for(const row of rows){
    const alt=row.id==='bioelectrical-impedance',attached=attachedDisplayIds.has(row.id);
    if(!Object.hasOwn(cardDisplayTypes,row.id)||row.type!==cardDisplayTypes[row.id]||
       Object.keys(row).sort().join()!==['id','type','href','name','summary','detail','cover',...(alt?['alt']:[]),...(attached?['article','articleTitle']:[])].sort().join()||
       row.href!=='articles.html?content=card&card='+row.id+'#found-card-'+row.id||
       attached&&(!(/^[A-Za-z0-9][A-Za-z0-9_./-]*\.html#[A-Za-z0-9_.%=-]+$/.test(row.article)||Object.hasOwn(attachedExpandedArticleRoutes,row.id)&&row.article===attachedExpandedArticleRoutes[row.id])||row.article.includes('..')||typeof row.articleTitle!=='string'||!row.articleTitle.trim())||
       ['name','summary','detail','cover',...(alt?['alt']:[])].some(k=>typeof row[k]!=='string'||!row[k].trim())||
       !/^[A-Za-z0-9][A-Za-z0-9_./-]*$/.test(row.cover)||row.cover.includes('..'))throw new Error('Invalid existing card display '+row.id);
  }
  return rows;
}
function displayCardSpan(text,row,index){
  const regex=index===1?new RegExp('\\{"type":"'+row.type+'","id":"'+row.id+'",','g'):new RegExp('\\{"id":"'+row.id+'",','g');
  const m=one(text,regex,'existing card '+row.id+' '+index);
  return objectAt(text,m.index);
}
function patchCardDisplay(text,row,index){
  const s=displayCardSpan(text,row,index),record=s.record,photoPrimary=attachedPhotoPrimaryIds.has(row.id),photoLocked=cardPhotoLocked(row.id);
  if(index===1){
    if(record.href!==row.href||record.type!==row.type||Object.hasOwn(record,'alt')!==Object.hasOwn(row,'alt'))throw new Error('Original card search route/type/alt changed');
    for(const [k,v] of Object.entries({name:row.name,summary:row.summary,detail:row.detail,...(photoLocked?{}:{src:row.cover}),...(Object.hasOwn(row,'alt')?{alt:row.alt}:{})})){
      if(!Object.hasOwn(record,k))throw new Error('Missing search field '+k);record[k]=v;
    }
  }else {
    if((photoPrimary?Object.hasOwn(record,'diagram'):!record.diagram)||Object.hasOwn(record,'conceptSearchId')!==(row.type==='concept')||record.conceptSearchId&&record.conceptSearchId!==row.id)throw new Error('Original card type changed');
    if(attachedDisplayIds.has(row.id)){
      if(Object.hasOwn(record,'standalone')||record.article!==row.article||record.articleTitle!==row.articleTitle||Object.hasOwn(record,'photo')!==(attachedPhotoArtworkIds.has(row.id)||photoLocked&&!distinctDiagramOnlyIds.has(row.id)))throw new Error('Original attached article route, title or image changed');
    }else if(detachedPhotoLockedIds.has(row.id)){
      if(Object.hasOwn(record,'article')||Object.hasOwn(record,'articleTitle')||Object.hasOwn(record,'standalone')||!record.photo)throw new Error('Original no-article card shape changed');
    }else if(!record.standalone)throw new Error('Original standalone card type changed');
    for(const [k,v] of Object.entries({name:row.name,teaser:row.summary,description:row.detail})){if(!Object.hasOwn(record,k))throw new Error('Missing card field '+k);record[k]=v;}
    if(!photoLocked){
      if(!Object.hasOwn(record.diagram,'path'))throw new Error('Missing original diagram path');
      record.diagram.path=row.cover;
      if(Object.hasOwn(row,'alt')){if(!Object.hasOwn(record.diagram,'alt'))throw new Error('Missing original diagram alt');record.diagram.alt=row.alt;}
    }
  }
  return text.slice(0,s.start)+JSON.stringify(record)+text.slice(s.end);
}
function cardDisplayInvariant(before,after,row,index){
  const a=displayCardSpan(before,row,index),b=displayCardSpan(after,row,index);
  if(before.slice(0,a.start)!==after.slice(0,b.start)||before.slice(a.end)!==after.slice(b.end))throw new Error('Unrelated card data changed');
  if(index===1){
    for(const k of ['name','summary','detail',...(cardPhotoLocked(row.id)?[]:['src']),...(Object.hasOwn(row,'alt')?['alt']:[])]){delete a.record[k];delete b.record[k];}
  }else {
    for(const k of ['name','teaser','description']){delete a.record[k];delete b.record[k];}
    if(!cardPhotoLocked(row.id))for(const k of ['path',...(Object.hasOwn(row,'alt')?['alt']:[])]){delete a.record.diagram[k];delete b.record.diagram[k];}
  }
  if(JSON.stringify(a.record)!==JSON.stringify(b.record))throw new Error('Nonmanaged card metadata changed');
}
// Photo-backed attached cards keep the photograph, its attribution and notes
// separate from the existing diagram/search/catalog artwork.
function cardArtworkSpan(text,row){
  const m=one(text,/"cardCoverArtwork":\{/g,'card cover artwork map');
  const s=objectAt(text,m.index+m[0].length-1);
  if(!Object.hasOwn(s.record,row.id)||typeof s.record[row.id]!=='string')throw new Error('Missing original card artwork');
  return s;
}
function patchCardArtwork(text,row){
  const s=cardArtworkSpan(text,row);
  s.record[row.id]=row.cover;
  return text.slice(0,s.start)+JSON.stringify(s.record)+text.slice(s.end);
}
function cardArtworkInvariant(before,after,row){
  const a=cardArtworkSpan(before,row),b=cardArtworkSpan(after,row);
  if(before.slice(0,a.start)!==after.slice(0,b.start)||before.slice(a.end)!==after.slice(b.end))throw new Error('Unrelated catalog data changed');
  delete a.record[row.id];delete b.record[row.id];
  if(JSON.stringify(a.record)!==JSON.stringify(b.record))throw new Error('Other card artwork changed');
}
function applyCardDisplay(row,inputs){
  if(inputs.length!==10)throw new Error('Existing card reader data required');
  if(attachedDisplayIds.has(row.id)||detachedPhotoLockedIds.has(row.id)){
    const catalog=JSON.parse(inputs[0].slice(inputs[0].indexOf('=')+1).trim().replace(/;$/,''));
    const approvedPhoto=attachedPhotoArtworkIds.has(row.id);
    if(Object.hasOwn(catalog.cardCoverArtwork,row.id)!==(approvedPhoto||distinctCardCover(row.id)))throw new Error('Attached card artwork requires separate variant review');
    if(distinctDiagramOnlyIds.has(row.id)){
      const search=displayCardSpan(inputs[1],row,1).record,card=displayCardSpan(inputs[9],row,9).record;
      if(Object.hasOwn(card,'photo')||Object.hasOwn(card,'comparisonPhoto')||Object.hasOwn(card,'standalone')||
         card.diagram?.path!=='assets/forest-story-layers.svg'||!card.diagram.alt||
         row.cover!==lockedDistinctCardCovers[row.id]||search.src!==row.cover||catalog.cardCoverArtwork[row.id]!==row.cover||card.diagram.path===row.cover||
         search.credit!=='原創圖解・非實拍'||Object.hasOwn(search,'source')||Object.hasOwn(search,'license'))
        throw new Error('Original independent forest diagram boundaries changed');
    }else if(cardPhotoLocked(row.id)){
      const search=displayCardSpan(inputs[1],row,1).record,card=displayCardSpan(inputs[9],row,9).record,photo=card.photo;
      const hasDiagram=Object.hasOwn(card,'diagram'),needsDiagram=attachedPhotoDiagramLockedIds.has(row.id); 
      if(attachedPhotoComparisonLockedIds.has(row.id)){
        const pair=card.comparisonPhoto, keys=['path','alt','credit','source','license','licenseLabel','photoNote','title'];
        if(!pair||Object.keys(photo??{}).sort().join()!==keys.slice().sort().join()||Object.keys(pair).sort().join()!==keys.slice().sort().join()||
           keys.some(k=>typeof photo[k]!=='string'||!photo[k].trim()||typeof pair[k]!=='string'||!pair[k].trim())||pair.path===photo.path||pair.source===photo.source)
          throw new Error('Original comparison photo boundaries changed');
      }
      if(!photo||hasDiagram!==needsDiagram||needsDiagram&&(!card.diagram?.path||!card.diagram.alt||card.diagram.path===photo.path)||Object.hasOwn(card,'comparisonPhoto')!==attachedPhotoComparisonLockedIds.has(row.id)||Object.hasOwn(card,'standalone')||
         !photo.path||!photo.alt||!photo.credit||!photo.source||!photo.license||!photo.licenseLabel||
         (distinctCardCover(row.id)?(row.cover!==lockedDistinctCardCovers[row.id]||search.src!==row.cover||catalog.cardCoverArtwork[row.id]!==row.cover||photo.path===row.cover||search.credit!=='原創圖解・非實拍'||Object.hasOwn(search,'source')||Object.hasOwn(search,'license')):(search.src!==photo.path||row.cover!==photo.path||search.source!==photo.source||search.license!==photo.license||search.credit!=='實拍：'+photo.credit+' · '+photo.licenseLabel)))throw new Error('Photo-primary original image, credit or source changed');
    }
    if(approvedPhoto){
      const search=displayCardSpan(inputs[1],row,1).record,card=displayCardSpan(inputs[9],row,9).record;
      if(!card.photo||typeof card.photo.path!=='string'||!card.photo.path||card.photo.path===card.diagram?.path||
         !card.photo.alt||!card.photo.credit||!card.photo.source||!card.photo.license||!card.photo.photoNote||
         search.src!==card.diagram?.path||search.src!==catalog.cardCoverArtwork[row.id]||row.cover===card.photo.path)
        throw new Error('Photo/diagram/search/artwork boundaries changed');
    }
  }
  const out=inputs.slice();
  if(attachedPhotoArtworkIds.has(row.id)){out[0]=patchCardArtwork(inputs[0],row);cardArtworkInvariant(inputs[0],out[0],row);}
  out[1]=patchCardDisplay(inputs[1],row,1);
  out[9]=patchCardDisplay(inputs[9],row,9);
  if(Object.hasOwn(row,'alt'))out[6]=mathPatchRecord(inputs[6],row,6);
  for(const i of [1,9])cardDisplayInvariant(inputs[i],out[i],row,i);
  return out;
}
function testCardDisplay(row,source,first){
  const tests={name:'D4 card & <name>',summary:'D4 teaser & <summary>',detail:'D4 detail & <literal>',...(cardPhotoLocked(row.id)?{}:{cover:'assets/d4-card-proof.svg'}),...(Object.hasOwn(row,'alt')?{alt:'D4 alt & "proof"'}:{})};
  for(const [key,value] of Object.entries(tests)){
    const changed={...row,[key]:value},trial=generate({...source,cardDisplays:cardDisplayRecords(source).map(r=>r.id===row.id?changed:r)},first);
    for(const i of [2,3,4,5,7,8,...(attachedPhotoArtworkIds.has(row.id)?[]:[0])])if(trial[i]!==first[i])throw new Error('Other output changed by card');
    if(attachedPhotoArtworkIds.has(row.id)){
      cardArtworkInvariant(first[0],trial[0],row);
      if(cardArtworkSpan(trial[0],row).record[row.id]!==changed.cover)throw new Error('Catalog artwork variant missed');
    }
    for(const i of [1,9])cardDisplayInvariant(first[i],trial[i],row,i);
    const s=displayCardSpan(trial[1],row,1).record,c=displayCardSpan(trial[9],row,9).record;
    const vals=[s.name,s.summary,s.detail,s.src,c.name,c.teaser,c.description,cardPhotoLocked(row.id)?(distinctCardCover(row.id)?s.src:c.photo.path):c.diagram.path];
    const target=[changed.name,changed.summary,changed.detail,changed.cover,changed.name,changed.summary,changed.detail,changed.cover];
    if(Object.hasOwn(row,'alt')){vals.push(s.alt,c.diagram.alt);target.push(changed.alt,changed.alt);}
    if(JSON.stringify(vals)!==JSON.stringify(target))throw new Error('Card display variant missed');
    if(Object.hasOwn(row,'alt')){
      const d=mathSpan(trial[6],row,6).record,n=mathSpan(first[6],row,6).record;
      if(d.src!==changed.cover||d.alt!==changed.alt||d.credit!==n.credit)throw new Error('BIA diagram variant missed');
      const a=mathSpan(first[6],row,6),b=mathSpan(trial[6],row,6);
      if(first[6].slice(0,a.start)!==trial[6].slice(0,b.start)||first[6].slice(a.end)!==trial[6].slice(b.end))throw new Error('Other concept diagram modified');
    }else if(trial[6]!==first[6])throw new Error('Ordinary card modified concept diagram');
    if(JSON.stringify(generate(source,trial))!==JSON.stringify(first))throw new Error('Card display restore mismatch');
  }
}


// Existing quantum concept nodes: preserve the graph's authored formatting and
// all edges/reading/resources. Only three verified display fields in this JS
// literal are managed, while search and the diagram data remain distinct.
const quantumConceptIds=new Set(['quantum-amplitude','quantum-phase','quantum-wave-function','quantum-measurement','quantum-de-broglie-wavelength','quantum-electron-diffraction','quantum-superposition','quantum-born-rule','quantum-normalization','quantum-uncertainty','quantum-schrodinger-equation','quantum-hamiltonian','quantum-stationary-state','quantum-energy-levels','quantum-infinite-well','quantum-finite-well','quantum-potential-barrier','quantum-boundary-matching','quantum-probability-current','quantum-tunneling','quantum-harmonic-oscillator','quantum-spin','quantum-stern-gerlach','quantum-qubit','quantum-entanglement','quantum-interference']);
function quantumConceptRecords(source){
  const rows=source.quantumConcepts??[];
  if(!Array.isArray(rows)||new Set(rows.map(r=>r.id)).size!==rows.length)throw new Error('Invalid quantum concepts');
  for(const row of rows){
    if(!quantumConceptIds.has(row.id)||row.type!=='concept'||
       Object.keys(row).sort().join()!==['id','type','href','name','summary','goal','cover','alt','credit'].sort().join()||
       row.href!=='quantum.html#concept-'+row.id.slice(8)||
       ['name','summary','goal','cover','alt','credit'].some(k=>typeof row[k]!=='string'||!row[k].trim())||
       !/^[A-Za-z0-9][A-Za-z0-9_./-]*$/.test(row.cover)||row.cover.includes('..'))throw new Error('Invalid existing quantum concept '+row.id);
  }
  return rows;
}
function quantumGraphSpan(text,row){
  const begin=one(text,/^  concepts: \{\n/gm,'quantum concepts section');
  const end=one(text,/^  \},\n  resources: \{/gm,'quantum concepts boundary');
  const start=begin.index+begin[0].length;
  if(end.index<=start)throw new Error('Invalid graph section');
  const section=text.slice(start,end.index);
  const key=row.id.slice(8);
  const m=one(section,new RegExp("^    (?:'"+key+"'|"+key+"): \\{\\n[\\s\\S]*?^    \\},?$",'gm'),'quantum graph node '+key);
  return {start:start+m.index,end:start+m.index+m[0].length,raw:m[0]};
}
function quantumLiteral(raw){
  let result='';
  for(let i=1;i<raw.length-1;i++){
    let c=raw[i];
    if(c!=='\\'){result+=c;continue;}
    c=raw[++i];
    const simple={"'":"'","\\":"\\",'"':'"','/':'/',n:'\n',r:'\r',t:'\t',b:'\b',f:'\f'};
    if(Object.hasOwn(simple,c))result+=simple[c];
    else if(c==='u'&&/^[0-9a-fA-F]{4}$/.test(raw.slice(i+1,i+5))){result+=String.fromCharCode(parseInt(raw.slice(i+1,i+5),16));i+=4;}
    else throw new Error('Unsupported graph string escape');
  }
  return result;
}
function quantumQuote(value){
  return "'"+value.replace(/[\\'\u0000-\u001f\u2028\u2029]/g,c=>c==="'"?"\\'":c==='\\'?'\\\\':'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'))+"'";
}
function quantumGraphField(raw,key){
  return one(raw,new RegExp("^(      "+key+": )('(?:[^'\\\\\\r\\n]|\\\\.)*')(,?)$",'gm'),'quantum graph field '+key);
}
function quantumGraphEdit(text,row){
  const span=quantumGraphSpan(text,row);let raw=span.raw;
  for(const [key,value] of [['title',row.name],['summary',row.summary],['goal',row.goal]]){
    const field=quantumGraphField(raw,key);
    if(quantumLiteral(field[2])!==value)raw=raw.slice(0,field.index)+field[1]+quantumQuote(value)+field[3]+raw.slice(field.index+field[0].length);
  }
  return text.slice(0,span.start)+raw+text.slice(span.end);
}
function quantumGraphInvariant(before,after,row){
  const a=quantumGraphSpan(before,row),b=quantumGraphSpan(after,row);
  if(before.slice(0,a.start)!==after.slice(0,b.start)||before.slice(a.end)!==after.slice(b.end))throw new Error('Other quantum graph nodes/resources changed');
  function mask(raw){
    for(const key of ['title','summary','goal']){
      const field=quantumGraphField(raw,key);
      raw=raw.slice(0,field.index)+field[1]+'__DISPLAY__'+field[3]+raw.slice(field.index+field[0].length);
    }
    return raw;
  }
  if(mask(a.raw)!==mask(b.raw))throw new Error('Nonmanaged graph node fields changed');
}
function quantumSearchEdit(text,row){
  const span=displayCardSpan(text,row,1),s=span.record;
  if(s.type!==row.type||s.href!==row.href||s.inlineConcept?.graphHref!==row.href||typeof s.inlineConcept.goal!=='string'||s.credit!==row.credit||!Object.hasOwn(s,'alt')||!Object.hasOwn(s,'src'))throw new Error('Original quantum search route/credit/goal missing');
  for(const [key,value] of [['name',row.name],['summary',row.summary],['src',row.cover],['alt',row.alt]]){if(!Object.hasOwn(s,key))throw new Error('Missing quantum search field '+key);s[key]=value;}
  s.inlineConcept.goal=row.goal;
  return text.slice(0,span.start)+JSON.stringify(s)+text.slice(span.end);
}
function quantumSearchInvariant(before,after,row){
  const a=displayCardSpan(before,row,1),b=displayCardSpan(after,row,1);
  if(before.slice(0,a.start)!==after.slice(0,b.start)||before.slice(a.end)!==after.slice(b.end))throw new Error('Other search records changed');
  for(const item of [a,b]){for(const key of ['name','summary','src','alt'])delete item.record[key];delete item.record.inlineConcept.goal;}
  if(JSON.stringify(a.record)!==JSON.stringify(b.record))throw new Error('Nonmanaged quantum search metadata changed');
}
function quantumDiagramInvariant(before,after,row){
  const a=mathSpan(before,row,6),b=mathSpan(after,row,6);
  if(before.slice(0,a.start)!==after.slice(0,b.start)||before.slice(a.end)!==after.slice(b.end))throw new Error('Other diagrams changed');
  for(const item of [a,b]){delete item.record.src;delete item.record.alt;}
  if(JSON.stringify(a.record)!==JSON.stringify(b.record))throw new Error('Nonmanaged diagram metadata changed');
}
// Only this graph concept has a separately named existing knowledge-card reader.
// Its original description equals the graph/search summary; every other field is independent.
function interferenceCardEdit(text,row){
  const span=displayCardSpan(text,row,9),record=span.record;
  if(row.id!=='quantum-interference'||record.conceptSearchId!==row.id||record.graphConcept!=='interference'||
     record.name!=='雙縫干涉'||record.article!=='quantum-double-slit.html#compare'||
     record.diagram?.path!=='assets/quantum-guide-cover.webp'||typeof record.description!=='string')
    throw new Error('Existing interference reader context changed');
  record.description=row.summary;
  return text.slice(0,span.start)+JSON.stringify(record)+text.slice(span.end);
}
function interferenceCardInvariant(before,after,row){
  const a=displayCardSpan(before,row,9),b=displayCardSpan(after,row,9);
  if(before.slice(0,a.start)!==after.slice(0,b.start)||before.slice(a.end)!==after.slice(b.end))throw new Error('Other knowledge card records changed');
  delete a.record.description;delete b.record.description;
  if(JSON.stringify(a.record)!==JSON.stringify(b.record))throw new Error('Independent interference card context changed');
}
function applyQuantumConcept(row,inputs){
  if(inputs.length!==11)throw new Error('Existing quantum graph data required');
  const d=mathSpan(inputs[6],row,6).record;
  if(d.credit!==row.credit||!Object.hasOwn(d,'src')||!Object.hasOwn(d,'alt'))throw new Error('Original quantum diagram/credit missing');
  const out=inputs.slice();
  out[1]=quantumSearchEdit(inputs[1],row);
  out[6]=mathPatchRecord(inputs[6],row,6);
  out[10]=quantumGraphEdit(inputs[10],row);
  if(row.id==='quantum-interference'){out[9]=interferenceCardEdit(inputs[9],row);interferenceCardInvariant(inputs[9],out[9],row);}
  quantumSearchInvariant(inputs[1],out[1],row);
  quantumDiagramInvariant(inputs[6],out[6],row);
  quantumGraphInvariant(inputs[10],out[10],row);
  return out;
}
function testQuantumConcept(row,source,first){
  const variants={name:"D4 name & <test> 'quote'",summary:"D4 summary & <test> 'quote' \\ path",goal:"D4 goal & <test> 'quote'",cover:'assets/d4-quantum-proof.svg',alt:'D4 alt & "proof"'};
  for(const [key,value] of Object.entries(variants)){
    const changed={...row,[key]:value},trial=generate({...source,quantumConcepts:quantumConceptRecords(source).map(r=>r.id===row.id?changed:r)},first);
    for(const i of [0,2,3,4,5,7,8,...(row.id==='quantum-interference'?[]:[9]),...first.slice(11).map((_,i)=>i+11)])if(trial[i]!==first[i])throw new Error('Unrelated output changed by quantum concept');
    if(row.id==='quantum-interference'){interferenceCardInvariant(first[9],trial[9],row);if(displayCardSpan(trial[9],row,9).record.description!==changed.summary)throw new Error('Interference reader summary missed');}
    quantumSearchInvariant(first[1],trial[1],row);
    quantumDiagramInvariant(first[6],trial[6],row);
    quantumGraphInvariant(first[10],trial[10],row);
    const s=displayCardSpan(trial[1],row,1).record,d=mathSpan(trial[6],row,6).record,g=quantumGraphSpan(trial[10],row).raw;
    const vals=[s.name,s.summary,s.inlineConcept.goal,s.src,s.alt,d.src,d.alt,...['title','summary','goal'].map(k=>quantumLiteral(quantumGraphField(g,k)[2]))];
    const expected=[changed.name,changed.summary,changed.goal,changed.cover,changed.alt,changed.cover,changed.alt,changed.name,changed.summary,changed.goal];
    if(JSON.stringify(vals)!==JSON.stringify(expected))throw new Error('Quantum concept variant missed');
    if(JSON.stringify(generate(source,trial))!==JSON.stringify(first))throw new Error('Quantum concept restore mismatch');
  }
}

// Existing three typed series; the universe cards share only name and cover.
const seriesPaths=Object.freeze({moon:'series-moon.html',quantum:'series-quantum.html',mars:'series-mars.html'});
const seriesIdx=Object.freeze({moon:11,quantum:12,mars:13});
function seriesRecords(source){
  const rows=source.series??[];
  if(!Array.isArray(rows)||new Set(rows.map(x=>x.id)).size!==rows.length)throw new Error('Invalid series records');
  for(const row of rows){
    if(!Object.hasOwn(seriesPaths,row.id)||row.type!=='series'||row.href!==seriesPaths[row.id]||row.credit!=='原創圖解・非實拍'||
       Object.keys(row).sort().join()!==['id','type','href','name','summary','cover','credit'].sort().join()||
       ['name','summary','cover'].some(k=>typeof row[k]!=='string'||!row[k].trim())||
       !/^[A-Za-z0-9][A-Za-z0-9_./-]*$/.test(row.cover)||row.cover.includes('..'))throw new Error('Invalid existing series '+row.id);
  }
  return rows;
}
function seriesHtmlMain(text,row){
  const m=one(text,/<main class="reading-series" data-reading-series>\s*<h1>[\s\S]*?<\/h1>\s*<p>[\s\S]*?<\/p>\s*<figure class="series-cover" data-series-cover>[\s\S]*?<\/figure>/g,'series main heading');
  if(!/class="series-cover" data-series-cover/.test(m[0])||!/<figcaption>原創圖解・非實拍\s*<\/figcaption>/.test(m[0]))throw new Error('Original series credit changed');
  return m;
}
function seriesUniverseCard(text,row){
  if(row.id==='quantum'){
    if([...text.matchAll(/<a href="series-quantum\.html" class="home-card-link">/g)].length)throw new Error('Unexpected universe quantum card');
    return null;
  }
  const m=one(text,new RegExp('<li class="home-card">\\s*<a href="'+row.href.replaceAll('.', '\\.')+'" class="home-card-link">[\\s\\S]*?<\\/li>','g'),'universe '+row.id);
  if(!/<p class="home-card-credit">原創圖解・非實拍\s*<\/p>/.test(m[0]))throw new Error('Universe credit changed');
  return m;
}
function seriesHtmlPatch(text,row,inUniverse){
  const m=inUniverse?seriesUniverseCard(text,row):seriesHtmlMain(text,row);if(!m)return text;
  const edits=inUniverse?[[/(<h3>)[\s\S]*?(<\/h3>)/g,row.name],[/(<img src=")[^"]*(")/g,row.cover]]:[[/((?:<h1>))[\s\S]*?(<\/h1>)/g,row.name],[/(<p>)[\s\S]*?(<\/p>)/g,row.summary],[/(<img src=")[^"]*(")/g,row.cover]];
  let updated=m[0];for(const [pattern,value] of edits){one(updated,pattern,'series display');updated=updated.replace(pattern,(_,a,b)=>a+esc(value)+b);}
  return text.slice(0,m.index)+updated+text.slice(m.index+m[0].length);
}
function seriesHtmlInvariant(before,after,row,inUniverse){
  const a=inUniverse?seriesUniverseCard(before,row):seriesHtmlMain(before,row),b=inUniverse?seriesUniverseCard(after,row):seriesHtmlMain(after,row);
  if(!a||!b){if(a||b||before!==after)throw new Error('Invented series card');return;}
  if(before.slice(0,a.index)!==after.slice(0,b.index)||before.slice(a.index+a[0].length)!==after.slice(b.index+b[0].length))throw new Error('Unrelated series content changed');
  const mask=s=>s.replace(/(<img src=")[^"]*(")/g,'$1__COVER__$2').replace(inUniverse?/(<h3>)[\s\S]*?(<\/h3>)/g:/(<h1>)[\s\S]*?(<\/h1>)/g,'$1__NAME__$2').replace(inUniverse?/$^/g:/(<p>)[\s\S]*?(<\/p>)/g,'$1__SUMMARY__$2');
  if(mask(a[0])!==mask(b[0]))throw new Error('Independent series alt, credit, membership or short text changed');
}
function applySeries(row,inputs){
  if(inputs.length!==15)throw new Error('Existing series and universe outputs required');
  const a=displayCardSpan(inputs[1],row,1),s=a.record;
  if(s.type!==row.type||s.href!==row.href||s.credit!==row.credit||Object.hasOwn(s,'alt'))throw new Error('Original series search fields changed');
  for(const [key,value] of [['name',row.name],['summary',row.summary],['src',row.cover]]){if(!Object.hasOwn(s,key))throw new Error('Missing series search field');s[key]=value;}
  const out=inputs.slice(),i=seriesIdx[row.id];
  out[1]=inputs[1].slice(0,a.start)+JSON.stringify(s)+inputs[1].slice(a.end);
  out[i]=seriesHtmlPatch(inputs[i],row,false);out[14]=seriesHtmlPatch(inputs[14],row,true);
  const old=displayCardSpan(inputs[1],row,1),now=displayCardSpan(out[1],row,1);
  if(inputs[1].slice(0,old.start)!==out[1].slice(0,now.start)||inputs[1].slice(old.end)!==out[1].slice(now.end))throw new Error('Other search entries changed by series');
  for(const z of [old,now])for(const k of ['name','summary','src'])delete z.record[k];
  if(JSON.stringify(old.record)!==JSON.stringify(now.record))throw new Error('Original series search metadata changed');
  seriesHtmlInvariant(inputs[i],out[i],row,false);seriesHtmlInvariant(inputs[14],out[14],row,true);return out;
}
function testSeries(row,source,first){
  for(const [k,v] of Object.entries({name:'D4 & <name>',summary:'D4 & <summary>',cover:'assets/d4-series-proof.webp'})){
    const changed={...row,[k]:v},trial=generate({...source,series:seriesRecords(source).map(x=>x.id===row.id?changed:x)},first);
    const i=seriesIdx[row.id],s=displayCardSpan(trial[1],row,1).record,m=seriesHtmlMain(trial[i],row)[0],u=seriesUniverseCard(trial[14],row);
    if(s.name!==changed.name||s.summary!==changed.summary||s.src!==changed.cover||!m.includes('<h1>'+esc(changed.name)+'</h1>')||!m.includes('<p>'+esc(changed.summary)+'</p>')||!m.includes('src="'+esc(changed.cover)+'"')||
       u&&(!u[0].includes('<h3>'+esc(changed.name)+'</h3>')||!u[0].includes('src="'+esc(changed.cover)+'"')))throw new Error('Series publication field missed');
    for(let j=0;j<first.length;j++)if(![1,i,14].includes(j)&&first[j]!==trial[j])throw new Error('Unrelated output changed by series');
    if(JSON.stringify(generate(source,trial))!==JSON.stringify(first))throw new Error('Series restore mismatch');
  }
}

function generate(source,inputs) {
  if(inputs.length>15||inputs.length>6&&![9,10,11,15].includes(inputs.length))throw new Error('Unexpected input count');
  const base=inputs.slice(0,5);
  const existing=articleRecords(source).reduce((out,row)=>applyArticle(row,out),records(source).reduce((out,row)=>applyRow(row,out),base));
  const scenes=sceneRecords(source).reduce((out,row)=>applyScene(row,out),existing);
  const guides=guideRecords(source).reduce((out,row)=>applyGuide(row,out),[...scenes,...inputs.slice(5,6)]);
  const math=mathRecords(source).reduce((out,row)=>applyMath(row,out),[...guides,...inputs.slice(6,9)]);
  const cards=cardDisplayRecords(source).reduce((out,row)=>applyCardDisplay(row,out),[...math,...inputs.slice(9,10)]);
  const quantum=quantumConceptRecords(source).reduce((out,row)=>applyQuantumConcept(row,out),[...cards,...inputs.slice(10,11)]);
  return seriesRecords(source).reduce((out,row)=>applySeries(row,out),[...quantum,...inputs.slice(11)]);
}
function selftest(source,inputs) {
  const rows=records(source),first=generate(source,inputs);
  if(JSON.stringify(generate(source,first))!==JSON.stringify(first)) throw new Error('Not idempotent');
  // Mutate each row independently in memory, test all its existing surfaces,
  // and prove the original exact output is restored without writing trial values.
  for(const row of rows) {
    const trialRow={...row,name:'D4_SELFTEST_'+row.id,summary:'D4_SELFTEST_SUMMARY & <test>',cover:'assets/d4-selftest.webp',href:'d4-selftest.html'};
    const trial=generate({migration:source.migration,records:rows.map(x=>x.id===row.id?trialRow:x)},first);
    trial.forEach((value,i)=>invariant(first[i],value,i,row));
    for(let i=0;i<2;i++) {
      const record=recordSpan(trial[i],row.id).record;
      for(const key of fields) if(record[key]!==trialRow[key]) throw new Error('Trial missed '+key);
      if(i===1&&record.src!==trialRow.cover) throw new Error('Trial missed search thumbnail');
    }
    if(row.homeFallback) {
      const html=one(trial[2],homePattern(row.id),'trial card')[0];
      if(!html.includes('<h3>'+esc(trialRow.name)+'</h3>')||!html.includes('<p class="home-card-summary">'+esc(trialRow.summary)+'</p>')||!html.includes('src="'+trialRow.cover+'"')||!html.includes('href="'+trialRow.href+'"')) throw new Error('Trial missed fallback');
    }else if(trial[2]!==first[2]) throw new Error('Trial created absent card');
    if(JSON.stringify(generate(source,trial))!==JSON.stringify(first)) throw new Error('Trial restore mismatch');
  }
  for(const row of articleRecords(source))testArticle(row,source,first);
  for(const row of sceneRecords(source))testScene(row,source,first);
  for(const row of guideRecords(source))testGuide(row,source,first);
  for(const row of mathRecords(source))testMath(row,source,first);
  for(const row of cardDisplayRecords(source))testCardDisplay(row,source,first);
  for(const row of quantumConceptRecords(source))testQuantumConcept(row,source,first);
  for(const row of seriesRecords(source))testSeries(row,source,first);
  return first;
}
module.exports={generate,selftest,records,articleRecords,sceneRecords,guideRecords,mathRecords,cardDisplayRecords,quantumConceptRecords,seriesRecords};
if(require.main===module) {
  const root=path.resolve(__dirname,'..');
  const read=name=>fs.readFileSync(path.join(root,name),'utf8');
  const source=JSON.parse(read('data/d4-qiaotou-pilot.json'));
  const inputs=paths.map(read),outputs=selftest(source,inputs),rows=records(source);
  if(process.argv.includes('--check')) {
    if(outputs.some((value,i)=>value!==inputs[i])) throw new Error('D4 output drift; regenerate');
  } else {
    outputs.forEach((value,i)=>{if(value!==inputs[i])fs.writeFileSync(path.join(root,paths[i]),value,'utf8');});
  }
  console.log('D4 migration: '+rows.length+' experiment records + '+articleRecords(source).length+' article records + '+sceneRecords(source).length+' scene records + '+guideRecords(source).length+' guide records + '+mathRecords(source).length+' math concept records + '+cardDisplayRecords(source).length+' card display records + '+quantumConceptRecords(source).length+' quantum concept records + '+seriesRecords(source).length+' series records; invariants, idempotence, display/variant propagation, absent-card protection and exact restore PASS');
}
