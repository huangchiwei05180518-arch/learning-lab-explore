import {chromium} from 'playwright';import assert from 'node:assert/strict';import fs from 'node:fs/promises';
const w=+process.env.WIDTH,base='http://127.0.0.1:8000/learning-lab-explore/';
await fs.mkdir('stress-out',{recursive:true});const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});const p=await browser.newPage({viewport:{width:w,height:w===1363?936:844},deviceScaleFactor:1,isMobile:w<600,hasTouch:w<600,locale:'zh-TW'});p.setDefaultTimeout(20000);
const results=[],ids=['wafer-loading','wafer-alignment-exposure','wafer-inspection-sorting','wafer-final-test','platelets'];
const ss=(n)=>p.screenshot({path:'stress-out/'+n+'.png'});
const go=async(path)=>{let r=await p.goto(base+path,{waitUntil:'domcontentloaded'});assert(r.ok());};
const keys=()=>p.locator('#items>li').evaluateAll(es=>es.map(e=>e.dataset.key));
const focus=()=>p.evaluate(()=>document.activeElement?.id);
const noOverflow=async()=>p.evaluate(()=>({doc:document.documentElement.scrollWidth,client:document.documentElement.clientWidth,inner:innerWidth}));
async function checkOpen(id,r,legacy=true){
const panel=p.locator('#inline-card-'+id);await panel.waitFor();const card=panel.locator('..');const g=await panel.evaluate(e=>{
 const l=e.closest('li'),root=l.parentElement,read=e.querySelector('.inline-card-reading'),media=e.querySelector('.inline-card-media'),img=e.querySelector('img');
 return {panel:e.getBoundingClientRect().width,card:l.getBoundingClientRect().width,grid:root.getBoundingClientRect().width,row:getComputedStyle(l).gridColumn,body:{scroll:read.scrollWidth,client:read.clientWidth,height:read.clientHeight,scrollHeight:read.scrollHeight},media:media?.getBoundingClientRect().width,src:img?.getAttribute('src'),title:e.querySelector('h3').innerText};});
assert(g.body.scroll<=g.body.client+1);assert.equal(await p.locator('#items li[data-inline-open]').count(),1);assert(g.panel>100);
if(w<=600)assert(g.card>=g.grid-2,JSON.stringify(g));else if(legacy)assert(g.card<g.grid,JSON.stringify(g));
const pic=panel.locator('img').first();await p.waitForFunction(i=>{let el=document.querySelector('#inline-card-'+i+' img');return el?.complete&&el.naturalWidth>0},id);r.open=g;r.img=await pic.evaluate(e=>({width:e.naturalWidth,height:e.naturalHeight,alt:e.alt,src:e.getAttribute('src')}));
r.doc=await noOverflow();assert(r.doc.doc<=r.doc.client+1);
await panel.scrollIntoViewIfNeeded();await ss(id+(legacy?'-legacy':'-search')+'-open');
}
async function closeAndCheck(id,r,usingEsc,expectedPinned,checkReload){
 if(usingEsc){await p.locator('#inline-card-'+id+' .inline-card-reading').focus();await p.keyboard.press('Escape');}
 else await p.locator('#inline-card-'+id+' [data-close-card]').click();
 const target=p.locator('#found-card-'+id);await target.waitFor({state:'visible'});assert.equal(await target.getAttribute('aria-expanded'),'false');assert.equal(await focus(),'found-card-'+id);assert.equal(await p.locator('#items li[data-inline-open]').count(),0);
 r.closedURL=p.url();r.closedFocus=await focus();r.closedKeys=await keys();assert.equal(r.closedKeys.filter(x=>x==='card:'+id).length,1);
 assert(!new URL(p.url()).searchParams.has('card'));
 if(expectedPinned){assert.equal(new URL(p.url()).hash,'#found-card-'+id);assert.equal(r.closedKeys[0],'card:'+id);assert(r.closedKeys.length<=12);if(checkReload){await p.reload({waitUntil:'domcontentloaded'});await target.waitFor({state:'visible'});await p.waitForFunction(i=>document.activeElement.id==='found-card-'+i,id);assert.equal(await target.getAttribute('aria-expanded'),'false');assert.equal(await p.locator('#items li[data-inline-open]').count(),0);r.reloaded=true;}}
 else assert.equal(new URL(p.url()).hash,'');
 await target.scrollIntoViewIfNeeded();await ss(id+(expectedPinned?'-pinned':'-normal')+'-closed');
}
async function check(name,fn){const r={width:w,name};try{await fn(r);r.pass=true;}catch(e){r.error=String(e);r.url=p.url();await ss(name+'-failure').catch(()=>{});}results.push(r);console.log(JSON.stringify(r));}
await go('articles.html?content=card');await p.locator('#items>li').first().waitFor();const original=await keys();assert.equal(original.length,12);
for(const [i,id] of ids.entries())await check('legacy-'+id,async r=>{
await go('eco-cards.html#'+id);await p.waitForURL(/articles\.html/);assert.equal(new URL(p.url()).searchParams.get('card'),id);r.originalKeys=original;r.injected=!original.includes('card:'+id);
await checkOpen(id,r);await closeAndCheck(id,r,i%2===0,r.injected,true);
const target=p.locator('#found-card-'+id);await target.focus();await p.keyboard.press('Enter');await p.locator('#inline-card-'+id).waitFor();await closeAndCheck(id,r,false,r.injected,false);
if(r.injected){await p.locator('#q').fill('臺灣生態系');await p.waitForFunction(i=>!document.getElementById('found-card-'+i),id);assert.equal(new URL(p.url()).hash,'');assert.equal(await p.locator('#items li[data-inline-open]').count(),0);}
});
await check('search-normal-platelets',async r=>{
await go('articles.html?content=card&q='+encodeURIComponent('血小板'));const id='platelets',a=p.locator('#found-card-'+id);await a.waitFor();r.original=await keys();await a.click();await checkOpen(id,r,false);await closeAndCheck(id,r,true,false,false);assert.equal(new URL(p.url()).searchParams.get('q'),'血小板');assert.deepEqual(await keys(),r.original);assert.equal(await p.locator('#q').inputValue(),'血小板');
});
await check('direct-closed-and-legacy-return',async r=>{
 const id='platelets';await go('articles.html?content=card#found-card-'+id);await p.locator('#found-card-'+id).waitFor();assert.equal(await p.locator('#found-card-'+id).getAttribute('aria-expanded'),'false');await p.waitForFunction(i=>document.activeElement.id==='found-card-'+i,id);r.closed=await keys();
 await p.locator('#topic').selectOption('human');assert.equal(new URL(p.url()).hash,'');assert(!new URL(p.url()).searchParams.has('card'));assert.equal(await p.locator('#items li[data-inline-open]').count(),0);
 await go('articles.html?content=card&card='+id+'#found-card-'+id);await p.locator('#inline-card-'+id).waitFor();await closeAndCheck(id,r,true,true,true);
});
await check('legacy-BIA-modal',async r=>{
 await go('eco-cards.html#bioelectrical-impedance');await p.locator('dialog.concept-card-dialog[open]').waitFor();
 const dlg=p.locator('dialog.concept-card-dialog[open]');r.title=await dlg.locator('h2').innerText();assert(r.title.includes('生物電阻抗'));r.geometry=await dlg.evaluate(e=>({width:e.getBoundingClientRect().width,scroll:e.scrollWidth,client:e.clientWidth}));assert(r.geometry.scroll<=r.geometry.client+1);assert.equal(await p.locator('#items li[data-inline-open]').count(),0);await ss('BIA-legacy-modal');await p.keyboard.press('Escape');await dlg.waitFor({state:'hidden'});await p.waitForFunction(()=>document.activeElement.id==='found-concept-bioelectrical-impedance');assert.equal(await focus(),'found-concept-bioelectrical-impedance');
});
await check('search-BIA-modal',async r=>{
 await go('articles.html?content=concept&q=BIA');let a=p.locator('#found-concept-bioelectrical-impedance');await a.waitFor();await a.click();let dlg=p.locator('dialog.concept-card-dialog[open]');await dlg.waitFor();r.title=await dlg.locator('h2').innerText();await dlg.getByRole('button',{name:'關閉',exact:true}).click();await dlg.waitFor({state:'hidden'});await p.waitForFunction(()=>document.activeElement.id==='found-concept-bioelectrical-impedance');assert.equal(await focus(),'found-concept-bioelectrical-impedance');assert.equal(new URL(p.url()).searchParams.get('q'),'BIA');
});
await check('article-origin-oak',async r=>{
 let id='ring-cupped-oak';await go('articles.html?content=card&q='+encodeURIComponent('青剛櫟'));let a=p.locator('#found-card-'+id);await a.waitFor();await a.click();let l=p.locator('#inline-card-'+id+' .inline-card-article');await l.waitFor();r.href=await l.getAttribute('href');assert(r.href.includes('fromCard='+id));await l.click();await p.waitForURL(/ecosystem-forest-story-scroll\.html/);await p.goBack({waitUntil:'domcontentloaded'});await p.locator('#inline-card-'+id).waitFor();assert.equal(new URL(p.url()).searchParams.get('card'),id);await closeAndCheck(id,r,true,false,false);assert.equal(new URL(p.url()).searchParams.get('q'),'青剛櫟');
});
await check('ordinary-closed-grid',async r=>{await go('articles.html?content=card');await p.locator('#items>li').first().waitFor();assert.deepEqual(await keys(),original);assert.equal(await p.locator('#items li[data-inline-open]').count(),0);r.geom=await p.locator('#items').evaluate(e=>({grid:getComputedStyle(e).gridTemplateColumns,children:e.children.length,first:e.children[0].getBoundingClientRect().width}));if(w===390)assert(r.geom.first<200);await ss('normal-grid');});
await browser.close();await fs.writeFile('stress-out/results.json',JSON.stringify(results,null,2));if(results.some(r=>!r.pass))process.exitCode=1;