// A packing puzzle. A batch always moves together. All spaces and closures
// are game pieces, independent of the first board's rounds and classroom codes.
export const batches=Object.freeze([2,1,2,2]);
export const lanes=Object.freeze(['A','B']);

export function start(swap=false){
  return {
    limit:swap?[4,3]:[3,4],
    gate:swap?1:0,
    taken:[0,0],
    log:[],phase:'play'
  };
}
export const free=(s,i)=>s.limit[i]-s.taken[i];
export const closed=(s,i)=>i===s.gate&&s.log.length===2;
export const size=s=>batches[s.log.length]||0;
export const placed=s=>s.taken[0]+s.taken[1];
export function allowed(s,i){
  return (i===0||i===1)&&s.phase==='play'&&!closed(s,i)&&free(s,i)>=size(s);
}
export function move(s,i){
  if(!allowed(s,i))return s;
  const taken=s.taken.slice();
  taken[i]+=size(s);
  const next={...s,taken,log:[...s.log,i]};
  if(next.log.length===batches.length)next.phase='won';
  else if(!lanes.some((_,j)=>allowed(next,j))){
    // Distinguish two stranded slots from the case where the only row
    // big enough for this batch is temporarily closed.
    next.phase=closed(next,next.gate)&&free(next,next.gate)>=size(next)?'closure':'split';
  }
  return next;
}
