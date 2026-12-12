import {stages, stationState} from './power-model.mjs';

const compactDescriptions=Object.freeze([
  '發電設備把轉動、光等形式的能量轉成電能。',
  '功率相同時，升高電壓能減小電流，減少線路發熱。',
  '變壓器調整電壓，讓電能接到下一段線路。',
  '配電線把電能分送到各街區和建物。',
  '燈具把電能轉成光和熱。'
]);
const mounted=new WeakMap();
export function mountCityPowerStation(root){
  if(!root?.hasAttribute('data-city-power-station'))return null;
  if(mounted.has(root))return mounted.get(root);
  const icons=[...root.querySelectorAll('[data-city-power-glyph]')];
  const step=root.querySelector('[data-city-power-step]');
  const note=root.querySelector('[data-city-power-note]');
  const button=root.querySelector('[data-city-power-next]');
  if(!step||!note||!button||icons.length!==stages.length||icons.some((icon,i)=>icon.dataset.cityPowerGlyph!==stages[i].id))return null;
  let index=0;
  function render(){
    const state=stationState(index);
    for(let i=0;i<icons.length;i++)icons[i].toggleAttribute('hidden',i!==index);
    step.textContent=(index+1)+'/'+state.count+' · '+state.stage.label;
    note.textContent=compactDescriptions[index];
    button.textContent=state.next===0?'從第 1 站重看':state.action;
  }
  function next(){index=stationState(index).next;render();}
  const handle=Object.freeze({destroy(){
    if(mounted.get(root)!==handle)return;
    button.removeEventListener('click',next);
    button.hidden=true;index=0;render();
    mounted.delete(root);
  }});
  render();
  button.addEventListener('click',next);
  button.hidden=false;
  mounted.set(root,handle);
  return handle;
}
