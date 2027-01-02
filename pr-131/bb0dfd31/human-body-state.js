import { SYSTEMS } from './human-body-data.js';

export const fullCamera = [0, .854, 3.22, 0, .854, 0];
export const torsoCamera = [0, 1.155, 1.35, 0, 1.155, 0];

export function organAppearance({system, organ, step}, id) {
  const selected = id === organ;
  const inSystem = SYSTEMS[system].parts.includes(id);
  const visible = system === 'all'
    ? !['pulmonary-arteries','pulmonary-veins'].includes(id)
    : inSystem || id === 'heart' || id === 'lungs';
  const hasSelection = Boolean(organ) && step === null;
  const dim = !inSystem || (hasSelection && !selected) ||
    (step !== null && !selected && id !== 'heart' && id !== 'lungs');
  const translucentLung = system === 'circulation' && id === 'lungs' && !selected;
  return {
    visible, selected,
    foreground: hasSelection && selected,
    opacity: dim ? .14 : translucentLung ? .35 : 1
  };
}

function readCamera(value) {
  if (!value) return null;
  const values = value.split(',').map(Number);
  if (values.length !== 6 || values.some(number => !Number.isFinite(number) || Math.abs(number) > 6)) return null;
  const [x, y, z, tx, ty, tz] = values;
  const distance = Math.hypot(x - tx, y - ty, z - tz);
  return Math.abs(tx) <= .5 && ty >= 0 && ty <= 1.72 && Math.abs(tz) <= .45 &&
    distance >= .23 && distance <= 5.6 ? values : null;
}

export function readBodyState(url) {
  const request = url.searchParams.get('system');
  const system = Object.hasOwn(SYSTEMS, request) ? request : 'all';
  const organ = url.searchParams.get('organ');
  return {
    system,
    organ: SYSTEMS[system].parts.includes(organ) ? organ : null,
    camera: readCamera(url.searchParams.get('camera'))
  };
}

export function writeBodyState(url, state) {
  const params = url.searchParams;
  for (const key of ['system','organ','camera']) params.delete(key);
  if (state.system !== 'all') params.set('system', state.system);
  if (state.organ) params.set('organ', state.organ);
  if (state.camera && !state.camera.every((value, i) => Math.abs(value - fullCamera[i]) < .001)) {
    params.set('camera', state.camera.map(value => Number(value.toFixed(4))).join(','));
  }
  return url;
}

// A one-use stop number plus the previous atlas view, so exiting still works after reading.
export function readBloodTour(url) {
  if (url.searchParams.get('system') !== 'circulation' || url.searchParams.has('organ')) return null;
  const match = /^([1-4])(?:\|([a-z0-9%.,=&-]{1,180}))?$/i.exec(url.searchParams.get('bloodTour') || '');
  if (!match) return null;
  const exit = new URL('/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/human-body.html', url);
  if (match[2]) exit.search = match[2];
  return {step:Number(match[1]) - 1, before:readBodyState(exit)};
}

export function writeBloodTour(url, tour) {
  url.searchParams.delete('bloodTour');
  if (tour && [0,1,2,3].includes(tour.step) && url.searchParams.get('system') === 'circulation' &&
      !url.searchParams.has('organ')) {
    const exit = writeBodyState(new URL('/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/human-body.html', url), tour.before).search.slice(1);
    url.searchParams.set('bloodTour', String(tour.step + 1) + (exit ? '|' + exit : ''));
  }
  return url;
}

export function fromBloodCheck(url) {
  return url.searchParams.get('system') === 'circulation' && url.searchParams.get('bloodReading') === 'check';
}

export function bodyReturn(raw, base) {
  if (!raw) return null;
  try {
    const saved = new URL(raw, base);
    const url = new URL('/huangchiwei05180518-arch/learning-lab-explore/pr-preview/pr-131/bb0dfd31/human-body.html', base);
    if (saved.origin !== url.origin || saved.username || saved.password ||
        !/^\/huangchiwei05180518-arch\/learning-lab-explore\/pr-preview\/pr-131\/bb0dfd31\/human-body(?:\.html)?$/.test(saved.pathname)) return null;
    writeBodyState(url, readBodyState(saved));
    writeBloodTour(url, readBloodTour(saved));
    if (fromBloodCheck(saved)) url.searchParams.set('bloodReading', 'check');
    const rawSearch = saved.searchParams.get('searchReturn');
    if (rawSearch) {
      const search = new URL(rawSearch, base);
      if (search.origin === url.origin && !search.username && !search.password &&
          /^\/huangchiwei05180518-arch\/learning-lab-explore\/pr-preview\/pr-131\/bb0dfd31\/articles(?:\.html)?$/.test(search.pathname) && search.hash === '#found-guide-human-body') {
        url.searchParams.set('searchReturn', search.pathname + search.search + search.hash);
      }
    }
    return url;
  } catch {
    return null;
  }
}