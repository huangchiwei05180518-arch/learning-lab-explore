import {drawScene} from './landmark-art.js';
import {createWalk} from './landmark-walk.js';

const byId = id => document.getElementById(id);
const query = new URLSearchParams(location.search);
const placeId = query.get('place');
const place = window.ISLAND_LANDMARKS.find(entry => entry.id === placeId);
const title = byId('title'), choices = byId('choices'), result = byId('result');
const progress = byId('progress'), task = byId('task'), caption = byId('caption');
const ctx = byId('scene').getContext('2d');

function setTask(question, controls, detail = '', answer = '', redirectFocus = false) {
  const oldAction = document.activeElement?.textContent;
  task.textContent = question;
  progress.textContent = detail;
  result.textContent = answer;
  choices.replaceChildren();
  let nextFocus;
  for (const control of controls) {
    const element = document.createElement('button');
    element.type = 'button';
    element.textContent = control.label;
    if (control.primary) element.className = 'primary';
    if (control.selected != null) element.setAttribute('aria-pressed', String(control.selected));
    element.disabled = Boolean(control.disabled);
    element.addEventListener('click', control.run);
    if (element.textContent === oldAction && !element.disabled) nextFocus = element;
    choices.append(element);
  }
  if (redirectFocus) (nextFocus ?? choices.querySelector('button:not(:disabled)') ?? task).focus({preventScroll:true});
}
function renderView(state = {}) {
  if (ctx) drawScene(ctx, place, state);
  caption.textContent = state.detail ?? place.clue;
}
if (!place) {
  title.textContent = '找不到這個地標';
  byId('clue').textContent = '請回臺灣總圖，重新選擇縣市與地標。';
} else if (place.external) {
  location.replace(new URL(place.external, location.href));
} else {
  const county = window.ISLAND_COUNTIES[place.county];
  document.title = place.name + '｜知識島';
  byId('location').textContent = county.name + (place.route ? ' · 2D 試走' : ' · 地標觀察');
  title.textContent = place.name;
  byId('clue').textContent = place.clue;
  byId('back').href = './?' + new URLSearchParams({county:place.county,return:place.id});
  const from = query.get('from');
  if (place.id === 'changhua-roundhouse' && ['rail-tour','rail-geography','city-geography'].includes(from)) {
    const railBack = byId('back-rail-tour');
    railBack.hidden = false;
    if (from === 'rail-geography') railBack.href = './rail-geography.html?resume=1';
    if (from === 'city-geography') railBack.href = '../knowledge-city.html?world=central&resume=1';
  }
  byId('source').href = place.source;
  const related = byId('related');
  if (place.related) {
    related.hidden = false;
    [related.textContent, related.href] = place.related;
  }
  byId('references').hidden = false;
  byId('workspace').hidden = false;
  if (place.route) {
    createWalk(place, setTask, renderView);
  } else {
    let selected = -1;
    const order = [...place.id].reduce((sum,ch)=>sum+ch.charCodeAt(0),0)%2 ? [0,1] : [1,0];
    function paint(fromAction = false) {
      renderView({selected,detail: place.clue + '（教學示意）'});
      const feedback = selected === 0 ? place.explanation :
        selected === 1 ? '再比較「' + place.choices[0] + '」。' + place.explanation : '';
      setTask(place.question,order.map(index=>({label:place.choices[index],selected:selected===index,
        run:()=>{selected=index;paint(true);}})),'',feedback,fromAction);
    }
    paint();
  }
}
