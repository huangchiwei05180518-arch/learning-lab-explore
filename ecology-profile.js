import { WORLD, SCENES, MOUNTAIN_TO_SEA, OBSERVATIONS, OBSERVATION_GROUPS, REPRESENTATIVE_LIMIT, sceneById,
  observationPoint, representativeObservations, observationSearchText } from './ecology-profile-data.js?v=7';

const byId = id => document.getElementById(id);
const stage = byId('profile-stage');
const svg = byId('profile-svg');
const pins = byId('profile-pins');
const life = byId('profile-life');
const findOrganisms = byId('profile-find-organisms');
const subscenes = byId('profile-subscenes');
const observationLinks = byId('profile-observations');
const observationTitle = byId('profile-observation-title');
const observationJump = byId('profile-observation-jump');
const observationFilters = byId('profile-observation-filters');
const observationQuery = byId('profile-observation-query');
const observationGroup = byId('profile-observation-group');
const observationCount = byId('profile-observation-count');
const observationMore = byId('profile-observation-more');
const mapTitle = byId('profile-map-title');
const overviewTitle = mapTitle.textContent;
const workspace = byId('profile-workspace');
const inspector = byId('profile-inspector');
const directory = byId('profile-directory');
const directoryToggle = byId('profile-directory-toggle');
const directoryList = byId('profile-directory-list');
const groupButtons = [...directory.querySelectorAll('button[data-group]')];
const mapReturn = document.querySelector('[data-profile-map-return]');
const islandReturn = byId('profile-island-return');
const waterControls = byId('profile-water-controls');
const waterLow = byId('profile-water-low');
const waterHigh = byId('profile-water-high');
const waterStatus = byId('profile-water-status');
const cityLink = byId('profile-city-link');
const estuaryHighWater = byId('profile-high-water');
const lakeLevel = byId('profile-lake-level');
const lakeWater = byId('profile-lake-water');
const lakeLine = byId('profile-lake-line');
const sceneLink = byId('profile-scene-link');
const grassCityLink = byId('profile-grass-city-link');
const cityHabitatLabels = new Map([
  ['ecosystem-grass','箭竹草坡'], ['ecosystem-forest','森林'], ['ecosystem-broadleaf','闊葉林'],
  ['ecosystem-mixed','針闊葉混生林'], ['ecosystem-conifer','冷杉林'], ['ecosystem-ridge','岩稜'], ['ecosystem-alpine','高山'],
  ['ecosystem-freshwater','溪流'], ['ecosystem-dune','草坡與沙丘'], ['ecosystem-coast','岩岸潮間帶'],
  ['ecosystem-nearshore','近岸淺海'], ['ecosystem-ocean','海面到深海']
]);
const relatedReading = byId('profile-related-reading');
const guide = byId('profile-guide');
const guides = window.ecologySceneGuides ?? {};
const guideEnv = byId('profile-guide-env');
const guideHighlights = byId('profile-guide-highlights');
const guideReading = byId('profile-guide-reading');
const guideIsland = byId('profile-guide-island');
const guideNext = byId('profile-guide-next');
const guideAll = byId('profile-guide-all');
const sceneArt = byId('profile-scene-art');
const artCache = new Map();
let guideShowAll = false;
const guideSourcesSummary = byId('profile-guide-sources-summary');
const guideSourcesBody = byId('profile-guide-sources-body');
const smaller = byId('profile-smaller');
const larger = byId('profile-larger');
const reset = byId('profile-reset');
const touchToggle = byId('profile-touch');
const progress = byId('profile-progress');
const catalogue = new Map(labContentCatalog.destinations.map(scene => [scene.id, scene]));
const profileRoutes = new Map(Object.values(labContentRoutes.scenes).filter(scene => scene.profile).map(scene => [scene.id, scene]));
const cardsById = new Map(knowledgeCardRecords.map(card => [card.id, card]));
const mapEntries = [...catalogue.values()].filter(entry => entry.map).sort((a,b)=>a.map.order-b.map.order);
const directoryEntries = mapEntries.flatMap(entry => SCENES
  .filter(scene => scene.id === entry.id || scene.parent === entry.id)
  .map(scene => ({entry, scene})));
const trail = byId('profile-trail');
const trailStart = byId('profile-trail-start');
const trailPrev = byId('profile-trail-prev');
const trailNext = byId('profile-trail-next');
const trailResume = byId('profile-trail-resume');
const trailRestart = byId('profile-trail-restart');
const trailExit = byId('profile-trail-exit');
const trailName = 'mountain-sea';
const lastTrailStop = MOUNTAIN_TO_SEA.at(-1).scene;
const progressByScene = new Map();
const recordByScene = new Map();
const supportsCards = typeof HTMLDialogElement !== 'undefined' && Boolean(HTMLDialogElement.prototype.showModal);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const svgNS = 'http://www.w3.org/2000/svg';
const maxZoom = 14;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const overview = {x: WORLD.width / 2, y: WORLD.height / 2, zoom: 1};
const initial = new URL(location.href);
const observationRoutes = new Map([...profileRoutes.values()]
  .filter(record => record.observationRoute)
  .map(record => [record.id, record.observationRoute]));
const fromIsland = initial.searchParams.get('ecoEntry') === 'island';
const initialScene = initial.searchParams.get('scene');
const initialRoute = observationRoutes.get(initialScene);
const waterByScene = new Map();
if (initialRoute && initial.searchParams.get(initialRoute.waterParam) === 'high') {
  waterByScene.set(initialScene, 'high');
}
const duneRegions = new Map([
  ['#grass','miscanthus'], ['#sand','vine'],
  ['#directory','miscanthus'], ['#grass-directory','miscanthus'], ['#sand-directory','vine']
]);
let camera = overview;
let selected = null;
let viewport;
let animation;
let trailIndex = -1;
let trailCompleted = false;
let located = null;

