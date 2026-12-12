const data={"miscanthus": {"name": "芒草", "cardId": "miscanthus", "latin": "Miscanthus sinensis", "zone": "草坡", "img": "assets/dune-miscanthus.jpg", "alt": "芒草成叢的細長葉片實拍", "text": "芒草的細長葉片聚成草叢。在開闊坡地，可以從葉形和成叢生長的樣子開始觀察；不是所有草坡都由同一種草組成。", "note": "此照片拍攝地點未標明，不作臺灣現地紀錄。只對照外形，不能單靠這張照片鑑定草地。", "credit": "Lilly M", "license": "CC BY-SA 3.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/", "photo": "https://commons.wikimedia.org/wiki/File:Miscanthus_sinensis.jpg", "source": "https://plants.ces.ncsu.edu/plants/miscanthus-sinensis/common-name/chinese-silver-grass/", "page": "habitats"}, "lark": {"name": "小雲雀", "cardId": "oriental-skylark", "latin": "Alauda gulgula", "zone": "草坡", "img": "assets/dune-lark.jpg", "alt": "巴基斯坦拍攝的小雲雀站在地面的側面", "text": "小雲雀會在開闊草地活動，也會飛到空中鳴唱。站在地面時，褐色羽毛不容易被看見，觀察時可以先聽聲音，再保持距離找牠的位置。", "note": "照片攝於巴基斯坦，不是擎天崗或臺灣現地紀錄；用來對照小雲雀外形。", "credit": "Imran Shah", "license": "CC BY-SA 2.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/", "photo": "https://commons.wikimedia.org/wiki/File:Oriental_Skylark_(Alauda_gulgula)_(49304894328).jpg", "source": "https://kmweb.moa.gov.tw/theme_data.php?id=48&theme=bird_illustration", "page": "habitats"}, "vine": {"name": "馬鞍藤", "cardId": "beach-morning-glory", "latin": "Ipomoea pes-caprae", "zone": "沙丘", "img": "assets/eco-dune.webp", "alt": "宜蘭海邊馬鞍藤的貼地莖、葉片與粉紅花", "text": "馬鞍藤的莖沿著沙面伸展，節處能長根。它不只靠一個位置固定，而是沿途抓住沙地。留意葉片頂端的凹缺，像分成兩瓣。", "note": "照片攝於宜蘭海邊，沿用原文章縮圖。場景是概念圖，不代表此拍攝地點。", "credit": "蒹瑜", "license": "CC0 1.0", "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/", "photo": "https://commons.wikimedia.org/wiki/File:海邊_馬鞍藤_(Ipomoea_pes-caprae).jpg", "source": "https://kmweb.moa.gov.tw/subject/subject.php?id=46878", "page": "concept-1"}, "antlion": {"name": "蟻獅（蟻蛉幼蟲）", "zone": "沙丘的乾燥鬆沙", "source": "https://yardandgarden.extension.iastate.edu/encyclopedia/antlions-and-doodlebugs", "page": "habitat-2"}};
if (typeof shareLegacyEcologyCards === "function") Object.assign(data, shareLegacyEcologyCards(data));
const dialog=document.querySelector('#detail'),content=document.querySelector('#detail-content');let returnTo=null;
const antlionViews={
  pit:{label:'沙坑漏斗',height:354,large:'assets/dune-antlion-pit-880.webp',
    alt:'沙地上有數個圓形凹坑，坑緣往中央斜下，幼蟲看不見。',
    place:'匈牙利・基什孔國家公園', credit:'Mike Duchstein',
    source:'https://commons.wikimedia.org/wiki/File:Funnel_trap_antilon_larva_Fangtrichter_Ameisenl%C3%B6we.jpg',
    observation:'沿著一個坑的邊緣往中央看：鬆沙向內傾斜，小昆蟲容易滑到底部。有些蟻蛉幼蟲會在坑底埋伏，但光看這個坑，認不出幼蟲的種類。'},
  larva:{label:'蟻獅幼蟲',height:351,large:'assets/dune-antlion.jpg',
    alt:'手掌上有一隻蟻蛉幼蟲，頭部前方伸出一對向內彎的大顎。',
    place:'拍攝地未註明・挪威生物資料庫收錄', credit:'Anders Endrestøl, Norsk institutt for naturforskning',
    source:'https://commons.wikimedia.org/wiki/File:Myrmeleon_bore_larva_on_hand.jpg',
    observation:'看頭部前方，那對像鐮刀的大顎能夾住獵物。這張照片記錄的是 <i lang="la">Myrmeleon bore</i> 的幼蟲外形，不能據此認定牠挖了前一張照片裡的坑。'}
};
function antlionCard(){
  return `<div class="antlion-card"><p class="eyebrow">沙丘觀察卡 · 實拍對照</p><h2 id="detail-title">蟻獅的陷阱</h2>
  <fieldset><legend>選擇觀察照片</legend>
    <label><input type="radio" name="antlion-view" value="pit" aria-controls="antlion-photo" checked>看漏斗</label>
    <label><input type="radio" name="antlion-view" value="larva" aria-controls="antlion-photo">看幼蟲</label>
  </fieldset><figure id="antlion-photo"></figure></div>`;
}
function showAntlionView(key){
  const v=antlionViews[key];
  if(!v)return;
  const prefix='assets/dune-antlion-'+key;
  const panel=content.querySelector('#antlion-photo');
  panel.innerHTML=`<a href="${v.large}" target="_blank" rel="noopener" aria-label="開啟較大的${v.label}照片"><img
    src="${prefix}-440.webp" srcset="${prefix}-440.webp 440w, ${prefix}-880.webp 880w"
    sizes="(max-width: 600px) calc(100vw - 68px), (max-height: 960px) 44dvh, 420px"
    width="440" height="${v.height}" alt="${v.alt}"></a>
    <figcaption><strong>${v.place}</strong><p>${v.observation}</p>
    <small><a href="${v.source}" target="_blank" rel="noopener">${v.credit}／實拍來源</a> ·
    <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a> · 等比縮圖，未裁切</small></figcaption>`;
  bindPhotoError(panel.querySelector('img'));
}
function bindPhotoError(img){
  img.onerror=()=>{
    const link=img.parentElement;
    link.replaceWith(document.createTextNode('照片未載入，請開啟下方實拍來源。'));
  };
}
const recordObservation=window.sceneObservations('dune-discoveries',Object.keys(data));
const storyLabels={
  miscanthus:'閱讀文章：草根如何留住坡地土壤？',
  lark:'閱讀文章：擎天崗的開闊草坡',
  vine:'閱讀文章：馬鞍藤怎麼抓住鬆沙？',
  antlion:'閱讀文章：蟻獅怎麼挖陷阱？'
};
function openSpecies(id,opener){
  const d=data[id];if(!d)return;
  returnTo=opener;
  recordObservation(id);
  const body=id==='antlion'?antlionCard():`<p class="eyebrow">${d.zone} · 真實照片對照</p><h2 id="detail-title">${d.name}</h2><p class="latin">${d.latin}</p><figure><a href="${d.img}" target="_blank" rel="noopener" aria-label="開啟${d.name}原尺寸照片"><img src="${d.img}" alt="${d.alt}"></a><figcaption><a href="${d.photo}" target="_blank" rel="noopener">${d.credit}／實拍來源</a> · <a href="${d.licenseUrl}" target="_blank" rel="noopener">${d.license}</a> · ${id==='vine'?'沿用本站縮圖':'原圖未裁切'}</figcaption></figure><p>${d.text}</p><p class="qualification">${d.note}</p>`;
  content.innerHTML=body+`<nav><a data-eco-point="${id}" href="ecosystem-dune-story.html#${d.page === 'habitats' ? d.page : 'page='+d.page}">${storyLabels[id]}</a><a href="${d.source}" target="_blank" rel="noopener">資料來源 ↗</a></nav>`;
  if(id==='antlion'){
    showAntlionView('pit');
    content.querySelector('fieldset').addEventListener('change',e=>showAntlionView(e.target.value));
  }else{
    content.querySelector('img').onerror=e=>{e.target.replaceWith(document.createTextNode('照片未載入，請開啟下方實拍來源。'))};
  }
  dialog.showModal();dialog.scrollTop=0;
}
document.querySelectorAll('[data-species]').forEach(b=>b.addEventListener('click',()=>openSpecies(b.dataset.species,b)));document.querySelector('.close').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>returnTo?.focus());document.querySelector('#hints').addEventListener('click',e=>{const on=e.currentTarget.getAttribute('aria-pressed')!=='true';e.currentTarget.setAttribute('aria-pressed',on);e.currentTarget.textContent=on?'隱藏圖上的名稱':'在圖上標出名稱';document.body.classList.toggle('hints',on)});
