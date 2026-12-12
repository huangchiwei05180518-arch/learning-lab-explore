export const stages = Object.freeze([
  {id:'generation', label:'發電', caption:'把其他能量轉成電能', body:'發電機可以把轉動轉成電能，太陽能板也可直接把光能轉成電能。送往遠方前，通常會先升高電壓。'},
  {id:'transmission', label:'輸電', caption:'高電壓適合送得遠', body:'傳送相同功率時，提高電壓通常能降低電流，減少電線發熱造成的損耗。這一段負責長距離傳送。'},
  {id:'substation', label:'變電', caption:'把電壓降到下一段適用的範圍', body:'變電所的變壓器能調整電壓。這張圖把可能有多次的轉換簡化成一站；它不是新的發電來源。'},
  {id:'distribution', label:'配電', caption:'把電送進不同街區', body:'配電線把電分送給附近的用戶。到建物之前，配電變壓器還可再把電壓降到用戶設備適用的範圍。'},
  {id:'fixture', label:'燈具', caption:'電能變成光和熱', body:'接入電路的燈具把電能轉為光，也會放出熱。你剛追蹤的是電能怎麼送到用戶，不是同一顆電子從電廠一路走到燈泡。'},
].map(Object.freeze));
export function nextStage(index){
  if (!Number.isInteger(index) || index<0 || index>=stages.length) throw new RangeError('Invalid stage');
  return (index+1)%stages.length;
}
export function stationState(index){
  const next=nextStage(index);
  return {stage:stages[index], index, count:stages.length, next, action:next===0?'從發電再走一次':`下一站：${stages[next].label}`};
}
