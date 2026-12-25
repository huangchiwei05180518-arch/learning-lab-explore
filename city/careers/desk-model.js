// A classroom game about checking information and revising an allocation.
// Turns and counters are fictional. No vehicle, water or weather physics.
const costs=Object.freeze({L:1,O:1,U:1,W:2,X:1,P:0});
const order=['L','O','U','W'];
export const message='weather-v1';
export const price=id=>Object.hasOwn(costs,id)?costs[id]:null;

export function intake(){
  return {turn:0,left:5,spent:0,version:null,done:[],moves:[],finished:false,passed:false};
}
export function missing(s){return order.filter(id=>!s.done.includes(id));}
function reject(state,error){return {state,error};}

export function bulletin(s,id){
  if(id!==message||s.version||s.turn!==2||s.finished)return reject(s,'消息已處理或尚未發布。');
  return {state:{...s,version:id}};
}

export function record(s,id){
  if(s.finished||s.turn>=4)return reject(s,'交接已結算，請先重新開始。');
  if(typeof id!=='string'||!Object.hasOwn(costs,id))return reject(s,'請從桌面選取一張卡。');
  if(s.done.includes(id))return reject(s,'已登記過，不必再花點數。');
  if(id==='W'&&s.version!==message)return reject(s,'第 3 回合才會收到新版。');
  const cost=costs[id];
  if(s.left<cost)return reject(s,'確認點不足，這回合還沒使用。');
  const updated={...s,turn:s.turn+1,left:s.left-cost,spent:s.spent+cost,
    moves:[...s.moves,id],done:id==='P'?s.done:[...s.done,id]};
  if(updated.turn===2)return bulletin(updated,message);
  if(updated.turn===4){updated.finished=true;updated.passed=!missing(updated).length;}
  return {state:updated};
}

// Each grid holds two alternative costs in vehicle icons and drops.
// The third order is a preview until both fixed orders have a selection.
const fixed=[[2,1],[1,3]];
const before=[[1,1],[2,0]],revised=[[1,2],[2,0]];
export const budget=Object.freeze([4,7]);
export const sheets=Object.freeze(['A','B','C']);
export function desk(){return {choices:[null,null,null],version:null,finished:false,passed:false};}
export function pair(index,option,version){
  const choices=index!==2?fixed:version===message?revised:before;
  return [...choices[option-1]];
}
export function demand(s){
  const used=[0,0];
  s.choices.forEach((v,i)=>{
    if(v===null)return;
    const [a,b]=pair(i,v,s.version);
    used[0]+=a;used[1]+=b;
  });
  return {
    used,
    lack:used.map((n,j)=>Math.max(0,n-budget[j])),
    extra:used.map((n,j)=>Math.max(0,budget[j]-n))
  };
}

export function revise(s,id){
  if(s.finished||s.version||!s.choices[0]||!s.choices[1]||id!==message)
    return reject(s,'尚未收到，或已經更新到新版。');
  return {state:{...s,version:id}};
}

export function fill(s,index,option,version=null){
  if(s.finished)return reject(s,'這一輪已結算，請先重試。');
  if(![0,1,2].includes(index)||![1,2].includes(option))return reject(s,'請選圖卡上的一個組合。');
  if(index===2&&(s.version!==message||version!==message))return reject(s,'先完成 A、B 再用新版 C。');
  if(index!==2&&version!==null)return reject(s,'A、B 為固定版。');
  const next={...s,choices:s.choices.slice()};
  next.choices[index]=option;
  if(!s.version&&next.choices[0]&&next.choices[1])return revise(next,message);
  return {state:next};
}

export function submit(s){
  if(s.finished||s.version!==message||s.choices.length!==3||!s.choices.every(v=>v===1||v===2))
    return reject(s,'把三張工單各選一項，並確認 C 使用新版。');
  return {state:{...s,finished:true,passed:demand(s).lack.every(n=>n===0)}};
}
