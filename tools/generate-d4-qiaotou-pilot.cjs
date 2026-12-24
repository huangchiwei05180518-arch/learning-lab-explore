#!/usr/bin/env node
'use strict';
// New D4 experiment-catalog migration, extending the official one-record pilot.
// Same source path is retained to avoid two authoritative sources. The old single
// record shape is accepted when running against an older snapshot. No private data.
// Usage: node tools/generate-d4-qiaotou-pilot.cjs [--check]
// Edit data/d4-qiaotou-pilot.json only, then regenerate/check. If rendered display
// values change, bump catalog/search dependency URL versions in the five HTML pages
// before publication. Unmigrated records, metadata and routes are left untouched.
const fs = require('node:fs');
const path = require('node:path');
const paths = ['content-catalog.js','unified-search-data.js','index.html'];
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
    if (Object.keys(source).sort().join() !== 'migration,records') throw new Error('Unexpected source fields');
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
function recordSpan(text,id) {
  const match = one(text,new RegExp('\\{"id":"'+id+'",','g'),'experiment '+id);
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
      if(record.id!==id||record.type!=='experiment') throw new Error('Unexpected record: '+id);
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
const homePattern=id=>new RegExp('<li class="home-card" data-home-item="'+id+'">[\\s\\S]*?<\\/li>','g');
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
  const output=[patchRecord(inputs[0],row,false),patchRecord(inputs[1],row,true),patchHome(inputs[2],row)];
  output.forEach((value,i)=>invariant(inputs[i],value,i,row));
  return output;
}
function generate(source,inputs) {
  return records(source).reduce((out,row)=>applyRow(row,out),inputs);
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
  return first;
}
module.exports={generate,selftest,records};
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
  console.log('D4 migration pilot: '+rows.length+' records / '+rows.filter(x=>x.homeFallback).length+' existing home fallbacks; invariants, idempotence, four-field propagation, absent-card protection and exact restore PASS');
}
