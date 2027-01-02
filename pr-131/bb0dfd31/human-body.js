import { BODY_GUIDES, ORGANS, SYSTEMS } from './human-body-data.js';
import { readBodyState, writeBodyState, readBloodTour, writeBloodTour, fromBloodCheck, fullCamera, torsoCamera } from './human-body-state.js?v=blood-return-2';

const byId = id => document.getElementById(id);
const systems = byId('body-systems');
const organPicker = byId('body-organs');
const choices = byId('organ-choices');
const info = byId('body-organ-info');
const workspace = byId('body-workspace');
const stage = byId('body-viewport');
const preview = byId('body-preview');
const canvas = byId('body-canvas');
const marker = byId('body-marker');
const status = byId('body-load');
const dialog = byId('body-knowledge');
const start = byId('start-body-tour');
const tourTitle = byId('tour-title');
const tourSteps = byId('tour-steps');
const tourStory = byId('tour-story');
const tourNote = byId('tour-note');
const play = byId('tour-play');
const initial = new URL(location.href);
const instructions = byId('body-instructions');
const defaultInstructions = '點選器官即可近看，按「全身」回到全景。可拖曳旋轉、雙指縮放，或用方向鍵轉動。';
const cards = new Map(knowledgeCardRecords.map(record => [record.id, record]));
const state = readBodyState(initial);
let pendingFocus = state.camera ? null : state.organ;
let viewer;
let pendingLoad = 0;
let viewFailed = false;
let tour = null;
let clock = 0;
let cardOpener;

function element(tag, content, attrs = {}) {
  const node = document.createElement(tag);
  if (content) node.textContent = content;
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
}

function currentState() {
  return {...state, camera: viewer?.getCamera() ?? state.camera};
}

function storeState() {
  const address = writeBloodTour(writeBodyState(new URL(location.href), currentState()), null);
  if (address.href !== location.href) history.replaceState(history.state, '', address);
}

function cameraChanged() {
  pendingFocus = null;
  storeState();
}

function focusPendingOrgan() {
  if (!pendingFocus || canvas.hidden || !viewer?.focusOrgan(pendingFocus)) return false;
  pendingFocus = null;
  return true;
}

function articleLink(path, organ = state.organ, generalReading = false) {
  const url = new URL(path, location.href);
  const back = writeBodyState(new URL(location.href), {...currentState(), organ});
  const bloodArticle = url.origin === location.origin && url.pathname === '/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/human-circulation.html';
  if (!bloodArticle || !fromBloodCheck(back)) back.searchParams.delete('bloodReading');
  if (bloodArticle && generalReading && fromBloodCheck(back)) url.hash = 'check';
  writeBloodTour(back, bloodArticle && tour?.system === 'circulation' ? tour : null);
  url.searchParams.set('bodyReturn', back.pathname + back.search);
  return url.pathname + url.search + url.hash;
}

function setStatus(text) {
  status.hidden = !text;
  status.textContent = text;
}

function setIllustration() {
  const suffix = state.system === 'all' ? '' : '-' + state.system;
  const src = 'assets/human/body' + suffix + '-front.webp';
  if (preview.getAttribute('src') !== src) preview.src = src;
  const visible = state.system === 'all' ? '心臟、肺、胃和腸道' : SYSTEMS[state.system].parts.map(id => ORGANS[id].name).join('、');
  preview.alt = '人體正面解剖模型，可見' + visible + '。';
}

function useIllustration() {
  viewFailed = true;
  pendingFocus = null;
  viewer = undefined;
  canvas.hidden = true;
  marker.hidden = true;
  preview.hidden = false;
  stage.dataset.view = 'illustration';
  byId('body-camera').hidden = true;
  drawInstructions();
  setIllustration();
  setStatus('已切換為平面圖');
  if (tour) {
    tour.playing = false;
    cancelAnimationFrame(clock);
    showTour();
  }
}

function drawInstructions() {
  instructions.textContent = canvas.hidden
    ? '目前顯示平面圖。可用器官清單查看介紹，或選擇導覽逐步閱讀。'
    : tour?.guide.instructions ?? defaultInstructions;
}