function html(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function sceneName(scene) {
  return scene.label ?? catalogue.get(scene.id).name;
}

function ordinaryClick(event) {
  return !event.button && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

function visitScene(id, mapEntry) {
  showScene(id, true, {index: trailIndexFor(id), mapEntry});
  stage.focus({preventScroll:true});
  const context = trail.hidden ? stage : trail;
  const {top, height} = context.getBoundingClientRect();
  if (top < 0 || top + Math.min(height * .68, 290) > innerHeight) {
    context.scrollIntoView({block: trail.hidden ? 'center' : 'start', behavior:'instant'});
  }
}

function openSceneButton(scene, pin = false, label = sceneName(scene)) {
  const button = html('button', '');
  button.type = 'button';
  button.dataset.scene = scene.id;
  if (pin) {
    button.className = 'profile-pin';
    button.dataset.compact = String(Boolean(scene.compact));
    const nameLabel = html('span',label);
    button.append(nameLabel);
    if (scene.compactLabel) {
      nameLabel.className = 'profile-pin-full';
      const shortLabel = html('span',scene.compactLabel);
      shortLabel.className = 'profile-pin-short';
      shortLabel.setAttribute('aria-hidden','true');
      button.setAttribute('aria-label',label);
      button.append(shortLabel);
    }
  } else button.textContent = label;
  button.addEventListener('click', () => visitScene(scene.id));
  return button;
}

function cardLink(observation, pin = false) {
  const anchor = html('a', '');
  anchor.href = 'eco-cards.html#' + observation.card;
  anchor.dataset.profileCard = observation.card;
  if (observation.id) anchor.dataset.profileObservation = observation.id;
  anchor.dataset.profileLabel = observation.label;
  anchor.dataset.profilePoint = observation.point;
  anchor.addEventListener('click', event => {
    if (!ordinaryClick(event)) return;
    recordByScene.get(observation.scene)?.(observation.point);
    const route = observationRoutes.get(observation.scene);
    if (route?.point === observation.point && anchor.dataset.profileReading) {
      const article = new URL(anchor.dataset.profileReading, location.href);
      article.searchParams.set(route.waterParam, waterByScene.get(observation.scene) ?? 'low');
      if (fromIsland) article.searchParams.set('ecoEntry', 'island');
      anchor.dataset.profileReading = article.pathname + article.search + article.hash;
    }
  });
  const route = profileRoutes.get(observation.scene);
  const chapter = observation.id ? route?.reading[observation.point] : route?.islandCard?.reading;
  if (chapter) {
    const article = new URL(labContentRoutes.articles[chapter.article ?? route.article], location.href);
    article.hash = chapter.section;
    if (chapter.expand) article.searchParams.set('expand', chapter.expand);
    article.searchParams.set('ecoFocus', pin ? 'map' : 'list');
    anchor.dataset.profileReading = article.pathname + article.search + article.hash;
    anchor.dataset.profileReadingLabel = '閱讀文章：' + chapter.label;
  }
  if (supportsCards) anchor.setAttribute('aria-haspopup', 'dialog');
  anchor.append(html('span', observation.label));
  if (pin) {
    anchor.className = 'profile-pin profile-pin-species';
    anchor.toggleAttribute('data-above', Boolean(observation.above));
    anchor.setAttribute('aria-label', observation.label + '，開啟知識卡');
  } else {
    if (observation.cue) anchor.append(html('small', observation.cue));
  }
  return anchor;
}

const halo = document.createElementNS(svgNS, 'ellipse');
halo.setAttribute('class', 'profile-halo');
life.append(halo);
const scenePins = SCENES.map(scene => ({scene, element: openSceneButton(scene, true)}));
const pinsByScene = new Map(SCENES.map(scene => [scene.id, []]));
const speciesPins = OBSERVATIONS.map(observation => {
  const point = observationPoint(observation);
  const [width, height] = observation.size;
  const symbol = document.createElementNS(svgNS, 'use');
  symbol.setAttribute('href', 'assets/ecology-profile-life.svg?v=3#' + observation.art);
  symbol.setAttribute('x', point[0] - width / 2);
  symbol.setAttribute('y', point[1] - height / 2);
  symbol.setAttribute('width', width);
  symbol.setAttribute('height', height);
  const card = cardsById.get(observation.card);
  const element = cardLink(observation, true);
  element.hidden = true;
  const pin = {
    observation, point, symbol, element,
    group: card?.organismGroup,
    keywords: observationSearchText([observation.label, card?.name, card?.aliases, card?.latin].join(' '))
  };
  pinsByScene.get(observation.scene).push(pin);
  return pin;
});
pins.append(...scenePins.map(pin => pin.element));
const observationById = new Map(speciesPins.map(pin => [pin.observation.id, pin]));
const representativePins = new Map([...pinsByScene].map(([scene, all]) => [
  scene, representativeObservations(all.map(pin => pin.observation)).map(item => observationById.get(item.id))
]));
let mapPins = [];
let showAllObservations = false;

function drawMapPins(extra) {
  for (const pin of mapPins) pin.element.remove();
  const numbered = !guideShowAll && guidePins(selected);
  const regular = numbered || (representativePins.get(selected?.id) ?? []);
  mapPins = extra && !regular.includes(extra)
    ? [...regular.slice(0, REPRESENTATIVE_LIMIT - 1), extra]
    : regular;
  life.replaceChildren(halo, ...mapPins.map(pin => pin.symbol));
  for (const pin of mapPins) {
    pin.element.hidden = true;
    pins.append(pin.element);
  }
}

function drawDirectory() {
  const query = new URLSearchParams(location.search);
  const requestedGroup = query.get('group');
  const group = groupButtons.some(button=>button.dataset.group===requestedGroup) ? requestedGroup : 'all';
  for (const button of groupButtons) button.setAttribute('aria-pressed', String(button.dataset.group===group));
  const matches = entry => (entry.map.groups ?? ['land']).includes(group);
  const belongs = ({entry, scene}) => group === 'all' || matches(entry) ||
    (scene.id === entry.id && location.hash === '#map-text-' + entry.map.id);
  directoryList.replaceChildren(...directoryEntries.filter(belongs).map(({entry, scene})=>{
    const link = html('a',sceneName(scene));
    const target = new URL('ecology-profile.html',location.href);
    target.searchParams.set('scene',scene.id);
    target.searchParams.set('from','eco-map');
    target.searchParams.set('mapText',entry.map.id);
    if (group !== 'all') target.searchParams.set('group',group);
    if (query.has('searchReturn')) target.searchParams.set('searchReturn',query.get('searchReturn'));
    if (scene.id === entry.id && entry.map.section) target.hash = entry.map.section;
    writeTrailLocation(target, scene.id, trailIndexFor(scene.id));
    link.href = target.pathname + target.search + target.hash;
    if (scene.id === entry.id) link.id = 'map-text-' + entry.map.id;
    if (scene === selected) link.setAttribute('aria-current', 'location');
    link.addEventListener('click', event => {
      if (!ordinaryClick(event)) return;
      event.preventDefault();
      visitScene(scene.id, entry);
    });
    return link;
  }));
  for (const {scene,element} of scenePins) {
    const entry = catalogue.get(scene.id);
    element.toggleAttribute('data-directory-match',Boolean(entry.map && matches(entry)));
  }
}

for (const button of groupButtons) {
  button.addEventListener('click',()=>{
    const url = new URL(location.href);
    const group = button.dataset.group;
    if (group === 'all') url.searchParams.delete('group');
    else url.searchParams.set('group',group);
    if (url.hash.startsWith('#map-text-')) url.hash = '';
    history.replaceState(history.state,'',url);
    drawDirectory();
    drawMapReturn(url);
  });
}

directory.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !directory.open) return;
  event.preventDefault();
  directory.open = false;
  directoryToggle.focus({preventScroll:true});
});

