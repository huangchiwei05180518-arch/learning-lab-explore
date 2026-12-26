// Fictional tokens for a four-shift allocation puzzle. No engineering rates,
// crew requirements, volumes, crop recipe or equivalence to the power trial.
export const waterTasks=Object.freeze({drinking:'飲水',garden:'菜床',oxygen:'氧氣'});
export const routes=Object.freeze({
  beds:['drinking','garden'],air:['drinking','oxygen'],grow:['garden','oxygen']
});
export const turns=4;
export function waterStart(){
  return {turn:0,water:8,energy:2,drinking:1,garden:1,oxygen:2};
}

export function divideWater(before,choice){
  if(!Object.hasOwn(routes,choice)||!before||!Number.isInteger(before.turn)||
    before.turn<0||before.turn>=turns||before.failed||before.water<2||
    !['water','energy',...Object.keys(waterTasks)].every(id=>Number.isInteger(before[id])&&before[id]>=0))
    throw new RangeError('Invalid water puzzle move');
  const targets=routes[choice];
  const makesOxygen=targets.includes('oxygen');
  const unpowered=makesOxygen&&before.energy===0;
  const used=unpowered?1:2;
  const next={...before,water:before.water-used,turn:before.turn+1,
    energy:before.energy-Number(makesOxygen&&!unpowered)};
  const short=[];
  for(const id of Object.keys(waterTasks)){
    const given=targets.includes(id)&&!(id==='oxygen'&&unpowered);
    const balance=before[id]+Number(given)-1;
    if(balance<0)short.push(id);
    next[id]=Math.max(0,balance);
  }
  next.failed=unpowered||short.length>0;
  return {before:{...before},next,choice,short,unpowered,used,passed:next.turn===turns&&!next.failed};
}
