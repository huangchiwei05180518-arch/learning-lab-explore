#!/usr/bin/env node
'use strict';
// New D4 migration pilot for one public experiment. Not the lost original generator.
// Usage: node tools/generate-d4-qiaotou-pilot.cjs [--check]
// Edit only data/d4-qiaotou-pilot.json, then regenerate/check. If display values
// change, bump the catalog/search dependency URL versions in the five HTML pages
// before publishing. Other catalog rows and source metadata are not migrated here.
const fs = require('node:fs');
const path = require('node:path');
const paths = ['content-catalog.js','unified-search-data.js','index.html'];
const fields = ['name','summary','cover','href'];
const target = 'qiaotou-sugar-press';
function one(text, regex, label) {
  const matches = Array.from(text.matchAll(regex));
  if (matches.length !== 1) throw new Error(label + ': expected exactly one match, got ' + matches.length);
  return matches[0];
}
function validate(pilot) {
  if (pilot.id !== target || typeof pilot.migration !== 'string' ||
      Object.keys(pilot).sort().join() !== ['migration','id',...fields].sort().join() ||
      fields.some(key => typeof pilot[key] !== 'string' || !pilot[key].trim())) throw new Error('Invalid D4 pilot record');
  for (const key of ['cover','href']) {
    if (!/^[A-Za-z0-9][A-Za-z0-9_./-]*$/.test(pilot[key]) || pilot[key].includes('..')) throw new Error('Unsafe relative ' + key);
  }
}
// Copy the one object span, not the full generated document; unrelated records
// retain every byte, and the target retains all aliases, credit, catalog dates, etc.
function recordSpan(text) {
  const match = one(text, /\{"id":"qiaotou-sugar-press",/g, 'experiment record');
  const start = match.index;
  let depth = 0, quoted = false, escaped = false;
  for (let i = start; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === '"') quoted = false;
      continue;
    }
    if (char === '"') quoted = true;
    else if (char === '{') depth++;
    else if (char === '}' && --depth === 0) {
      const end = i + 1, record = JSON.parse(text.slice(start,end));
      if (record.id !== target || record.type !== 'experiment') throw new Error('Unexpected record');
      return {start,end,record};
    }
  }
  throw new Error('Unterminated targeted record');
}
function patchRecord(text,pilot,search) {
  const {start,end,record} = recordSpan(text);
  for (const key of fields) {
    if (!Object.hasOwn(record,key)) throw new Error('Missing display field '+key);
    record[key] = pilot[key];
  }
  if (search) {
    if (!Object.hasOwn(record,'src')) throw new Error('Missing search image field');
    record.src = pilot.cover;
  }
  // Image credit/caption remain unchanged; a future new image needs a separate
  // review of its rights and attribution before changing the cover.
  return text.slice(0,start) + JSON.stringify(record) + text.slice(end);
}
const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
function patchHome(text,pilot) {
  const m = one(text, /<li class="home-card" data-home-item="qiaotou-sugar-press">[\s\S]*?<\/li>/g,'fallback card');
  let card = m[0];
  const edits = [
    [/(<a class="home-card-link" href=")([^"]*)(")/g,pilot.href],
    [/(<img src=")([^"]*)(")/g,pilot.cover],
    [/(<h3>)([\s\S]*?)(<\/h3>)/g,pilot.name],
    [/(<p class="home-card-summary">)([\s\S]*?)(<\/p>)/g,pilot.summary]
  ];
  for (const [re,value] of edits) {
    one(card,re,'fallback display');
    card = card.replace(re,(_whole,prefix,_old,suffix) => prefix + esc(value) + suffix);
  }
  return text.slice(0,m.index) + card + text.slice(m.index+m[0].length);
}
function generate(pilot,inputs) {
  validate(pilot);
  return [patchRecord(inputs[0],pilot,false),patchRecord(inputs[1],pilot,true),patchHome(inputs[2],pilot)];
}
function invariant(oldText,newText,index) {
  if (index===2) {
    const re=/<li class="home-card" data-home-item="qiaotou-sugar-press">[\s\S]*?<\/li>/g;
    if (oldText.replace(re,'__D4_CARD__')!==newText.replace(re,'__D4_CARD__')) throw new Error('Other fallback HTML changed');
    const mask = text => one(text,re,'fallback invariant')[0].replace(/(<a class="home-card-link" href=")[^"]*(")/g,'$1__FIELD__$2').replace(/(<img src=")[^"]*(")/g,'$1__FIELD__$2').replace(/(<h3>)[\s\S]*?(<\/h3>)/g,'$1__FIELD__$2').replace(/(<p class="home-card-summary">)[\s\S]*?(<\/p>)/g,'$1__FIELD__$2');
    if (mask(oldText)!==mask(newText)) throw new Error('Non-managed fallback fields changed');
    return;
  }
  const a=recordSpan(oldText), b=recordSpan(newText);
  if (oldText.slice(0,a.start)!==newText.slice(0,b.start) || oldText.slice(a.end)!==newText.slice(b.end)) throw new Error('Other records changed');
  for (const key of [...fields,...(index===1?['src']:[])]) {delete a.record[key];delete b.record[key];}
  if (JSON.stringify(a.record)!==JSON.stringify(b.record)) throw new Error('Non-managed record fields changed');
}
function selftest(pilot,inputs) {
  const first=generate(pilot,inputs);
  first.forEach((value,i)=>invariant(inputs[i],value,i));
  if (JSON.stringify(generate(pilot,first))!==JSON.stringify(first)) throw new Error('Generation is not idempotent');
  // A future edit is tested in memory only. No test wording is written to disk.
  const edited={...pilot,name:'D4_SELFTEST_NAME',summary:'D4_SELFTEST_SUMMARY & <test>',cover:'assets/d4-selftest.webp',href:'d4-selftest.html'};
  const trial=generate(edited,first);
  trial.forEach((value,i)=>invariant(first[i],value,i));
  for(let i=0;i<2;i++){
    const record=recordSpan(trial[i]).record;
    for(const key of fields) if(record[key]!==edited[key]) throw new Error('Trial missed '+key);
    if(i===1&&record.src!==edited.cover) throw new Error('Trial missed search thumbnail');
  }
  const trialCard=one(trial[2],/<li class="home-card" data-home-item="qiaotou-sugar-press">[\s\S]*?<\/li>/g,'trial card')[0];
  if (!trialCard.includes('<h3>'+esc(edited.name)+'</h3>') ||
      !trialCard.includes('<p class="home-card-summary">'+esc(edited.summary)+'</p>') ||
      !trialCard.includes('src="'+edited.cover+'"') || !trialCard.includes('href="'+edited.href+'"')) throw new Error('Trial missed fallback');
  if (JSON.stringify(generate(pilot,trial))!==JSON.stringify(first)) throw new Error('Trial restore did not reproduce exact outputs');
  return first;
}
module.exports={generate,selftest};
if (require.main===module) {
  const root=path.resolve(__dirname,'..');
  const read=name=>fs.readFileSync(path.join(root,name),'utf8');
  const pilot=JSON.parse(read('data/d4-qiaotou-pilot.json'));
  const inputs=paths.map(read);
  const outputs=selftest(pilot,inputs);
  if(process.argv.includes('--check')) {
    if(outputs.some((value,i)=>value!==inputs[i])) throw new Error('D4 output drift; regenerate before publication');
  } else {
    outputs.forEach((value,i)=>{if(value!==inputs[i])fs.writeFileSync(path.join(root,paths[i]),value,'utf8');});
  }
  console.log('D4 one-record pilot: three outputs; invariants, idempotence, four-field edit propagation and exact restore PASS');
}
