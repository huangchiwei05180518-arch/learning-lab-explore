/* Scoped, optional graphic-first entrance; existing book, images and routes remain intact. */
(()=>{'use strict';const reader=document.getElementById('dune-reading'),root=document.getElementById('dune-diagram');if(!reader||!root)return;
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
const buttons=[...root.querySelectorAll('[data-dune-mode]')],output=root.querySelector('#dune-result');function set(mode){if(!['intact','lost'].includes(mode))return;root.querySelectorAll('[data-dune-sand]').forEach(g=>g.toggleAttribute('hidden',g.dataset.duneSand!==mode));root.querySelector('[data-dune-root="C"]').classList.toggle('exposed',mode==='lost');buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.duneMode===mode)));output.textContent=mode==='lost'?'C 的根露出、失去這一帶沙的支撐；右邊另一個節的根仍埋在沙中，可能拉住同一株。D 是節間，不是根。':'原本 C 和遠處的節都連著沙。切換條件，比較哪一處的根仍有沙支撐。';}
buttons.forEach(b=>b.addEventListener('click',()=>set(b.dataset.duneMode)));root.querySelector('[data-dune-controls]').hidden=false;
})();