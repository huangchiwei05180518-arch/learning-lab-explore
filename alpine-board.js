/* Scoped, optional graphic-first entrance; existing book, images and routes remain intact. */
(()=>{'use strict';const reader=document.getElementById('alpine-reading'),root=document.getElementById('alpine-board');if(!reader||!root)return;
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
const buttons=[...root.querySelectorAll('[data-alpine-choice]')],title=root.querySelector('#alpine-result-title'),output=root.querySelector('#alpine-result-text');
function select(mode){if(!['photo','context'].includes(mode))return;buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.alpineChoice===mode)));title.textContent=mode==='photo'?'只看草坡，不能判定林線。':'再查兩條線索，才能解釋草坡的來歷。';output.textContent=mode==='photo'?'照片能呈現低矮植被外觀；不能只靠顏色認出植物，更不能認定火災或固定海拔。':'如果相同高度仍有成片冷杉，森林就能在該高度生長。原研究記錄合歡山部分坡地曾有火災；林地開闊後，箭竹可沿地下莖擴展。不表示每片草坡都是火災造成。';}
buttons.forEach(b=>b.addEventListener('click',()=>select(b.dataset.alpineChoice)));root.querySelector('[data-alpine-controls]').hidden=false;
})();