(()=>{
 if(!document.body.classList.contains('scene-refresh'))return;
 const note=document.querySelector('#dune-media-note');
 if(note){
   const guide=document.querySelector('.zone-guide'),overview=document.querySelector('.zone-overview');
   if(!guide || !overview)return; // Without the zone controller the static mixed-media legend is accurate.
   const initial=note.textContent;guide.after(note);
   const update=()=>{const hero=document.querySelector('main>section:not([hidden]) .scene>img[data-media-note]');
     note.textContent=hero?.dataset.mediaNote||initial;};
   // Select/back button handlers update the visible section before their click bubbles here.
   overview.addEventListener('click',update);document.querySelector('.zone-bar').addEventListener('click',update);
   update();return;
 }
 const badge=document.createElement('p');badge.className='scene-provenance';
 if(document.body.classList.contains('coast-diptych')){
   badge.textContent='AI 情境示意・非實拍｜兩幅特寫，尺度不同';
   const key=document.createElement('span');key.className='coast-diptych-key';
   const origin=document.createElement('span');origin.className='coast-key-context';origin.textContent='全景對照：';key.append(origin);
   for(const label of ['左幅：退潮岩池','右幅：水下礁體']){
     const side=document.createElement('span');side.textContent=label;key.append(side);
   }
   badge.append(key);
 }else badge.textContent='原創向量示意 · 非實拍；生物比例放大，非鑑定圖';
 const bar=document.querySelector('.zone-guide')??document.querySelector('.zone-bar');
 if(bar)bar.after(badge);else document.querySelector('.sv-stage')?.before(badge);
})();
