// One page visit, shared by the pad, flight and crew deck. Keep only
// serialisable readings, never an element, texture, image or live callback.
import {complete} from '../learning-record.js';
const missions=new Map();

export function visit(id,name){
  if(!missions.has(id))missions.set(id,{name,runs:[],choice:null});
}
// A visit alone is not evidence that the instrument has been used.
export function measured(id){return !!missions.get(id)?.runs.length;}

// The status board receives display strings only. Looking at the board
// must never create a visit or mutate the retained equipment settings.
export function readings(id){
  return missions.get(id)?.runs.map(({setup,summary})=>({setup,summary}))??[];
}

export function session(id,name,defaults){
  visit(id,name);
  const test=missions.get(id);
  test.name=name;
  test.values??={...defaults};
  return missions.get(id);
}

export function record(test,reading){
  // A double tap / replay is not an independent comparison.
  const same=test.runs.at(-1)?.setup===reading.setup;
  if(same)test.runs.pop();
  test.runs.push(reading);
  if(test.runs.length>2)test.runs.shift();
  for(const [id,entry] of missions)if(entry===test){
    complete(id,test.choice==null?undefined:test.verdict?.correct);
  }
}

export function showLog(parent){
  parent.replaceChildren();
  const add=(tag,text)=>{
    const e=document.createElement(tag);
    e.textContent=text;parent.append(e);
  };
  const passport=document.createElement('button');
  passport.type='button';passport.dataset.passport='';passport.textContent='學習護照';
  passport.setAttribute('aria-haspopup','dialog');parent.append(passport);
  add('p','本頁每站保留最近兩組不同設定，重新整理就會清除。');
  for(const test of missions.values()){
    add('h3',test.name);
    if(!test.runs.length)add('p','已到站，尚未留下讀值。');
    for(const run of test.runs){
      add('p',run.setup+'。'+run.summary+'。'+run.verdict);
    }
  }
  if(missions.has('studyFlight')&&!missions.has('missionBoard'))add('p','還沒到任務控制室。從太空中心門口選「進任務控制室」，可以比較飛行高度。');
}
