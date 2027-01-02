(()=>{
'use strict';
const root=document.getElementById("alpine-board");
if(!root)return;
const buttons=[...root.querySelectorAll('[data-alpine-choice]')],title=root.querySelector('#alpine-result-title'),output=root.querySelector('#alpine-result-text');
function select(mode){if(!['photo','context'].includes(mode))return;buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.alpineChoice===mode)));title.textContent=mode==='photo'?'只看草坡，不能判定林線。':'再查兩條線索，才能解釋草坡的來歷。';output.textContent=mode==='photo'?'照片能呈現低矮植被外觀；不能只靠顏色認出植物，更不能認定火災或固定海拔。':'如果相同高度仍有成片冷杉，森林就能在該高度生長。原研究記錄合歡山部分坡地曾有火災；林地開闊後，箭竹可沿地下莖擴展。不表示每片草坡都是火災造成。';}
buttons.forEach(b=>b.addEventListener('click',()=>select(b.dataset.alpineChoice)));root.querySelector('[data-alpine-controls]').hidden=false;
})();
