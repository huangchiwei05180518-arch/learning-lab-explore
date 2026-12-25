// Five turns on a tabletop. All quantities count pieces, never road traffic.
export const lanes=Object.freeze(['A','B','P']);
export const total=list=>list.reduce((a,b)=>a+b,0);
export const rounds=Object.freeze([
  [[0,0,0],true],
  [[1,1,0],false,'close-v1'],
  [[0,0,1],false],
  [[0,0,0],true,'open-v1'],
  [[0,1,0],true]
].map(([add,open,event=''],i)=>Object.freeze({add:Object.freeze(add),open,event,number:i+1})));
const vector=fn=>Object.freeze(lanes.map(fn));
const sum=(a,b)=>vector((_,i)=>a[i]+b[i]);
let serial=0;

export function board(){
  const run=++serial;
  let waiting=vector(()=>1),added=vector(()=>0),exited=vector(()=>0);
  let log=[],pending=null,closed=false;
  function view(){
    const round=rounds[log.length];
    return {run,waiting,added,exited,round,log:log.slice(),pending,closed,
      available:round?sum(waiting,round.add):waiting,
      won:!round&&total(waiting)===0};
  }
  // A proposal is a single-use token. Previewing an arrival or rejecting a
  // selection never changes the board, even across a late animation callback.
  function choose(key){
    const {round,available}=view();
    if(closed||!round)return {error:'done'};
    if(pending)return {error:'busy'};
    if(key!=='H'&&!lanes.includes(key))return {error:'choice'};
    if(!round.open&&key==='B')return {error:'closed'};
    const moved=vector((lane,i)=>lane===key?Math.min(available[i],2):0);
    const after=vector((_,i)=>available[i]-moved[i]);
    pending=Object.freeze({id:run+'-'+round.number,run,key,round,available,moved,after});
    return pending;
  }
  function finish(turn){
    if(closed||!pending||pending!==turn||turn.run!==run)return false;
    const arrivals=sum(added,turn.round.add);
    const exits=sum(exited,turn.moved);
    for(let i=0;i<lanes.length;i++){
      if(turn.after[i]<0||turn.after[i]+exits[i]!==1+arrivals[i])
        throw new Error('Unbalanced queue');
    }
    added=arrivals;exited=exits;waiting=turn.after;
    log.push(turn);pending=null;
    return true;
  }
  function cancel(){closed=true;pending=null;}
  return {view,choose,finish,cancel};
}