async function loadSystem() {
  if (!viewer) return;
  const request = ++pendingLoad;
  const working = viewer;
  try {
    await working.loadSystem(state.system);
    if (request !== pendingLoad || viewer !== working) return;
    canvas.hidden = false;
    preview.hidden = true;
    stage.dataset.view = '3d';
    byId('body-camera').hidden = false;
    drawInstructions();
    working.resize();
    if (tour) showTour();
    else {
      syncView();
      if (focusPendingOrgan()) {
        drawOrgan();
        storeState();
      }
    }
    setStatus('');
  } catch {
    if (request !== pendingLoad || viewer !== working) return;
    working.dispose();
    useIllustration();
  }
}

function syncView() {
  const bloodStep = tour?.system === 'circulation' ? tour.step : null;
  viewer?.select({
    system: state.system,
    organ: tour?.guide.steps[tour.step].organ ?? state.organ,
    step: bloodStep
  });
  if (bloodStep !== null) viewer?.follow(bloodStep, tour.progress);
}

function guideSystem() {
  return state.system === 'all' ? (SYSTEMS.digestion.parts.includes(state.organ) ? 'digestion' : 'circulation') : state.system;
}

function drawGuideStart() {
  const guide = BODY_GUIDES[guideSystem()];
  start.hidden = Boolean(tour) || !guide;
  start.textContent = guide?.title ?? '';
}

function drawChoices() {
  choices.replaceChildren(...SYSTEMS[state.system].parts.map(id =>
    element('button', ORGANS[id].name, {type:'button', 'data-organ':id, 'aria-pressed':String(id === state.organ)})
  ));
}

function drawOrgan() {
  for (const button of choices.children) {
    const selected = button.dataset.organ === state.organ;
    button.setAttribute('aria-pressed', String(selected));
    if (selected && choices.scrollWidth > choices.clientWidth) {
      const rail = choices.getBoundingClientRect();
      const chip = button.getBoundingClientRect();
      choices.scrollLeft += Math.min(0, chip.left - rail.left - 4) + Math.max(0, chip.right - rail.right + 4);
    }
  }
  info.hidden = !state.organ;
  if (!state.organ) return;
  const organ = ORGANS[state.organ];
  byId('organ-name').textContent = organ.name;
  byId('organ-position').textContent = organ.position;
  byId('organ-summary').textContent = organ.summary;
  byId('organ-card').textContent = '知識卡 · ' + cards.get(organ.card).name;
  byId('organ-story').href = articleLink(organ.article);
}

function switchSystem(system, organ = null, updateHistory = true) {
  state.system = system;
  state.organ = SYSTEMS[system].parts.includes(organ) ? organ : null;
  if (tour || pendingFocus !== state.organ) pendingFocus = null;
  for (const button of systems.children) {
    button.setAttribute('aria-pressed', String(button.dataset.system === system));
  }
  byId('blood-legend').hidden = system !== 'circulation';
  drawGuideStart();
  drawChoices();
  drawOrgan();
  setIllustration();
  syncView();
  loadSystem();
  if (updateHistory) storeState();
}

function chooseOrgan(id) {
  if (id !== null && !SYSTEMS[state.system].parts.includes(id)) return;
  if (tour) stopTour(false);
  state.organ = id;
  pendingFocus = id;
  syncView();
  focusPendingOrgan();
  drawOrgan();
  drawGuideStart();
  byId('organ-status').textContent = id ? '已選取' + ORGANS[id].name + '，可查看位置和介紹。' : '已清除器官選取。';
  storeState();
}

function frameTourStep(step) {
  const target = step.view ?? step.organ;
  if (!viewer || canvas.hidden || tour.view === target) return;
  if (step.view === 'full') viewer.setCamera(fullCamera);
  else if (step.view === 'chest') {
    if (!viewer.focusBloodChest()) return;
  } else if (!viewer.focusOrgan(step.organ)) return;
  tour.view = target;
  storeState();
}

function updateTourStory() {
  if (!tour || tourStory.hidden) return;
  const {organ} = tour.guide.steps[tour.step];
  tourStory.href = articleLink(ORGANS[organ].article, organ);
}

