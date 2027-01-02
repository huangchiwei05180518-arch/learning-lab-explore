(() => {
  const graph = document.querySelector('[data-quantum-graph]');
  if (!graph) return;

  const {start, concepts, resources, relations, prerequisites = {}} = quantumGraph;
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
  openDetail.addEventListener('click', () => showDetail(openDetail, true));
  closeDetail.addEventListener('click', hideDetail);
  graph.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !event.defaultPrevented && !detail.hidden) {
      event.preventDefault();
      hideDetail();
    }
  });
  const summary = graph.querySelector('[data-graph-summary]');
  const figure = graph.querySelector('[data-graph-concept-diagram]');
  const goal = graph.querySelector('[data-graph-goal]');
  const next = graph.querySelector('[data-graph-next]');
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
  const reading = graph.querySelector('[data-graph-reading]');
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

  // Only existing graph reading edges may carry the originating concept.
  const quantumReadingReturns = {
    amplitude: ['quantum-probability-amplitude.html','quantum-double-slit.html#amplitudes'],
    phase: ['quantum-probability-amplitude.html#phase','quantum-double-slit.html#amplitudes'],
    measurement: ['quantum-double-slit.html#path-markers'],
    'born-rule': ['quantum-probability-amplitude.html#add-then-square']
  };
  function withConcept(href, id) {
    const destination = new URL(href, location.href);
    if (destination.origin === location.origin && destination.hash === '#experiment' && id !== start) {
      destination.searchParams.set('concept', id);
    }
    const allowed = Object.hasOwn(quantumReadingReturns, id) ? quantumReadingReturns[id] : [];
    const root = '/learning-lab-explore/';
    if (destination.origin === location.origin && !destination.username && !destination.password &&
        allowed.some(raw => root + raw === destination.pathname + destination.hash)) {
      destination.searchParams.set('graphConcept', id);
      if (location.pathname === root + 'quantum-interference.html') destination.searchParams.set('graphReader','legacy');
      // Reuse only the existing same-site search result that opened this node.
      const raw = new URL(location.href).searchParams.get('searchReturn');
      if (raw && raw.length <= 2000) try {
        const search = new URL(raw, location.href);
        if (search.origin === location.origin && !search.username && !search.password &&
            /^\/learning-lab-explore\/articles(?:\.html)?$/.test(search.pathname) &&
            search.hash === '#found-concept-quantum-' + id) {
          destination.searchParams.set('searchReturn', search.pathname + search.search + search.hash);
        }
      } catch {}
    }
    return destination.href;
  }

  function renderResources(section, ids, id) {
    section.hidden = !ids?.length;
    section.querySelector('ul').replaceChildren(...(ids ?? []).map(key => {
      const resource = resources[key];
      const item = document.createElement('li');
      item.append(makeLink(resource.title, withConcept(resource.href, id)));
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
    summary.textContent = concept.summary;
    if(figure){
      const art = conceptDiagramData[conceptGraphDiagramIds[id] || 'quantum-'+id];
      const image=figure.querySelector('img');
      figure.hidden=!art;
      if(art){image.src=art.src; image.alt=art.alt; figure.querySelector('figcaption').textContent=art.credit;}
    }
    goal.hidden = !concept.goal;
    if (page) {
      // Each concept has its own page (tools/build-concept-pages.py); the two maths concepts keep their general names.
      // 觀念卡在原地打開（concept-card.js）；沒有載入時連到觀念路線並打開同一張卡。
      const card = {'probability-density':'math-probability-density','expectation-value':'math-expectation-value'}[id] || `quantum-${id}`;
      const pageLink = page.querySelector('a');
      pageLink.href = `series-quantum.html?concept=${card}#route-${card}`;
      pageLink.dataset.conceptCard = card;
      pageLink.textContent = `打開「${concept.title}」觀念卡`;
      page.hidden = false;
    }
    goal.querySelector('span').textContent = concept.goal ?? '';
    const links = trace.get(id);
    const suggested = links.find(link => link.id === concept.next);
    next.hidden = !suggested;
    if (suggested) {
      const link = next.querySelector('a');
      link.href = hashPrefix + suggested.id;
      link.textContent = concepts[suggested.id].title;
    }
    const requirements=prerequisites[id]??{};
    prereq.querySelector('ul').replaceChildren(...Object.entries(requirements).map(([target,reason])=>
      makeNeighbor(concepts[target].title,hashPrefix+target,reason)));
    prereq.hidden=!Object.keys(requirements).length;
    const choices = links.filter(link => link !== suggested && !Object.hasOwn(requirements,link.id)).map(({id: target, reason}) =>
      makeNeighbor(concepts[target].title, hashPrefix + target, reason));
    const demos = (concept.experiments ?? []).map(key => {
      const resource = resources[key];
      return makeNeighbor(resource.title, withConcept(resource.href, id), resource.summary, 'experiment');
    });
    const visible = choices.slice(0, Math.max(1, 4 - demos.length)).concat(demos.slice(0, 3));
    const overflow = choices.slice(Math.max(1, 4 - demos.length)).concat(demos.slice(3));
    relatedTitle.hidden = !visible.length;
    relatedTitle.textContent = demos.length ? '延伸概念與實驗' : '延伸概念';
    const extraList = extra.querySelector('ul');
    neighbors.replaceChildren(...visible);
    neighbors.style.setProperty('--neighbor-count', visible.length);
    extraList.replaceChildren(...overflow);
    extra.hidden = !overflow.length;
    extra.open = false;
    renderResources(reading, concept.reading, id);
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
    const link = event.target.closest('a');
    const hash = link?.getAttribute('href');
    if (!hash?.startsWith(hashPrefix) || !trace.has(hash.slice(hashPrefix.length))) return;

    event.preventDefault();
    if (trailList.contains(link)) trail.open = false;
    // Keep shareable concept URLs and history without scrolling to the fragment.
    if (location.hash !== hash) history.pushState(null, '', hash);
    render(true);
    showDetail(link, event.detail === 0 || detail.contains(link));
  });
  showFirstVisit();
  render();
  window.addEventListener('hashchange', () => render());
  if (location.hash.startsWith(hashPrefix)) showDetail();
})();
