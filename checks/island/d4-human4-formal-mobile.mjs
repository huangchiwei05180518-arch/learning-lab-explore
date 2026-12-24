import {chromium} from 'playwright';import fs from 'node:fs/promises';import assert from 'node:assert/strict';
const w=+process.env.WIDTH,base='https://huangchiwei05180518-arch.github.io/learning-lab-explore/';
const rows=[{"id":"heart-valves","anchor":"heart-valves-1","article":"human-circulation.html","hash":"#two-pumps","title":"心臟瓣膜","description":"瓣膜位於心房與心室之間，以及兩側心室的出口。兩側的壓力改變時，瓣膜開合。以上游壓力較大為例，瓣膜打開讓血向前流。下游壓力反過來較大時，瓣膜關閉，減少回流。","src":"assets/human/card-valves.webp","alt":"兩幅示意，上圖為上游壓力較高，瓣膜開放；下圖為下游壓力較高，瓣膜關閉","reference":"https://www.nhlbi.nih.gov/health/heart/blood-flow"},{"id":"pulmonary-circuit","anchor":"pulmonary-circuit-1","article":"human-circulation.html","hash":"#lung-exchange","title":"肺循環","description":"右心室經肺動脈把血送入肺。血在肺泡周圍的微血管交出二氧化碳並取得氧氣，沿肺靜脈回到左心房。判斷動脈或靜脈時，先找心臟並看血流的方向。","src":"assets/human/card-pulmonary.webp","alt":"血從右心經肺動脈通往肺，再經肺靜脈回到左心","reference":"https://www.nhlbi.nih.gov/health/heart/blood-flow"},{"id":"gut-peristalsis","anchor":"gut-peristalsis-1","article":"human-digestion.html","hash":"#swallow","title":"蠕動","description":"消化道管壁的肌肉有次序地收縮與放鬆，讓內容物向前移動。吞嚥後，食道在食團後方收縮、前方放鬆，依序把食團向胃推進。這些動作也會在其他消化道段落幫忙運送內容物。","src":"assets/human/card-peristalsis.webp","alt":"食團後方管壁收窄，前方較寬，箭頭沿管壁指向胃","reference":"https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works"},{"id":"intestinal-villi","anchor":"intestinal-villi-1","article":"human-digestion.html","hash":"#small-intestine","title":"小腸絨毛","description":"絨毛是小腸黏膜伸向腸腔的小突起。養分先穿過表層的細胞。像葡萄糖這樣的養分主要進到絨毛中的微血管，多數長鏈脂肪的消化產物經處理後則進入其中的淋巴管。","src":"assets/human/card-villi.webp","alt":"小腸絨毛向腸腔突出，內有微血管與淋巴管","reference":"https://openstax.org/books/anatomy-and-physiology-2e/pages/23-5-the-small-and-large-intestines"}];
await fs.mkdir('stress-out',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});
const results=[];for(const row of rows){
const {id,anchor,article,hash,title,description,src,alt,reference}=row,ctx=await browser.newContext({viewport:{width:w,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,locale:'zh-TW'}),p=await ctx.newPage(),r={id,anchor,w};
const ss=(n)=>p.screenshot({path:'stress-out/'+id+'-'+n+'.png'});const geom=async()=>p.evaluate(()=>({inner:innerWidth,client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
try {
let resp=await p.goto(base+article+hash,{waitUntil:'domcontentloaded'});assert(resp.ok());
let term=p.locator('a[data-term-anchor="'+anchor+'"]:visible').first();await term.waitFor({timeout:20000});await term.scrollIntoViewIfNeeded();r.firstY=await term.evaluate(e=>e.getBoundingClientRect().top);r.term=await term.innerText();assert(r.term.length>0);assert.equal(await term.getAttribute('aria-haspopup'),'dialog');
await term.click();const dlg=p.locator('dialog.article-term-dialog[open]');await dlg.waitFor();
r.title=await dlg.locator('#article-term-title').innerText();assert.equal(r.title,title);assert((await dlg.innerText()).includes(description));
let pic=dlg.locator('img').first();await p.waitForFunction(()=>{let i=document.querySelector('dialog.article-term-dialog[open] img');return i?.complete&&i.naturalWidth>0});
r.modalImg=await pic.evaluate(e=>({src:e.getAttribute('src'),alt:e.alt,width:e.naturalWidth,height:e.naturalHeight,display:e.getBoundingClientRect().width}));assert.equal(r.modalImg.src,src);assert.equal(r.modalImg.alt,alt);assert((await dlg.locator('figcaption').innerText()).includes('原創圖解・非實拍'));
let sourceLink=dlg.getByRole('link',{name:'閱讀資料來源'});r.reference=await sourceLink.getAttribute('href');assert.equal(r.reference,reference);
r.dialog=await dlg.evaluate(e=>({w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height,client:e.clientWidth,scroll:e.scrollWidth}));assert(r.dialog.scroll<=r.dialog.client+1);r.article=await geom();assert(r.article.scroll<=r.article.client+1);
await ss('modal');
await dlg.getByRole('button',{name:'關閉知識卡'}).click();await dlg.waitFor({state:'hidden'});await p.waitForFunction(a=>document.activeElement?.dataset.termAnchor===a,anchor);r.closedFocus=await p.evaluate(()=>document.activeElement.dataset.termAnchor);assert.equal(r.closedFocus,anchor);
await term.click();await dlg.waitFor();let full=dlg.getByRole('link',{name:'開啟完整知識卡'});await full.click();await p.waitForURL(/articles\.html/);
let panel=p.locator('#inline-card-'+id);await panel.waitFor({timeout:20000});assert.equal(new URL(p.url()).searchParams.get('card'),id);r.fullURL=p.url();
let reader=panel.locator('.inline-card-reading');assert((await reader.innerText()).includes(description));let img=panel.locator('img').first();await p.waitForFunction(i=>{let e=document.querySelector('#inline-card-'+i+' img');return e?.complete&&e.naturalWidth>0},id);
r.fullImg=await img.evaluate(e=>({src:e.getAttribute('src'),alt:e.alt,width:e.naturalWidth,display:e.getBoundingClientRect().width}));assert.equal(r.fullImg.src,src);assert.equal(r.fullImg.alt,alt);assert.equal(r.fullImg.width,r.modalImg.width);
r.fullGeom=await panel.evaluate(e=>{let li=e.closest('li'),root=li.parentElement,reader=e.querySelector('.inline-card-reading');return {panel:e.getBoundingClientRect().width,li:li.getBoundingClientRect().width,grid:root.getBoundingClientRect().width,scroll:reader.scrollWidth,client:reader.clientWidth};});assert(r.fullGeom.li>=r.fullGeom.grid-2);assert(r.fullGeom.scroll<=r.fullGeom.client+1);
await panel.scrollIntoViewIfNeeded();await ss('full-card');
let supplement=panel.locator('.inline-card-extra');await supplement.locator('summary').click();let referenceLink=supplement.getByRole('link',{name:'參考資料 ↗',exact:true});r.fullReference=await referenceLink.getAttribute('href');assert.equal(r.fullReference,reference);
await referenceLink.scrollIntoViewIfNeeded();await ss('source');
let back=reader.getByRole('link',{name:'← 回到剛才的文章位置',exact:true});r.backHref=await back.getAttribute('href');assert(new URL(r.backHref,p.url()).pathname.endsWith('/'+article));assert.equal(new URL(r.backHref,p.url()).searchParams.get('resume'),'1');await back.click();await p.waitForURL(u=>u.pathname.endsWith('/'+article));await p.waitForFunction(a=>document.activeElement?.dataset.termAnchor===a,anchor,{timeout:30000});
r.returnURL=p.url();r.returnFocus=await p.evaluate(()=>document.activeElement.dataset.termAnchor);assert.equal(r.returnFocus,anchor);r.returnGeom=await geom();assert(r.returnGeom.scroll<=r.returnGeom.client+1);
r.returnY=await p.locator('a[data-term-anchor="'+anchor+'"]:visible').first().evaluate(e=>e.getBoundingClientRect().top);await ss('returned');r.pass=true;
}catch(e){r.error=String(e);r.failedURL=p.url();await ss('failure').catch(()=>{});}
results.push(r);console.log(JSON.stringify(r));await ctx.close();}
for(const row of rows){
const {id,anchor,article,hash,title,description,src,alt,reference}=row;
for(const mode of ['search','legacy']){
 const ctx=await browser.newContext({viewport:{width:w,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,locale:'zh-TW'}),p=await ctx.newPage(),r={id,w,mode};
 const ss=(suffix)=>p.screenshot({path:'stress-out/'+id+'-'+mode+'-'+suffix+'.png'});
 const focus=()=>p.evaluate(()=>document.activeElement?.id);
 try{
 let path=mode==='search'?'articles.html?content=card&q='+encodeURIComponent(title):'eco-cards.html#'+id;
 let resp=await p.goto(base+path,{waitUntil:'domcontentloaded'});assert(resp.ok());
 if(mode==='search'){let a=p.locator('#found-card-'+id);await a.waitFor();r.searchKeys=await p.locator('#items>li').evaluateAll(es=>es.map(e=>e.dataset.key));await a.click();}
 else await p.waitForURL(/articles\.html/);
 let panel=p.locator('#inline-card-'+id);await panel.waitFor();assert.equal(new URL(p.url()).searchParams.get('card'),id);
 let reader=panel.locator('.inline-card-reading');assert((await reader.innerText()).includes(description));
 let img=panel.locator('img').first();await p.waitForFunction(i=>{let e=document.querySelector('#inline-card-'+i+' img');return e?.complete&&e.naturalWidth>0},id);
 r.image=await img.evaluate(e=>({src:e.getAttribute('src'),alt:e.alt,natural:e.naturalWidth,width:e.getBoundingClientRect().width}));assert.equal(r.image.src,src);assert.equal(r.image.alt,alt);
 r.geom=await panel.evaluate(e=>{let l=e.closest('li'),reader=e.querySelector('.inline-card-reading');return {li:l.getBoundingClientRect().width,grid:l.parentElement.getBoundingClientRect().width,readerClient:reader.clientWidth,readerScroll:reader.scrollWidth,doc:document.documentElement.scrollWidth,client:document.documentElement.clientWidth};});assert(r.geom.li>=r.geom.grid-2&&r.geom.readerScroll<=r.geom.readerClient+1&&r.geom.doc<=r.geom.client+1);
 await panel.scrollIntoViewIfNeeded();await ss('open');
 let extra=panel.locator('.inline-card-extra');await extra.locator('summary').click();let ref=extra.getByRole('link',{name:'參考資料 ↗',exact:true});assert.equal(await ref.getAttribute('href'),reference);await ref.scrollIntoViewIfNeeded();await ss('source');
 let articleLink=panel.locator('.inline-card-article');r.articleHref=await articleLink.getAttribute('href');assert.equal(new URL(r.articleHref).hash,hash);assert.equal(new URL(r.articleHref).searchParams.get('fromCard'),id);
 await articleLink.click();await p.waitForURL(u=>u.pathname.endsWith('/'+article));assert.equal(new URL(p.url()).hash,hash);
 let term=p.locator('a[data-term-anchor="'+anchor+'"]:visible').first();await term.waitFor();await term.click();let dlg=p.locator('dialog.article-term-dialog[open]');await dlg.waitFor();assert.equal(await dlg.locator('h2').innerText(),title);await dlg.getByRole('button',{name:'關閉知識卡'}).click();await dlg.waitFor({state:'hidden'});await p.waitForFunction(a=>document.activeElement?.dataset.termAnchor===a,anchor);r.termFocus=anchor;
 await p.goBack({waitUntil:'domcontentloaded',timeout:30000});await panel.waitFor();assert.equal(new URL(p.url()).searchParams.get('card'),id);
 if(mode==='search')assert.equal(new URL(p.url()).searchParams.get('q'),title);
 await panel.locator('[data-close-card]').click();let a=p.locator('#found-card-'+id);await a.waitFor({state:'visible'});assert.equal(await a.getAttribute('aria-expanded'),'false');assert.equal(await focus(),'found-card-'+id);assert(!new URL(p.url()).searchParams.has('card'));r.closedURL=p.url();r.closedFocus=await focus();r.keys=await p.locator('#items>li').evaluateAll(es=>es.map(e=>e.dataset.key));assert.equal(r.keys.filter(k=>k==='card:'+id).length,1);
 if(mode==='search'){assert.deepEqual(r.keys,r.searchKeys);assert.equal(new URL(p.url()).searchParams.get('q'),title);}
 else if(new URL(p.url()).hash){await p.reload({waitUntil:'domcontentloaded'});await a.waitFor();await p.waitForFunction(i=>document.activeElement.id==='found-card-'+i,id);assert.equal(await a.getAttribute('aria-expanded'),'false');r.reloadClosed=true;}
 await ss('returned');r.pass=true;
 }catch(e){r.error=String(e);r.failedURL=p.url();await ss('failure').catch(()=>{});}
 results.push(r);console.log(JSON.stringify(r));await ctx.close();
}}
await browser.close();await fs.writeFile('stress-out/results.json',JSON.stringify(results,null,2));if(results.some(r=>!r.pass))process.exitCode=1;