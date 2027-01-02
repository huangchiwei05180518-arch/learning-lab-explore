/* Carry only known ecology origins through existing reading links.
   No arbitrary return URL and no changes to unrelated exploration links. */
(() => {
  const mapFile = 'ecosystems.html';
  const profileFile = 'ecology-profile.html';
  const {articles, scenes} = labContentRoutes;
  const profileSceneIds = new Set(Object.values(scenes).filter(record => record.profile).map(record => record.id));
  const leaf = url => url.pathname.split('/').filter(Boolean).pop()?.replace(/\.html$/, '') + '.html';
  const own = (object, key) => Object.hasOwn(object, key);
  const articleFor = Object.fromEntries(Object.entries(articles).map(([id, reader]) => [reader, id]));
  const canonical = file => own(articleFor, file) ? articleFor[file] : file;
  const articlePath = id => articles[id];
  const groupOf = value => ['land','fresh','shore','sea'].includes(value) ? value : '';
  const regionOf = value => ['nearshore','intertidal'].includes(value) ? value : '';
  function sceneRegion(scene, value) {
    if (scene === 'ecosystem-dune.html') return ['grass','sand','directory','grass-directory','sand-directory'].includes(value) ? value : '';
    if (scene === 'ecosystem-coast.html') return regionOf(value);
    return scene === 'ecosystem-nearshore.html' ? 'nearshore' : '';
  }
  const sceneFor = file => own(scenes, file) ? scenes[file] : undefined;
  const relatedStory = (record, story) => record?.related?.some(entry => entry.article === story);
  const sceneStory = (record, story) => record?.article === story || relatedStory(record, story);
  const storyFiles = new Set(Object.values(scenes).flatMap(record => [record.article, ...(record.related ?? []).map(entry => entry.article)]));
  function sceneFile(url) {
    const file = leaf(url);
    if (file !== profileFile) return file;
    const id = url.searchParams.get('scene');
    return Object.keys(scenes).find(key => scenes[key].profile && scenes[key].id === id) ?? file;
  }
  const pointFor = (file, point) => sceneFor(file)?.points.includes(point) ? point : '';
  const islandCardOrigin = (query, scene, point) => query.get('ecoEntry') === 'island' &&
    Boolean(point && sceneFor(scene)?.islandCard?.id === point);
  function carryObservationRoute(url, query, scene, point) {
    if (islandCardOrigin(query, scene, point)) {
      url.searchParams.set('ecoEntry', 'island');
      const group = groupOf(query.get('group'));
      if (group) url.searchParams.set('group', group);
      return;
    }
    const route = sceneFor(scene)?.observationRoute;
    if (!route || point !== route.point) return;
    const water = query.get(route.waterParam);
    if (water === 'low' || water === 'high') url.searchParams.set(route.waterParam, water);
    if (query.get('ecoEntry') === 'island') url.searchParams.set('ecoEntry', 'island');
  }
  function carryFocus(url, source, scene, point) {
    if (sceneFor(scene)?.profile && point && ['list','map'].includes(source)) url.searchParams.set('ecoFocus', source);
    else url.searchParams.delete('ecoFocus');
  }
  function urlFor(link) {
    try {
      const url = new URL(link.href, location.href);
      return url.origin === location.origin && !url.username && !url.password ? url : null;
    } catch { return null; }
  }
  function carry(url, query, scene = '', region = '', origin = 'eco-map', point = '') {
    url.searchParams.set('from', origin);
    const group = origin === 'eco-map' ? groupOf(query.get('group')) : '';
    group ? url.searchParams.set('group', group) : url.searchParams.delete('group');
    scene ? url.searchParams.set('ecoScene', scene) : url.searchParams.delete('ecoScene');
    region ? url.searchParams.set('ecoRegion', region) : url.searchParams.delete('ecoRegion');
    point ? url.searchParams.set('ecoPoint', point) : url.searchParams.delete('ecoPoint');
    const file=scene||leaf(url);
    const savedEntry=query.get('mapText');
    const record=sceneFor(file);
    const profileParentEntry = record?.profile &&
      (record.parent === 'ecosystem-forest' || (record.parent === 'ecosystem-alpine' && savedEntry === 'mountain')) &&
      ['forest','mountain'].includes(savedEntry);
    const entry=record?.mapEntry || (profileParentEntry ? savedEntry : '');
    const mapText = origin === 'eco-map' && entry
      ? (['intertidal','nearshore'].includes(entry) ? regionOf(savedEntry) : savedEntry === entry ? entry : '')
      : '';
    mapText ? url.searchParams.set('mapText',mapText) : url.searchParams.delete('mapText');
    if (scene) carryTrail(url,query);
    carryObservationRoute(url, query, scene, point);
    return url;
  }
  function write(link, url) { link.href = url.pathname + url.search + url.hash; }
  function carrySearch(url, query){
    const source=query.get('searchReturn');
    if(source)url.searchParams.set('searchReturn',source);
    return url;
  }
  function carryTrail(url, query) {
    const active = query.get('ecoTrail') === 'mountain-sea';
    const stop = query.get('ecoTrailStop');
    if (active) url.searchParams.set('ecoTrail','mountain-sea');
    else url.searchParams.delete('ecoTrail');
    if (active && profileSceneIds.has(stop)) url.searchParams.set('ecoTrailStop', stop);
    else url.searchParams.delete('ecoTrailStop');
  }
  function carryParent(url, query) {
    for (const key of ['ecoParent','band']) {
      const value = query.get(key);
      if (key === 'ecoParent' ? value === 'forest' : /^[a-z-]{1,20}$/.test(value || '')) url.searchParams.set(key,value);
    }
    return url;
  }
  function sceneBack(url, query, region) {
    if (query.get('from') === 'eco-map') carry(url,query);
    const band = query.get('band');
    if (/^[a-z-]{1,20}$/.test(band || '')) url.searchParams.set('band',band);
    if (query.get('ecoParent') === 'forest') {
      if (query.get('from') === 'eco-map') url.searchParams.set('via','eco-map');
      url.searchParams.set('from','forest');
    }
    const mapText = query.get('mapText');
    if (query.get('from') === 'eco-map' && ((band && mapText === 'mountain') ||
      (query.get('ecoParent') === 'forest' && mapText === 'forest'))) url.searchParams.set('mapText',mapText);
    if (region) url.hash = region;
    carryTrail(url,query);
    return carrySearch(url,query);
  }

  function articleReturn(raw, scene, current) {
    const record = sceneFor(scene);
    if (!raw || !record) return null;
    try {
      const projectBase = new URL('.', current);
      const article = new URL(raw, projectBase);
      const articleFile = leaf(article);
      const story = canonical(articleFile);
      if (article.origin !== current.origin || article.username || article.password ||
        !own(articles, story) || !/^#[a-z][a-z0-9=-]{0,49}$/.test(article.hash)) return null;
      // Accept known legacy root links, but never a similarly named page outside these paths.
      if (article.pathname !== new URL(articleFile, projectBase).pathname &&
        article.pathname !== '/' + articleFile) return null;
      const file = articles[story];
      if (story !== record.article && !(own(record.sources, file) &&
        record.sources[file].includes(article.hash.slice(1)))) return null;
      article.pathname = new URL(articlePath(story), projectBase).pathname;
      const observationContext = new URLSearchParams(article.search);
      for (const key of [...article.searchParams.keys()]) {
        if (!['from','group','ecoScene','ecoRegion','ecoPoint','ecoFocus','ecoParent','band','mapText','expand','searchReturn','fromCard','ecoTrail','ecoTrailStop'].includes(key)) article.searchParams.delete(key);
      }
      const fromScene = article.searchParams.get('ecoScene');
      if (sceneStory(sceneFor(fromScene), story)) {
        carryObservationRoute(article, observationContext, fromScene, article.searchParams.get('ecoPoint'));
      }
      carryFocus(article, article.searchParams.get('ecoFocus'), fromScene,
        sceneStory(sceneFor(fromScene), story) && pointFor(fromScene, article.searchParams.get('ecoPoint')));
      return article;
    } catch { return null; }
  }

  function prepareObservation(link, target, current) {
    const scene = leaf(target);
    const point = pointFor(scene,link.dataset.sceneObservation);
    const section = link.closest('section[id]');
    if (!point || !section || sceneFor(scene).id !== link.dataset.scene) return;
    const article = new URL(current);
    if (article.hash !== '#'+section.id) article.searchParams.delete('expand');
    article.hash = section.id;
    const back = articleReturn(article.href,scene,current);
    if (!back) return;
    const query = current.searchParams;
    if (query.get('ecoScene') === scene && ['eco-map','eco-scene'].includes(query.get('from'))) {
      const requested = target.hash.slice(1);
      const region = sceneRegion(scene,query.get('ecoRegion'));
      sceneBack(target,query,!requested || region.startsWith(requested) ? region : requested);
    } else if (query.get('from') === 'eco-map') {
      carry(target,query);
    }
    target.searchParams.set('ecoPoint',point);
    carryObservationRoute(target, query, scene, point);
    target.searchParams.set('ecoReading',back.pathname + back.search + back.hash);
    write(link,target);
  }

  function refresh(link) {
    if (!link || link.dataset?.ecoResume || link.getAttribute('href')?.startsWith('#')) return;
    const current = new URL(location.href), file = sceneFile(current), query = current.searchParams;
    const target = urlFor(link);
    if (!target) return;
    if (link.dataset?.sceneObservation) {
      prepareObservation(link,target,current);
      return;
    }
    const destination = leaf(target);
    // The estuary introduction's existing habitat footer returns here, not to a particular card.
    if (destination === 'ecosystem-estuary.html' && canonical(file) === sceneFor(destination).article &&
        link.closest?.('#article-more')) {
      const article = new URL(current);
      article.hash = 'article-more';
      article.searchParams.delete('expand');
      const back = articleReturn(article.href, destination, current);
      if (back) {
        target.searchParams.set('ecoReading', back.pathname + back.search + back.hash);
        write(link, target);
      }
    }
    // Map's already-existing "read forest story" shortcut follows the active group.
    if (file === mapFile && canonical(destination) === 'ecosystem-forest-story.html') {
      write(link, carrySearch(carry(target, query),query));
      return;
    }
    const mapped = query.get('from') === 'eco-map' || (query.get('from') === 'forest' && query.get('via') === 'eco-map');
    const fromSearch=query.has('searchReturn');
    const record = sceneFor(file);
    const linkedPoint=link.dataset?.ecoPoint;
    const observed=pointFor(file,linkedPoint) || (islandCardOrigin(query,file,linkedPoint) ? linkedPoint : '');
    const touring = leaf(current) === profileFile && query.get('ecoTrail') === 'mountain-sea';
    const destinationStory = canonical(destination);
    const supplement = relatedStory(record, destinationStory);
    if (sceneStory(record, destinationStory) &&
        (observed || mapped || fromSearch || record.direct || touring || supplement || file === 'ecosystem-lake.html')) {
      const origin = !mapped && (observed||fromSearch||record.direct||touring||supplement) ? 'eco-scene' : 'eco-map';
      carry(target, query, file, sceneRegion(file, current.hash.slice(1)), origin, observed);
      carryFocus(target, target.searchParams.get('ecoFocus'), file, observed);
      if (observed || record.profile) {
        if (query.get('from') === 'forest') target.searchParams.set('ecoParent','forest');
        const band = query.get('band');
        if ((typeof window !== 'undefined' ? window.mountainBands?.[band]?.scene : null)?.some(([route])=>route===file)) target.searchParams.set('band',band);
        const mapText=query.get('mapText');
        if (mapped && ((target.searchParams.has('ecoParent')&&mapText==='forest') ||
          (target.searchParams.has('band')&&mapText==='mountain'))) target.searchParams.set('mapText',mapText);
      }
      write(link, carrySearch(target,query));
      return;
    }
    const story = canonical(file), rawScene = query.get('ecoScene');
    const recordForStory = sceneFor(rawScene);
    const scene = sceneStory(recordForStory, story) ? rawScene : '';
    const directScene = query.get('from') === 'eco-scene' && scene &&
      (fromSearch || recordForStory.direct || relatedStory(recordForStory, story) || pointFor(scene,query.get('ecoPoint')) ||
        (recordForStory.profile && query.get('ecoTrail') === 'mountain-sea'));
    if ((!mapped && !directScene) || !storyFiles.has(story)) return;
    const region = sceneRegion(scene, query.get('ecoRegion'));
    if (destination === 'ecosystems.html') {
      const back = new URL(scene || mapFile, current);
      if (scene) sceneBack(back,query,region);
      else if (!scene) {
        const group = groupOf(query.get('group'));
        if (group) back.searchParams.set('group', group);
      }
      if (region) back.hash = region;
      carrySearch(back,query);
      write(link, back);
      link.textContent = region && scene !== 'ecosystem-dune.html' ? '← 返回' + (region === 'nearshore' ? '近岸淺海' : '潮間帶') : scene ? '← 返回' + recordForStory.returnLabel : '← 返回生態環境導覽';
    } else if (canonical(destination) === story) {
      // Forest's two aliases and both reading modes use the same origin.
      const point = pointFor(scene,query.get('ecoPoint'));
      const route = carry(target, query, scene, region, directScene ? 'eco-scene' : 'eco-map', point);
      carryFocus(route, query.get('ecoFocus'), scene, point);
      carryParent(route,query);
      if (mapped && (route.searchParams.has('ecoParent')||route.searchParams.has('band')) &&
        ['forest','mountain'].includes(query.get('mapText'))) route.searchParams.set('mapText',query.get('mapText'));
      write(link, carrySearch(route,query));
    } else if ((scene && destination === scene) ||
      (!scene && story === 'ecosystem-forest-story.html' && destination === 'ecosystem-forest.html')) {
      // The article's existing "enter scene" action retains the map group too.
      if (mapped) carry(target, query);
      if (region) target.hash = region;
      if (scene) {
        carrySearch(target,query);
        carryTrail(target,query);
      }
      if (mapped || region || (scene && (fromSearch || query.get('ecoTrail') === 'mountain-sea'))) write(link,target);
    }
  }
  document.querySelectorAll('a[href]').forEach(refresh);
  for (const type of ['click','pointerdown','focusin','contextmenu']) {
    document.addEventListener(type, event => refresh(event.target.closest?.('a[href]')), true);
  }

  const current = new URL(location.href);
  const query = current.searchParams;
  const profile = leaf(current) === profileFile;
  const file = sceneFile(current);
  const reader = articleReturn(query.get('ecoReading'),file,current);
  if (reader) {
    for (const area of ['body > header','#detail']) {
      const panel = document.querySelector(area);
      if (!panel) continue;
      const link = document.createElement('a');
      link.className = area === '#detail' ? 'scene-reading-back' : 'scene-search-return';
      link.textContent = '回到剛才的文章段落';
      link.dataset.ecoResume = 'article';
      if (profile) link.id = 'profile-article-return';
      write(link,reader);
      if (area === '#detail') panel.querySelector('.close').after(link);
      else panel.append(link);
    }
  }
  const originScene = query.get('ecoScene');
  const requestedPoint = query.get('ecoPoint');
  const islandCard = islandCardOrigin(query, originScene, requestedPoint);
  const point = islandCard ? requestedPoint : pointFor(originScene,requestedPoint);
  if (point && sceneStory(sceneFor(originScene), canonical(file)) && ['eco-scene','eco-map'].includes(query.get('from'))) {
    const back = sceneBack(new URL(islandCard ? profileFile : originScene,current),query,sceneRegion(originScene,query.get('ecoRegion')));
    if (islandCard) back.searchParams.set('scene', sceneFor(originScene).id);
    back.searchParams.set('ecoPoint',point);
    carryObservationRoute(back, query, originScene, point);
    carryFocus(back, query.get('ecoFocus'), originScene, point);
    const link = document.createElement('a');
    link.dataset.ecoResume = point;
    link.textContent = '回到剛才的觀察卡';
    write(link,back);
    const context = document.querySelector('[data-article-context]');
    if (context) {
      context.replaceChildren(link);
    } else {
      const trail = document.createElement('div');
      trail.className = 'article-return-trail article-search-trail';
      link.className = 'return-to-article';
      trail.append(link);
      document.querySelector('main')?.prepend(trail);
    }
  }

  const observationReading = sceneFor(file)?.reading;
  if (!profile && typeof window !== 'undefined' && observationReading && Object.keys(observationReading).length) {
    window.ecologyObservationStory = (content,id) => {
      if (!own(observationReading,id)) return;
      const {section,label,article:source,expand:supplement} = observationReading[id];
      const article = new URL(articlePath(source ?? sceneFor(file).article), current);
      if (supplement) article.searchParams.set('expand',supplement);
      article.hash=section;
      const row=document.createElement('p');
      const link=document.createElement('a');
      link.dataset.ecoPoint=id;
      link.textContent='閱讀文章：'+label;
      write(link,article);
      row.append(link);
      content.append(row);
      refresh(link);
    };
  }

  const resumedPoint = pointFor(file,query.get('ecoPoint'));
  if (resumedPoint && !profile) {
    requestAnimationFrame(() => {
      const triggers = [...document.querySelectorAll('button[data-species]')]
        .filter(button => button.dataset.species === resumedPoint && button.getClientRects().length);
      const trigger = triggers.find(button => button.closest('dialog[open]')) || triggers[0];
      if (!trigger) return;
      trigger.focus();
      trigger.click();
      // The return link opens the card once. Reloading after dismissal keeps the scene open.
      current.searchParams.delete('ecoPoint');
      try { history.replaceState(history.state,'',current.pathname + current.search + current.hash); } catch {}
    });
  }
})();
