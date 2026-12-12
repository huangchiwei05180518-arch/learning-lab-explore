'use strict';
const $=id=>document.getElementById(id), ns='http://www.w3.org/2000/svg';
for(let i=0;i<65;i++){let c=document.createElementNS(ns,'circle');c.setAttribute('cx',(i*137.2+35)%900);c.setAttribute('cy',(i*89.7+17)%440);c.setAttribute('r',i%3===0?1.2:.6);c.setAttribute('fill','#cfdbd1');c.setAttribute('opacity','.35');$('stars').append(c)}
for(let i=0;i<48;i++){let c=document.createElementNS(ns,'circle'),a=i*2.39996;c.setAttribute('cx',430+Math.cos(a)*(140+i*2.1));c.setAttribute('cy',242+Math.sin(a)*(58+i*.8));c.setAttribute('r',2+i%5);c.setAttribute('fill',i%3?'#cbb192':'#e7a36b');$('debris').append(c)}
const steps=[['相遇之前','約 45 億年前，一個約火星大小的天體靠近年輕的地球。'],['巨大碰撞','猛烈碰撞釋出巨大能量，大量物質被拋向太空。'],['碎屑環繞','一部分物質留在地球周圍，在碰撞與引力作用下逐漸聚集。'],['聚集成月','早期月球形成，之後經歷漫長的冷卻、撞擊與軌道變化。']];
let current=0,timer=null;function stop(){clearInterval(timer);timer=null;$('play').textContent='自動播放 ▶'}
function setStep(n){current=Math.max(0,Math.min(3,n));$('stepNo').textContent=`0${current+1} / 04`;$('stepTitle').textContent=steps[current][0];$('stepCopy').textContent=steps[current][1];$('svgtitle').textContent=steps[current][0];document.querySelectorAll('[data-step]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.step===current)));$('prev').disabled=current===0;$('next').disabled=current===3;const impact=$('impactor');impact.setAttribute('cx',current===0?130:365);impact.setAttribute('cy',current===0?144:205);impact.setAttribute('opacity',current<2?1:0);$('burst').setAttribute('opacity',current===1?1:0);$('debris').setAttribute('opacity',current===1?.45:current===2?1:0);$('orbit').setAttribute('opacity',current>=2?.35:0);$('moon').setAttribute('opacity',current===3?1:0);$('otherLabel').textContent=current===0?'撞擊天體':current===1?'撞擊':current===2?'環繞碎屑':'早期月球';$('otherLabel').setAttribute('x',current===0?130:current===1?320:670);$('otherLabel').setAttribute('y',current<2?82:180);if(current===3&&timer)stop()}
document.querySelectorAll('[data-step]').forEach(b=>b.addEventListener('click',()=>{stop();setStep(+b.dataset.step)}));$('prev').onclick=()=>{stop();setStep(current-1)};$('next').onclick=()=>{stop();setStep(current+1)};$('play').onclick=()=>{if(timer){stop();return}if(current===3)setStep(0);$('play').textContent='暫停 ❚❚';timer=setInterval(()=>setStep(current+1),3500)};document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});document.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{$('feedback').textContent=b.dataset.answer==='right'?'答對了！名字裡有「海」，裡面卻是古老熔岩留下的平原。下次看月亮，找找那些深色斑塊吧。':'差一點！「月海」不是海水。回到剛才的 3D 月球，深色大片區域藏著答案。'});setStep(0);

// Pause the formation sequence when a reader scrolls past the experiment.
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && timer) stop();
  }).observe($('formation'));
}
document.querySelectorAll('.reveal').forEach(b=>b.onclick=()=>{let p=b.parentElement.querySelector('.answer'),tag=b.parentElement.querySelector('.tag');p.hidden=!p.hidden;tag.hidden=p.hidden;b.textContent=p.hidden?'揭曉答案 ↓':'收起說明 ↑';b.setAttribute('aria-expanded',String(!p.hidden))});
