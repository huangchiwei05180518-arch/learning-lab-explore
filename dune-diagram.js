(()=>{
'use strict';
const root=document.getElementById("dune-diagram");
if(!root)return;
const buttons=[...root.querySelectorAll('[data-dune-mode]')],output=root.querySelector('#dune-result');function set(mode){if(!['intact','lost'].includes(mode))return;root.querySelectorAll('[data-dune-sand]').forEach(g=>g.toggleAttribute('hidden',g.dataset.duneSand!==mode));root.querySelector('[data-dune-root="C"]').classList.toggle('exposed',mode==='lost');buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.duneMode===mode)));output.textContent=mode==='lost'?'C 的根露出、失去這一帶沙的支撐；右邊另一個節的根仍埋在沙中，可能拉住同一株。D 是節間，不是根。':'原本 C 和遠處的節都連著沙。切換條件，比較哪一處的根仍有沙支撐。';}
buttons.forEach(b=>b.addEventListener('click',()=>set(b.dataset.duneMode)));root.querySelector('[data-dune-controls]').hidden=false;
})();
