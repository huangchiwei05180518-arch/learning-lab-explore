import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
const base='https://huangchiwei05180518-arch.github.io/learning-lab-explore/';
const hashes={"radio-experiment.html":"fe4eedc39d5bf9d9927f97be96d115fa6b39c26d","shared-space-experiment.mjs":"cbf8b14459c6f21ffd52241fc4d09223b910178b","city/space-study.js":"4f9b51acc891382a257111b6e6fbcc5f030b5c29","radio-model.js":"54a788bc4ab9a7811e690deb021dfdaf71e4265d","knowledge-city.html":"774063d507ad3d0f7e94f1d7f739ca9b1db4d9c4","city/city.js":"2c544700b66b50307c9a534973484fa01d28bfd2","city/expansion.js":"961a1f2e18492bf4b4f40c61c31f00b62ee8f2a9","city/sky-study.min.js":"001bd761e1b233a260820c96b9b1e035a33b05f1","city/sky-frame.js":"2aee09878976232245b53085fb25e984433641b1"};
const refs={"radio-experiment.html":"","shared-space-experiment.mjs":"?v=island-meridian-1","city/space-study.js":"?v=island-meridian-1","radio-model.js":"","knowledge-city.html":"?exhibit=observatory-sky","city/city.js":"?v=island-double-slit-feedback-1","city/expansion.js":"?v=island-planets-4","city/sky-study.min.js":"?v=island-planets-3","city/sky-frame.js":"?v=island-lift-1"};
async function fingerprint(){const out={};for(const [path,sha] of Object.entries(hashes)){const r=await fetch(base+path+refs[path],{headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(25000)});const b=Buffer.from(await r.arrayBuffer());const got=createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');out[path]={status:r.status,blob:got,match:r.ok&&got===sha};}assert(Object.values(out).every(v=>v.match),JSON.stringify(out));return out;}
const reports=[{pre:await fingerprint()}];
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const width of [320,390])for(const mode of ['standalone','island']){
 const ctx=await browser.newContext({viewport:{width,height:width===320?720:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const p=await ctx.newPage(),r={width,mode};const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const check=async()=>{const x=await p.evaluate(()=>({inner:innerWidth,client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));assert.equal(x.inner,width);assert(x.scroll<=x.client+1,JSON.stringify(x));return x;};
 try{
 await p.goto(base+(mode==='standalone'?'radio-experiment.html':'knowledge-city.html?exhibit=observatory-sky&view=experiment'),{waitUntil:'domcontentloaded',timeout:90000});
 if(mode==='island'){
 await p.waitForFunction(()=>document.querySelector('#location')?.innerText.includes('觀月台'),null,{timeout:90000});
 const telescope=p.locator('#building-use[data-equipment="studySky"]');await telescope.waitFor({state:'visible',timeout:30000});await telescope.click();
 const fly=p.getByRole('button',{name:'飛到地月軌道',exact:true});
 await fly.waitFor({state:'visible',timeout:90000});await fly.click();
 const radio=p.getByRole('button',{name:'月背電波實驗',exact:true}),skip=p.getByRole('button',{name:'跳過飛行',exact:true});await Promise.race([radio.waitFor({state:'visible',timeout:30000}),skip.waitFor({state:'visible',timeout:30000})]).catch(()=>{});if(await skip.isVisible())await skip.click();await radio.waitFor({state:'visible',timeout:30000});await radio.click();
 }
 const scope=p.locator(mode==='standalone'?'.shared-space-controls':'#city-study-controls');
 const out=scope.locator('p[role=status]').last();
 const get=async()=>{const t=await out.innerText();return {text:t,near:await scope.locator('[data-radio=side][data-value=near]').getAttribute('aria-pressed'),far:await scope.locator('[data-radio=side][data-value=far]').getAttribute('aria-pressed'),day:await scope.locator('[data-radio=time][data-value=day]').getAttribute('aria-pressed'),night:await scope.locator('[data-radio=time][data-value=night]').getAttribute('aria-pressed'),width:await check()};};
 await out.waitFor({state:'visible',timeout:90000});
 r.initial=await get();assert.equal(r.initial.near,'true');assert.equal(r.initial.day,'true');assert.match(r.initial.text,/天線從背面換到正面/);await out.scrollIntoViewIfNeeded();await p.screenshot({path:width+'-'+mode+'-initial.png'});
 await scope.locator('[data-radio=side][data-value=far]').click();r.far=await get();assert.match(r.far.text,/地球：受遮蔽。太陽：可直達/);await out.scrollIntoViewIfNeeded();await p.screenshot({path:width+'-'+mode+'-far.png'});
 await scope.locator('[data-radio=time][data-value=night]').click();r.night=await get();assert.match(r.night.text,/地球：受遮蔽。太陽：受遮蔽/);await out.scrollIntoViewIfNeeded();await p.screenshot({path:width+'-'+mode+'-night.png'});
 await scope.locator('[data-radio=side][data-value=near]').click();r.near=await get();assert.match(r.near.text,/地球：可直達。太陽：受遮蔽/);
 await scope.locator('[data-radio=time][data-value=day]').click();r.day=await get();assert.match(r.day.text,/地球：可直達。太陽：可直達/);
 if(mode==='standalone'){await p.getByRole('link',{name:'回島上觀月台',exact:true}).click();await p.waitForURL(/exhibit=observatory-sky/,{timeout:30000});}else{await p.locator('.city-study-return').click();await p.locator('#world').waitFor({state:'visible'});}
 await p.waitForFunction(()=>document.querySelector('#location')?.innerText.includes('觀月台'),null,{timeout:90000});r.return={url:p.url(),location:await p.locator('#location').textContent(),width:await check()};assert.match(r.return.location,/觀月台/);r.status='REPRODUCED';assert.deepEqual(errs,[]);
 }catch(e){r.status='FAIL';r.error=String(e);await p.screenshot({path:width+'-'+mode+'-failure.png'}).catch(()=>{});}r.errors=errs;reports.push(r);await ctx.close();
}
await browser.close();reports.push({post:await fingerprint()});console.log(JSON.stringify(reports,null,2));process.exitCode=reports.some(x=>x.status==='FAIL')?1:0;