function showTour() {
  const {steps, durations} = tour.guide;
  const step = steps[tour.step];
  byId('tour-count').textContent = '第 ' + (tour.step + 1) + '／' + steps.length + ' 步';
  byId('tour-step').textContent = step.title;
  byId('tour-copy').textContent = step.text;
  byId('prev-step').disabled = tour.step === 0;
  byId('next-step').disabled = tour.step === steps.length - 1;
  for (const button of tourSteps.querySelectorAll('button')) {
    if (Number(button.dataset.step) === tour.step) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  }
  syncView();
  frameTourStep(step);
  updateTourStory();
  play.hidden = viewFailed || !durations;
  play.disabled = !tour.view || canvas.hidden;
  play.textContent = tour.playing ? '暫停' : tour.progress === 1 ? '重播' : tour.progress > 0 ? '繼續播放' : '播放導覽';
  byId('tour-controls-hint').textContent = play.hidden || play.disabled
    ? '選上方的一站，或按「下一步」依序閱讀。'
    : '按「播放導覽」跟著血流移動，也可以用「下一步」一站一站看。';
}

function beginClock() {
  cancelAnimationFrame(clock);
  if (!tour?.playing) return;
  const {steps, durations} = tour.guide;
  let stepStarted = performance.now() - tour.progress * durations[tour.step];
  function advance(now) {
    if (!tour?.playing) return;
    tour.progress = Math.min(1, Math.max(0, now - stepStarted) / durations[tour.step]);
    viewer?.follow(tour.step, tour.progress);
    if (tour.progress === 1) {
      if (tour.step === steps.length - 1) {
        tour.playing = false;
        showTour();
        return;
      }
      tour.step++;
      tour.progress = 0;
      stepStarted = now;
      showTour();
    }
    clock = requestAnimationFrame(advance);
  }
  clock = requestAnimationFrame(advance);
}

function goToStep(step) {
  if (!tour?.guide.steps[step]) return;
  cancelAnimationFrame(clock);
  Object.assign(tour, {step, progress: 0, playing: false});
  showTour();
  const {top, height} = stage.getBoundingClientRect();
  if (top + height * .65 > innerHeight) workspace.scrollIntoView({block:'start', behavior:'instant'});
}

function startTour(resume = null) {
  const system = guideSystem();
  const guide = BODY_GUIDES[system];
  if (tour || !guide) return;
  const step = resume?.step ?? 0;
  const view = resume ? guide.steps[step].view : null;
  tour = {system, guide, before:resume?.before ?? currentState(), step, progress:0, playing:false, view};
  tourTitle.textContent = guide.title;
  tourNote.hidden = !guide.note;
  tourNote.textContent = guide.note ?? '';
  tourStory.hidden = system !== 'digestion';
  tourSteps.replaceChildren(...guide.steps.map((step, i) => {
    const item = element('li');
    item.append(element('button', step.label ?? ORGANS[step.organ].name, {type:'button', 'data-step':String(i)}));
    return item;
  }));
  workspace.setAttribute('data-touring', '');
  byId('body-tour').hidden = false;
  start.hidden = true;
  organPicker.hidden = true;
  if (system === 'digestion') {
    state.camera = torsoCamera;
    viewer?.setCamera(torsoCamera);
  }
  switchSystem(system);
  drawInstructions();
  showTour();
  workspace.scrollIntoView({block:'start', behavior:'instant'});
  const focus = resume ? tourSteps.querySelector(`button[data-step="${step}"]`) : tourTitle;
  focus?.focus({preventScroll:true});
}

function stopTour(restore) {
  const before = tour.before;
  tour = null;
  cancelAnimationFrame(clock);
  workspace.removeAttribute('data-touring');
  byId('body-tour').hidden = true;
  start.hidden = false;
  organPicker.hidden = false;
  drawInstructions();
  if (restore) {
    state.camera = before.camera;
    pendingFocus = before.camera ? null : before.organ;
    viewer?.setCamera(before.camera || fullCamera);
    switchSystem(before.system, before.organ);
  } else syncView();
}

