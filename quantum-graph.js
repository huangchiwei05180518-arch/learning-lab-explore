(() => {
  const graph = document.querySelector('[data-quantum-graph]');
  if (!graph) return;

  // 觀念的名稱與內容只在 data/concept-pages.json（觀念卡）；這裡只有觀念之間的關係。
  const {start, concepts, relations, prerequisites = {}} = quantumGraph;
  const hashPrefix = '#concept-';
  const trace = new Map(Object.keys(concepts).map(id => [id, []]));
  for (const {from, to, forward, reverse} of relations) {
    trace.get(from).push({id: to, reason: forward});
    trace.get(to).push({id: from, reason: reverse});
  }

  const prereq = graph.querySelector('[data-graph-prerequisites]');
  const heading = graph.querySelector('[data-graph-title]');
  const detail = graph.querySelector('[data-concept-panel]');
  const placeholder = graph.querySelector('[data-concept-placeholder]');
  const openDetail = graph.querySelector('[data-graph-open]');
  const closeDetail = graph.querySelector('[data-graph-close]');
  let returnFocus;
  function showDetail(opener, focusHeading = false) {
    if (opener && !detail.contains(opener)) returnFocus = opener;
    detail.hidden = false;
    placeholder.hidden = true;
    openDetail.setAttribute('aria-expanded', 'true');
    if (focusHeading) heading.focus({preventScroll:true});
  }
  function hideDetail() {
    detail.hidden = true;
    placeholder.hidden = false;
    openDetail.setAttribute('aria-expanded', 'false');
    (returnFocus?.isConnected && !detail.contains(returnFocus) ? returnFocus : openDetail)
      .focus({preventScroll:true});
  }
  detail.hidden = true;
  placeholder.hidden = false;
  graph.classList.add('ql-panel-ready');
  openDetail.hidden = closeDetail.hidden = false;
  openDetail.addEventListener('click', () => {
    if (active && cardReady()) openConcept(active, openDetail); else showDetail(openDetail, true);
  });
  closeDetail.addEventListener('click', hideDetail);
  graph.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !event.defaultPrevented && !detail.hidden) {
      event.preventDefault();
      hideDetail();
    }
  });
  const page = graph.querySelector('[data-graph-page]');
  const relatedTitle = graph.querySelector('#graph-related-title');
  const neighbors = graph.querySelector('[data-graph-neighbors]');
  const extra = graph.querySelector('[data-graph-extra]');
  const trail = graph.querySelector('[data-graph-trail]');
  const trailSummary = trail.querySelector('summary');
  const trailList = trail.querySelector('ol');
  const previousStop = graph.querySelector('[data-graph-previous]');
  const find = graph.querySelector('[data-graph-find]');
  const search = graph.querySelector('#find-quantum-concept');
  const query = search.querySelector('[data-graph-query]');
  const searchStatus = search.querySelector('[data-graph-search-status]');
  const results = search.querySelector('[data-graph-results]');
  const experiment = document.getElementById('experiment');
  const returnLink = experiment?.querySelector('[data-return-concept]');
  const updateMindMap = createQuantumMindMap(graph, concepts, relations, hashPrefix, prerequisites);
  const trailKey = 'quantum-graph-trail';
  let path = [];
  let active;

  function makeLink(title, href) {
    const link = document.createElement('a');
    link.textContent = title;
    link.href = href;
    return link;
  }

  function showFirstVisit() {
    const storageKey = 'quantum-graph-intro-seen';
    try {
      if (localStorage.getItem(storageKey)) return;
    } catch {
      return;
    }

    const tutorial = document.createElement('aside');
    tutorial.className = 'ql-first-visit';
    tutorial.setAttribute('aria-label', '知識圖快速教學');
    tutorial.innerHTML = `
      <p><strong>第一次來？</strong> 點觀念，旁邊就會打開說明；整張知識圖不會縮小。</p>
      <div class="ql-first-visit-actions">
        <a href="quantum.html#experiment">從雙縫實驗開始</a>
        <button type="button">知道了</button>
      </div>
    `;
    const experimentLink = tutorial.querySelector('a');
    if (experiment) experimentLink.href = '#experiment';

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= 0.5) remember();
    }, {threshold: 0.5});

    function remember() {
      observer.disconnect();
      try {
        localStorage.setItem(storageKey, '1');
      } catch {
        // The visitor can still dismiss this copy when storage is unavailable.
      }
    }

    experimentLink.addEventListener('click', () => {
      remember();
      tutorial.hidden = true;
    });
    tutorial.querySelector('button').addEventListener('click', () => {
      remember();
      tutorial.remove();
      find.focus({preventScroll: true});
    });
    graph.prepend(tutorial);
    observer.observe(tutorial);
  }

  function normalize(text) {
    return text.normalize('NFKD').toLowerCase().replace(/[\s\p{P}\p{M}]+/gu, '');
  }

  const searchIndex = Object.entries(concepts).map(([id, {title, aliases = []}]) =>
    ({id, title, name: normalize(title), keywords: [id, ...aliases].map(normalize)}));
  const resultLimit = 20;

  function renderSearch() {
    const term = normalize(query.value);
    const matches = term ? searchIndex.filter(({name, keywords}) =>
      name.includes(term) || keywords.some(keyword => keyword.includes(term))) : [];
    const score = ({name, keywords}) => name === term || keywords.includes(term) ? 0
      : name.startsWith(term) ? 1 : name.includes(term) ? 2 : keywords.some(keyword => keyword.startsWith(term)) ? 3 : 4;
    matches.sort((first, second) => score(first) - score(second));

    results.replaceChildren(...matches.slice(0, resultLimit).map(({id, title}) => {
      const item = document.createElement('li');
      item.append(makeLink(title, hashPrefix + id));
      return item;
    }));
    const total = matches.length;
    searchStatus.textContent = term ? (total ? '找到 ' + total + ' 個觀念' : '沒有符合的觀念。')
      : '';
    if (total > resultLimit) searchStatus.textContent += '。顯示前 ' + resultLimit + ' 個。';
  }

  function setSearchOpen(open) {
    search.hidden = !open;
    find.setAttribute('aria-expanded', String(open));
    if (open) query.focus();
  }

  function validTrail(candidate, id) {
    return Array.isArray(candidate) && candidate.at(-1) === id &&
      candidate.every(step => trace.has(step));
  }

  function renderTrail(id) {
    const previous = path;
    const saved = history.state?.quantumTrail;
    if (validTrail(saved, id)) {
      path = saved;
    } else {
      let resumed;
      if (!path.length) {
        try {
          resumed = JSON.parse(sessionStorage.getItem(trailKey));
        } catch {
          // A shared link still works when session storage is unavailable.
        }
      }
      const earlier = path.indexOf(id);
      if (earlier >= 0) path = path.slice(0, earlier + 1);
      else path = validTrail(resumed, id) ? resumed : [...path, id];
      history.replaceState({...history.state, quantumTrail: path}, '');
    }
    try {
      sessionStorage.setItem(trailKey, JSON.stringify(path));
    } catch {
      // Browser history still preserves each entry's path.
    }
    if (previous.length === path.length && previous.every((step, index) => step === path[index])) return;

    const prior = path.at(-2);
    previousStop.hidden = !prior;
    if (prior) {
      previousStop.href = hashPrefix + prior;
      previousStop.setAttribute('aria-label', '上一站 ' + concepts[prior].title);
    }
    trail.hidden = path.length < 2;
    trailSummary.textContent = '探索足跡（' + path.length + ' 站）';
    trailList.replaceChildren(...path.map((step, index) => {
      const item = document.createElement('li');
      if (index === path.length - 1) {
        item.textContent = concepts[step].title;
        item.setAttribute('aria-current', 'location');
      } else {
        item.append(makeLink(concepts[step].title, hashPrefix + step));
      }
      return item;
    }));
  }

  function makeNeighbor(title, href, reason, kind) {
    const item = document.createElement('li');
    const link = makeLink(title, href);
    const note = document.createElement('small');
    note.textContent = reason;
    if (kind) link.dataset.kind = kind;
    link.append(note);
    item.append(link);
    return item;
  }

  function syncExperiment(id) {
    if (!experiment) return;
    if (location.hash !== '#experiment') {
      experiment.hidden = true;
      return;
    }
    if (!returnLink.hasAttribute('data-experiment-origin')) {
      returnLink.href = 'quantum-interference.html' + hashPrefix + id;
      returnLink.textContent = '回到' + concepts[id].title;
    }
    if (!experiment.hidden) return;
    experiment.hidden = false;
    experiment.focus({preventScroll: true});
    experiment.scrollIntoView({block: 'start', inline: 'nearest', behavior: 'instant'});
  }

  function hashId() {
    return location.hash.startsWith(hashPrefix) ? location.hash.slice(hashPrefix.length) : '';
  }

  function render(focusLocal = false) {
    const hashId = location.hash.startsWith(hashPrefix) ? location.hash.slice(hashPrefix.length) : '';
    const carried = new URLSearchParams(location.search).get('concept');
    const saved = history.state?.quantumTrail;
    const currentStep = Array.isArray(saved) ? saved.at(-1) : null;
    const id = [hashId, currentStep, carried, active].find(key => trace.has(key)) ?? start;
    renderTrail(id);
    const navigated = focusLocal || Boolean(active && id !== active &&
      (trace.has(hashId) || !location.hash || location.hash === '#route-double-slit'));
    if (navigated && !search.hidden) {
      setSearchOpen(false);
      query.value = '';
      renderSearch();
    }
    updateMindMap(id, path, navigated, trace.get(id).map(neighbor => neighbor.id), focusLocal);
    if (id !== active) renderConcept(id);
    syncExperiment(id);
  }

  function renderConcept(id) {
    active = id;

    const concept = concepts[id];
    heading.id = 'graph-concept-detail';
    heading.textContent = concept.title;
    if (page) {
      // 點觀念時在原地打開觀念卡（concept-card.js）；沒有載入時連到觀念路線並打開同一張卡。
      const pageLink = page.querySelector('a');
      pageLink.href = `series-quantum.html?concept=${concept.card}#route-${concept.card}`;
      pageLink.dataset.conceptCard = concept.card;
      pageLink.textContent = `打開「${concept.title}」觀念卡`;
      page.hidden = false;
    }
    const links = trace.get(id);
    const requirements=prerequisites[id]??{};
    prereq.querySelector('ul').replaceChildren(...Object.entries(requirements).map(([target,reason])=>
      makeNeighbor(concepts[target].title,hashPrefix+target,reason)));
    prereq.hidden=!Object.keys(requirements).length;
    const choices = links.filter(link => !Object.hasOwn(requirements,link.id)).map(({id: target, reason}) =>
      makeNeighbor(concepts[target].title, hashPrefix + target, reason));
    const visible = choices.slice(0, 4);
    const overflow = choices.slice(4);
    relatedTitle.hidden = !visible.length;
    relatedTitle.textContent = '延伸概念';
    const extraList = extra.querySelector('ul');
    neighbors.replaceChildren(...visible);
    neighbors.style.setProperty('--neighbor-count', visible.length);
    extraList.replaceChildren(...overflow);
    extra.hidden = !overflow.length;
    extra.open = false;
  }

  // 在知識圖上點觀念，直接在原地打開它的觀念卡；觀念卡沒有載入時才打開旁邊的說明欄。
  // 觀念卡浮在知識圖一側（concept-card.js 的 side 模式），知識圖保持全寬；
  // 卡片蓋住目前觀念時，把知識圖往左移到看得見的地方。
  const viewport = graph.querySelector('[data-map-viewport]');
  const mapSize = viewport?.querySelector('.ql-mind-size');
  const cardToGraph = new Map(Object.entries(concepts).map(([id, c]) => [c.card, id]));
  const cardReady = () => Boolean(window.ConceptCard);
  // 這支程式是 defer 載入、在 concept-card.js 之前執行（此時 readyState 已是 interactive），
  // 所以等 DOMContentLoaded（所有 defer 程式跑完）再找觀念卡。
  const afterScripts = fn => document.readyState === 'complete' ? fn() : addEventListener('DOMContentLoaded', fn, {once: true});
  function unpan() { if (mapSize) mapSize.style.transform = ''; }
  function pan() {
    const sheet = document.querySelector('.cc-dialog.cc-side[open]');
    const node = viewport?.querySelector('[aria-current="location"]');
    if (!sheet || !node || !mapSize) return;
    mapSize.style.transition = 'none';
    unpan();
    const box = node.getBoundingClientRect(), card = sheet.getBoundingClientRect(), view = viewport.getBoundingClientRect();
    if (matchMedia('(max-width: 640px)').matches) {
      // 手機：卡片在下半部，讓目前觀念停在上半部。
      viewport.scrollLeft += box.left + box.width / 2 - (view.left + view.width / 2);
      const room = card.top - 12;
      if (box.bottom > room || box.top < 8) window.scrollBy({top: box.top - Math.max(8, (room - box.height) / 2), behavior: 'smooth'});
    } else {
      // 桌機：目前觀念和它的先備觀念盡量都留在卡片左邊。
      let right = box.right, left = box.left;
      for (const other of viewport.querySelectorAll('.is-direct-prereq')) {
        const r = other.getBoundingClientRect(); right = Math.max(right, r.right); left = Math.min(left, r.left);
      }
      const limit = card.left - 24;
      let dx = right > limit ? right - limit : 0;
      if (left - dx < view.left + 8) dx = Math.max(0, Math.min(box.right - limit, box.left - view.left - 8));
      requestAnimationFrame(() => {
        mapSize.style.transition = 'transform .25s ease';
        if (dx > 0) mapSize.style.transform = `translateX(${-Math.round(dx)}px)`;
      });
      if (box.top < 0 || box.bottom > innerHeight) node.scrollIntoView({block: 'center', behavior: 'smooth'});
    }
  }
  const sideCard = {
    side: true,
    onOpen: () => pan(),
    onClose: unpan,
    navigate(card, from) {
      const id = cardToGraph.get(card);
      if (!trace.has(id)) return window.ConceptCard.open(card, from, sideCard);
      if (location.hash !== hashPrefix + id) history.pushState(null, '', hashPrefix + id);
      render(true);
      openConcept(id, from);
    }
  };
  function openConcept(id, opener, focusHeading) {
    const card = concepts[id]?.card;
    if (card && window.ConceptCard?.has(card)) return window.ConceptCard.open(card, opener, sideCard);
    showDetail(opener, focusHeading);
  }

  find.addEventListener('click', () => setSearchOpen(search.hidden));
  query.addEventListener('input', renderSearch);
  search.addEventListener('submit', event => {
    event.preventDefault();
    results.querySelector('a')?.click();
  });
  search.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !event.isComposing) {
      event.preventDefault();
      setSearchOpen(false);
      find.focus();
    }
  });
  graph.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    // 點知識圖的空白處，收起觀念卡。
    if (viewport?.contains(event.target) && !event.target.closest('a,button') && window.ConceptCard?.isOpen()) {
      window.ConceptCard.close();
      return;
    }
    const link = event.target.closest('a');
    const hash = link?.getAttribute('href');
    if (!hash?.startsWith(hashPrefix) || !trace.has(hash.slice(hashPrefix.length))) return;

    event.preventDefault();
    if (trailList.contains(link)) trail.open = false;
    // Keep shareable concept URLs and history without scrolling to the fragment.
    if (location.hash !== hash) history.pushState(null, '', hash);
    render(true);
    openConcept(hashId(), link, event.detail === 0 || detail.contains(link));
  });
  showFirstVisit();
  render();
  window.addEventListener('hashchange', () => {
    render();
    const id = hashId();
    if (trace.has(id) && window.ConceptCard?.isOpen()) openConcept(id);
  });
  addEventListener('resize', () => { if (window.ConceptCard?.isOpen()) pan(); });
  const markCardMode = () => { if (cardReady()) graph.classList.add('ql-card-mode'); };
  afterScripts(markCardMode);
  // concept-card.js 在這支程式之後載入，所以等整頁的程式都跑完再打開。
  if (location.hash.startsWith(hashPrefix)) {
    const arrive = () => { const id = hashId(); if (trace.has(id)) openConcept(id); else showDetail(); };
    afterScripts(arrive);
  }
})();
