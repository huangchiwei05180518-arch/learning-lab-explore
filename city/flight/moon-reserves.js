// Counters for a four-shift puzzle. A collected unit represents the recoverable
// share of the cabin condensate, not a real flow rate or treatment efficiency.
export const waterTasks=Object.freeze({drinking:'飲水',garden:'菜床',oxygen:'氧氣'});
export const routes=Object.freeze({
  beds:['drinking','garden'],air:['drinking','oxygen'],grow:['garden','oxygen']
});
export const turns=4;
export function waterStart(){
  return {turn:0,water:6,energy:4,condensate:0,drinking:1,garden:1,oxygen:2};
}
export const maxTreatment=s=>Math.min(2,s.condensate);

// Only completed shifts collect condensate. A shortfall before distribution
// holds the batch. A dry tank afterwards shows exactly which consumer ran out.
// The caller always retries from the immutable start of this particular shift.
export function divideWater(before,choice,treat=0){
  if(!Object.hasOwn(routes,choice)||!before||!Number.isInteger(before.turn)||
    before.turn<0||before.turn>=turns||before.failed||
    !Object.keys(waterStart()).every(id=>Number.isInteger(before[id])&&before[id]>=0)||
    !Number.isInteger(treat)||treat<0||treat>maxTreatment(before))
    throw new RangeError('Invalid water puzzle move');
  const targets=routes[choice];
  const demand=treat+Number(targets.includes('oxygen'));
  const missingWater=Math.max(0,2-before.water-treat);
  const missingPower=Math.max(0,demand-before.energy);
  const stopped=missingWater>0||missingPower>0;
  const next={...before,turn:before.turn+1};
  const short=[];
  if(!stopped){
    next.water+=treat-2;
    next.energy-=demand;
    next.condensate-=treat;
    for(const id of Object.keys(waterTasks)){
      const balance=before[id]+Number(targets.includes(id))-1;
      if(balance<0)short.push(id);
      next[id]=Math.max(0,balance);
    }
  }
  next.failed=stopped||short.length>0;
  if(!next.failed)next.condensate++;
  return {before:{...before},next,choice,treat,short,missingWater,missingPower,
    passed:next.turn===turns&&!next.failed};
}
