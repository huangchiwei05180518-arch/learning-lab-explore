// A fictional observation instrument. A tick lasts one Earth hour.
// N panels deliver 0.50 kW each in direct light. No conversion losses,
// power limits or life support. The 28-day sequences are game assumptions.
export const duration=28*24,initial=12;
export const settings={site:['plain','ridge','shadow'],panels:[1,2,3],capacity:[48,96,192],load:[.25,.5]};
export const startPlan=()=>({site:'plain',panels:1,capacity:48,load:.25});
export function valid(plan){
  return Object.entries(settings).every(([k,choices])=>choices.includes(plan?.[k]));
}
function lit(id,h){
  return id==='plain'?h<336:id==='ridge'?h%168<120:false;
}

export function daylight(id){
  if(!settings.site.includes(id))throw new RangeError('Unknown observation site');
  const strip=[];
  let sunny=0,longest=0,consecutive=0;
  for(let h=0;h<duration;h+=24){
    const light=lit(id,h);
    strip.push(light);
    if(light){sunny++;consecutive=0;}
    else longest=Math.max(longest,consecutive+=24);
  }
  return {strip,sunny,longest};
}

// Charge, demand, losses and shortfalls here are energy, in kWh. Exactly
// meeting the load on the final available charge is a successful hour.
export function balance(charge,generation,demand,capacity){
  const next=charge+generation-demand;
  const unmet=Math.max(0,-next),spill=Math.max(0,next-capacity);
  return {charge:Math.max(0,Math.min(capacity,next)),unmet,spill};
}

export function run(plan){
  if(!valid(plan))throw new RangeError('Unknown equipment or site');
  const {site,panels,capacity,load}=plan;
  let charge=initial,low=initial,spill=0,unmet=0,firstGap=null;
  let dayUsed=0,dayGenerated=0;
  const steps=[],entries=[];
  for(let h=0;h<duration;h++){
    if(h%24===0){dayUsed=0;dayGenerated=0;}
    const sun=lit(site,h),power=sun ? .5*panels : 0;
    if(!sun&&(!h||lit(site,h-1)))entries.push({time:h,charge});
    const change=balance(charge,power,load,capacity);
    const before=charge;
    charge=change.charge;
    dayUsed+=load;dayGenerated+=power;
    unmet+=change.unmet;spill+=change.spill;
    low=Math.min(low,charge);
    if(change.unmet>0&&firstGap===null)firstGap=h;
    steps.push({start:h,sun,before,power,load,charge,low,dayUsed,dayGenerated,short:change.unmet,excess:change.spill,unmet,spill});
  }
  // Only the prefix through the first unmet hour can be played. Later
  // values are available solely for independent model verification.
  const stop=firstGap===null?duration:firstGap+1;
  return {plan:{...plan},steps,entries,firstGap,stop,passed:firstGap===null};
}
export function reason(result){
  const {site,panels,capacity,load}=result.plan;
  if(result.passed){
    const last=result.steps.at(-1);
    if(!last.charge)return '儀器全程供電，最後一小時剛好用完，沒有剩餘。';
    return '白天發電扣掉設備用電，剩下的存進電池。這次跨過每段黑暗後還有電。';
  }
  if(site==='shadow')return '坑底沒有直射日光。增加太陽能板或電池容量也無法補充起始電量，試試改地點。';
  if(panels*.5<=load)return '白天發電只夠當下使用，沒有餘電能存。換大電池也無法充電，試試減少耗電或增加發電。';
  if(capacity<daylight(site).longest*load)return '滿電也撐不到下次日出。多出的發電裝不進電池，試試提高容量或降低耗電。';
  return '電池還有空位，但天黑前存下的電不夠。多裝一片太陽能板，或試試少開一盞燈。';
}
