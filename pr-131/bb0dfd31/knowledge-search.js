(() => {
  const fold = value => String(value ?? '').normalize('NFKC').toLowerCase().replaceAll('臺', '台');
  const normalize = value => fold(value)
    .replace(/[\p{P}\p{S}]+/gu, ' ').replace(/\s+/g, ' ').trim();
  const compact = value => normalize(value).replace(/\s/g, '');
  const matchesType = (item, type) => type === 'all' || item.type === type ||
    (type === 'interactive' && ['scene','experiment'].includes(item.type));
  const aliasPriority = {series:2, card:1};
  const queryWords = query => normalize(query).split(' ').filter(Boolean);
  const containsWords = (text, words) => {
    const normalized = compact(text);
    return words.every(word => normalized.includes(word));
  };

  function rank(item, q) {
    const search = compact(q);
    const name = compact(item.name);
    const aliases = [...item.aliases,...(item.observations || [])].map(compact);
    if (!search) return 5;
    if (name === search) return 0;
    if (aliases.includes(search)) return 1;
    if (name.includes(search)) return 2;
    if (aliases.some(alias => alias.includes(search))) return 3;
    const content = [item.name, ...item.aliases, ...(item.observations || []), item.summary, item.detail, item.topic, ...(item.sections || []).map(section => section.title + " " + section.text)].map(compact).join(' ');
    return normalize(q).split(' ').every(word => content.includes(word)) ? 4 : Infinity;
  }

  function match(items, query, type) {
    const seen = new Set();
    const key = item => item.id || item.href.split(/[?#]/)[0];
    const words = queryWords(query);
    return items
      .filter(item => matchesType(item,type))
      .map((item, index) => {
        const score = rank(item, query);
        return {item, index, score, specificity: score === 4 ? contentSpecificity(item, words) : 0};
      })
      .filter(entry => Number.isFinite(entry.score))
      .sort((a,b) => a.score - b.score || a.specificity - b.specificity ||
        (a.score === 1 ? (aliasPriority[b.item.type] ?? 0) - (aliasPriority[a.item.type] ?? 0) : 0) || a.index - b.index)
      .map(entry => entry.item)
      .filter(item => {
        const id = item.type + ':' + key(item);
        if (seen.has(id)) return false;
        seen.add(id);
        return true;
      });
  }

  function contentSpecificity(item, words) {
    const lessons = (item.sections || []).filter(section => !section.references);
    if (lessons.some(section => containsWords(section.title, words))) return 0;
    if (containsWords(item.summary, words)) return 1;
    if (containsWords(item.detail, words) ||
      lessons.some(section => containsWords(section.title + ' ' + section.text, words))) return 2;
    return 3;
  }

  function broaderMatch(items, query, type, topic) {
    const attempts = [];
    if (type !== 'all') attempts.push({ type:'all', topic });
    if (topic) attempts.push({ type, topic:'' });
    if (type !== 'all' && topic) attempts.push({ type:'all', topic:'' });
    if (!attempts.length) return null;
    const results = match(items,query,'all');
    for (const filters of attempts) {
      const count = results.filter(item => matchesType(item,filters.type) &&
        (!filters.topic || item.topic === filters.topic)).length;
      if (count) return { ...filters, count };
    }
    return null;
  }

  function oneEdit(a, b) {
    if (Math.abs(a.length-b.length) > 1) return false;
    const [short, long] = a.length <= b.length ? [a,b] : [b,a];
    let i = 0;
    while (i < short.length && short[i] === long[i]) i++;
    return short.length === long.length
      ? i < short.length && short.slice(i+1) === long.slice(i+1)
      : short.slice(i) === long.slice(i+1);
  }

  function suggestTerms(items, query, type = 'all') {
    const input = compact(query);
    if (!input) return [];
    const words = normalize(query).split(' ');
    const candidates = new Map();
    for (const item of items) {
      if (!matchesType(item,type)) continue;
      for (const term of [item.name,...item.aliases,...(item.observations || [])]) {
        const key = compact(term);
        if (key.length < 2 || key.length > 16 || key === input || candidates.has(key)) continue;
        const embedded = /\p{Script=Han}/u.test(key) ? input.includes(key) : words.includes(key);
        const close = input.length >= 3 && input.length <= 12 && key.length >= 3 && oneEdit(input,key);
        if (embedded || close) candidates.set(key,{ term, score:embedded ? key.length+16 : 1 });
      }
    }
    return [...candidates.values()].sort((a,b)=>b.score-a.score).slice(0,3).map(({term})=>term);
  }

  function sectionHit(item, query) {
    const words = queryWords(query);
    if (!words.length) return null;
    const sections = item.sections || [];
    const lessons = sections.filter(section => !section.references);
    const titles = lessons.filter(section => containsWords(section.title, words));
    const bodies = lessons.filter(section => containsWords(section.title + ' ' + section.text, words));
    return titles.find(section => section.expanded) || titles[0] ||
      bodies.find(section => !section.expanded) || bodies[0] ||
      sections.find(section => section.references && containsWords(section.title + ' ' + section.text, words)) || null;
  }

  function highlightRanges(text, query) {
    const terms = queryWords(query);
    if (!text || !terms.length) return [];
    const offsets = [];
    let normalized = '';
    let position = 0;
    for (const character of text) {
      const folded = fold(character);
      normalized += folded;
      for (let i = 0; i < folded.length; i++) offsets.push(position);
      position += character.length;
    }
    offsets.push(position);
    const pattern = terms.sort((a,b) => b.length - a.length).join('|');
    const ranges = [];
    for (const match of normalized.matchAll(new RegExp(pattern, 'gu'))) {
      const start = offsets[match.index];
      const end = offsets[match.index + match[0].length];
      if (end > start && start >= (ranges.at(-1)?.end ?? 0)) ranges.push({start,end});
    }
    return ranges;
  }

  function snippet(text, query, length = 180) {
    const plain = String(text || '').replace(/\s+/g, ' ').trim();
    const hit = highlightRanges(plain, query)[0];
    const start = Math.max(0, (hit?.start ?? 0) - Math.min(36, Math.floor(length / 3)));
    return (start ? '…' : '') + plain.slice(start, start + length) + (start + length < plain.length ? '…' : '');
  }

  const core={normalize,compact,rank,match,sectionHit,snippet,highlightRanges,broaderMatch,suggestTerms};
  if(typeof module==='object'&&module.exports)module.exports=core;
  if(typeof window!=='undefined')window.LabSearchCore=core;
})();