function trailIndexFor(id) {
  if (trailIndex < 0 || MOUNTAIN_TO_SEA[trailIndex].scene !== selected?.id) return trailIndex;
  const next = MOUNTAIN_TO_SEA.findIndex(stop => stop.scene === id);
  return next >= 0 && Math.abs(next - trailIndex) === 1 ? next : trailIndex;
}

function writeTrailLocation(url, id, index = trailIndex) {
  const stop = MOUNTAIN_TO_SEA[index];
  if (stop) url.searchParams.set('ecoTrail', trailName);
  else url.searchParams.delete('ecoTrail');
  if (stop && stop.scene !== id) url.searchParams.set('ecoTrailStop', stop.scene);
  else url.searchParams.delete('ecoTrailStop');
}

function drawTrail() {
  const stop = MOUNTAIN_TO_SEA[trailIndex];
  trail.hidden = !stop && !trailCompleted;
  trailStart.hidden = !trail.hidden;
  trail.toggleAttribute('data-complete', trailCompleted);
  if (trail.hidden) return;

  const next = stop && MOUNTAIN_TO_SEA[trailIndex + 1];
  const paused = Boolean(stop && stop.scene !== selected?.id);
  const status = byId('profile-trail-position');
  const prompt = byId('profile-trail-prompt');
  if (trailCompleted) {
    status.textContent = '已完成山海路線，共 ' + MOUNTAIN_TO_SEA.length + ' 站';
  } else {
    const stopName = sceneName(sceneById.get(stop.scene));
    const position = trailIndex + 1;
    status.textContent = paused
      ? '山海路線暫停在第 ' + position + ' 站　' + stopName
      : '山海路線　' + position + ' / ' + MOUNTAIN_TO_SEA.length + '　' + stopName;
    trailResume.textContent = '回到第 ' + position + ' 站';
  }
  prompt.textContent = stop?.prompt ?? '';
  prompt.hidden = paused || trailCompleted;
  trailResume.hidden = !paused;
  trailRestart.hidden = !trailCompleted;
  trailPrev.hidden = paused || trailCompleted;
  trailPrev.disabled = trailIndex === 0;
  trailNext.hidden = paused || !next;
  if (next) {
    const name = sceneName(sceneById.get(next.scene));
    trailNext.textContent = '往' + name;
    trailNext.setAttribute('aria-label','下一站，' + name);
  }
  trailExit.textContent = trailCompleted ? '繼續自由探索' : paused || next ? '結束路線' : '完成路線';
}

function goToTrailStop(index, focus) {
  showScene(MOUNTAIN_TO_SEA[index].scene, true, {index});
  const target = focus.hidden || focus.disabled ? (trailNext.hidden ? trailExit : trailNext) : focus;
  target.focus({preventScroll:true});
}

trailStart.addEventListener('click',()=>goToTrailStop(0,trailNext));
trailRestart.addEventListener('click',()=>goToTrailStop(0,trailNext));
trailPrev.addEventListener('click',()=>goToTrailStop(trailIndex - 1,trailPrev));
trailNext.addEventListener('click',()=>goToTrailStop(trailIndex + 1,trailNext));
trailResume.addEventListener('click',()=>goToTrailStop(trailIndex,trailNext));
trailExit.addEventListener('click',()=>{
  const url = new URL(location.href);
  const wasCompleted = trailCompleted;
  trailCompleted = trailIndex === MOUNTAIN_TO_SEA.length - 1 && selected?.id === lastTrailStop;
  trailIndex = -1;
  writeTrailLocation(url, selected?.id);
  history.replaceState({...history.state, ecologyTrailCompleted: trailCompleted},'',url);
  drawDirectory();
  drawMapReturn(url);
  drawTrail();
  if (!trailCompleted) (wasCompleted ? directoryToggle : trailStart).focus({preventScroll:true});
});

function markOpened(link, opened) {
  link.toggleAttribute('data-opened', opened);
  if (opened) link.setAttribute('aria-description', '觀察卡已開啟');
  else link.removeAttribute('aria-description');
}

function drawProgress() {
  const entry = progressByScene.get(selected?.id);
  progress.hidden = !entry;
  if (entry) progress.textContent = '已開啟 ' + entry.opened + ' / ' + entry.total + ' 張觀察卡';
  for (const {observation, element} of mapPins) {
    markOpened(element, Boolean(progressByScene.get(observation.scene)?.seen.has(observation.point)));
  }
  for (const link of observationLinks.querySelectorAll('[data-profile-point]')) {
    markOpened(link, Boolean(entry?.seen.has(link.dataset.profilePoint)));
  }
}

for (const scene of SCENES.filter(item => item.progressKey)) {
  const ids = OBSERVATIONS.filter(item => item.scene === scene.id).map(item => item.point);
  const sharedIds = OBSERVATIONS
    .filter(item => sceneById.get(item.scene).progressKey === scene.progressKey)
    .map(item => item.point);
  const record = window.sceneObservations(scene.progressKey, ids, sharedIds, (opened, total, seen) => {
    progressByScene.set(scene.id, {opened, total, seen});
    drawProgress();
  });
  recordByScene.set(scene.id, record);
}

const belts = byId('profile-belts');
const beltNote = byId('profile-band-note');
const bandReturn = byId('profile-band-return');
const bands = new Map(Object.entries(window.mountainBands));

function bandRoute(id) {
  const url = new URL('ecosystem-mountain-band.html', location.href);
  url.searchParams.set('zone',id);
  const query = new URL(location.href).searchParams;
  if (query.get('from') === 'eco-map') {
    url.searchParams.set('from','eco-map');
    const group = query.get('group');
    if (['land','fresh','shore','sea'].includes(group)) url.searchParams.set('group',group);
    if (query.get('mapText') === 'mountain') url.searchParams.set('mapText','mountain');
  }
  const origin = query.get('searchReturn');
  if (origin) url.searchParams.set('searchReturn',origin);
  return url.pathname + url.search;
}

