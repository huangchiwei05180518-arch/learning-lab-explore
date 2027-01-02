(()=>{
'use strict';
const diagram=document.getElementById("estuary-diagram");
if(!diagram)return;
const pair=diagram.querySelector('.ed-pair'),title=diagram.querySelector('#ed-observe-title'),copy=diagram.querySelector('#ed-observe-text'),buttons=[...diagram.querySelectorAll('[data-ed-mode]')];const states={both:['辨認時，先看細棒接在哪裡','泥下的根向上，枝頭的幼苗向下。如果基部被泥遮住，只看外形還不能判斷。'],roots:['呼吸根：跟著 O₂ 箭頭','露出泥面的根接觸空氣，氧氣沿根內空隙供給泥裡的部分。'],seed:['胎生苗：跟著母株的連接處','胚在果實仍掛在母株時開始伸長。成熟落下後，可能留在泥灘或被潮水帶走。']};buttons.forEach(b=>b.addEventListener('click',()=>{const mode=b.dataset.edMode;if(!states[mode])return;pair.dataset.mode=mode;buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));title.textContent=states[mode][0];copy.textContent=states[mode][1]}));
})();
