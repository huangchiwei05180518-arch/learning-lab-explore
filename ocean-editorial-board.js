/* Scoped, optional graphic-first entrance; existing book, images and routes remain intact. */
(()=>{'use strict';const reader=document.getElementById('ocean-reading'),root=document.getElementById('ocean-board');if(!reader||!root)return;
const sections=[...reader.querySelectorAll('section.book-spread')];
function target(hash){let key;try{key=decodeURIComponent(hash.slice(1))}catch{return null}
 const node=document.getElementById(key);if(node&&reader.contains(node))return node;
 const m=/^page=([a-z\d-]+)(?:\.\d+)?$/.exec(key);if(!m)return sections.find(s=>s.dataset.spread===key)||null;
 if(/^\d+$/.test(m[1])){const i=Number(m[1])-1;return sections.find(s=>s.dataset.sectionIndex===String(i))||sections[Math.max(0,Math.min(i,sections.length-1))]}
 return sections.find(s=>s.dataset.spread===m[1])||null;
}
function context(){const q=new URLSearchParams(location.search);return ['fromCard','return','resume','expand','searchReturn','from','ecoScene','ecoPoint','ecoReading','ecoTrail','ecoFocus','group','ecoRegion'].some(k=>q.has(k));}
function reveal(t){if(!t)return;reader.open=true;if(t.id==='page=sources')t.querySelector('[data-article-sources]')?.setAttribute('open','')}
if(target(location.hash)||context())reveal(target(location.hash)||reader);else reader.open=false;
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href^="#"]');if(a)reveal(target(a.hash))},true);
window.addEventListener('hashchange',()=>reveal(target(location.hash)));window.addEventListener('pageshow',()=>{if(context())reader.open=true;reveal(target(location.hash))});
const buttons=[...root.querySelectorAll('[data-ocean-choice]')],title=root.querySelector('#ocean-result-title'),output=root.querySelector('#ocean-result'),exchange=root.querySelector('.ocean-exchange'),tag=root.querySelector('#ocean-vent-state');
root.querySelectorAll('img').forEach(img=>{const notice=img.nextElementSibling;if(!notice?.matches('[data-ocean-image-status]'))return;const frame=img.parentElement;const broken=()=>{frame.dataset.oceanMediaState='error';img.hidden=true;notice.hidden=false};const recover=()=>{frame.dataset.oceanMediaState='ready';img.hidden=false;notice.hidden=true};img.addEventListener('error',broken);img.addEventListener('load',recover);if(img.hasAttribute('src')&&img.complete){if(img.naturalWidth)recover();else broken()}else frame.dataset.oceanMediaState='loading'});
function choose(mode){if(!['normal','reduced'].includes(mode))return;const limited=mode==='reduced';buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.oceanChoice===mode)));exchange.classList.toggle('is-limited',limited);tag.textContent=limited?'熱泉供能原料減少（假設）':'熱泉中的硫化物與氧供能';title.textContent=limited?'熱泉這一條可能受影響':'兩條來源，不同能源';output.textContent=limited?'熱泉共生細菌的一種供能原料減少，製造及供給管蟲的養分可能減少；海雪依題目保持不變。沒有推算任何數值。':'一條由日光支持浮游藻類，另一條由共生細菌在熱泉旁利用化學能。';}
buttons.forEach(b=>b.addEventListener('click',()=>choose(b.dataset.oceanChoice)));root.querySelector('[data-ocean-controls]').hidden=false;
})();
