// Project the existing passport labels onto their four canonical catalogue
// results. Run after refreshing the search index, or with --check in CI.
import { strict as assert } from 'node:assert';
import { readFileSync, writeFileSync } from 'node:fs';
import { firstGoals, ground, orbit } from '../city/passport-targets.js';

const file = new URL('../unified-search-data.js', import.meta.url);
const initial = readFileSync(file, 'utf8');
const from = initial.indexOf('[');
const to = initial.lastIndexOf(';');
const records = JSON.parse(initial.slice(from, to));
assert.equal(JSON.stringify(records), initial.slice(from, to), 'Unexpected index serialization');
const labels = new Set();
function add(type, id, names) {
  const rows = records.filter(row => row.type === type && row.id === id);
  assert.equal(rows.length, 1, 'Expected a unique index entry for ' + id);
  const [{ aliases }] = rows;
  for (const name of names) {
    assert(name && !labels.has(name), 'Conflicting passport label ' + name);
    labels.add(name);
    if (!aliases.includes(name)) aliases.push(name);
  }
}
for (const [id, name] of firstGoals) add('experiment', id, [name]);
add('guide', 'knowledge-city', [...ground, ...orbit].map(([,name]) => name));
const updated = initial.slice(0, from) + JSON.stringify(records) + initial.slice(to);
if (updated !== initial) {
  if (process.argv.includes('--check')) throw Error('Run node tools/sync-passport-aliases.mjs');
  writeFileSync(file, updated);
}
console.log(labels.size, 'passport labels,', records.length, 'catalogue records');
