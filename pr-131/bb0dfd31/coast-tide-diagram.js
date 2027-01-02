(()=>{
'use strict';
const diagram=document.getElementById("coast-tide-diagram");
if(!diagram)return;
const scene=diagram.querySelector('.ct-scene'),label=diagram.querySelector('#ct-current-label'),copy=diagram.querySelector('#ct-current-text'),barnacle=diagram.querySelector('#ct-barnacle'),pool=diagram.querySelector('#ct-pool'),buttons=[...diagram.querySelectorAll('[data-ct-state]')];const states={low:['退潮：','凸起岩面露出，凹處仍積水；近岸仍在海水中。','合緊殼板，減少水分散失。','短暫與外海分隔，水況可能改變。'],high:['漲潮：','海水淹過原先露出的岩面，潮池重新與外海相通。','海水浸到殼口，可伸出蔓足濾食。','海水重新淹入，潮池可以換水。']};buttons.forEach(b=>b.addEventListener('click',()=>{const mode=b.dataset.ctState;if(!states[mode])return;scene.dataset.tide=mode;buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));[label,copy,barnacle,pool].forEach((x,i)=>x.textContent=states[mode][i])}));
})();
