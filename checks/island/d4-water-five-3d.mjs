import {chromium} from 'playwright';import fs from 'node:fs/promises';import assert from 'node:assert/strict';
const w=+process.env.WIDTH,base='http://127.0.0.1:8000/learning-lab-explore/';
const scenes=[
['forest','森林','森林','森林探索','ecosystem-forest-story-scroll.html','#story-forest-choices'],
['broadleaf','闊葉林','闊葉林','闊葉林','ecosystem-forest-story-scroll.html','#story-habitats'],
['mixed','混生林','針闊混合林','針闊葉混生林','ecosystem-forest-story-scroll.html','#story-habitat-2'],
['conifer','針葉林','冷杉林','針葉林','ecosystem-forest-story-scroll.html','#story-habitat-3'],
['ridge','岩稜','岩稜','岩稜與低矮灌叢','ecosystem-alpine-story.html','#page=habitat-2'],
['alpine','高山','高山','沿山路探索','ecosystem-alpine-story.html','#page=start'],
['grass','高山草坡','箭竹草坡','高山草坡','ecosystem-alpine-story.html','#habitats'],
['freshwater','溪流探索','溪流','溪流探索','ecosystem-freshwater-story.html','#page=start'],
['dune','草坡與沙丘','草坡與沙丘','草坡與沙丘','ecosystem-dune-story.html','#page=start'],
['coast','岩岸潮間帶','岩岸潮間帶','岩岸潮間帶','ecosystem-coast-story.html','#page=start'],
['nearshore','近岸淺海','近岸淺海','近岸淺海','ecosystem-coast-story.html','#page=reef-neighbors'],
['ocean','海面到深海','海面到深海','海面到深海','ecosystem-ocean-story.html','#page=start']];
await fs.mkdir('stress-out',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const opts={viewport:{width:w,height:w===1363?936:844},deviceScaleFactor:1,isMobile:w<1000,hasTouch:w<1000,locale:'zh-TW'};
const results=[];
for(const [slug,q,worldName,cityName,story,hash] of scenes){
 const id='ecosystem-'+slug,ctx=await browser.newContext(opts),p=await ctx.newPage(),r={width:w,id,steps:[]};const ss=async(n)=>p.screenshot({path:'stress-out/'+slug+'-'+n+'.png'});
 const visible=async(sel)=>p.locator(sel).waitFor({state:'visible',timeout:35000});const entry='#profile-grass-city-link';
 try{
  const resp=await p.goto(base+'articles.html?q='+encodeURIComponent(q),{waitUntil:'domcontentloaded'});assert(resp.ok());const card=p.locator('#items li[data-key="scene:'+id+'"] h3 a');await card.waitFor();await card.click();await visible(entry);
  assert.equal(new URL(p.url()).searchParams.get('scene'),id);r.summary=await p.locator('#profile-summary').innerText();r.title=await p.locator('#profile-location').innerText();
  const link=p.locator(entry);r.label=await link.innerText();assert(r.label.includes('3D'));await link.scrollIntoViewIfNeeded();r.href=await link.getAttribute('href');assert.equal(r.href,'knowledge-city.html?place='+id);assert(!(await p.locator('#profile-water-controls').isVisible()));
  r.geometry=await p.evaluate(()=>({inner:innerWidth,client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));assert.equal(r.geometry.inner,w);assert(r.geometry.scroll<=r.geometry.client);await ss('entry');
  await p.locator('#profile-scene-link').click();await p.waitForURL(u=>u.pathname.endsWith('/'+story));assert.equal(new URL(p.url()).hash,hash);r.story=p.url();
  await p.locator('header.article-header a.back').click();await p.waitForURL(/ecology-profile\.html/);await visible(entry);assert.equal(new URL(p.url()).searchParams.get('scene'),id);assert.equal(await p.locator('#profile-summary').innerText(),r.summary);r.steps.push('original textbook return');
  await p.locator(entry).click();await p.waitForURL(/knowledge-city\.html/);assert.equal(new URL(p.url()).searchParams.get('place'),id);await visible('#world');await p.waitForFunction(name=>document.querySelector('#location')?.textContent.includes(name),worldName,{timeout:50000});r.world=await p.locator('#location').innerText();await ss('world');
  if(!await p.locator('#city-place-controls').isVisible()){await visible('#city-place-toggle');await p.locator('#city-place-toggle').click();}
  await visible('#city-place-title');r.city=await p.locator('#city-place-title').innerText();assert.equal(r.city,cityName);
  const details=p.locator('#city-place-controls details.city-city-catalogue');await details.locator('summary').click();
  const back=details.getByRole('link',{name:'從場景頁繼續看'});assert.equal(await back.getAttribute('href'),id+'.html');await back.scrollIntoViewIfNeeded();await ss('city-return');await back.click();await p.waitForURL(/ecology-profile\.html/);await visible(entry);assert.equal(new URL(p.url()).searchParams.get('scene'),id);assert.equal(await p.locator('#profile-summary').innerText(),r.summary);r.steps.push('real World and existing return');await ss('returned');r.pass=true;
 }catch(e){r.error=String(e);r.failedURL=p.url();await ss('failure').catch(()=>{});}
 results.push(r);console.log(JSON.stringify(r));await ctx.close();
}
const controls=await browser.newPage(opts);let c={control:true,width:w};try{for(const other of ['ecosystem-estuary','ecosystem-lake']){await controls.goto(base+'ecology-profile.html?scene='+other,{waitUntil:'domcontentloaded'});await controls.locator('#profile-scene-link').waitFor();assert(!(await controls.locator('#profile-grass-city-link').isVisible()));if(other==='ecosystem-estuary'||other==='ecosystem-lake'){assert(await controls.locator('#profile-water-controls').isVisible());await controls.locator('#profile-water-high').click();const u=new URL(await controls.locator('#profile-city-link').getAttribute('href'),controls.url());assert.equal(u.searchParams.get('scene'),other);assert([...u.searchParams.values()].includes('high'));}}c.pass=true;}catch(e){c.error=String(e);c.url=controls.url();}results.push(c);console.log(JSON.stringify(c));await controls.close();await browser.close();await fs.writeFile('stress-out/results.json',JSON.stringify(results,null,2));if(results.some(x=>!x.pass))process.exitCode=1;