byId('profile-belt-links').append(...Array.from(bands, ([id, band]) => {
  const anchor = html('a',band.name);
  anchor.href = bandRoute(id);
  return anchor;
}));

function measure() {
  const width = stage.clientWidth, height = stage.clientHeight;
  viewport = {width, height, base: Math.min(width / WORLD.width, height / WORLD.height)};
}

function limit(view) {
  const scale = viewport.base * view.zoom;
  const xInset = Math.min(WORLD.width / 2, viewport.width / (2 * scale));
  const yInset = Math.min(WORLD.height / 2, viewport.height / (2 * scale));
  return {x:clamp(view.x,xInset,WORLD.width-xInset), y:clamp(view.y,yInset,WORLD.height-yInset), zoom:view.zoom};
}

function sceneCamera(scene) {
  if (!scene) return overview;
  const [x, y, w, h] = scene.area;
  const zoom = Math.min((viewport.width - 28) / w, (viewport.height - 28) / h) / viewport.base;
  return limit({x:x+w/2, y:y+h/2, zoom:clamp(zoom, 1, maxZoom)});
}

function positionPin(element, point, visible, scale, left, top) {
  const x = (point[0] - left) * scale;
  const y = (point[1] - top) * scale;
  element.hidden = !visible || x < 22 || x > viewport.width - 22 || y < 20 || y > viewport.height - 20;
  if (element.hidden) return;
  element.style.setProperty('--pin-x', x + 'px');
  element.style.setProperty('--pin-y', y + 'px');
}

function paint(view, settled = true) {
  camera = limit(view);
  const scale = viewport.base * camera.zoom;
  const w = viewport.width / scale, h = viewport.height / scale;
  const left = camera.x - w / 2, top = camera.y - h / 2;
  svg.setAttribute('viewBox', [left, top, w, h].join(' '));
  stage.toggleAttribute('data-overview', !selected && camera.zoom < 1.16);
  reset.disabled = !selected && camera.zoom <= 1.001;
  smaller.disabled = camera.zoom <= 1.001;
  larger.disabled = camera.zoom >= maxZoom;
  for (const {scene, element} of scenePins) {
    const visible = scene.parent
      ? settled && scene.parent === selected?.id && camera.zoom >= 2.4
      : !selected?.parent && scene.id !== selected?.id;
    positionPin(element, scene.point, visible, scale, left, top);
  }
  for (const {observation, point, symbol, element} of mapPins) {
    const active = settled && camera.zoom >= observation.zoom;
    symbol.style.display = active ? '' : 'none';
    positionPin(element, point, active, scale, left, top);
    if (!element.hidden) {
      element.style.setProperty('--art-width', observation.size[0] * scale + 'px');
      element.style.setProperty('--art-height', observation.size[1] * scale + 'px');
    }
  }
  halo.toggleAttribute('data-visible', Boolean(located && !located.element.hidden));
}

function flyTo(target) {
  cancelAnimationFrame(animation);
  if (reduceMotion.matches) {
    paint(target);
    return;
  }
  const from = camera, started = performance.now();
  function advance(now) {
    const t = clamp((now - started) / 320, 0, 1);
    const ease = 1 - (1 - t) ** 3;
    paint({
      x: from.x + (target.x - from.x) * ease,
      y: from.y + (target.y - from.y) * ease,
      zoom: from.zoom + (target.zoom - from.zoom) * ease
    }, t === 1);
    if (t < 1) animation = requestAnimationFrame(advance);
  }
  animation = requestAnimationFrame(advance);
}

function drawRelatedReading(entries) {
  if (!relatedReading) return;
  relatedReading.hidden = !entries.length;
  relatedReading.replaceChildren();
  if (!entries.length) return;
  const links = entries.map(({article, section, label, comparison}) => {
    const link = html('a', comparison ? '棲地對照 · ' + label : label);
    link.href = labContentRoutes.articles[article] + '#' + section;
    return link;
  });
  relatedReading.append(html('h3', '延伸閱讀'), ...links.slice(0, 2));
  if (links.length > 2) {
    const more = html('details', '');
    more.append(html('summary', `看其餘 ${links.length - 2} 篇`), ...links.slice(2));
    relatedReading.append(more);
  }
}

function observationRow({observation}) {
  const row = html('div', '');
  row.className = 'profile-observation-row';
  const locate = html('button', '定位');
  locate.type = 'button';
  locate.setAttribute('aria-label', '在地圖定位' + observation.label);
  locate.addEventListener('click', () => locateObservation(observation.id));
  row.append(cardLink(observation), locate);
  return row;
}

function drawObservationList() {
  const all = pinsByScene.get(selected?.id) ?? [];
  const featured = representativePins.get(selected?.id) ?? [];
  const query = observationSearchText(observationQuery?.value);
  const group = observationGroup?.value;
  const filtered = Boolean(query || group);
  const shown = filtered
    ? all.filter(pin => (!group || pin.group === group) && pin.keywords.includes(query))
    : showAllObservations || !observationMore ? all : featured;
  observationLinks.replaceChildren(...shown.map(observationRow));
  if (observationCount) {
    observationCount.hidden = !filtered && (shown.length === all.length || !all.length);
    observationCount.textContent = filtered
      ? (shown.length ? `找到 ${shown.length} 個觀察點` : '沒有符合的觀察點，可以改用別名或調整類群。')
      : `顯示 ${shown.length} 個代表觀察點，共 ${all.length} 個`;
  }
  if (observationMore) {
    observationMore.hidden = filtered || featured.length === all.length;
    observationMore.textContent = showAllObservations ? '收合為代表觀察點' : `顯示全部 ${all.length} 個觀察點`;
    observationMore.setAttribute('aria-expanded', String(showAllObservations));
  }
  drawProgress();
}

function resetObservationFilters() {
  if (!observationFilters) return;
  const all = pinsByScene.get(selected?.id) ?? [];
  const groups = new Set(all.map(pin => pin.group));
  observationFilters.hidden = !all.length;
  observationQuery.value = '';
  const options = Object.entries(OBSERVATION_GROUPS).filter(([id]) => groups.has(id));
  observationGroup.replaceChildren(new Option('全部類群', ''), ...options.map(([id, label]) => new Option(label, id)));
}

