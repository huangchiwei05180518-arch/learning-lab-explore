import {chromium} from 'playwright';import fs from 'node:fs/promises';import assert from 'node:assert/strict';
const w=+process.env.WIDTH,base='http://127.0.0.1:8000/learning-lab-explore/',id='ecosystem-grass';
await fs.mkdir('stress-out',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const ctx=await browser.newContext({viewport:{width:w,height:w===1363?936:844},deviceScaleFactor:1,isMobile:w<1000,hasTouch:w<1000,locale:'zh-TW'});const p=await ctx.newPage();const r={width:w,steps:[]}, faults=[];p.on('pageerror',e=>faults.push(String(e)));
try{
const go=async(url)=>{const resp=await p.goto(url,{waitUntil:'domcontentloaded',timeout:45000});assert(resp.ok(), 'HTTP '+resp.status()+' '+url);};
const visible=async(sel)=>await p.locator(sel).waitFor({state:'visible',timeout:30000});
const screenshot=async(name)=>p.screenshot({path:'stress-out/'+name+'.png'});
await go(base+'articles.html?q='+encodeURIComponent('高山草坡'));
const card=p.locator('#items li[data-key="scene:ecosystem-grass"] h3 a');await card.waitFor();await card.click();
await visible('#profile-grass-city-link');assert.equal(new URL(p.url()).searchParams.get('scene'),id);
r.steps.push('search->grass: '+p.url());let grassText=await p.locator('#profile-summary').innerText();let grassTitle=await p.locator('#profile-location').innerText();
let link=p.locator('#profile-grass-city-link');await link.scrollIntoViewIfNeeded();assert.equal(await link.getAttribute('href'),'knowledge-city.html?place=ecosystem-grass');assert.equal(await p.locator('#profile-water-controls').isVisible(),false);r.geometry=await p.evaluate(()=>({inner:innerWidth,client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));assert.equal(r.geometry.inner,w);assert(r.geometry.scroll<=r.geometry.client);await screenshot('grass-link');
const original=p.locator('#profile-scene-link');await original.click();await p.waitForURL(/ecosystem-alpine-story\.html/);assert.equal(new URL(p.url()).hash,'#habitats');
await p.locator('header.article-header a.back').click();await p.waitForURL(/ecology-profile\.html/);await visible('#profile-grass-city-link');assert.equal(new URL(p.url()).searchParams.get('scene'),id);assert.equal(await p.locator('#profile-summary').innerText(),grassText);r.steps.push('2D original textbook and back: '+p.url());
await link.focus();assert(await link.evaluate(e=>document.activeElement===e));await p.keyboard.press('Enter');await p.waitForURL(/knowledge-city\.html/);assert.equal(new URL(p.url()).searchParams.get('place'),id);
await visible('#world');await p.waitForFunction(()=>document.querySelector('#location')?.textContent.includes('草坡'),{}, {timeout:50000});assert(await p.locator('#world').isVisible());r.canvas=await p.locator('#world').evaluate(e=>({name:e.tagName,width:e.width,height:e.height,hidden:e.hidden}));assert(r.canvas.name==='CANVAS'&&r.canvas.width>0&&r.canvas.height>0&&!r.canvas.hidden);r.steps.push('real World: '+await p.locator('#location').innerText());await screenshot('grass-world');
const toggle=p.locator('#city-place-toggle');if(!await p.locator('#city-place-controls').isVisible()){await toggle.waitFor({state:'visible'});await toggle.click();}
await visible('#city-place-title');r.cityTitle=await p.locator('#city-place-title').innerText();assert(r.cityTitle.includes('草坡'));
const details=p.locator('#city-place-controls details.city-city-catalogue');await details.locator('summary').click();
let back=details.getByRole('link',{name:'從場景頁繼續看'});assert.equal(await back.getAttribute('href'),'ecosystem-grass.html');await back.scrollIntoViewIfNeeded();await screenshot('grass-city-return');await back.focus();assert(await back.evaluate(e=>document.activeElement===e));await p.keyboard.press('Enter');await p.waitForURL(/ecology-profile\.html/);await visible('#profile-grass-city-link');assert.equal(new URL(p.url()).searchParams.get('scene'),id);assert.equal(await p.locator('#profile-summary').innerText(),grassText);r.steps.push('3D existing return to original 2D: '+p.url());await screenshot('grass-return');
for(const other of ['ecosystem-estuary','ecosystem-lake','ecosystem-alpine']){
await go(base+'ecology-profile.html?scene='+other);await visible('#profile-scene-link');assert.equal(await p.locator('#profile-grass-city-link').isVisible(),false);
if(other!=='ecosystem-alpine'){await visible('#profile-water-controls');await p.locator('#profile-water-high').click();let u=new URL(await p.locator('#profile-city-link').getAttribute('href'),p.url());assert.equal(u.searchParams.get('scene'),other);assert([...u.searchParams.values()].includes('high'));r.steps.push('water controls unchanged '+other+' '+u.href);}
else assert.equal(await p.locator('#profile-water-controls').isVisible(),false);}
assert.equal(faults.length,0);r.pass=true;
}catch(e){r.error=String(e);r.url=p.url();await p.screenshot({path:'stress-out/failure.png'}).catch(()=>{});}
console.log(JSON.stringify(r));await fs.writeFile('stress-out/results.json',JSON.stringify(r,null,2));await browser.close();if(!r.pass)process.exitCode=1;