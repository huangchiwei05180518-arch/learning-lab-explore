// Opening photo board of moon-research.html: one photo, three clues.
(()=>{'use strict';
const root=document.querySelector('#moon-mag');
if(!root)return;
const states={
 earth:{src:'assets/earth-moon.jpg',thumb:'city/orrery/plates/earth-moon.webp',w:1571,h:1580,
  alt:'黑色太空中，右上方是藍白相間的地球，左下方是較小、較暗的月球。',
  zoom:'伽利略號拍攝的地球與月球 · NASA／JPL',
  caption:'實拍｜伽利略號飛離地球時拍下的地球與月球，月球在前景。顏色和對比經過增強。',
  title:'從月球回看地球',
  copy:'月球只有極稀薄的大氣，磁場很弱，又總是同一面朝向地球。這三個條件，讓它成為研究地球和宇宙的特別地點。',
  deep:'#soil',deepText:'從月壤開始看 →'},
 far:{src:'assets/research-farside.gif',thumb:'assets/diagram-thumbs/research-farside.webp',w:702,h:720,
  alt:'阿波羅 16 號拍攝的月球背面與正面東緣，整面正受陽光照亮。',
  zoom:'阿波羅 16 號拍攝的月球背面與正面東緣 · NASA',
  caption:'實拍｜阿波羅 16 號從月球軌道拍下的背面與正面東緣。這時背面正被太陽照亮，並不是「黑暗面」。',
  title:'月背：擋住地球的電波',
  copy:'月球本身擋在地球和背面之間，來自地球的無線電雜訊大多被擋下。背面因此是收聽微弱宇宙訊號的好地方。',
  deep:'#farside',deepText:'看月背觀測 →'},
 soil:{src:'assets/research-soil.jpg',thumb:'assets/diagram-thumbs/research-soil.webp',w:640,h:480,
  alt:'阿波羅 17 號帶回的橙色月壤顆粒，放大後可見一粒粒圓形小珠。',
  zoom:'阿波羅 17 號帶回的橙色月壤（放大） · NASA',
  caption:'實拍｜阿波羅 17 號帶回的橙色月壤顆粒（放大）。照片看不到氣體原子，要在實驗室裡測量。',
  title:'月壤：記下打來的粒子',
  copy:'太陽送來的粒子會打進月壤顆粒的表層。測量顆粒裡的氣體，可以追查粒子從哪裡來，甚至找到地球大氣的線索。',
  deep:'#soil',deepText:'看月壤樣本 →'}};
let mode=root.querySelector('[data-mm-mode][aria-pressed="true"]')?.dataset.mmMode||'earth';
const photo=root.querySelector('#mm-photo'),frame=photo.closest('.mm-photo-frame'),status=root.querySelector('.mm-photo-status'),
 caption=root.querySelector('#mm-caption'),full=root.querySelector('#mm-full'),label=root.querySelector('#mm-explain-label'),
 copy=root.querySelector('#mm-explain-text'),deep=root.querySelector('#mm-deep'),buttons=[...root.querySelectorAll('[data-mm-mode]')];
function imageState(){
 const s=!photo.complete?'loading':photo.naturalWidth>0?'ready':'failed';
 frame.dataset.state=s;
 status.hidden=s==='ready';
 status.textContent=s==='failed'?'照片暫時無法載入，可以先看旁邊的說明。':'照片載入中。';
 caption.textContent=states[mode].caption;
}
photo.addEventListener('load',imageState);
photo.addEventListener('error',imageState);
imageState();
buttons.forEach(b=>b.addEventListener('click',()=>{
 const next=b.dataset.mmMode;
 if(!states[next]||mode===next)return;
 mode=next;
 const s=states[mode];
 buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 frame.dataset.state='loading';
 status.hidden=false;status.textContent='照片載入中。';
 caption.textContent=s.caption;
 if(full){full.href=s.src;full.setAttribute('data-zoom-caption',s.zoom);full.setAttribute('aria-label','放大圖片 · '+s.alt);}
 label.textContent=s.title;copy.textContent=s.copy;
 deep.href=s.deep;deep.textContent=s.deepText;
 photo.alt=s.alt;photo.width=s.w;photo.height=s.h;
 photo.srcset=s.thumb+' 1x';
 photo.src=s.src;
 imageState();
}));
})();
