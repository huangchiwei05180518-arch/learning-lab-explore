import {element} from '../city/reading.js';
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
if (placeId === 'changhua-roundhouse') {
  location.replace('./world.html?county=N');
} else if (!place) {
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
  byId('source').href = place.source;
  const related = byId('related');
  if (place.related) {
    related.hidden = false;
    [related.textContent, related.href] = place.related;
  }
  byId('references').hidden = false;
  byId('workspace').hidden = false;
  if (placeId === 'old-taichung-station') {
    byId('workspace').after(stationHistory());
    byId('back').href = './world.html?county='+place.county;
  }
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

function stationHistory(){
  const lesson=element('section',null,{class:'actions','aria-label':'站前觀察'});
  lesson.append(element('h2','站前找三處'),
    element('img',null,{src:'./station-history.webp',width:680,height:410,loading:'lazy',alt:'舊站正面與兩翼，歷史建築教學示意圖'}),
    element('p','站在廣場看正面。先指出中央那座較高的鐘塔，再找鐘塔左、右兩旁的翼樓。觀察翼樓窗戶和白色飾帶是不是重複排列。'));
  const timeline=element('ol');
  for(const label of [
    '1905：臺中首座火車站設立。',
    '1917：第二代站房完成，就是眼前這座舊站的主體。',
    '2016：高架新站啟用，接手旅客服務。'
  ])timeline.append(element('li',label));
  lesson.append(timeline,element('p','想一想：為什麼同一個站區先後有三代站房，現在卻還能看到舊站？'));
  const answer=element('details');
  answer.append(element('summary','核對我的觀察'),
    element('p','鐘塔在中央，兩翼都有成排窗戶與白飾帶。三代站房接續服務同一站區，不是同一棟房子。鐵路改為高架後，新站接手營運；1917 年的舊站則作為文化資產保存。'));
  lesson.append(answer,element('p','外觀與年代參考臺中市文化資產處及文化部資料；模型未使用歷史照片貼圖。',{}));
  return lesson;
}
