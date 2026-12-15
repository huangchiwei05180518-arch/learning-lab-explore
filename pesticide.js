'use strict';
function pressed(attr,value){document.querySelectorAll(`[${attr}]`).forEach(b=>b.setAttribute('aria-pressed',b.getAttribute(attr)===value?'true':'false'))}
const reports={detected:['有檢出，不一定不合格。','先核對檢出的是哪種農藥、用在哪種作物，再把含量與適用規定比較。單看「檢出」兩字，還不能判定合不合格。'],over:['超標應依法處理，風險另須評估。','不合格產品應依查驗或召回處置；健康影響還要看農藥種類與實際暴露。清洗不能替不合格食品重新發合格證。'],unlisted:['查不到限量，不代表可以任意使用。','臺灣對未訂容許量的項目，原則上不得檢出，但依法免訂的項目另有規定。判斷時要查適用標準，不能直接套用別的國家數值。']};
const washes={leaf:['葉片撥開，才能洗到縫隙。','小葉菜一片片撥開清洗，留意凹面與葉柄間的泥沙。'],tomato:['先洗表面，再去蒂、切塊。','番茄、甜椒等果菜，先清洗後再去除蒂頭；表面不平整處可用軟毛刷輕刷沖洗。'],berry:['草莓洗乾淨，再去蒂。','保持果實完整清洗，洗完再去除蒂頭；清洗不是保證所有殘留歸零。']};

const washPhotos={
 leaf:{src:'assets/pesticide-bok.jpg',alt:'整把小白菜，白色葉柄緊密相疊',caption:'小白菜實拍：葉柄相疊的縫隙也要撥開清洗。',credit:'Jeffery Martin / Ksarasola · CC0 ↗',url:'https://commons.wikimedia.org/wiki/File:Bok_choy_bunches.jpg'},
 tomato:{src:'assets/pesticide-tomatoes.jpg',alt:'帶有蒂頭的番茄實拍',caption:'番茄表面與蒂頭實拍。',credit:'Ivan Timov · CC0 ↗',url:'https://commons.wikimedia.org/wiki/File:Healthy_Vegetables_(Unsplash).jpg'},
 berry:{src:'assets/pesticide-strawberries.jpg',alt:'保留綠色蒂頭的草莓實拍',caption:'草莓實拍：清洗時先保留蒂頭。',credit:'MartinThoma · CC0 ↗',url:'https://commons.wikimedia.org/wiki/File:Strawberries-1.jpg'}
};
const washFigure = document.getElementById('washFigure');
const washPhoto = document.getElementById('washPhoto');
const washLink = document.getElementById('washPhotoLink');
const washCredit = document.getElementById('washPhotoCredit');
const washRecovery = document.createElement('div');
const washOriginal = document.createElement('a');
washRecovery.id = 'washRecovery';
washRecovery.hidden = true;
washRecovery.setAttribute('role', 'status');
washOriginal.target = '_blank';
washOriginal.rel = 'noopener';
washOriginal.textContent = '開啟原圖';
washRecovery.append('照片載入失敗。', washOriginal);
washLink.after(washRecovery);

function focusWashRecovery(src, previous) {
  if (!washRecovery.hidden && washOriginal.href === src &&
      (document.activeElement === document.body || previous.contains(document.activeElement)))
    washOriginal.focus();
}
function settleWashPhoto() {
  // An earlier request can finish after the reader has changed the selection.
  if (!washPhoto.complete || washPhoto.currentSrc !== washLink.href) return;
  const failed = !washPhoto.naturalWidth;
  const frame = washPhoto.closest('.pilot-media-frame') || washLink;
  if (failed && frame.contains(document.activeElement)) {
    const url = washLink.href;
    requestAnimationFrame(() => focusWashRecovery(url, frame));
  }
  washRecovery.hidden = !failed;
  washFigure.dataset.washStatus = failed ? 'error' : 'ready';
  washFigure.setAttribute('aria-busy', 'false');
}
washPhoto.addEventListener('load', settleWashPhoto);
washPhoto.addEventListener('error', settleWashPhoto);
document.addEventListener('close', ({target: dialog}) => {
  if (dialog.matches?.('.pilot-image-dialog:not([open])'))
    focusWashRecovery(dialog.querySelector('img')?.src, dialog);
}, true);
document.addEventListener('error', ({target: image}) => {
  if (image.matches?.('.pilot-image-dialog img') && image.src === washLink.href)
    image.classList.add('wash-original-missing');
}, true);

function updateWashPhoto(key) {
  const photo = washPhotos[key];
  const retry = washFigure.dataset.washStatus === 'error';
  // Replace stale pixels with the selected photo's own preview before changing its credit.
  washFigure.dataset.washCurrent = key;
  washFigure.dataset.washStatus = 'loading';
  washFigure.setAttribute('aria-busy', 'true');
  washRecovery.hidden = true;
  washPhoto.alt = photo.alt;
  washLink.href = washOriginal.href = photo.src;
  washLink.setAttribute('aria-label', '放大圖片：' + photo.alt);
  document.getElementById('washPhotoCaption').textContent = photo.caption;
  washCredit.textContent = photo.credit;
  washCredit.href = photo.url;
  if (retry || washPhoto.getAttribute('src') !== photo.src) washPhoto.src = photo.src;
  else settleWashPhoto();
}
updateWashPhoto('tomato');
for(const [kind,data] of [['report',reports],['wash',washes]])document.querySelectorAll(`[data-${kind}]`).forEach(b=>b.onclick=()=>{const key=b.dataset[kind];pressed(`data-${kind}`,key);document.getElementById(kind+'Title').textContent=data[key][0];document.getElementById(kind+'Text').textContent=data[key][1];if(kind==='wash')updateWashPhoto(key)});