observationQuery?.addEventListener('input', drawObservationList);
observationGroup?.addEventListener('change', drawObservationList);
observationMore?.addEventListener('click', () => {
  showAllObservations = !showAllObservations;
  drawObservationList();
  if (!showAllObservations) observationTitle.scrollIntoView({block:'nearest'});
});

function guideFor(scene = selected) {
  return scene ? guides[scene.id] : undefined;
}

function guideCardLink(id, label) {
  const anchor = html('a', label);
  anchor.href = 'eco-cards.html#' + id;
  anchor.dataset.profileCard = id;
  if (supportsCards) anchor.setAttribute('aria-haspopup', 'dialog');
  return anchor;
}

function articleTitle(id) {
  const record = labContentCatalog.articles?.[id];
  return record?.listingTitle ?? id;
}

function markerLink(item, index, className) {
  const anchor = guideCardLink(item.card, '');
  anchor.className = className;
  anchor.setAttribute('aria-label', `${index + 1} ${item.title}，開啟知識卡`);
  const number = html('b', String(index + 1));
  number.setAttribute('aria-hidden', 'true');
  const name = html('span', item.title);
  name.setAttribute('aria-hidden', 'true');
  anchor.append(number, name);
  return anchor;
}

// Numbered markers on the shared profile: one per highlight, placed on its observation point.
function guidePins(scene) {
  const data = guideFor(scene);
  if (!data) return null;
  return data.highlights.flatMap((item, index) => {
    const pin = observationById.get(item.point);
    if (!pin) return [];
    const element = markerLink(item, index, 'profile-pin profile-pin-species profile-pin-number');
    element.toggleAttribute('data-above', Boolean(pin.observation.above));
    element.hidden = true;
    return [{...pin, element}];
  });
}

// A scene with its own illustration replaces the zoomed profile with that drawing.
function applySceneArt() {
  const art = guideFor()?.art;
  const useArt = Boolean(art);
  document.body.toggleAttribute('data-scene-art', useArt);
  stage.hidden = useArt;
  byId('profile-camera').toggleAttribute('data-guided-art', useArt);
  stage.closest('figure')?.toggleAttribute('data-art', useArt);
  sceneArt.hidden = !useArt;
  if (!useArt) return;
  const key = art.src;
  const mount = svgText => {
    if (guideFor()?.art?.src !== key) return;
    const canvas = html('div', '');
    canvas.className = 'profile-art-canvas';
    canvas.innerHTML = svgText;
    sceneArt.replaceChildren(canvas);
    const drawing = canvas.querySelector('svg');
    drawing?.setAttribute('data-tide', waterByScene.get(selected.id) ?? 'low');
    const [x0, y0, width, height] = art.viewBox;
    canvas.append(...guideFor().highlights.map((item, index) => [item, index]).filter(([item]) => item.at).map(([item, index]) => {
      const marker = markerLink(item, index, 'profile-art-marker');
      marker.style.left = ((item.at[0] - x0) / width * 100) + '%';
      marker.style.top = ((item.at[1] - y0) / height * 100) + '%';
      return marker;
    }));
    const note = html('p', art.note);
    note.className = 'profile-art-note';
    sceneArt.append(note);
  };
  if (artCache.has(key)) mount(artCache.get(key));
  else fetch(key).then(response => response.ok ? response.text() : Promise.reject())
    .then(text => { artCache.set(key, text); mount(text); })
    .catch(() => { sceneArt.hidden = true; stage.hidden = false; measure(); paint(sceneCamera(selected)); });
}

function drawGuide(entry, route) {
  const data = guideFor();
  guide.hidden = !data;
  document.body.toggleAttribute('data-scene-guided', Boolean(data));
  for (const node of [sceneLink, relatedReading, grassCityLink, cityLink, subscenes, observationJump,
    byId('profile-scene-detail')]) node?.toggleAttribute('data-guided', Boolean(data) && !(guideShowAll && node.id === 'profile-scene-detail'));
  if (!data) return;

  const sources = new Map();
  const cite = item => { if (item) sources.set(item.url, item); };
  const cardSources = id => (cardsById.get(id)?.sources ?? []).forEach(cite);

  guideEnv.replaceChildren(...data.environment.map(({chip, text, source, card}) => {
    if (source) cite(data.sources?.[source]);
    if (card) cardSources(card);
    const li = html('li', '');
    const label = card ? guideCardLink(card, chip) : html('span', chip);
    label.title = text;
    li.append(label);
    return li;
  }));

  guideHighlights.replaceChildren(...data.highlights.map(item => {
    cardSources(item.card);
    const li = html('li', '');
    li.append(guideCardLink(item.card, item.title), html('span', '：' + item.line + (item.example ? `（${item.example}）` : '')));
    return li;
  }));

  const articles = [];
  if (entry?.reading?.article) articles.push(entry.reading.article);
  for (const item of route?.related ?? []) if (!articles.includes(item.article)) articles.push(item.article);
  guideReading.replaceChildren();
  guideReading.hidden = !articles.length;
  if (articles.length) {
    guideReading.append('延伸閱讀：');
    articles.slice(0, 2).forEach((id, index) => {
      if (index) guideReading.append(' · ');
      const link = html('a', articleTitle(id));
      link.href = labContentRoutes.articles[id] ?? id;
      guideReading.append(link);
    });
  }

  const island = islandHref();
  guideIsland.hidden = !island;
  if (island) guideIsland.href = island;
  const next = selected.next ?? [];
  guideNext.replaceChildren();
  if (next.length) {
    guideNext.append(island ? '　往：' : '往：');
    next.forEach(([id], index) => {
      if (index) guideNext.append(' · ');
      const target = sceneById.get(id);
      const button = html('button', sceneName(target));
      button.type = 'button';
      button.addEventListener('click', () => visitScene(id));
      guideNext.append(button);
    });
  }

  const here = pinsByScene.get(selected.id) ?? [];
  guideAll.hidden = here.length <= data.highlights.length;
  guideAll.textContent = guideShowAll ? '收起觀察點清單' : `看圖上全部 ${here.length} 個生物`;
  guideAll.setAttribute('aria-expanded', String(guideShowAll));

  const rows = [...sources.values()];
  guideSourcesSummary.textContent = `圖片與資料來源（圖解 1 · 資料 ${rows.length}）`;
  const list = html('ul', '');
  list.append(...rows.map(({name, url}) => {
    const li = html('li', '');
    const link = html('a', name);
    link.href = url;
    link.rel = 'noopener';
    link.target = '_blank';
    li.append(link);
    return li;
  }));
  guideSourcesBody.replaceChildren(
    html('p', data.art ? '圖：本站原創｜' + data.art.note : '圖：本站原創｜生態剖面與生物圖示，非比例。'), list);
}

