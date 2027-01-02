// This device only. Stamps and stars remain independent of practice.
// A waiting time is a suggestion, never a deadline or a grade.
const key='knowledge-island:practice:1',day=86400000;
let memory=new Map(),local=true;
function read(){
  if(local)try{
    memory=new Map(JSON.parse(localStorage.getItem(key)||'[]'));
  }catch{local=false;}
  return memory;
}
function save(){
  if(local)try{localStorage.setItem(key,JSON.stringify([...memory]));}catch{local=false;}
}
export function remember(id,correct,now=Date.now()){
  const records=read(),last=records.get(id);
  // An unscored observation must not clear a missed prediction. Replaying
  // the same result cannot advance the 1, 3, 7 day intervals early.
  if(correct==null&&last?.retry)return;
  if(correct===false){
    records.set(id,{retry:true,at:now});
  }else{
    if(last?.due>now&&last.at<=now)return;
    const stage=last?.due&&last.at<=now?Math.min((last.stage||0)+1,2):0;
    records.set(id,{at:now,due:now+[1,3,7][stage]*day,stage});
  }
  save();
}

// Input is limited to reachable, unlocked instruments, nearest first.
// Give an older invitation a chance even with new mistakes coming in.
export function recommend(available,has,now=Date.now()){
  const records=read();
  let changed=false,first=null;
  for(const goal of available){
    const id=goal.id,done=has(id);
    let item=records.get(id),kind='new',since,headStart=0;
    if(!done){
      if(!Number.isFinite(item?.waiting)||item.waiting>now){
        item={waiting:now};records.set(id,item);changed=true;
      }
      since=item.waiting;
    }else if(item?.retry){
      kind='retry';since=item.at;headStart=4;
    }else if(item?.due<=now){
      kind='due';since=item.due;headStart=2;
    }else continue; // Never infer forgetting from an undated old stamp.
    const waited=Math.floor(Math.max(0,now-since)/day);
    const score=waited+headStart;
    if(!first||score>first.score)first={goal,kind,score,waited};
  }
  if(changed)save();
  return first;
}
