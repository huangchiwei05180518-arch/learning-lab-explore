/* Scoped, optional graphic-first entrance; existing book, images and routes remain intact. */
(()=>{'use strict';const reader=document.getElementById('birds-reading'),root=document.getElementById('birds-diagram');if(!reader||!root)return;
const sections=[...reader.querySelectorAll('section.story-section')];
function target(hash){let key;try{key=decodeURIComponent(hash.slice(1))}catch{return null}
 const node=document.getElementById(key);if(node&&reader.contains(node))return node;
 const m=/^page=([a-z\d-]+)(?:\.\d+)?$/.exec(key);if(!m)return sections.find(s=>s.dataset.spread===key)||null;
 if(/^\d+$/.test(m[1])){const i=Number(m[1])-1;return sections.find(s=>s.dataset.sectionIndex===String(i))||sections[Math.max(0,Math.min(i,sections.length-1))]}
 return sections.find(s=>s.dataset.spread===m[1])||null;
}
function context(){const q=new URLSearchParams(location.search);return ['fromCard','return','resume','expand','searchReturn','from','ecoScene','ecoPoint','ecoReading','ecoTrail','ecoFocus','group','ecoRegion'].some(k=>q.has(k));}
function reveal(t){if(!t)return;reader.open=true;if(t.id==='sources')t.querySelector('[data-article-sources]')?.setAttribute('open','')}
if(target(location.hash)||context())reveal(target(location.hash)||reader);else reader.open=false;
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href^="#"]');if(a)reveal(target(a.hash))},true);
window.addEventListener('hashchange',()=>reveal(target(location.hash)));window.addEventListener('pageshow',()=>{if(context())reader.open=true;reveal(target(location.hash))});
/* Move, never duplicate, the existing radio-controlled tide section. Its original
parent is restored whenever an old reading section is open. */
const original=reader.querySelector('figure.estuary-tide'),mount=root.querySelector('#birds-tide-mount'),hint=root.querySelector('#birds-tide-home'),output=root.querySelector('#birds-tide-result');if(!original||!mount)return;
const marker=document.createComment('original tide figure position');original.before(marker);
function sync(){if(reader.open){marker.after(original);hint.hidden=false}else{mount.prepend(original);hint.hidden=true}}
function update(){const high=original.querySelector('#tide-high').checked;output.textContent=high?'較高水位：低泥面先被水蓋住，露出的泥面變小；淺水帶往左移。泥面啄食區縮小，淺水鳥是否移動還要看獵物。':'較低水位：泥面露出較多，潮溝邊緣仍有淺水。泥面適合啄食，淺水可讓鳥伸嘴或掃水找食物。'}
reader.addEventListener('toggle',sync);original.addEventListener('change',update);sync();update();
window.addEventListener('pageshow',()=>{sync();update()});
})();