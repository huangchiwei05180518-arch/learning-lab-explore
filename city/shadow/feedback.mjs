import {measure} from './model.mjs';

// Same model and baseline for both entrances; only a real input change reveals the result.
export function shadowFeedback(slider,output){
  const reference=measure(3);
  let last=Number(slider.value);
  function update(){
    const distance=Number(slider.value);
    if(distance===last)return;
    last=distance;
    const current=measure(distance);
    const conclusion='固定燈和幕時，影偶越靠近燈，影子越大。';
    const prefix=distance===reference.distance
      ? '回到原先的 '+reference.distance+' 格：影高回到 '+reference.shadowHeight+' 格。'
      : '比原先 '+reference.distance+' 格'+(distance<reference.distance?'更近':'更遠')+'，現在離燈 '+distance+' 格，影高由 '+reference.shadowHeight+' 格'+(distance<reference.distance?'增至':'降至')+' '+current.shadowHeight+' 格。';
    output.textContent=prefix+conclusion;
    output.hidden=false;
  }
  slider.addEventListener('input',update);
  return ()=>slider.removeEventListener('input',update);
}
