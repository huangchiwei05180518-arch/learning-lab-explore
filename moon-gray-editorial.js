(()=>{'use strict';
const board=document.getElementById('moon-gray-board');
if(!board)return;
const main=board.closest('main'),frame=board.querySelector('.mg-photo-frame'),img=frame.querySelector('img'),status=frame.querySelector('.mg-photo-status'),caption=board.querySelector('.mg-caption'),original=caption.textContent;
const modes={both:['先看兩種痕跡','雨海是暗色平原；第谷周圍有向外延伸的亮紋。兩者都在受光的月面上。'],mare:['留意雨海','照片上方偏左的大塊深色平原，是古老熔岩冷卻後的地貌，不是海水。'],crater:['留意第谷撞擊坑','照片下方偏左的放射狀亮紋，起自撞擊坑附近，與雨海的暗色平原不同。']};
let currentMode='both';const live=board.querySelector('.mg-current');function updateLive(){const state=frame.dataset.mgPhotoState;live.querySelector('strong').textContent=state==='ready'?modes[currentMode][0]:'照片尚不可觀察';live.querySelector('p').textContent=state==='ready'?modes[currentMode][1]:'待照片載入再比對；也能從下方圖例辨認位置。';}
function syncPhoto(){const state=!img.complete?'loading':img.naturalWidth>0?'ready':'failed';frame.dataset.mgPhotoState=state;status.hidden=state==='ready';status.textContent=state==='failed'?'月面照片暫時無法載入，請查看署名原照。':'照片載入中。';caption.textContent=state==='ready'?original:state==='failed'?'照片暫時無法載入，尚不能據此觀察。':'照片尚未載入。';updateLive();}
img.addEventListener('load',syncPhoto);img.addEventListener('error',syncPhoto);syncPhoto();
board.querySelectorAll('button[data-mg-mode]').forEach(btn=>btn.addEventListener('click',()=>{const mode=btn.dataset.mgMode;if(!Object.hasOwn(modes,mode))return;frame.dataset.mgMode=mode;board.querySelectorAll('button[data-mg-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));currentMode=mode;updateLive();}));
})();
