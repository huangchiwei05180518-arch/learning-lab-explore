// One page visit, shared by the pad, flight and crew deck. Keep only
// serialisable readings, never an element, texture, image or live callback.
const missions=new Map();

export function session(id,name,defaults){
  if(!missions.has(id))missions.set(id,{name,values:{...defaults},runs:[],choice:null});
  return missions.get(id);
}

export function record(test,reading){
  // A double tap / replay is not an independent comparison.
  const same=test.runs.at(-1)?.setup===reading.setup;
  if(same)test.runs.pop();
  test.runs.push(reading);
  if(test.runs.length>2)test.runs.shift();
}

export function showLog(parent){
  parent.replaceChildren();
  const add=(tag,text)=>{
    const e=document.createElement(tag);
    e.textContent=text;parent.append(e);
  };
  add('p','本頁每站保留最近兩組不同設定，重新整理就會清除。');
  for(const test of missions.values()){
    add('h3',test.name);
    if(!test.runs.length)add('p','已到站，尚未留下讀值。');
    for(const run of test.runs){
      add('p',run.setup+'。'+run.summary+'。'+run.verdict);
    }
  }
  if(!missions.size)add('p','可在任務控制室操作設備，或停靠後進太空站做實驗。');
}
