const cards={
barnacle:{name:'藤壺', "cardId": "barnacle",group:'岩岸的附著動物',text:'像小火山的殼固定在表面。潮水退去時，藤壺能關上殼口，減少水分散失；浸在水中時伸出羽毛狀附肢，從水裡取得食物。',clue:'找殼頂的開口，別把藤壺當成螺。藤壺是甲殼類動物。',image:'assets/coast-barnacles.jpg',alt:'日本小豆島岸邊附著在物體表面的藤壺',caption:'日本小豆島實拍；只用來比較藤壺外形，不代表臺灣的特定物種。',author:'Maarten Heerlien',source:'https://commons.wikimedia.org/wiki/File:Barnacles_(6453279523).jpg',license:'by/2.0',licenseName:'CC BY 2.0',change:'原圖，未裁剪',reference:'https://oceanservice.noaa.gov/facts/barnacles.html'},
ulva:{name:'石蓴', "cardId": "ulva",group:'潮間帶的綠藻類群',text:'石蓴屬（Ulva）的綠藻常見鮮綠色薄片。它們不是陸地植物的葉片，而是藻體；不同種類不一定能只憑一張照片分辨。',clue:'比較薄片的皺褶與透光感；本卡介紹類群，不提供採食或精確物種鑑定。',image:'assets/coast-ulva.jpeg',alt:'綠色、薄片狀且有皺褶的石蓴藻體',caption:'德國維斯馬灣實拍，原圖標為 Ulva lactuca。作跨地區形態對照，非臺灣現地紀錄。',author:'Kristian Peters',source:'https://commons.wikimedia.org/wiki/File:Ulva_lactuca.jpeg',license:'by-sa/3.0',licenseName:'CC BY-SA 3.0',change:'原圖，未裁剪',reference:'https://www.nps.gov/cabr/learn/nature/seaweeds.htm'},
limpet:{name:'笠螺', "cardId": "limpet",group:'岩面的腹足類動物',text:'殼像一頂小斗笠，身體下面有寬大的足，能緊貼岩面。許多笠螺會在岩面刮食藻類；牠們與固定不動的成年藤壺不同。',clue:'照片與場景的視角不同：場景看殼頂，照片看腹面的足。觀察即可，不要把牠從岩石上拔下來。',image:'assets/coast-limpet.jpg',alt:'威爾斯笠螺腹面實拍，可見寬大的足與殼緣',caption:'威爾斯彭布羅克郡實拍，物種為 Patella vulgata。照片為腹面，可觀察寬大的足；不是臺灣物種紀錄。',author:'Tango22',source:'https://commons.wikimedia.org/wiki/File:Common_limpet.jpg',license:'by-sa/3.0',licenseName:'CC BY-SA 3.0',change:'原圖，未裁剪',reference:'https://www.marlin.ac.uk/species/detail/1371'},
coral:{name:'海雞冠',group:'水下的軟珊瑚',text:'看起來像分枝的小樹，但珊瑚是動物。這張照片中的海雞冠屬於軟珊瑚，外觀柔軟，與有堅硬外骨骼的造礁石珊瑚不同。',clue:'在照片中找分枝表面許多小小的珊瑚蟲。不要把所有珊瑚都視為同一種，也不要由顏色判定白化。',image:'assets/eco-soft-coral.webp',alt:'墾丁獨立礁水下紅色分枝狀海雞冠',caption:'墾丁獨立礁水下實拍。以軟珊瑚類群介紹，未鑑定到種。',author:'高國維',source:'https://commons.wikimedia.org/wiki/File:墾丁獨立礁的海雞冠.jpg',license:'by-sa/4.0',licenseName:'CC BY-SA 4.0',change:'沿用本站縮圖',reference:'https://www.fisheries.noaa.gov/corals'}};
if (typeof shareLegacyEcologyCards === "function") Object.assign(cards, shareLegacyEcologyCards(cards));
const dialog=document.querySelector('#detail'),content=document.querySelector('#detail-content');let opener=null;
const recordObservation=window.sceneObservations('coast-discoveries',[...document.querySelectorAll('.shore-pin')].map(b=>b.dataset.species),Object.keys(cards));
function openCard(id,button){const c=cards[id];if(!c)return;opener=button;content.innerHTML=`<p>${c.group}</p><h2 id="detail-title">${c.name}</h2><p>${c.text}</p><figure><img src="${c.image}" alt="${c.alt}" width="800" height="600"><figcaption>實拍｜${c.caption}<br><a href="${c.source}">${c.author}／原圖來源</a> · <a href="${c.licenseUrl || 'https://creativecommons.org/licenses/'+c.license+'/'}">${c.licenseName}</a> · ${c.change}</figcaption></figure><p class="scope">觀察線索｜${c.clue}</p><p><a href="${c.reference}">科學資料來源 ↗</a></p>`;recordObservation(id);document.body.classList.add('modal-open');if(typeof window!=="undefined")window.ecologyObservationStory?.(content,id);dialog.showModal();dialog.scrollTop=0}
document.querySelectorAll('[data-species]').forEach(b=>b.addEventListener('click',()=>openCard(b.dataset.species,b)));document.querySelector('.close').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{document.body.classList.remove('modal-open');opener?.focus({preventScroll:true})});
// Clicking the art itself and choosing its numbered pointer use the same original photo card.
document.querySelectorAll('[data-hit]').forEach(el=>el.addEventListener('click',()=>{
  const pin=document.querySelector('.shore-pin[data-species="'+el.dataset.hit+'"]');
  if(pin)openCard(el.dataset.hit,pin);
}));
const frame=document.querySelector('.shore-frame'),zoom=document.querySelector('#shore-zoom'),image=frame.querySelector('.scene-image'),fitSizes=image.sizes;
zoom.addEventListener('click',()=>{
  const large=frame.toggleAttribute('data-zoom');
  image.sizes=large?Math.min(Number(image.getAttribute('width')),Math.ceil(frame.clientWidth*1.8))+'px':fitSizes;
  zoom.setAttribute('aria-pressed',String(large));zoom.textContent=large?'恢復全景':'放大場景圖';
  frame.scrollLeft=large?(frame.scrollWidth-frame.clientWidth)/2:0;frame.scrollTop=large?(frame.scrollHeight-frame.clientHeight)/2:0;
});
frame.addEventListener('keydown',e=>{
  if(e.target!==frame||!frame.hasAttribute('data-zoom'))return;
  const delta={ArrowLeft:[-45,0],ArrowRight:[45,0],ArrowUp:[0,-45],ArrowDown:[0,45]}[e.key];
  if(delta){e.preventDefault();frame.scrollBy(...delta)}
});
const from=new URLSearchParams(location.search);
if(from.get('from')==='eco-map'){
  const link=document.querySelector('.shore-neighbour'),dest=new URL(link.href);
  dest.searchParams.set('from','eco-map');
  for(const [key,allowed] of [['group',['land','fresh','shore','sea']],['mapText',['intertidal','nearshore']]]){
    const value=from.get(key);if(allowed.includes(value))dest.searchParams.set(key,value);
  }
  link.href=dest.pathname+dest.search;
}