guideAll.addEventListener('click', () => {
  guideShowAll = !guideShowAll;
  showAllObservations = guideShowAll;
  if (guideFor()?.art) {
    drawInspector();
  } else {
    measure();
    drawMapPins();
    drawInspector();
    paint(sceneCamera(selected));
  }
  if (guideShowAll) observationTitle.scrollIntoView({block: 'nearest'});
});

function islandHref() {
  const id = selected?.id;
  const route = observationRoutes.get(id);
  if (route) {
    const target = new URLSearchParams({scene: id, [route.waterParam]: waterByScene.get(id) ?? 'low'});
    if (fromIsland) target.set('ecoEntry', 'island');
    return 'knowledge-city.html?' + target;
  }
  return cityHabitatLabels.has(id) ? 'knowledge-city.html?' + new URLSearchParams({place: id}) : '';
}

function drawInspector() {
  inspector.hidden = !selected;
  const entry = selected && catalogue.get(selected.id);
  const name = selected && sceneName(selected);
  byId('profile-location').textContent = name || '選一處開始';
  mapTitle.textContent = name ? '地圖上的' + name : overviewTitle;
  byId('profile-summary').textContent = (selected && guides[selected.id]?.lead) ?? selected?.summary ?? entry?.summary ?? '選一處拉近，看看圖上的生物住在哪裡。';
  const related = selected
    ? selected.next ?? SCENES.filter(scene => scene.parent === selected.id).map(scene => [scene.id])
    : [];
  subscenes.replaceChildren(...related.map(([id, label]) => openSceneButton(sceneById.get(id), false, label)));
  belts.hidden = selected?.id !== 'ecosystem-alpine';
  const current = new URL(location.href);
  const band = belts.hidden ? null : bands.get(current.hash.slice(6));
  beltNote.hidden = !band;
  if (band && current.hash.startsWith('#band-')) {
    beltNote.textContent = band.hint;
    belts.open = true;
  }
  const bandId = current.searchParams.get('band');
  const origin = bands.get(bandId);
  const linked = entry && origin?.scene.some(([href]) => href === entry.href);
  bandReturn.hidden = !linked;
  if (linked) {
    bandReturn.href = bandRoute(bandId);
    bandReturn.textContent = '回到' + origin.name;
  }
  const here = pinsByScene.get(selected?.id) ?? [];
  const search = new URLSearchParams({content:'card', topic:'ecology', kind:'organism'});
  if (here.length) search.set('habitat', selected.id);
  findOrganisms.href = 'articles.html?' + search;
  findOrganisms.textContent = here.length ? '找' + name + '的生物' : '找生物';
  observationTitle.hidden = !here.length;
  if (observationJump) {
    observationJump.hidden = !here.length;
    observationJump.textContent = `看 ${here.length} 個觀察點`;
  }
  const route = profileRoutes.get(selected?.id);
  const islandCard = fromIsland && route?.islandCard;
  if (islandCard) {
    const link = cardLink({scene: selected.id, point: islandCard.id, card: islandCard.id, label: islandCard.label});
    link.id = 'profile-island-card';
    subscenes.append(link);
  }
  const readings = route?.related ?? [];
  sceneLink.hidden = !entry;
  if (entry?.profile) {
    const article = labContentRoutes.articles[entry.reading.article];
    sceneLink.href = route?.section ? article + '#' + route.section : article;
    sceneLink.textContent = readings.length ? '入門篇 · 閱讀' + name : '閱讀' + name + '文章';
  } else if (entry) {
    sceneLink.href = entry.href;
    sceneLink.textContent = '進入完整場景';
  }
  const cityLabel = cityHabitatLabels.get(selected?.id);
  grassCityLink.hidden = !cityLabel;
  if (cityLabel) {
    grassCityLink.href = 'knowledge-city.html?' + new URLSearchParams({place: selected.id});
    grassCityLink.textContent = '進入 3D ' + cityLabel + ' →';
  }
  drawRelatedReading(readings);
  drawGuide(entry, route);
  resetObservationFilters();
  drawObservationList();
}

function drawMapReturn(url) {
  const mapped = url.searchParams.get('from') === 'eco-map' ||
    (url.searchParams.get('from') === 'forest' && url.searchParams.get('via') === 'eco-map');
  mapReturn.hidden = !selected || !mapped;
  if (mapReturn.hidden) return;

  const target = new URL('ecology-profile.html', url);
  for (const key of ['group', 'searchReturn']) {
    if (url.searchParams.has(key)) target.searchParams.set(key, url.searchParams.get(key));
  }
  const entry = url.searchParams.get('mapText');
  if (mapEntries.some(scene => scene.map.id === entry)) target.hash = 'map-text-' + entry;
  writeTrailLocation(target);
  mapReturn.href = target.pathname + target.search + target.hash;
}

function drawWaterControls() {
  const id = selected?.id;
  const route = observationRoutes.get(id);
  const value = waterByScene.get(id) ?? 'low';
  waterControls.hidden = !route;
  estuaryHighWater.setAttribute('display', id === 'ecosystem-estuary' && value === 'high' ? 'inline' : 'none');
  lakeLevel.hidden = id !== 'ecosystem-lake';
  if (!route) return;

  waterControls.setAttribute('aria-label', route.waterLabel);
  waterLow.textContent = route.low.label;
  waterHigh.textContent = route.high.label;
  waterLow.setAttribute('aria-pressed', String(value === 'low'));
  waterHigh.setAttribute('aria-pressed', String(value === 'high'));
  waterStatus.textContent = route[value].description;
  if (!lakeLevel.hidden) {
    const y = value === 'high' ? 11 : 33;
    lakeWater.setAttribute('y', y);
    lakeWater.setAttribute('height', 53 - y);
    lakeLine.setAttribute('y1', y);
    lakeLine.setAttribute('y2', y);
  }
  const target = new URLSearchParams({scene: id, [route.waterParam]: value});
  if (fromIsland) target.set('ecoEntry', 'island');
  cityLink.textContent = '進 3D ' + route.label;
  cityLink.href = 'knowledge-city.html?' + target;
  if (!guideIsland.hidden) guideIsland.href = cityLink.getAttribute('href');
  sceneArt.querySelector('svg')?.setAttribute('data-tide', value);
}

