#!/usr/bin/env node
// Knowledge cards: apply rewritten cards and keep every derived view in step.
//
//   node tools/sync-knowledge-cards.mjs [batch.json ...]
//
// knowledge-card-data.js is the source of the card text. A batch file (optional)
// is an object keyed by card id. Each entry either rewrites the card in the
// six-part format (see .agents/skills/knowledge-lab-content/SKILL.md, 十) or
// merges it into another card:
//   "id": { "definition", "explanation", "look": [], "examples": [], "related": [],
//           "sources": [{"name","url"}], "note"?, "latin"?, "name"?, "aliases"?,
//           "topic"?, "label"?, "tool"?: {"label","href"} }
//   "old-id": { "mergeInto": "id", "name": "舊名", "definition": "文中小卡用的一句話" }
// After applying batches it regenerates: description/reference on every rewritten
// card, the card items in unified-search-data.js, the card lists in the no-script
// directory of articles.html, the in-text cards (details.r73-term) in articles,
// and merged ids in content-catalog.js.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const file = name => path.join(root, name);
const read = name => fs.readFileSync(file(name), 'utf8');
const write = (name, text) => fs.writeFileSync(file(name), text);

const CONSTS = ['knowledgeCardRecords', 'ecologyObservationGroups', 'ecologyOrganismScopes',
  'ecologyCardLocations', 'ecologyCardArticles', 'knowledgeCardRedirects'];

function loadCards() {
  const src = read('knowledge-card-data.js');
  const names = CONSTS.filter(n => new RegExp('^const ' + n + ' =', 'm').test(src));
  const data = new Function(src + ';return {' + names.join(',') + '};')();
  data.knowledgeCardRedirects ??= {};
  return data;
}

function saveCards(data) {
  const header = '/* Card text is edited here (see tools/sync-knowledge-cards.mjs); places and article links come from the ecology placements. */';
  const lines = [header, ...CONSTS.map(n => 'const ' + n + ' = ' + JSON.stringify(data[n]) + ';')];
  write('knowledge-card-data.js', lines.join('\n') + '\n');
}

const topicLabels = JSON.parse(read('content-catalog.js').match(/"topics":(\{[^}]*\})/)[1]);

function checkCard(id, c) {
  const problems = [];
  const len = s => [...s].length;
  if (len(c.definition) > 30) problems.push('definition ' + len(c.definition) + ' > 30');
  const body = len(c.definition + c.explanation);
  if (body < 80 || body > 150) problems.push('body ' + body + ' not in 80–150');
  if (!c.look?.length || c.look.length > 2) problems.push('look needs 1–2 lines');
  if (!c.examples?.length && !c.sections?.length) problems.push('no examples');
  if ((!c.related?.length && !c.standalone) || c.related?.length > 3) problems.push('related needs 1–3');
  if (!c.sources?.length || c.sources.length > 2) problems.push('sources needs 1–2');
  if (!c.photo && !c.diagram) problems.push('no image');
  if (c.latin && c.kind !== 'organism') problems.push('latin on a non-organism card');
  return problems.map(p => id + ': ' + p);
}

function applyBatch(data, batch) {
  const records = data.knowledgeCardRecords;
  const byId = new Map(records.map(r => [r.id, r]));
  for (const [id, entry] of Object.entries(batch)) {
    if (entry.mergeInto) {
      const target = byId.get(entry.mergeInto), old = byId.get(id);
      if (!target) throw new Error(id + ': merge target ' + entry.mergeInto + ' missing');
      if (old) {
        const tokens = new Set(target.aliases.split(/\s+/).filter(Boolean));
        for (const t of [old.name, ...old.aliases.split(/\s+/)]) if (t && t !== target.name) tokens.add(t);
        target.aliases = [...tokens].join(' ');
        records.splice(records.indexOf(old), 1);
        byId.delete(id);
      }
      target.mergedTerms = { ...(target.mergedTerms ?? {}), [id]: { name: entry.name, definition: entry.definition } };
      data.knowledgeCardRedirects[id] = entry.mergeInto;
      for (const table of [data.ecologyCardLocations, data.ecologyCardArticles]) {
        if (!table[id]) continue;
        const into = table[entry.mergeInto] ?? [];
        for (const row of table[id]) if (!into.some(x => (x.id ?? x.href) === (row.id ?? row.href))) into.push(row);
        table[entry.mergeInto] = into;
        delete table[id];
      }
      continue;
    }
    const card = byId.get(id);
    if (!card) throw new Error(id + ': no such card');
    for (const key of ['definition', 'explanation', 'look', 'examples', 'related', 'sources', 'note', 'tool', 'name', 'topic', 'label', 'comparisonPhoto'])
      if (key in entry) card[key] = entry[key];
    if ('latin' in entry) { if (entry.latin) card.latin = entry.latin; else delete card.latin; }
    if (entry.aliases) {
      const tokens = new Set(card.aliases.split(/\s+/).filter(Boolean));
      for (const t of entry.aliases.split(/\s+/)) if (t) tokens.add(t);
      card.aliases = [...tokens].join(' ');
    }
    if (entry.article === null) { delete card.article; delete card.articleTitle; }
  }
  // Redirects that point at a card that was itself merged later.
  for (const [from, to] of Object.entries(data.knowledgeCardRedirects)) {
    let target = to;
    while (data.knowledgeCardRedirects[target]) target = data.knowledgeCardRedirects[target];
    data.knowledgeCardRedirects[from] = target;
  }
}

