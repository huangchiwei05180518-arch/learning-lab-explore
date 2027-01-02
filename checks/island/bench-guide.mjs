// The slit bench reads three passages out of the article. A rewritten article
// that drops the marks leaves visitors with "導讀目前無法載入" at the bench.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const page=readFileSync(new URL('../../quantum-double-slit.html',import.meta.url),'utf8');
const parts=[...page.matchAll(/<(\w+)[^<>]*\sdata-bench-guide(?=[\s>])[^<>]*>([\s\S]*?)<\/\1>/g)].map(m=>m[2].trim());
assert.equal(parts.length,3,'the bench reads three marked passages');
assert.equal(new Set(parts).size,3);
for(const text of parts){
  assert.ok(text&&!/[<>]/.test(text),'plain text only, no cards or citations: '+text);
  assert.ok([...text].length<=90,'too long beside the detector on a phone: '+text);
}
console.log('PASS',parts.map(t=>[...t].length).join(' · '),'characters');