function setWaterLevel(value) {
  const route = observationRoutes.get(selected?.id);
  if (!route) return;
  waterByScene.set(selected.id, value);
  const url = new URL(location.href);
  url.searchParams.set(route.waterParam, value);
  history.replaceState(history.state, '', url);
  drawWaterControls();
}

waterLow.addEventListener('click', () => setWaterLevel('low'));
waterHigh.addEventListener('click', () => setWaterLevel('high'));
islandReturn.hidden = !fromIsland;
const initialIslandCard = fromIsland && profileRoutes.get(initialScene)?.islandCard;
if (initialIslandCard) islandReturn.hash = 'island-eco-' + initialIslandCard.id;

function showScene(id, animate = true, {index = trailIndex, mapEntry, completed = false} = {}) {
  located?.element.removeAttribute('data-located');
  located = null;
  selected = sceneById.get(id) ?? null;
  showAllObservations = false;
  guideShowAll = false;
  applySceneArt();
  drawMapPins();
  trailIndex = index;
  trailCompleted = completed;
  directory.open = false;
  if (selected) stage.dataset.focused = selected.id;
  else delete stage.dataset.focused;
  workspace.toggleAttribute('data-focused', Boolean(selected));
  stage.toggleAttribute('data-subscene',Boolean(selected?.parent));
  measure();
  const url = new URL(location.href);
  if (url.searchParams.get('scene') !== selected?.id) {
    url.searchParams.delete('locate');
    url.searchParams.delete('ecoReading');
    url.searchParams.delete('ecoPoint');
    url.searchParams.delete('ecoFocus');
    const formerEntry = url.searchParams.has('scene');
    if (['#intertidal', '#nearshore'].includes(url.hash) || duneRegions.has(url.hash) ||
        url.hash.startsWith('#band-') || (selected && !formerEntry && url.hash.startsWith('#map-text-'))) url.hash = '';
    const articleBack = byId('profile-article-return');
    if (articleBack) articleBack.hidden = true;
  }
  if (selected) url.searchParams.set('scene', selected.id);
  else url.searchParams.delete('scene');
  for (const [scene, route] of observationRoutes) {
    if (selected?.id !== scene) url.searchParams.delete(route.waterParam);
    else if (waterByScene.has(scene)) url.searchParams.set(route.waterParam, waterByScene.get(scene));
  }
  if (mapEntry) {
    url.searchParams.set('from', 'eco-map');
    url.searchParams.delete('via');
    url.searchParams.set('mapText', mapEntry.map.id);
    if (mapEntry.id === selected?.id && mapEntry.map.section) url.hash = mapEntry.map.section;
  }
  writeTrailLocation(url, selected?.id);
  if (url.href !== location.href || Boolean(history.state?.ecologyTrailCompleted) !== trailCompleted) {
    history.replaceState({...history.state, ecologyTrailCompleted: trailCompleted}, '', url);
  }
  drawDirectory();
  drawMapReturn(url);
  drawInspector();
  drawWaterControls();
  drawTrail();
  const target = sceneCamera(selected);
  if (animate) flyTo(target);
  else paint(target);
  byId('profile-status').textContent = selected ? '目前場景為' + sceneName(selected) : '已回到生態剖面全景';
}

function locateObservation(id) {
  const target = observationById.get(id);
  if (!target) return;

  if (selected?.id !== target.observation.scene) showScene(target.observation.scene, false);
  cancelAnimationFrame(animation);
  const [x, y] = target.point;

  located?.element.removeAttribute('data-located');
  located = target;
  drawMapPins(target);
  halo.setAttribute('cx', x);
  halo.setAttribute('cy', y);
  halo.setAttribute('rx', target.observation.size[0] / 2 + 4);
  halo.setAttribute('ry', target.observation.size[1] / 2 + 4);
  paint({x, y, zoom: Math.max(camera.zoom, target.observation.zoom)});
  drawProgress();
  target.element.setAttribute('data-located', '');
  byId('profile-status').textContent = '已在剖面標出' + target.observation.label;
  const focus = target.element.hidden ? stage : target.element;
  stage.scrollIntoView({block:'nearest', behavior:'instant'});
  focus.scrollIntoView({block:'nearest', behavior:'instant'});
  focus.focus({preventScroll:true});
}

workspace.addEventListener('profile-locate', event => {
  locateObservation(event.target.dataset.profileObservation);
});

function zoomAt(factor, fromX, fromY, toX = fromX, toY = fromY) {
  cancelAnimationFrame(animation);
  const zoom = clamp(camera.zoom * factor, 1, maxZoom);
  const before = viewport.base * camera.zoom, after = viewport.base * zoom;
  const cx = viewport.width / 2, cy = viewport.height / 2;
  paint({
    zoom,
    x: camera.x + (fromX - cx) / before - (toX - cx) / after,
    y: camera.y + (fromY - cy) / before - (toY - cy) / after
  });
}

function zoomInPlace(factor) {
  zoomAt(factor, viewport.width / 2, viewport.height / 2);
}

reset.addEventListener('click', () => {
  showScene('');
  stage.focus({preventScroll:true});
});
larger.addEventListener('click', () => zoomInPlace(1.45));
smaller.addEventListener('click', () => zoomInPlace(1 / 1.45));
observationJump?.addEventListener('click', () => {
  observationTitle.scrollIntoView({block:'start', behavior:'instant'});
  observationTitle.focus({preventScroll:true});
});

stage.addEventListener('keydown', event => {
  if (event.key === 'Escape' && stage.hasAttribute('data-touch-active')) {
    event.preventDefault();
    setTouchActive(false);
    touchToggle.focus({preventScroll:true});
    return;
  }
  if (event.target !== stage) return;
  const move = {ArrowLeft:[-48,0], ArrowRight:[48,0], ArrowUp:[0,-48], ArrowDown:[0,48]}[event.key];
  if (move) zoomAt(1, move[0], move[1], 0, 0);
  else if (event.key === '+' || event.key === '=') zoomInPlace(1.45);
  else if (event.key === '-') zoomInPlace(1 / 1.45);
  else if (event.key === 'Home') showScene('');
  else return;
  event.preventDefault();
});

