/* Return to a search result, an article position, or an observation card. */
(() => {
  const leaf = url => url.pathname.split('/').filter(Boolean).pop()?.replace(/\.html$/,'');
  const {articles, destinations, series = {}} = labContentRoutes;
  const routes = new Map(Object.entries(articles).flatMap(([id, reader]) =>
    [id, reader].map(file => [file.replace(/\.html$/, ''), id])));
  function resumeKey(url){const u=new URL(url);u.searchParams.delete('resume');return 'article-card-position:'+u.pathname+u.search+u.hash}
  const current = new URL(location.href);
  const citySource=current.searchParams.get('from')==='city-double-slit' &&
    ['quantum-double-slit','quantum-probability-amplitude'].includes(leaf(current));
  let cityVisited=false;
  if(citySource){try{cityVisited=!!sessionStorage.getItem('city-double-slit-article-v1');}catch{}}
  if(cityVisited){
    const context=document.querySelector('[data-article-context]');
    if(context){
      const link=document.createElement('a');
      link.href='knowledge-city.html?return=double-slit#city-lab';
      link.textContent='回到剛才的雙縫實驗';
      link.className='city-lab-return';
      context.after(link);
    }
  }
  const termCards = typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal &&
    typeof knowledgeCardRecords !== 'undefined' ? new Map(knowledgeCardRecords.map(card=>[card.id,card])) : new Map();
  const termId = link => new URL(link.href,location.href).hash.slice(1);
  let termDialog, termOpener, termBody;
  const profile = leaf(current) === 'ecology-profile' && document.querySelector('main[data-profile-card-links]');
  if (profile) {
    profile.addEventListener('click',event=>interceptTermLink(event,'a[data-profile-card]'));
    const sceneId = current.searchParams.get('scene');
    const scene = Object.values(destinations).find(item => item.type === 'scene' && item.id === sceneId);
    if (scene) addDestinationSearch(scene);
    const guide = destinations['ecology-profile.html'];
    if (guide) addDestinationSearch(guide);
    const locate = current.searchParams.get('locate');
    if (typeof ecologyCardLocations !== 'undefined') {
      const target = searchDestination(current.searchParams.get('searchReturn'), hash =>
        Object.entries(ecologyCardLocations).some(([card, locations]) => locations.some(({id, scene}) =>
          hash === '#found-card-' + card + '-at-' + id &&
          (!locate || (id === locate && scene === sceneId)))));
      showSearchReturn(target, true);
    }
    return;
  }
  function searchDestination(raw, acceptFragment) {
    if (!raw) return null;
    try {
      const target = new URL(raw, location.origin + '/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/');
      if (target.origin !== location.origin || target.username || target.password ||
          !/^\/huangchiwei05180518-arch\/learning-lab-explore\/pr-preview\/pr-131\/bb0dfd31\/articles(?:\.html)?$/.test(target.pathname) || !acceptFragment(target.hash)) return null;
      for (const key of [...target.searchParams.keys()]) {
        if (!['q','content','topic','view','shown'].includes(key) &&
            !(key === 'series' && target.searchParams.get('content') === 'article' &&
              Object.hasOwn(series, 'series-' + target.searchParams.get(key))) &&
            !(key === 'reading' && target.searchParams.get('content') === 'article' &&
              ['in-progress','finished'].includes(target.searchParams.get(key))) &&
            !(key === 'kind' && target.searchParams.get(key) === 'organism') && key !== 'habitat') target.searchParams.delete(key);
      }
      if (target.searchParams.has('habitat')) {
        const habitat = target.searchParams.get('habitat');
        const isOrganismSearch = target.searchParams.get('content') === 'card' &&
          target.searchParams.get('topic') === 'ecology' && target.searchParams.get('kind') === 'organism';
        if (!isOrganismSearch || !Object.values(labContentRoutes.scenes ?? {}).some(scene =>
          scene.profile && scene.id === habitat && scene.points.length)) target.searchParams.delete('habitat');
      }
      return target;
    } catch { return null; }
  }
  function solarOrigin(raw) {
    if (!raw) return null;
    try {
      const target = new URL(raw, location.origin + '/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/');
      if (target.origin === location.origin && !target.username && !target.password &&
          /^\/huangchiwei05180518-arch\/learning-lab-explore\/pr-preview\/pr-131\/bb0dfd31\/galaxy(?:\.html)?$/.test(target.pathname) &&
          /^#solar-[a-z0-9-]{1,32}$/.test(target.hash)) return target;
    } catch {}
    return null;
  }
  const recommendationHash = id => '#recommend-' + id.replace(/\.html$/, '');
  const seriesCardHash = id => '#series-read-' + id.replace(/\.html$/, '');
  const internalPath = url => url.pathname + url.search + url.hash;
  function withoutLanding(url) {
    for (const key of ['readingReturn','resume','expand']) url.searchParams.delete(key);
    return url;
  }
  function readingOrigin(raw, destination) {
    if (!raw || raw.length > 2000) return null;
    try {
      const target = new URL(raw, location.origin + '/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/');
      const from = routes.get(leaf(target));
      if (target.origin !== location.origin || target.username || target.password ||
          !/^\/huangchiwei05180518-arch\/learning-lab-explore\/pr-preview\/pr-131\/bb0dfd31\/[a-z0-9-]+(?:\.html)?$/.test(target.pathname) || !from || from === destination ||
          target.hash !== recommendationHash(destination)) return null;
      return withoutLanding(target);
    } catch { return null; }
  }
  function seriesOrigin(raw, destination) {
    if (!raw || raw.length > 2000) return null;
    try {
      const target = new URL(raw, location.origin + '/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/');
      const slug = leaf(target);
      if (target.origin !== location.origin || target.username || target.password ||
          !/^\/huangchiwei05180518-arch\/learning-lab-explore\/pr-preview\/pr-131\/bb0dfd31\/series-[a-z0-9-]+(?:\.html)?$/.test(target.pathname) || !Object.hasOwn(series, slug) ||
          target.hash !== seriesCardHash(destination)) return null;
      const member = document.querySelector('.article-classification a[href^="series-"]');
      if (!member || leaf(new URL(member.href, current)) !== slug) return null;
      return {target, name:series[slug].name};
    } catch { return null; }
  }
  function addReturnTrail(target, label, forArticle = false) {
    const link = document.createElement('a');
    link.href = target.href;
    link.textContent = label;
    const context = forArticle && document.querySelector('[data-article-context]');
    if (context) {
      context.replaceChildren(link);
      return;
    }
    link.className = 'return-to-article';
    const trail = document.createElement('div');
    trail.className = forArticle ? 'article-return-trail article-search-trail' : 'article-return-trail';
    trail.append(link);
    document.querySelector('main')?.prepend(trail);
  }
  function addDestinationSearch({type,id}) {
    const fragment = '#found-' + type + '-' + id;
    const target = searchDestination(current.searchParams.get('searchReturn'), hash => hash === fragment);
    showSearchReturn(target, profile || ['guide', 'concept', 'series'].includes(type));
  }
  function showSearchReturn(target, useSearchLink) {
    const header = document.querySelector('body > header');
    if (!target || !header) return;
    const existing = useSearchLink ? header.querySelector('a[href="articles.html"]') : null;
    const link = existing || document.createElement('a');
    if (!existing) link.className = 'scene-search-return';
    link.href = target.href;
    link.textContent = '回到剛才的搜尋結果';
    if (!existing) header.append(link);
  }
  function addExperimentReturn() {
    const link = document.querySelector('[data-experiment-return]');
    if (!link) return;
    const experiment = Object.entries(destinations).find(([route, record]) => {
      if (record.type !== 'experiment') return false;
      const url = new URL(route, location.origin + '/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/');
      const focused=leaf(url);
      const legacy=leaf(current);
      const sameFocusedExperiment=(legacy==='moon-phase'||legacy==='radio')&&focused===legacy+'-experiment';
      return (focused===legacy||sameFocusedExperiment) && url.hash === current.hash;
    })?.[1];
    if (!experiment) return;
    const raw = current.searchParams.get('returnTo');
    let target = searchDestination(raw, hash => hash === '#found-experiment-' + experiment.id);
    let label = '回到剛才的搜尋結果';
    if (!target) {
      target = solarOrigin(raw);
      if (target) label = '回到剛才的天體';
    }
    if (!target && raw) {
      try {
        const source = new URL(raw, location.origin + '/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/');
        const slug = leaf(source);
        if (source.origin === location.origin && !source.username && !source.password && /^\/huangchiwei05180518-arch\/learning-lab-explore\/pr-preview\/pr-131\/bb0dfd31\/[^/]+$/.test(source.pathname)) {
          const collection = Object.hasOwn(series, slug) ? series[slug] : null;
          if (source.hash === '#series-experiments' && collection?.experiments.includes(experiment.id)) {
            target = source;
            label = '回' + collection.name + '專題';
          } else if (routes.has(slug)) {
            target = source;
            label = '回到剛才的閱讀位置';
          }
        }
      } catch {}
    }
    if (!target) return;
    link.href = target.href;
    link.textContent = label;
    link.setAttribute('data-experiment-origin', '');
  }
  if (leaf(current)==='eco-cards') {
    const article=current.searchParams.get('return');
    const result=current.searchParams.get('returnTo');
    if(article){
      try {
        const target=new URL(article,location.origin + '/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/');
        if(target.origin!==location.origin||target.username||target.password)return;
        if(!routes.has(leaf(target)))return;
        target.searchParams.set('resume','1');
        addReturnTrail(target,'← 回到剛才的文章位置');
      } catch {}
    }else{
      const target=searchDestination(result,hash=>/^#found-card-[a-z0-9-]{1,64}$/.test(hash));
      if(target)addReturnTrail(target,'回到剛才的搜尋結果');
    }
    return;
  }
  const slug=leaf(current);
  if (Object.hasOwn(series, slug)) {
    addDestinationSearch({type:'series', id:series[slug].id});
    const origin = solarOrigin(current.searchParams.get('returnTo'));
    const returnLink = document.querySelector('[data-solar-series-return]');
    if (origin && returnLink) {
      returnLink.href = origin.href;
      returnLink.hidden = false;
    }
    for (const link of document.querySelectorAll('main.reading-series .article-recommendation-link')) {
      const article = new URL(link.href, current);
      const destination = routes.get(leaf(article));
      if (article.origin !== current.origin || !destination) continue;
      if (origin && returnLink) article.searchParams.set('returnTo', internalPath(origin));
      const card = link.closest?.('[data-series-article]');
      if (card?.dataset.seriesArticle === destination && '#' + card.id === seriesCardHash(destination)) {
        const source = new URL(current);
        source.hash = card.id;
        if (internalPath(source).length > 2000) source.search = '';
        article.searchParams.set('seriesReturn', internalPath(source));
      }
      link.href = article.href;
    }
    const activities = new URL(current);
    activities.hash = 'series-experiments';
    for (const link of document.querySelectorAll('[data-series-experiment]')) {
      const experiment = new URL(link.href, current);
      experiment.searchParams.set('returnTo', activities.pathname + activities.search + activities.hash);
      link.href = experiment.href;
    }
    return;
  }
  if (!routes.has(slug)) {
    addExperimentReturn();
    const conceptId = slug === 'quantum' && current.hash.match(/^#concept-([a-z0-9-]+)$/)?.[1];
    if (conceptId && typeof quantumGraph !== 'undefined' && Object.hasOwn(quantumGraph.concepts, conceptId)) {
      addDestinationSearch({type:'concept', id:quantumGraph.concepts[conceptId].card||'quantum-'+conceptId});
    }
    // Match only the three explicitly published guide roots, never arbitrary
    // scene routes or the similarly named series. Keep the existing profile path.
    const guideRoots = {
      '/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/quantum.html': 'quantum',
      '/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/galaxy.html': 'galaxy',
      '/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/human-body.html': 'human-body'
    };
    const guideId = Object.hasOwn(guideRoots,current.pathname) ? guideRoots[current.pathname] : null;
    const publishedGuide = guideId && destinations[current.pathname.split('/').pop()];
    // The new two guide roots only receive a searchReturn, never a place,
    // exhibit, scene, object or other sub-route parameter.
    const rootQuery = guideId === 'quantum' || (
      current.searchParams.getAll('searchReturn').length === 1 &&
      [...current.searchParams.keys()].every(key => key === 'searchReturn'));
    if (guideId && !current.hash && rootQuery &&
        publishedGuide?.type === 'guide' && publishedGuide.id === guideId) {
      const raw = current.searchParams.get('searchReturn');
      const target = raw && raw.length <= 2000 && searchDestination(raw,
        hash => hash === '#found-guide-' + guideId);
      const content = target?.searchParams.getAll('content') || [];
      if (target && content.length <= 1 && (!content.length || ['guide','all'].includes(content[0]))) {
        showSearchReturn(target, true);
        return;
      }
    }
    const file = slug === 'ecosystems' ? 'ecology-profile.html' : slug + '.html';
    const match = Object.entries(destinations).find(([route, destination]) => {
      if (destination.type !== 'guide' && destination.type !== 'scene') return false;
      const url = new URL(route, location.origin + '/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/');
      return url.pathname === '/' + file &&
        [...url.searchParams].every(([key, value]) => current.searchParams.get(key) === value);
    });
    if (match) addDestinationSearch(match[1]);
    return;
  }
  // The original reader's fixed header remains the default for ordinary links.
  // Accept only the six explicitly published local graph reading edges.
  function quantumReadingOrigin() {
    const id = current.searchParams.get('graphConcept');
    const reader = current.searchParams.get('graphReader');
    if (!id || (reader !== null && reader !== 'legacy')) return null;
    const edges = {
      amplitude: ['quantum-probability-amplitude.html','quantum-double-slit.html#amplitudes'],
      phase: ['quantum-probability-amplitude.html#phase','quantum-double-slit.html#amplitudes'],
      measurement: ['quantum-double-slit.html#path-markers'],
      'born-rule': ['quantum-probability-amplitude.html#add-then-square']
    };
    const root = '/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/';
    if (!Object.hasOwn(edges,id) || !edges[id].some(raw => root + raw === current.pathname + current.hash)) return null;
    const target = new URL(root + (reader === 'legacy' ? 'quantum-interference.html' : 'quantum.html'), location.origin);
    target.hash = 'concept-' + id;
    const search = searchDestination(current.searchParams.get('searchReturn'),
      hash => hash === '#found-concept-quantum-' + id);
    if (search && reader !== 'legacy') target.searchParams.set('searchReturn', internalPath(search));
    return target;
  }
  // A canonical search card is not the older eco-cards reader. Only these
  // observed card → article edges may offer the original search card back.
  function canonicalCardSearchOrigin() {
    const edges = {
      roots: ['ecosystem-estuary-story.html', 'concept-1'],
      mudskipper: ['ecosystem-estuary-story.html', 'habitats'],
      'yushan-rhododendron': ['ecosystem-alpine-story.html', 'habitat-2'],
      'alpine-accentor': ['ecosystem-alpine-story.html', 'habitat-2'],
      copepods: ['ecosystem-ocean-story.html', 'habitats']
    };
    const unique = p => [...p.keys()].every(k => p.getAll(k).length === 1);
    const id = current.searchParams.get('fromCard'), raw = current.searchParams.get('searchReturn');
    if (!raw || raw.length > 2048 || !unique(current.searchParams)) return null;
    // Accept the published term → exact labelled figure, never an arbitrary
    // card or a user-supplied target. Keep the older ecology edges separate.
    const word=document.body.classList.contains('field-reading')&&termCards.get(id);
    const topicWord=word?.article&&word.article===article+current.hash&&
      Boolean(document.getElementById(word.id))&&Boolean(document.getElementById(current.hash.slice(1)));
    if (!topicWord && !Object.hasOwn(edges,id)) return null;
    if ([...current.searchParams.keys()].some(k => !['fromCard','searchReturn','resume'].includes(k)) ||
        (current.searchParams.has('resume') && current.searchParams.get('resume') !== '1')) return null;
    const [file,spread] = topicWord?[article,null]:edges[id];
    if (current.pathname !== '/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/' + file) return null;
    // The book's reader may save a real sub-block hash when returning to a term.
    // Reject other chapters and invented block indices instead of clamping them.
    const section = document.querySelector('article [data-spread="' + spread + '"]');
    if (!topicWord && !section) return null;
    const block = current.hash.match(/^#page=([a-z0-9-]+)\.(\d+)$/);
    if (!topicWord && current.hash !== '#page=' + spread && !(spread === 'habitats' && current.hash === '#habitats')) {
      if (!block || block[1] !== spread || !/^[1-9]\d*$/.test(block[2])) return null;
      const blocks = [...section.children].slice(1).filter(n => !n.matches('.field-jump, .article-chapter-switch'));
      if (Number(block[2]) >= blocks.length) return null;
    }
    try {
      const target = new URL(raw,location.origin + '/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/');
      const p = target.searchParams;
      if (target.origin !== location.origin || target.username || target.password ||
          target.pathname !== '/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/articles.html' || target.hash !== '#found-card-' + id ||
          !unique(p) || (p.get('content') !== 'card' && (!topicWord || p.has('content'))) || p.get('card') !== id ||
          [...p.keys()].some(k => !['q','content','topic','kind','habitat','view','shown','card'].includes(k))) return null;
      if (p.has('q') && (!p.get('q').trim() || p.get('q').length > 100 || /[\u0000-\u001f\u007f]/.test(p.get('q')))) return null;
      if (p.has('topic') && p.get('topic') !== (topicWord?word.topic:'ecology')) return null;
      if (topicWord && (p.has('kind') || p.has('habitat'))) return null;
      if (p.has('kind') && (p.get('kind') !== 'organism' || p.get('topic') !== 'ecology' || id === 'roots')) return null;
      if (p.has('habitat') && (p.get('kind') !== 'organism' ||
          !Object.values(labContentRoutes.scenes ?? {}).some(scene => scene.profile && scene.id === p.get('habitat') && scene.points.length))) return null;
      if (p.has('view') && p.get('view') !== 'list') return null;
      if (p.has('shown') && (!/^[1-9]\d{1,2}$/.test(p.get('shown')) || Number(p.get('shown')) <= 12)) return null;
      return target;
    } catch { return null; }
  }
  const article = routes.get(slug);
  const resultHash = '#found-article-' + article;
  const search=searchDestination(current.searchParams.get('searchReturn'),
    hash=>[resultHash,resultHash+'-section',resultHash+'-resume'].includes(hash));
  const cardSearch = canonicalCardSearchOrigin();
  const previous = readingOrigin(current.searchParams.get('readingReturn'), article);
  const collection = seriesOrigin(current.searchParams.get('seriesReturn'), article);
  const graphOrigin = quantumReadingOrigin();
  if(previous)addReturnTrail(previous,'回到上一篇文章',true);
  else if(search)addReturnTrail(search,
    search.searchParams.get('content') === 'article' && !search.searchParams.get('q') ?
      '回到文章列表' : '回到剛才的搜尋結果',true);
  else if(cardSearch)addReturnTrail(cardSearch,document.body.classList.contains('field-reading')?'回到剛才的詞卡':'回到剛才的搜尋結果',true);
  else if(collection) {
    addReturnTrail(collection.target, '回' + collection.name + '專題', true);
    const footer = document.querySelector('#article-more .article-series-all');
    if (footer && leaf(new URL(footer.href, current)) === leaf(collection.target)) footer.href = collection.target.href;
  } else if(graphOrigin) addReturnTrail(graphOrigin,'回到剛才的量子觀念',true);
  else {
    const origin = solarOrigin(current.searchParams.get('returnTo'));
    if (origin) addReturnTrail(origin, '回到剛才的天體', true);
  }
  for (const link of document.querySelectorAll('#article-more a[data-reading-recommendation]')) {
    if (!link.id) continue;
    const target = new URL(link.href, current);
    const destination = routes.get(leaf(target));
    if (target.origin !== current.origin || !destination || destination === article ||
        '#' + link.id !== recommendationHash(destination)) continue;
    const source = withoutLanding(new URL(current));
    source.hash = link.id;
    if (internalPath(source).length > 2000) source.search = '';
    target.searchParams.set('readingReturn', internalPath(source));
    link.href = target.href;
  }
  for (const link of document.querySelectorAll('a[data-article-experiment]')) {
    const section = link.closest('section[id]');
    if (!section) continue;
    const target = new URL(link.href, location.href);
    const source = new URL(current);
    source.hash = section.id;
    source.searchParams.delete('returnTo');
    target.searchParams.set('returnTo', source.pathname + source.search + source.hash);
    link.href = target.href;
  }
  // Only an actual library visit (or that article history entry) supplies a
  // return link. A copied article URL does not inherit a previous reader's search.
  function libraryVisit(here,id,referrer,remembered,read){
    if(!id || !/^[a-z0-9-]{1,64}$/.test(id))return null;
    const base=new URL('eco-cards.html',here);
    const isLibrary=u=>u.origin===base.origin&&!u.username&&!u.password&&
      u.pathname.replace(/\.html$/,'')===base.pathname.replace(/\.html$/,'');
    try{
      const ref=referrer&&new URL(referrer);
      let source=remembered;
      if(!source&&ref&&isLibrary(ref)){try{source=read()}catch{}}
      if(source?.url){
        const u=new URL(source.url);
        if(isLibrary(u)&&u.hash==='#'+id&&source.articleJump?.id===id)return source;
      }
      // New-tab or unavailable storage: restore the known card and the filters
      // visible in the local library referrer without trusting an arbitrary URL.
      if(!ref||!isLibrary(ref))return null;
      for(const k of ['q','topic','kind','open'])if(ref.searchParams.has(k))base.searchParams.set(k,ref.searchParams.get(k));
      base.hash=id;
      return {url:base.href,articleJump:{id}};
    }catch{return null}
  }
  const id=current.searchParams.get('fromCard'), key='ecology-cards-view-v2';
  const source=libraryVisit(current,id,document.referrer,history.state?.libraryOrigin,
    ()=>JSON.parse(sessionStorage.getItem(key)||'null'));
  if(source){
    const back=document.querySelector('body > header [data-article-context] a, body > header [data-moon-return], body > header .back, body > header a[href="articles.html"]');
    if(back){
      const u=new URL(source.url);
      try{history.replaceState({...history.state,libraryOrigin:source},'',location.href)}catch{}
      if(Number.isFinite(source.articleJump?.top)){
        u.searchParams.set('resumeCard','1');
        back.addEventListener('click',()=>{try{sessionStorage.setItem(key,JSON.stringify(source))}catch{}});
      }
      back.href=u.pathname+u.search+u.hash;back.textContent='← 回到剛才的知識卡';
    }
  }
  const stage = document.querySelector('[data-book-stage]'), main = document.querySelector('main');
  const term = 'a[href^="eco-cards.html#"]';
  function textElement(tag,text,className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  function cardLink(text,href) {
    const link = textElement('a',text);
    link.href = href;
    return link;
  }
  function makeTermDialog() {
    termDialog = textElement('dialog',null,'article-term-dialog');
    termDialog.setAttribute('aria-labelledby','article-term-title');
    const dismiss = textElement('button','關閉知識卡','article-term-close');
    dismiss.type = 'button';
    dismiss.autofocus = true;
    dismiss.addEventListener('click',()=>termDialog.close());
    termBody = textElement('div',null,'article-term-body');
    termDialog.append(dismiss,termBody);
    document.body.append(termDialog);
    termDialog.addEventListener('close',()=>{
      if (termDialog.returnValue === 'profile-locate') {
        termOpener?.dispatchEvent(new Event('profile-locate', {bubbles:true}));
      } else termOpener?.focus({preventScroll:true});
    });
    termDialog.addEventListener('click',event=>{
      if (event.target !== termDialog) return;
      const {left,right,top,bottom} = termDialog.getBoundingClientRect();
      if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) termDialog.close();
    });
  }
  function termFigure(artwork, isPhoto) {
    const figure = textElement('figure');
    const img = textElement('img');
    img.src = artwork.path;
    img.alt = artwork.alt;
    img.decoding = 'async';
    const caption = textElement('figcaption');
    if (isPhoto) {
      if (artwork.photoNote) caption.append(textElement('p',artwork.photoNote));
      caption.append('實拍 ',cardLink(artwork.credit,artwork.source),' · ',cardLink(artwork.licenseLabel,artwork.license));
    } else {
      caption.textContent = '原創圖解・非實拍';
    }
    if (isPhoto && profile) {
      const fullPhoto = cardLink('',artwork.path);
      fullPhoto.className = 'article-term-full-photo';
      fullPhoto.setAttribute('aria-label','看原尺寸照片');
      fullPhoto.target = '_blank';
      fullPhoto.rel = 'noopener';
      fullPhoto.append(img);
      figure.append(fullPhoto,caption);
    } else figure.append(img,caption);
    img.addEventListener('error',()=>{figure.hidden=true});
    return figure;
  }
  function appendTermMedia({photo,diagram,comparisonPhoto}) {
    if (!comparisonPhoto) {
      if (photo || diagram) termBody.append(termFigure(photo || diagram,Boolean(photo)));
      if (photo && diagram) termBody.append(termFigure(diagram,false));
      return;
    }
    const options = textElement('div',null,'article-term-photo-options');
    options.setAttribute('role','group');
    options.setAttribute('aria-label','照片對照');
    const media = textElement('div');
    media.setAttribute('aria-live','polite');
    const photos = [comparisonPhoto,photo];
    const buttons = photos.map(item=>{
      const button = textElement('button',item.title);
      button.type = 'button';
      button.addEventListener('click',()=>showPhoto(item));
      return button;
    });
    function showPhoto(item) {
      buttons.forEach((button,index)=>button.setAttribute('aria-pressed',String(photos[index]===item)));
      media.replaceChildren(termFigure(item,true));
    }
    options.append(...buttons);
    termBody.append(options,media);
    showPhoto(profile ? comparisonPhoto : photo);
    if (diagram) termBody.append(termFigure(diagram,false));
  }
  function openTermCard(link,card,onFull) {
    if (!termDialog) makeTermDialog();
    termOpener = link;
    const profileLabel = link.dataset.profileLabel;
    const title = textElement('h2',profileLabel || card.name);
    title.id = 'article-term-title';
    const category = profileLabel && profileLabel !== card.name ? card.label + '・' + card.name : card.label;
    termBody.replaceChildren(textElement('p',category,'article-term-category'),title);
    if (card.organismScope && typeof ecologyOrganismScopes !== 'undefined') {
      const scope = ecologyObservationGroups[card.organismGroup] + ' · ' + ecologyOrganismScopes[card.organismScope];
      termBody.append(textElement('p',scope,'article-term-latin'));
    }
    if (card.latin) termBody.append(textElement('p',card.latin,'article-term-latin'));
    termBody.append(textElement('p',card.description));
    appendTermMedia(card);
    const full = cardLink('開啟完整知識卡',link.href);
    full.addEventListener('click',event=>{
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      onFull?.(link);
      full.href=link.href;
    });
    const actions = textElement('div',null,'article-term-actions');
    if (link.dataset.profileObservation) {
      const locate = textElement('button','在剖面上定位','profile-locate');
      locate.type = 'button';
      locate.addEventListener('click',()=>termDialog.close('profile-locate'));
      actions.append(locate);
    }
    if (link.dataset.profileReading) {
      const read = cardLink(link.dataset.profileReadingLabel,link.dataset.profileReading);
      read.dataset.ecoPoint = link.dataset.profilePoint;
      actions.append(read);
    }
    actions.append(full,cardLink('閱讀資料來源',card.reference));
    const back = profile && document.querySelector('#profile-article-return:not([hidden])');
    if (back) {
      const resume = cardLink(back.textContent,back.href);
      resume.dataset.ecoResume = 'article';
      actions.append(resume);
    }
    termBody.append(actions);
    termDialog.returnValue = '';
    termDialog.showModal();
    termDialog.scrollTop = 0;
  }
  function leaveFrom(link) {
    const url=new URL(location.href);
    url.searchParams.delete('resume');
    url.searchParams.delete('expand');
    const summary=link.closest('details')?.querySelector(':scope > summary');
    const supplement=summary?.textContent.replace(/\s+/g,' ').trim();
    if(supplement)url.searchParams.set('expand',supplement);
    const forestSection=link.closest('.story-section');
    if(forestSection?.id)url.hash=forestSection.id;
    const numbered=link.closest('main > .slide, main > [data-page]');
    if(numbered){
      const i=numbered.dataset.sectionIndex??numbered.dataset.page;
      if(i!==undefined)url.hash='page='+(Number(i)+1);
    }
    const spread=link.closest('[data-spread]');
    if(spread){
      const blocks=[...spread.children].slice(1).filter(node=>!node.matches('.field-jump,.article-chapter-switch'));
      const index=Math.max(0,blocks.findIndex(node=>node.contains(link)));
      const key=spread.dataset.spread;
      url.hash=key==='habitats'&&index===0?'habitats':'page='+key+(index?'.'+index:'');
    }
    return url;
  }
  function save(link) {
    const target = new URL(link.href);
    const here=leaveFrom(link);
    const snapshot={url:resumeKey(here),y:scrollY,stage:stage?.scrollTop||0,main:main?.scrollTop||0,anchor:link.dataset.termAnchor,termY:link.getBoundingClientRect().top};
    try {
      sessionStorage.setItem(snapshot.url,JSON.stringify(snapshot));
      history.scrollRestoration='manual';
      history.replaceState({...history.state,articleReadingReturn:snapshot},'',here);
    } catch {}
    target.searchParams.set('return',here.pathname+here.search+here.hash);
    link.href=target.href;
  }
  document.querySelectorAll(term).forEach(link=>{
    link.dataset.termCard='true';
    const label=link.textContent.trim();
    if (Array.from(label).length <= 6) link.dataset.termShort='';
    if(termCards.has(termId(link))){
      link.setAttribute('aria-haspopup','dialog');
      link.setAttribute('aria-label',label.endsWith('知識卡')?label:label+'，開啟知識卡');
    } else if(!label.endsWith('知識卡')){
      link.setAttribute('aria-label',label+'，查看完整知識卡');
      link.title='查看完整知識卡';
    }
    saveDestination(link);
  });
  function saveDestination(link){
    const here=leaveFrom(link);
    const target=new URL(link.href);
    target.searchParams.set('return',here.pathname+here.search+here.hash);
    link.href=target.href;
  }
  function interceptTermLink(event,selector,onFull) {
    const link=event.target.closest(selector);
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const card = termCards.get(termId(link));
    if (!card) {
      onFull?.(link);
      return;
    }
    event.preventDefault();
    openTermCard(link,card,onFull);
  }
  document.addEventListener('click',event=>interceptTermLink(event,'a[data-term-card]',save),true);
  let pendingRestore=0, userMoved=false;
  for(const event of ['wheel','touchstart','pointerdown','keydown'])addEventListener(event,()=>{
    userMoved=true; cancelAnimationFrame(pendingRestore);
  },{once:true,passive:true});
  function restore(navigation) {
    const here=new URL(location.href);
    const resume=here.searchParams.get('resume')==='1';
    const key=resumeKey(here);
    if(!resume&&navigation!=='back_forward')return;
    let snapshot=history.state?.articleReadingReturn;
    if(snapshot?.url!==key){
      try{snapshot=JSON.parse(sessionStorage.getItem(key)||'null')}catch{}
    }
    if(!snapshot)return;
    history.scrollRestoration='manual';
    function position(){
      if(userMoved)return;
      const link=snapshot.anchor&&[...document.querySelectorAll('a[data-term-anchor]')].find(a=>a.dataset.termAnchor===snapshot.anchor&&a.getClientRects().length>0);
      if(link&&document.activeElement!==link)link.focus({preventScroll:true});
      const canRestoreTerm=link&&Number.isFinite(snapshot.termY);
      const scroller=!canRestoreTerm?null:stage&&!stage.hidden&&stage.scrollHeight>stage.clientHeight&&stage.contains(link)&&['auto','scroll'].includes(getComputedStyle(stage).overflowY)?stage:
        main&&main.scrollHeight>main.clientHeight&&main.contains(link)&&['auto','scroll'].includes(getComputedStyle(main).overflowY)?main:null;
      if(canRestoreTerm&&scroller){
        scrollTo({top:Number(snapshot.y)||0,behavior:'instant'});
        scroller.scrollTop+=link.getBoundingClientRect().top-snapshot.termY;
      }else{
        if(stage&&!stage.hidden)stage.scrollTop=Number(snapshot.stage)||0;
        if(main)main.scrollTop=Number(snapshot.main)||0;
        scrollTo({top:canRestoreTerm?scrollY+link.getBoundingClientRect().top-snapshot.termY:Number(snapshot.y)||0,behavior:'instant'});
      }
    }
    const schedule=()=>{
      if(userMoved)return;
      cancelAnimationFrame(pendingRestore);
      pendingRestore=requestAnimationFrame(()=>{pendingRestore=requestAnimationFrame(position)});
    };
    schedule();
    if(document.readyState!=='complete')addEventListener('load',schedule,{once:true});
    document.fonts?.ready.then(schedule);
    if(resume){
      here.searchParams.delete('resume');
      history.replaceState(history.state,'',here);
    }
  }
  const navigation=performance.getEntriesByType('navigation')[0]?.type;
  if(document.readyState==='loading')addEventListener('DOMContentLoaded',()=>restore(navigation),{once:true});
  else restore(navigation);
  addEventListener('pageshow',event=>{
    if(event.persisted){userMoved=false;restore('back_forward')}
    else if(navigation==='back_forward')restore(navigation);
  });
})();