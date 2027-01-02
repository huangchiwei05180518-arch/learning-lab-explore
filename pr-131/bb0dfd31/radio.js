import {state, contrast} from './radio-model.js';

// Observation settings belong to this visit/link, not to all future visitors.
// The existing Moon return links carry the full current URL back from a chapter.
const here = new URL(location.href);
const sideChoices = ['near', 'far'], timeChoices = ['day', 'night'];
const choice = (value, options, fallback) => options.includes(value) ? value : fallback;
let side = choice(here.searchParams.get('side'), sideChoices, 'near');
let time = choice(here.searchParams.get('time'), timeChoices, 'day');
let axis = sideChoices.includes(here.searchParams.get('side')) && timeChoices.includes(here.searchParams.get('time'))
  ? choice(here.searchParams.get('compare'), ['side','time'], '') : '';
const sideButtons = [...document.querySelectorAll('[data-side]')];
const timeButtons = [...document.querySelectorAll('[data-time]')];
function render() {
  const s = state(side,time);
  for (const [id,blocked] of [['earth',s.earthBlocked], ['sun',s.sunBlocked]]) {
    document.querySelector('#'+id+'-route').classList.toggle('blocked',blocked);
    document.querySelector('#'+id+'-line').textContent = blocked ? '── 月球遮蔽 ┃' : '────→ 直接到達';
  }
  document.querySelector('#result').textContent = contrast(side,time,axis) || s.text;
  for (const b of sideButtons) b.setAttribute('aria-pressed', b.dataset.side === side);
  for (const b of timeButtons) b.setAttribute('aria-pressed', b.dataset.time === time);
}
function update(changed) {
  axis = changed;
  const url = new URL(location.href);
  url.searchParams.set('side',side);
  url.searchParams.set('time',time);
  url.searchParams.set('compare',axis);
  render();
  try {history.replaceState(history.state,'',url)} catch {} // Interaction must still work if history writes are unavailable.
}
for (const b of sideButtons) b.onclick = () => {if (side !== b.dataset.side) {side=b.dataset.side; update('side')}};
for (const b of timeButtons) b.onclick = () => {if (time !== b.dataset.time) {time=b.dataset.time; update('time')}};
render();
