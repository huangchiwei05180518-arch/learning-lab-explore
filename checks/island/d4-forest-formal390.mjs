import { chromium } from 'playwright';
import fs from 'node:fs/promises';import assert from 'node:assert/strict';
const base='https://huangchiwei05180518-arch.github.io/learning-lab-explore/';
const rows=[
['forest','森林','森林探索','assets/catalog-covers/forest-overview.webp','森林','沿山坡看樹冠的形狀','ecosystem-forest-story-scroll.html','#story-forest-choices'],
['broadleaf','闊葉林','闊葉林','assets/search-thumbs/broadleaf-ai-forest-preview.webp','闊葉林','從青剛櫟和樟樹的葉片看起','ecosystem-forest-story-scroll.html','#story-habitats'],
['mixed','混生林','針闊葉混生林','assets/search-thumbs/mixed-scene-preview.webp','針闊葉混生林','尖長的針葉樹冠穿插在寬圓的闊葉樹冠之間','ecosystem-forest-story-scroll.html','#story-habitat-2'],
['alpine','高山','沿山路探索','assets/search-thumbs/alpine-bamboo-slope-preview.webp','高山','沿著山稜看','ecosystem-alpine-story.html','#page=start']];
await fs.mkdir('stress-out',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});const results=[];
for(const [id,q,name,thumb,locationName,narr,story,hash] of rows){
const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,locale:'zh-TW'});
const p=await ctx.newPage(),row={id,q};
try {
let response=await p.goto(base+'articles.html?q='+encodeURIComponent(q),{waitUntil:'domcontentloaded'});assert.equal(response.status(),200);
let key='scene:ecosystem-'+id,card=p.locator('#items li[data-key="'+key+'"]');await card.waitFor({timeout:20000});
let link=card.locator('h3 a');row.name=await link.innerText();assert.equal(row.name,name);
let img=card.locator('img').first();await img.scrollIntoViewIfNeeded();await p.waitForFunction(k=>{let i=document.querySelector('#items li[data-key="'+k+'"] img');return i?.complete&&i.naturalWidth>0},key);
row.thumb=await img.evaluate(e=>({src:e.getAttribute('src'),w:e.naturalWidth,h:e.naturalHeight}));assert.equal(row.thumb.src,thumb);
row.credit=await card.innerText();assert(row.credit.includes('AI 情境示意・非實拍'));
row.searchWidth=await p.evaluate(()=>({inner:innerWidth,scroll:document.documentElement.scrollWidth}));assert.equal(row.searchWidth.inner,390);
await p.screenshot({path:'stress-out/'+id+'-search.png'});
row.searchHref=await link.getAttribute('href');await link.click();
await p.waitForURL(/ecology-profile\.html/);await p.locator('#profile-summary').waitFor();
row.profileURL=p.url();assert.equal(new URL(p.url()).searchParams.get('scene'),'ecosystem-'+id);
row.profile=await p.locator('#profile-location').innerText();row.summary=await p.locator('#profile-summary').innerText();assert(row.summary.startsWith(narr));assert(row.profile===locationName||row.profile===name);
await p.locator('#profile-scene-link').scrollIntoViewIfNeeded();
row.profileWidth=await p.evaluate(()=>({inner:innerWidth,scroll:document.documentElement.scrollWidth}));assert.equal(row.profileWidth.inner,390);assert(row.profileWidth.scroll<=390);
await p.screenshot({path:'stress-out/'+id+'-profile.png'});
let article=p.locator('#profile-scene-link');row.articleHref=await article.getAttribute('href');await article.click();
await p.waitForURL(u=>u.pathname.endsWith('/'+story)); await p.waitForFunction(()=>document.querySelector('h1')?.getClientRects().length>0);
row.articleURL=p.url();assert.equal(new URL(p.url()).hash,hash);
row.section=await p.locator('[id="'+hash.slice(1)+'"]').innerText();assert(row.section.trim().length>20);row.section=row.section.slice(0,200);
row.articleWidth=await p.evaluate(()=>({inner:innerWidth,scroll:document.documentElement.scrollWidth}));assert(row.articleWidth.scroll<=390);
await p.screenshot({path:'stress-out/'+id+'-article.png'});
let back=p.locator('header.article-header a.back');row.backHref=await back.getAttribute('href');row.backLabel=await back.innerText();await back.click();
await p.waitForURL(/ecology-profile\.html/);await p.locator('#profile-summary').waitFor();
row.returnURL=p.url();row.returnSummary=await p.locator('#profile-summary').innerText();assert.equal(new URL(p.url()).searchParams.get('scene'),'ecosystem-'+id);assert.equal(row.returnSummary,row.summary);
await p.screenshot({path:'stress-out/'+id+'-return.png'});row.pass=true;
} catch(e){row.error=String(e);row.failedURL=p.url(); await p.screenshot({path:'stress-out/'+id+'-failure.png'}).catch(()=>{});}
results.push(row);console.log(JSON.stringify(row));await ctx.close();}
await browser.close();await fs.writeFile('stress-out/results.json',JSON.stringify(results,null,2));if(results.some(r=>!r.pass))process.exitCode=1;