function derive(data) {
  const problems = [];
  const ids = new Set(data.knowledgeCardRecords.map(r => r.id));
  for (const card of data.knowledgeCardRecords) {
    if (!card.definition) continue;
    card.related = (card.related ?? []).map(id => data.knowledgeCardRedirects[id] ?? id).filter(id => id !== card.id && ids.has(id));
    card.description = card.definition + card.explanation;
    if (card.sources?.length) card.reference = card.sources[0].url;
    if (card.photo && card.look?.length) card.photo.photoNote = card.look.join('');
    problems.push(...checkCard(card.id, card));
  }
  return problems;
}

// ---- unified-search-data.js ----
function syncSearch(data) {
  const name = 'unified-search-data.js';
  const src = read(name);
  const m = src.match(/^const unifiedSearchItems=(\[.*\]);$/m);
  const items = JSON.parse(m[1]);
  const byId = new Map(data.knowledgeCardRecords.map(r => [r.id, r]));
  const out = [];
  for (const item of items) {
    if (item.type !== 'card') { out.push(item); continue; }
    const to = data.knowledgeCardRedirects[item.id];
    if (to) {
      const target = items.find(x => x.type === 'card' && x.id === to);
      if (target && item.placements) {
        target.placements ??= [];
        for (const p of item.placements) if (!target.placements.some(q => q.id === p.id)) target.placements.push(p);
      }
      continue;
    }
    const card = byId.get(item.id);
    if (card?.definition) {
      item.name = card.name;
      item.summary = card.definition;
      item.detail = card.description;
      item.topic = topicLabels[card.topic] ?? item.topic;
      const tokens = new Set(item.aliases);
      for (const t of card.aliases.split(/\s+/)) if (t) tokens.add(t);
      if (card.latin) tokens.add(card.latin);
      item.aliases = [...tokens];
    }
    out.push(item);
  }
  write(name, src.replace(m[0], () => 'const unifiedSearchItems=' + JSON.stringify(out) + ';'));
  return out;
}

// ---- articles.html: no-script directory ----
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function cardEntry(card) {
  const href = 'articles.html?content=card&amp;card=' + card.id + '#found-card-' + card.id;
  return '<li><details><summary>' + esc(card.name) + '</summary><p>' + esc(card.description) + '</p><a href="' + href + '">開啟互動卡片</a></details></li>';
}
function syncDirectory(data, searchItems) {
  let html = read('articles.html');
  const start = html.indexOf('<section id="no-script-directory"');
  const end = html.indexOf('</section>', start);
  const dir = html.slice(start, end);
  const listed = new Set(searchItems.filter(i => i.type === 'card').map(i => i.id));
  const byTopic = {};
  for (const card of data.knowledgeCardRecords) {
    if (!listed.has(card.id) || card.conceptSearchId || card.topic === 'military-technology') continue;
    (byTopic[card.topic] ??= []).push(card);
  }
  const topicByLabel = Object.fromEntries(Object.entries(topicLabels).map(([k, v]) => [v, k]));
  const heads = [...dir.matchAll(/<details><summary>([^（<]+)（(\d+)）<\/summary>/g)];
  let out = dir.slice(0, heads[0]?.index ?? dir.length);
  heads.forEach((h, i) => {
    let seg = dir.slice(h.index, heads[i + 1]?.index ?? dir.length);
    const topic = topicByLabel[h[1]], cards = byTopic[topic] ?? [];
    const old = seg.match(/<h3>知識卡<\/h3><ul>[\s\S]*?<\/ul>/);
    const before = old ? (old[0].match(/<li><details>/g) ?? []).length : 0;
    const list = cards.length ? '<h3>知識卡</h3><ul>' + cards.map(cardEntry).join('') + '</ul>' : '';
    if (old) seg = seg.replace(old[0], () => list);
    else if (list) {
      const afterArticles = seg.match(/<h3>文章<\/h3><ul>[\s\S]*?<\/ul>/);
      seg = afterArticles ? seg.replace(afterArticles[0], m => m + list) : seg.replace(h[0], m => m + list);
    }
    seg = seg.replace(h[0], '<details><summary>' + h[1] + '（' + (Number(h[2]) - before + cards.length) + '）</summary>');
    // A new category (e.g. 半導體) gets its own block, placed before 數學.
    if (h[1] === '數學') for (const [t, list2] of Object.entries(byTopic)) {
      if (Object.values(topicLabels).indexOf(topicLabels[t]) < 0 || heads.some(x => topicByLabel[x[1]] === t)) continue;
      out += '<details><summary>' + topicLabels[t] + '（' + list2.length + '）</summary><h3>知識卡</h3><ul>' + list2.map(cardEntry).join('') + '</ul></details>';
    }
    out += seg;
  });
  html = html.slice(0, start) + out + html.slice(end);
  write('articles.html', html);
}

