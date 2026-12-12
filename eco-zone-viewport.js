(()=>{
const main=document.querySelector('main'),intro=main.querySelector('.intro'),sections=[...main.querySelectorAll(':scope > section')];
if(!sections.length)return;
document.body.classList.add('zone-viewport');
const title=document.querySelector('header span').textContent;
const bar=document.createElement('nav');bar.className='zone-bar';bar.setAttribute('aria-label','場景導覽');bar.innerHTML='<button type="button" class="zone-back" hidden>← 返回場景總覽</button><h1></h1><button type="button" class="zone-info">按名稱找生物</button>';
bar.querySelector('h1').textContent=title;
main.before(bar);
const guide=document.createElement('p');
guide.className='scene-reading-guide zone-guide';
guide.setAttribute('role','status');
const progressRule='每張觀察卡首次開啟時，進度加 1。';
const overviewGuide='先選草坡或沙丘。兩處各有 2 張觀察卡。'+progressRule;
guide.textContent=overviewGuide;
bar.after(guide);
const progress=main.querySelector('#progress');
progress.classList.add('zone-progress');
guide.after(progress);
const nextStory=main.querySelector('[data-scene-next]');
if(nextStory)progress.after(nextStory);
const overview=document.createElement('div');overview.className='zone-overview';overview.setAttribute('aria-label',title+'場景總覽');main.prepend(overview);
const info=document.createElement('dialog');info.className='zone-information';info.setAttribute('aria-label','場景說明與文字入口');info.innerHTML='<button type="button" class="zone-close">關閉說明 ✕</button>';
info.append(intro);for(const el of [...main.querySelectorAll(':scope > aside,:scope > footer')])info.append(el);
document.body.append(info);
bar.querySelector('.zone-info').onclick=()=>{info.showModal();info.scrollTop=0};info.querySelector('.zone-close').onclick=()=>info.close();
// Keep the list underneath the species dialog: native modal stacking makes
// Escape dismiss one level, and the same entry regains keyboard focus.
const directory=info.querySelector('.text-directory');
if(directory)info.querySelector('.zone-close').after(directory);
const back=bar.querySelector('.zone-back'),head=bar.querySelector('h1');let active=null,lastButton=null;
function fit(){if(!active)return;const scene=active.querySelector('.scene'),img=scene.querySelector('img');const w=Number(img.getAttribute('width'))||1000,h=Number(img.getAttribute('height'))||500;const bounds=active.getBoundingClientRect();scene.style.width=Math.max(1,Math.min(bounds.width,bounds.height*w/h))+'px';}
function rememberView(){
 const zone=active?.dataset.zone||'';
 const url=new URL(location.href);
 url.hash=[zone,info.open?'directory':''].filter(Boolean).join('-');
 history.replaceState(history.state,'',url);
}
function select(section,button,focus=true){active=section;lastButton=button;overview.hidden=true;sections.forEach(s=>s.hidden=s!==section);overview.querySelectorAll('button').forEach(b=>b.setAttribute('aria-expanded',String(b===button)));back.hidden=false;head.textContent=section.querySelector('h2').textContent;guide.textContent=section.dataset.observation+' 點「＋」或用「按名稱找生物」。'+progressRule;requestAnimationFrame(fit);if(focus)back.focus();}
sections.forEach((section,i)=>{const image=section.querySelector('.scene>img'),h2=section.querySelector('h2');const observation=section.querySelector('.section-head p');section.dataset.observation=observation?.textContent??'';const button=document.createElement('button');button.type='button';button.className='zone-choice';section.id='zone-scene-'+i;button.setAttribute('aria-controls',section.id);button.setAttribute('aria-expanded','false');const thumb=document.createElement('img');thumb.src=image.getAttribute('src');thumb.alt='';const label=document.createElement('span');label.textContent=h2.textContent;const cue=document.createElement('small');cue.textContent=section.dataset.observation;button.append(thumb,label,cue);overview.append(button);section.dataset.zone=h2.id.replace(/-title$/,'');button.onclick=()=>{select(section,button);rememberView()};
// Keep every explanatory sentence, but place it in the scrollable information panel.
const desc=document.createElement('section');desc.className='zone-description';const label2=document.createElement('h2');label2.textContent=h2.textContent;desc.append(label2);for(const p of [...section.querySelectorAll('.section-head p,:scope > p')])desc.append(p);info.insertBefore(desc,info.querySelector('footer'));section.querySelector('.section-head').hidden=true;section.hidden=true;});
back.onclick=()=>{active=null;sections.forEach(s=>s.hidden=true);overview.hidden=false;overview.querySelectorAll('button').forEach(b=>b.setAttribute('aria-expanded','false'));back.hidden=true;head.textContent=title;guide.textContent=overviewGuide;lastButton?.focus();rememberView()};
const view=location.hash.slice(1);
const initialSection=sections.find(s=>view===s.dataset.zone||view===s.dataset.zone+'-directory');
if(initialSection)select(initialSection,overview.querySelector('[aria-controls="'+initialSection.id+'"]'),false);
if(view==='directory'||(initialSection&&view.endsWith('-directory')))info.showModal();
bar.querySelector('.zone-info').addEventListener('click',rememberView);
info.addEventListener('close',rememberView);
window.addEventListener('resize',fit);new ResizeObserver(fit).observe(main);
})();
