'use strict';
function pressed(attr,value){document.querySelectorAll(`[${attr}]`).forEach(b=>b.setAttribute('aria-pressed',b.getAttribute(attr)===value?'true':'false'))}
const reports={detected:['有檢出，不等於不合格。','先看檢出的是哪一種農藥、用在哪一種作物，再把測到的含量和那一項的容許量比較。只看「檢出」兩個字，還判斷不了合不合格。'],over:['超過容許量：違規，但不一定有健康風險。','超標的產品不能販售，要依規定下架或召回。容許量通常比健康參考值低很多，所以超標不一定代表吃了會出問題；風險要看是哪一種農藥、實際吃進多少。清洗也不能讓不合格的產品變合格。'],unlisted:['查不到容許量，不代表可以隨便用。','沒有專門訂定容許量的農藥，各地另有規定，例如歐盟對這類農藥一律採 0.01 mg/kg 的預設上限。判斷時要查銷售地適用的標準，不能直接套用別國的數值。']};
const washes={leaf:['先去外葉，再撥開沖洗。','先去掉最外層的葉子，再在流動的清水下沖洗。葉柄相疊處容易卡泥沙，可以一片片撥開沖到。'],tomato:['先沖洗，再去蒂、切開。','在流動的清水下一邊輕搓一邊沖洗，不需要用清潔劑。洗好再去蒂、切開，免得刀子把表面的髒東西帶進果肉。表皮較硬的瓜果，例如小黃瓜，可以用乾淨的刷子刷洗。'],berry:['要吃之前再洗，洗好再去蒂。','草莓放在濾籃裡用清水沖，不要長時間泡水。保持整顆清洗，洗好再去蒂，道理和「先洗再削皮」一樣。']};

const washPhotos={
 leaf:{src:'assets/pesticide-bok.jpg',alt:'整把小白菜，白色葉柄一層層緊密相疊',caption:'實拍｜小白菜的葉柄一層層相疊，縫隙裡容易卡泥沙。',zoom:'小白菜 · 攝影 Jeffery Martin · CC0'},
 tomato:{src:'assets/pesticide-tomatoes.jpg',alt:'帶有綠色蒂頭的番茄',caption:'實拍｜番茄表皮光滑，綠色的萼片貼在蒂頭周圍，縫隙處要沖到。',zoom:'番茄與蔬菜 · 攝影 Ivan Timov · CC0'},
 berry:{src:'assets/pesticide-strawberries.jpg',alt:'保留綠色蒂頭的草莓',caption:'實拍｜草莓表面布滿一粒粒小種子和凹窩，蒂頭還留著。',zoom:'草莓 · 攝影 MartinThoma · CC0'}
};
const washFigure = document.getElementById('washFigure');
const washPhoto = document.getElementById('washPhoto');
const washLink = document.getElementById('washPhotoLink');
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
  washLink.setAttribute('aria-label', '放大圖片 · ' + photo.alt);
  document.getElementById('washPhotoCaption').textContent = photo.caption;
  washFigure.dataset.zoomCaption = photo.zoom;
  if (retry || washPhoto.getAttribute('src') !== photo.src) washPhoto.src = photo.src;
  else settleWashPhoto();
}
updateWashPhoto('tomato');
for(const [kind,data] of [['report',reports],['wash',washes]])document.querySelectorAll(`[data-${kind}]`).forEach(b=>b.onclick=()=>{const key=b.dataset[kind];pressed(`data-${kind}`,key);document.getElementById(kind+'Title').textContent=data[key][0];document.getElementById(kind+'Text').textContent=data[key][1];if(kind==='wash')updateWashPhoto(key)});