stage.addEventListener('wheel', event => {
  if (!event.ctrlKey && !event.metaKey) return;
  event.preventDefault();
  const rect = stage.getBoundingClientRect();
  zoomAt(event.deltaY > 0 ? 1 / 1.18 : 1.18, event.clientX-rect.left, event.clientY-rect.top);
}, {passive:false});

const pointers = new Map();
let dragged = false;
function setTouchActive(active) {
  stage.toggleAttribute('data-touch-active', active);
  touchToggle.setAttribute('aria-pressed', String(active));
  if (active) return;
  for (const id of pointers.keys()) {
    if (stage.hasPointerCapture(id)) stage.releasePointerCapture(id);
  }
  pointers.clear();
  dragged = false;
  stage.removeAttribute('data-dragging');
}

touchToggle?.addEventListener('click', () => setTouchActive(!stage.hasAttribute('data-touch-active')));

function gesture() {
  const [a,b] = pointers.values();
  return b ? {x:(a.x+b.x)/2, y:(a.y+b.y)/2, width:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
    : {x:a.x, y:a.y, width:1};
}

stage.addEventListener('pointerdown', event => {
  if (event.button !== 0 || pointers.size >= 2) return;
  if (!pointers.size) dragged = false;
  if (event.pointerType === 'touch' && !stage.hasAttribute('data-touch-active')) return;
  const control = event.target.closest('button, a');
  if (control && event.pointerType !== 'touch') return;
  cancelAnimationFrame(animation);
  pointers.set(event.pointerId, {x:event.clientX, y:event.clientY});
  if (pointers.size === 2) {
    for (const id of pointers.keys()) stage.setPointerCapture(id);
    dragged = true;
    stage.setAttribute('data-dragging', '');
  } else if (!control) {
    stage.setPointerCapture(event.pointerId);
  }
});
stage.addEventListener('pointermove', event => {
  const prior = pointers.get(event.pointerId);
  if (!prior) return;
  if (!dragged) {
    if (Math.hypot(event.clientX - prior.x, event.clientY - prior.y) < 6) return;
    dragged = true;
    stage.setPointerCapture(event.pointerId);
    stage.setAttribute('data-dragging', '');
  }
  const old = gesture();
  pointers.set(event.pointerId, {x:event.clientX, y:event.clientY});
  const next = gesture(), rect = stage.getBoundingClientRect();
  zoomAt(next.width/old.width, old.x-rect.left, old.y-rect.top, next.x-rect.left, next.y-rect.top);
});
for (const name of ['pointerup','pointercancel','lostpointercapture']) {
  stage.addEventListener(name, event => {
    // Capturing a touch that began on a pin first releases that pin's capture.
    if (name === 'lostpointercapture' && event.target !== stage) return;
    pointers.delete(event.pointerId);
    if (!pointers.size) stage.removeAttribute('data-dragging');
  });
}
stage.addEventListener('click', event => {
  if (!dragged || !event.detail || !event.target.closest('.profile-pin')) return;
  event.preventDefault();
  event.stopPropagation();
}, true);

new ResizeObserver(() => {
  if (viewport?.width === stage.clientWidth && viewport.height === stage.clientHeight) return;
  cancelAnimationFrame(animation);
  measure();
  if (viewport.base) paint(selected ? sceneCamera(selected) : camera);
}).observe(stage);

stage.tabIndex = 0;
stage.setAttribute('data-ready', '');
for (const id of ['profile-tools','profile-camera','profile-map-instructions']) byId(id)?.removeAttribute('hidden');
const savedStop = initial.searchParams.get('ecoTrailStop') || initialScene;
const savedIndex = initial.searchParams.get('ecoTrail') === trailName
  ? MOUNTAIN_TO_SEA.findIndex(stop => stop.scene === savedStop) : -1;
const completed = savedIndex < 0 && initialScene === lastTrailStop && history.state?.ecologyTrailCompleted === true;
showScene(initialScene, false, {index: savedIndex, completed});
const restoredEntry = !selected && initial.hash.startsWith('#map-text-') && byId(initial.hash.slice(1));
if (!selected && groupButtons.some(button=>button.dataset.group===initial.searchParams.get('group'))) directory.open = true;
if (restoredEntry && directoryList.contains(restoredEntry)) {
  directory.open = true;
  requestAnimationFrame(()=>restoredEntry.focus());
}
const requestedPoint = initial.searchParams.get('ecoPoint');
const requestedLocation = initial.searchParams.get('locate');
if (supportsCards && initialIslandCard && requestedPoint === initialIslandCard.id) {
  requestAnimationFrame(() => {
    const trigger = byId('profile-island-card');
    if (!trigger || selected?.id !== initialScene) return;
    const url = new URL(location.href);
    url.searchParams.delete('ecoPoint');
    url.searchParams.delete('ecoFocus');
    history.replaceState(history.state, '', url);
    trigger.focus();
    trigger.click();
  });
}
if (!requestedPoint && OBSERVATIONS.some(item => item.id === requestedLocation && item.scene === selected?.id)) {
  requestAnimationFrame(() => locateObservation(requestedLocation));
}
const dunePoint = selected?.id === 'ecosystem-dune' ? duneRegions.get(initial.hash) : undefined;
const resume = speciesPins.find(({observation}) =>
  observation.scene === selected?.id && observation.point &&
  observation.point === (requestedPoint ?? dunePoint));
if (resume) {
  requestAnimationFrame(() => {
    const focus = requestedPoint ? initial.searchParams.get('ecoFocus') : null;
    const fromList = focus === 'list';
    const directory = !requestedPoint && initial.hash.endsWith('directory');
    if (requestedPoint && !fromList &&
        (!mapPins.includes(resume) || (focus === 'map' && resume.element.hidden))) {
      locateObservation(resume.observation.id);
    }
    let trigger = resume.element;
    if (fromList || directory || !resume.element.isConnected || resume.element.hidden) {
      trigger = observationLinks.querySelector(`[data-profile-point="${resume.observation.point}"]`);
      if (!trigger) {
        showAllObservations = true;
        drawObservationList();
        trigger = observationLinks.querySelector(`[data-profile-point="${resume.observation.point}"]`);
      }
    }
    if (!trigger) return;
    if (fromList || focus === 'map') trigger.scrollIntoView({block:'nearest', behavior:'instant'});
    trigger.focus({preventScroll:!directory});
    if (!requestedPoint || !supportsCards) return;
    const url = new URL(location.href);
    url.searchParams.delete('ecoPoint');
    url.searchParams.delete('ecoFocus');
    history.replaceState(history.state, '', url);
    trigger.click();
  });
}
