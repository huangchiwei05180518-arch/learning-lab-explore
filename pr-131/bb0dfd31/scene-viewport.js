/* Fit the scene, not the text: extended reading stays available in a dialog. */
(()=>{
const body=document.body, main=document.querySelector('main'), header=document.querySelector('body>header');
if(!main||!header)return;
const forest=!!main.querySelector('.grid .card');
const scene=forest?main.querySelector('.grid'):main.querySelector('.scene');if(!scene)return;
body.classList.add('sv-ready');if(forest)body.classList.add('sv-forest');
const title=main.querySelector('h1')?.textContent||document.title;
const task=main.querySelector('.scene-task');
const directory=main.querySelector('[data-scene-directory]');
const inlineDirectory=directory?.hasAttribute('data-scene-inline');
const next=main.querySelector('[data-scene-next]');
task?.remove();
directory?.remove();
next?.remove();
const lakeLink=main.querySelector('a[href="ecosystem-lake.html"]');if(lakeLink){const a=lakeLink.cloneNode(true);a.textContent='湖泊與池塘 →';header.append(a)}
const info=document.createElement('dialog');info.className='sv-info';info.setAttribute('aria-label',directory&&!inlineDirectory?'按名稱找生物':'場景說明');
const close=document.createElement('button');close.type='button';close.className='sv-close';close.textContent='關閉說明 ×';close.onclick=()=>info.close();info.append(close);
const infoBody=document.createElement('div');info.append(infoBody);body.append(info);
const stage=document.createElement('div');stage.className='sv-stage';stage.setAttribute('aria-label','場景全景，放大後可在此區域移動');stage.tabIndex=0;
scene.remove();stage.append(scene);
const controls=document.createElement('div');controls.className='sv-controls';controls.setAttribute('aria-label','場景工具');
const hint=document.querySelector('#hint-toggle,#hints');if(hint)controls.append(hint);
const oldOverview=document.querySelector('#overview');if(oldOverview)oldOverview.remove();
const zoom=document.createElement('button');zoom.type='button';zoom.textContent='放大場景圖';zoom.setAttribute('aria-pressed','false');if(!forest)controls.append(zoom);
const more=document.createElement('button');more.type='button';more.textContent=directory&&!inlineDirectory?'按名稱找生物':'查看場景說明';more.setAttribute('aria-haspopup','dialog');more.onclick=()=>info.showModal();controls.append(more);
const status=document.querySelector('#progress');if(status){status.classList.add('sv-progress');controls.append(status)}
if(directory&&!inlineDirectory){
  if(directory.tagName==='DETAILS')directory.open=true;
  infoBody.append(directory);
}
// The text list is the first stop in the dialog. Keep the list open behind
// the observation card so Escape or Close returns to the chosen name.
while(main.firstChild)infoBody.append(main.firstChild);
const footer=document.querySelector('body>footer');if(footer)infoBody.append(footer);
if(forest){scene.querySelectorAll('.card').forEach(card=>{const desc=card.querySelector('p');if(desc){const p=document.createElement('p');p.textContent=card.querySelector('h2').textContent+'：'+desc.textContent;infoBody.append(p);desc.remove()}const label=card.querySelector('span');if(label)label.remove()})}
const heading=document.createElement('h1');heading.className='sv-title';heading.textContent=forest?'選一片森林，進入探索':title;
main.append(heading);
if(task)main.append(task);
main.append(stage);
if(inlineDirectory)main.append(directory);
main.append(controls);
if(next)main.append(next);
header.classList.add('sv-header');
// A compact page header retains all navigation, including the optional forest return link.
header.querySelectorAll('span').forEach(n=>n.classList.add('sv-header-title'));
info.addEventListener('close',()=>more.focus());
let factor=1;
function fit(){if(forest)return;const picture=scene.querySelector(':scope>img,:scope>svg');if(!picture)return;let ratio=1.5;
if(picture.tagName.toLowerCase()==='img')ratio=(picture.naturalWidth||+picture.getAttribute('width')||1500)/(picture.naturalHeight||+picture.getAttribute('height')||1000);
else {const vb=picture.getAttribute('viewBox')?.split(/\s+/).map(Number);if(vb)ratio=vb[2]/vb[3]}
const w=Math.max(1,Math.min(stage.clientWidth-8,(stage.clientHeight-8)*ratio))*factor;
scene.style.setProperty('width',w+'px','important');scene.style.setProperty('height',w/ratio+'px','important');scene.style.setProperty('min-width','0','important');scene.style.setProperty('min-height','0','important');
}
zoom.onclick=()=>{factor=factor===1?2:1;const img=scene.querySelector('img[data-original]');if(factor>1&&img&&img.getAttribute('src')!==img.dataset.original){const original=new Image();original.onload=()=>{img.src=img.dataset.original;fit()};original.src=img.dataset.original;}stage.classList.toggle('sv-zoomed',factor>1);zoom.textContent=factor>1?'恢復全景':'放大場景圖';zoom.setAttribute('aria-pressed',String(factor>1));fit()};
new ResizeObserver(fit).observe(stage);scene.querySelector('img')?.addEventListener('load',fit);fit();
})();
