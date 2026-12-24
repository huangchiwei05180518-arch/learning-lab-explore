import {chromium} from 'playwright';import fs from 'node:fs/promises';import assert from 'node:assert/strict';
const w=+process.env.WIDTH,root='https://huangchiwei05180518-arch.github.io/learning-lab-explore/';
const guides=[
{id:'ecosystems',name:'臺灣生態系',home:'ecology-profile.html',homeName:'生態',target:'ecology-profile.html',title:'從高山到深海：臺灣生態剖面',cover:'assets/ecology-profile-art.svg',queries:['臺灣生態系']},
{id:'galaxy',name:'宇宙探索',home:'universe.html',homeName:'宇宙',target:'galaxy.html',title:'銀河系裡的我們',cover:'assets/galaxy-guide-cover.svg',queries:['宇宙探索','銀河系','銀河系裡的我們']},
{id:'quantum',name:'量子實驗室',home:'quantum.html',homeName:'物理',target:'quantum.html',title:'量子知識圖',cover:'assets/catalog-covers/quantum-guide.webp',queries:['量子實驗室']},
{id:'human-body',name:'人體總圖',home:'human-body.html',homeName:'人體',target:'human-body.html',title:'人體總圖',cover:'assets/human/body-cover.webp',queries:['人體總圖']},
{id:'knowledge-city',name:'知識島嶼',home:'knowledge-city.html',homeName:'知識島嶼',target:'knowledge-city.html',title:'知識島嶼',cover:'city/park.webp',queries:['知識島嶼']}];
await fs.mkdir('stress-out',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const results=[];const opts={viewport:{width:w,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,locale:'zh-TW'};
async function run(g,mode,q){
const ctx=await browser.newContext(opts),p=await ctx.newPage(),r={g:g.id,mode,q,w};const n=g.id+'-'+mode+(q?'-'+g.queries.indexOf(q):'');const screenshot=async(k)=>p.screenshot({path:'stress-out/'+n+'-'+k+'.png'});
const geometry=async()=>{const a=await p.evaluate(()=>({inner:innerWidth,client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));assert.equal(a.inner,w);assert(a.scroll<=a.client+1,JSON.stringify(a));return a;};
const landing=async(path,h1)=>{await p.waitForURL(u=>u.pathname.endsWith('/'+path),{timeout:30000});await p.locator('h1').first().waitFor({state:'visible',timeout:30000});assert((await p.locator('h1').first().innerText()).includes(h1));return await geometry();};
const loaded=async(im)=>{await im.scrollIntoViewIfNeeded();await im.evaluate(i=>new Promise((ok,no)=>{if(i.complete&&i.naturalWidth)return ok();i.addEventListener('load',ok,{once:true});i.addEventListener('error',no,{once:true});setTimeout(()=>no(new Error('failed image load')),10000)}));return im.evaluate(i=>({src:i.getAttribute('src'),width:i.naturalWidth,height:i.naturalHeight,rect:i.getBoundingClientRect().width}));};
try{
let url=mode==='home'?root+'index.html':mode==='explore'?root+'explore.html':root+'articles.html?content=guide&q='+encodeURIComponent(q);
let resp=await p.goto(url,{waitUntil:'domcontentloaded',timeout:45000});assert(resp.ok());let link,selector;
if(mode==='home'){
 selector='.home-topics a[href="'+g.home+'"]';link=p.locator(selector);await link.waitFor();r.name=await link.innerText();assert.equal(r.name,g.homeName);r.card='text-shortcut';
}else if(mode==='explore'){
 selector='.topic-grid a.topic-card[href="'+g.target+'"]';link=p.locator(selector);await link.waitFor();let image=link.locator('img');r.img=await loaded(image);assert.equal(r.img.src,g.cover);
 r.name=await link.locator('h3').innerText();assert.equal(r.name,g.name);r.copy=await link.locator('p').innerText();r.credit=await link.locator('figcaption').innerText();assert(r.copy.length>10&&r.credit.includes('非實拍'));
 r.fit=await link.evaluate(e=>{let rect=e.getBoundingClientRect();return {left:rect.left,right:rect.right,scroll:e.scrollWidth,client:e.clientWidth}});assert(r.fit.left>=-1&&r.fit.right<=w+1&&r.fit.scroll<=r.fit.client+1);
}else{
 const card=p.locator('#items li[data-key="guide:'+g.id+'"]');await card.waitFor({timeout:20000});selector='#items li[data-key="guide:'+g.id+'"] h3 a';link=p.locator(selector);
 r.name=await link.innerText();assert.equal(r.name,g.name);r.img=await loaded(card.locator('img').first());assert.equal(r.img.src,g.cover);r.copy=await card.locator('.copy p').innerText();r.credit=await card.innerText();r.mediaType=await card.locator('.media-credit').innerText();assert.equal(r.mediaType,'圖解');assert(r.copy.length>10);r.fit=await card.evaluate(e=>{let rect=e.getBoundingClientRect();return {left:rect.left,right:rect.right,scroll:e.scrollWidth,client:e.clientWidth}});assert(r.fit.left>=-1&&r.fit.right<=w+1&&r.fit.scroll<=r.fit.client+1);
}
await link.scrollIntoViewIfNeeded();r.originGeom=await geometry();await screenshot('origin');await link.click();
if(mode==='home'&&g.id==='galaxy'){
 r.universeGeom=await landing('universe.html','宇宙');let hero=p.locator('.home-hero-image img');r.universeImg=await loaded(hero);assert.equal(r.universeImg.src,g.cover);await p.locator('a.home-primary[href="galaxy.html"]').scrollIntoViewIfNeeded();await screenshot('universe');
 await p.locator('a.home-primary[href="galaxy.html"]').click();
}
r.destGeom=await landing(g.target,g.title);r.dest=p.url();await screenshot('destination');
if(mode==='home'&&g.id==='galaxy'){const back=p.getByRole('link',{name:'宇宙總覽',exact:true});await back.click();await landing('universe.html','宇宙');r.universeReturn=true;await p.locator('a.home-logo[href="index.html"]').click();await p.waitForURL(u=>u.pathname.endsWith('/index.html'));}
else{await p.goBack({waitUntil:'domcontentloaded',timeout:30000});await p.waitForURL(u=>u.pathname===new URL(url).pathname);}
await p.locator(selector).waitFor();const recovered=p.locator(selector);await recovered.scrollIntoViewIfNeeded();assert.equal(await (mode==='explore'?recovered.locator('h3'):recovered).innerText(),mode==='home'?g.homeName:g.name);r.returnURL=p.url();r.returnGeom=await geometry();r.pass=true;
}catch(e){r.error=String(e);r.failedURL=p.url();await screenshot('failure').catch(()=>{});}
results.push(r);console.log(JSON.stringify(r));await ctx.close();
}
for(const g of guides){await run(g,'home');await run(g,'explore');for(const q of g.queries)await run(g,'search',q);}
await browser.close();await fs.writeFile('stress-out/results.json',JSON.stringify(results,null,2));if(results.some(r=>!r.pass))process.exitCode=1;