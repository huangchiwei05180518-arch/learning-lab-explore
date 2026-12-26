// An uncrewed model station. These are game counters, not dosimetry,
// shielding factors, weather forecasts or real work time.
export const outside=Object.freeze([0,2,4,1,0]);
export const minimumFiles=3,limit=4;
export function evaluateSchedule(schedule){
  if(!Array.isArray(schedule)||schedule.length!==outside.length||
     !outside.every((_,i)=>['soil','send'].includes(schedule[i])))
    throw new RangeError('Complete the five observation shifts first');
  let layers=0,files=0,total=0;
  const trace=outside.map((intensity,index)=>{
    // Only layers finished BEFORE this shift contribute to the reading.
    const active=layers;
    const reading=Math.max(0,intensity-active);
    total+=reading;
    if(schedule[index]==='soil')layers++;
    else files++;
    return {intensity,active,reading,total,files,layers};
  });
  return {trace,total,files,passed:files>=minimumFiles&&total<=limit};
}