// ---- in-text cards in articles ----
function syncInlineCards(data) {
  const byId = new Map(data.knowledgeCardRecords.map(r => [r.id, r]));
  const changed = [];
  for (const name of fs.readdirSync(root).filter(n => n.endsWith('.html'))) {
    const src = read(name);
    if (!src.includes('data-inline-knowledge=')) continue;
    const out = src.replace(/(<details class="r73-term"[^>]*? data-inline-knowledge="([a-z0-9-]+)"[^>]*><summary>[^<]*<\/summary><div class="r73-card-body"[^>]*><p>)([^<]*)(<\/p>[\s\S]*?<a href=")([^"]*)(" aria-label=")[^"]*(">)[^<]*(<\/a>)/g,
      (all, open, id, text, mid, href, aria, close, end) => {
        const to = data.knowledgeCardRedirects[id] ?? id, card = byId.get(to);
        if (!card?.definition) return all;
        const merged = card.mergedTerms?.[id];
        const lead = merged ? merged.definition : card.definition;
        const topic = card.topic === 'semiconductor' ? 'semiconductor' : card.topic;
        const link = href.replace(/#[a-z0-9-]+$/, '#' + to).replace(/topic=[a-z-]+/, 'topic=' + topic);
        const label = '閱讀' + card.name + '知識卡';
        return open + esc(lead) + mid + link + aria + label + close + label + end;
      });
    if (out !== src) { write(name, out); changed.push(name); }
  }
  return changed;
}

// ---- content-catalog.js: concept lists and topics ----
function syncCatalog(data) {
  let src = read('content-catalog.js');
  const before = src;
  src = src.replace(/"concepts":\[([^\]]*)\]/g, (all, list) => {
    const ids = JSON.parse('[' + list + ']').map(id => data.knowledgeCardRedirects[id] ?? id);
    return '"concepts":' + JSON.stringify([...new Set(ids)]);
  });
  if (data.knowledgeCardRecords.some(r => r.topic === 'semiconductor') && !src.includes('"semiconductor":"半導體"'))
    src = src.replace('"physics":"物理",', '"physics":"物理","semiconductor":"半導體",');
  if (src !== before) write('content-catalog.js', src);
}

const data = loadCards();
for (const batchFile of process.argv.slice(2)) applyBatch(data, JSON.parse(fs.readFileSync(batchFile, 'utf8')));
syncCatalog(data);
Object.assign(topicLabels, JSON.parse(read('content-catalog.js').match(/"topics":(\{[^}]*\})/)[1]));
const problems = derive(data);
saveCards(data);
const items = syncSearch(data);
syncDirectory(data, items);
const inline = syncInlineCards(data);
const formatted = data.knowledgeCardRecords.filter(r => r.definition).length;
console.log('cards:', data.knowledgeCardRecords.length, '| six-part format:', formatted, '| redirects:', Object.keys(data.knowledgeCardRedirects).length);
console.log('in-text cards updated in:', inline.join(' ') || '(none)');
if (problems.length) { console.log('format problems:\n  ' + problems.join('\n  ')); process.exitCode = 1; }
