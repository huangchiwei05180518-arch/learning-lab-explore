// A closed habitat game, not cultivation guidance. Only the length of the
// mean lunar solar day represents a measured quantity. The six equal
// intervals, action costs, starting reserves and growth tokens are fictional.
export const solarDay=29.5306;
export const spans=6,required=5;
export const lightAt=index=>index<spans/2;
export const modes={
  store:{water:2,power:3,leaf:1},
  reclaim:{water:1,power:1,leaf:1},
  heat:{water:1,power:-1,leaf:0},
  lamp:{water:1,power:-2,leaf:1}
};
export const options=i=>lightAt(i)?['store','reclaim']:['heat','lamp'];
export const start=Object.freeze({water:7,power:0,leaves:0,elapsed:0});
export function greenhouse(plan){
  if(!Array.isArray(plan)||plan.length>spans)throw new RangeError('Invalid greenhouse plan');
  const trace=[];
  let state=start;
  for(let index=0;index<plan.length;index++){
    const mode=plan[index];
    if(!options(index).includes(mode))throw new RangeError('Invalid lighting interval');
    const cost=modes[mode];
    const water=state.water-cost.water,power=state.power+cost.power;
    // Pay only for a complete shift. Never present a negative reserve or
    // award growth when the selected mode cannot run.
    const missed=water<0?'water':power<0?'power':'';
    const after=missed?state:{water,power,leaves:state.leaves+cost.leaf,elapsed:index+1};
    const short=missed==='water'?-water:missed==='power'?-power:0;
    trace.push({index,mode,before:state,after,missed,short});
    state=after;
    if(missed)break;
  }
  const last=trace.at(-1);
  const full=state.elapsed===spans;
  const passed=full&&state.leaves>=required;
  const failed=last?.missed||(full&&!passed?'leaves':'');
  return {state,trace,passed,failed};
}