function openCard(id) {
  const card = cards.get(id);
  if (!card) return;
  if (tour?.playing) {
    tour.playing = false;
    cancelAnimationFrame(clock);
    showTour();
  }
  cardOpener = document.activeElement;
  const art = card.photo || card.diagram;
  const figure = element('figure');
  figure.append(element('img', null, {src:art.path, alt:art.alt, decoding:'async'}));
  figure.append(element('figcaption', '原創圖解・非實拍'));
  const more = element('div', null, {class:'article-term-actions'});
  more.append(element('a', '閱讀對應段落', {href:articleLink(card.article)}),
    element('a', '閱讀資料來源', {href:card.reference}));
  byId('body-card-content').replaceChildren(
    element('p', card.label, {class:'article-term-category'}),
    element('h2', card.name, {id:'body-card-name'}),
    element('p', card.description), figure, more
  );
  dialog.showModal();
}

systems.replaceChildren(...Object.entries(SYSTEMS).map(([id, system]) =>
  element('button', system.name, {type:'button', 'data-system':id, 'aria-pressed':'false'})
));
systems.addEventListener('click', event => {
  const id = event.target.closest('[data-system]')?.dataset.system;
  if (!Object.hasOwn(SYSTEMS, id) || (id === state.system && !tour)) return;
  if (tour) stopTour(false);
  if (!SYSTEMS[id].parts.includes(state.organ)) {
    state.camera = id === 'digestion' ? torsoCamera : fullCamera;
    viewer?.setCamera(state.camera);
  }
  switchSystem(id, state.organ);
});
choices.addEventListener('click', event => {
  const id = event.target.closest('[data-organ]')?.dataset.organ;
  if (!Object.hasOwn(ORGANS, id)) return;
  chooseOrgan(id);
});
byId('clear-organ').addEventListener('click', () => {
  const previous = [...choices.children].find(button => button.dataset.organ === state.organ);
  chooseOrgan(null);
  previous?.focus({preventScroll:true});
});
start.addEventListener('click', () => startTour());
byId('end-tour').addEventListener('click', () => { stopTour(true); start.focus(); });
byId('prev-step').addEventListener('click', () => goToStep(tour.step - 1));
byId('next-step').addEventListener('click', () => goToStep(tour.step + 1));
tourSteps.addEventListener('click', event => {
  const step = event.target.closest('[data-step]')?.dataset.step;
  if (step !== undefined) goToStep(Number(step));
});
play.addEventListener('click', () => {
  if (!tour?.guide.durations || !tour.view || viewFailed) return;
  if (!tour.playing && tour.progress === 1) goToStep(0);
  tour.playing = !tour.playing;
  showTour();
  beginClock();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && tour?.playing) {
    tour.playing = false;
    cancelAnimationFrame(clock);
    showTour();
  }
});
byId('full-view').addEventListener('click', () => {
  viewer?.setCamera(fullCamera);
  if (!tour && state.organ) chooseOrgan(null);
  else cameraChanged();
});
byId('torso-view').addEventListener('click', () => viewer?.preset('torso'));
byId('zoom-out').addEventListener('click', () => viewer?.zoom(1.24));
byId('zoom-in').addEventListener('click', () => viewer?.zoom(.81));
byId('organ-card').addEventListener('click', () => openCard(ORGANS[state.organ]?.card));
byId('close-body-card').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => cardOpener?.focus({preventScroll:true}));
for (const event of ['pointerdown', 'focusin', 'click']) tourStory.addEventListener(event, updateTourStory);
for (const anchor of document.querySelectorAll('.body-readings a, #organ-story, [data-blood-fallback-reading]')) {
  const raw = anchor.getAttribute('href');
  const general = anchor.id !== 'organ-story';
  for (const type of ['pointerdown','focusin','click']) anchor.addEventListener(type, () => {
    anchor.href = articleLink(!general && state.organ ? ORGANS[state.organ].article : raw, state.organ, general);
  });
}
systems.hidden = false;
organPicker.hidden = false;
switchSystem(state.system, state.organ, false);
workspace.hidden = false;
const resumeBloodTour = readBloodTour(initial);
if (resumeBloodTour) startTour(resumeBloodTour);
byId('body-start-hint').hidden = false;
drawInstructions();
setStatus('正在載入 3D 模型');
try {
  const {createBodyView} = await import('./human-body-view.js');
  viewer = await createBodyView(canvas, marker, chooseOrgan, cameraChanged, useIllustration);
  viewer.setCamera(state.camera || fullCamera);
  await loadSystem();
} catch {
  useIllustration();
}