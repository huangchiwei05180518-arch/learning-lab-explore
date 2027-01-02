// A normalized teaching signal, not a weather or detector prediction.
// Over 4 s all three waves have whole periods and average to zero.
// A rectangular exposure integrates each component exactly (sinc).
const waves=[[5,.49,0],[9,.31,.6],[14,.2,1.9]];
export const exposures=[20,100,500];
export const air=['平靜','微弱','中等','較強','強'];
export function sample(strength,ms){
  if(!Number.isInteger(strength)||!air[strength]||!exposures.includes(ms))throw new RangeError('Unknown observation');
  const terms=waves.map(([cycles,weight,phase])=>{
    const half=Math.PI*cycles/4*ms/1000;
    return [2*Math.PI*cycles,weight*strength*5*Math.sin(half)/half,phase];
  });
  const values=Array.from({length:201},(_,i)=>{
    let light=100;
    for(const [turns,amount,start] of terms)light+=amount*Math.sin(turns*i/200+start);
    return light;
  });
  // Use the same displayed precision for both readings and their difference.
  const low=Math.round(Math.min(...values)*10),high=Math.round(Math.max(...values)*10);
  return {strength,ms,values,low:low/10,high:high/10,swing:(high-low)/10};
}

export function contrast(a,b){
  if(!a)return {hint:'盯著亮點，先記下這四秒的明暗變化。'};
  const airChanged=a.strength!==b.strength,timeChanged=a.ms!==b.ms;
  if(airChanged&&timeChanged)return {hint:'兩項都改了。把其中一項調回金線的設定，再比較。'};
  if(!airChanged&&!timeChanged)return {hint:a.strength?'把大氣擾動拉到平靜，或只改曝光時間。':'試著加強大氣擾動，曝光時間先不動。'};
  if(!airChanged&&!a.strength)return {hint:'兩條線都平穩。先把曝光時間調回去，只加強大氣擾動。'};
  const wider=b.swing>a.swing;
  return {ready:true,hint:'看金色虛線和綠色實線，哪一次的起伏比較大？',
    conclusion:airChanged?'擾動越強，星光起伏越大。空氣溫度不均，穿過的光有時聚攏，有時散開。':
      '曝光越久，記下的亮度越平穩。亮暗互相抵消了，空氣仍在流動。',
    change:wider?'變大':'變小'};
}
