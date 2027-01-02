(()=>{
'use strict';
const root=document.querySelector('.circulation-diagram');if(!root)return;
const steps=[
{key:'tissue',name:'組織',text:'細胞利用氧氣，產生二氧化碳。血液交出氧、帶走二氧化碳，再經靜脈匯入上、下腔靜脈，回到右心。'},
{key:'right',name:'右心',text:'含氧較低的血回到右心房，再進入右心室；右心室從肺動脈將血送往肺。'},
{key:'lungs',name:'肺',text:'肺泡周圍的微血管發生氣體交換：氧氣進入血液，二氧化碳進入肺泡並呼出。血液沿肺靜脈回左心。'},
{key:'left',name:'左心',text:'含氧較高的血進入左心房，再由左心室經主動脈送到組織。接著又進入下一輪循環。'}
];let step=2,timer=null;const play=root.querySelector('#'+'play'),reading=root.querySelector('#'+'reading'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
function render(){let s=steps[step];root.querySelectorAll('[data-node]').forEach(e=>e.classList.toggle('active',e.dataset.node===s.key));root.querySelectorAll('[data-edge]').forEach(e=>e.classList.toggle('active',e.dataset.edge===s.key));root.querySelectorAll('[data-step]').forEach(e=>{if(+e.dataset.step===step)e.setAttribute('aria-current','step');else e.removeAttribute('aria-current')});root.querySelector('#'+'step-label').textContent=String(step+1).padStart(2,'0')+' / 04 · '+s.name;root.querySelector('#'+'step-text').textContent=s.text;}
function stop(){if(timer){clearInterval(timer);timer=null}play.textContent='▶ 自動導覽';play.setAttribute('aria-pressed','false');reading.setAttribute('aria-live','polite');}
function go(n){step=(n+4)%4;render()}
function motionPref(){if(reduced.matches){stop();play.disabled=true;play.textContent='手動導覽';play.title='已尊重減少動態偏好'}else{play.disabled=false;play.title='';if(!timer)play.textContent='▶ 自動導覽';}}
root.querySelectorAll('[data-step]').forEach(e=>e.addEventListener('click',()=>{stop();go(+e.dataset.step)}));root.querySelector('#'+'prev').onclick=()=>{stop();go(step-1)};root.querySelector('#'+'next').onclick=()=>{stop();go(step+1)};
play.onclick=()=>{if(timer){stop();return}if(reduced.matches)return;reading.setAttribute('aria-live','off');play.textContent='Ⅱ 暫停';play.setAttribute('aria-pressed','true');timer=setInterval(()=>go(step+1),3000)};
reduced.addEventListener('change',motionPref);document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});render();motionPref();root.querySelectorAll('[data-answer]').forEach(e=>e.addEventListener('click',()=>{root.querySelector('#'+'feedback').textContent=e.dataset.answer==='low'?'答對了。肺動脈把尚未經肺泡換氣的血送去肺。':'再看箭頭：肺動脈從右心往肺，血還沒完成氣體交換；動脈不一定含氧較高。'}));
})();
