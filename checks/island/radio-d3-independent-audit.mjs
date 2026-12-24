import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
const base='http://127.0.0.1:8123/learning-lab-explore/';
const hashes={"radio-experiment.html":"5d7634d33703966c27fd617d74bc8fd561953373","shared-space-experiment.mjs":"1f9d1beeefcc4f991be292b50b914e2e3408d862","city/space-study.js":"44960b811aa8e8f0aa3fb589ef0f9295f2ea7eb4","radio-model.js":"54a788bc4ab9a7811e690deb021dfdaf71e4265d","knowledge-city.html":"9586fee868d01da2e77ca960e9069c237430d276","city/city.js":"2c544700b66b50307c9a534973484fa01d28bfd2","city/expansion.js":"961a1f2e18492bf4b4f40c61c31f00b62ee8f2a9","city/sky-study.min.js":"da9f0374840d87d29e51b80adb3adbb3ed44fbf7","city/sky-frame.js":"2aee09878976232245b53085fb25e984433641b1","moon-phase-experiment.html":"f4704239ba713bebbdde3099b348d4201b07c180"};
const refs={"radio-experiment.html":"","shared-space-experiment.mjs":"?v=island-radio-feedback-1","city/space-study.js":"?v=island-radio-feedback-1","radio-model.js":"","knowledge-city.html":"?exhibit=observatory-sky","city/city.js":"?v=island-double-slit-feedback-1","city/expansion.js":"?v=island-planets-4","city/sky-study.min.js":"?v=island-radio-feedback-1","city/sky-frame.js":"?v=island-lift-1","moon-phase-experiment.html":""};
async function fingerprint(){const out={};for(const [path,sha] of Object.entries(hashes)){const r=await fetch(base+path+refs[path],{headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(25000)});const b=Buffer.from(await r.arrayBuffer());const got=createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');out[path]={status:r.status,blob:got,match:r.ok&&got===sha};}assert(Object.values(out).every(v=>v.match),JSON.stringify(out));return out;}
const reports=[{pre:await fingerprint()}];
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const width of [320,390,1363])for(const mode of ['standalone','island']){
 const ctx=await browser.newContext({viewport:{width,height:width===320?720:width===390?844:936},deviceScaleFactor:width===1363?1:2,isMobile:width!==1363,hasTouch:width!==1363});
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
 r.requests=await p.evaluate(()=>performance.getEntriesByType('resource').map(x=>x.name).filter(x=>x.includes('sky-study.min.js')||x.includes('space-study.js')||x.includes('shared-space-experiment.mjs')));assert(r.requests.some(x=>x.includes((mode==='standalone'?'space-study.js':'sky-study.min.js')+'?v=island-radio-feedback-1')));r.initial=await get();assert.equal(r.initial.near,'true');assert.equal(r.initial.day,'true');assert.match(r.initial.text,/正面＋白天/);assert.doesNotMatch(r.initial.text,/換到/);assert.match(await scope.innerText(),/先猜：/);await scope.locator('[data-radio=side][data-value=near]').click();assert.equal((await get()).text,r.initial.text);await scope.locator('[data-radio=time][data-value=day]').click();assert.equal((await get()).text,r.initial.text);await out.scrollIntoViewIfNeeded();await p.screenshot({path:width+'-'+mode+'-initial.png'});
 await scope.locator('[data-radio=side][data-value=far]').click();r.far=await get();assert.match(r.far.text,/地球：受遮蔽。太陽：可直達/);assert.match(r.far.text,/正面換到背面/);await scope.locator('[data-radio=side][data-value=far]').click();assert.equal((await get()).text,r.far.text);await out.scrollIntoViewIfNeeded();await p.screenshot({path:width+'-'+mode+'-far.png'});
 await scope.locator('[data-radio=time][data-value=night]').click();r.night=await get();assert.match(r.night.text,/地球：受遮蔽。太陽：受遮蔽/);assert.match(r.night.text,/白天換到月夜/);await scope.locator('[data-radio=time][data-value=night]').click();assert.equal((await get()).text,r.night.text);await out.scrollIntoViewIfNeeded();await p.screenshot({path:width+'-'+mode+'-night.png'});
 await scope.locator('[data-radio=side][data-value=near]').click();r.near=await get();assert.match(r.near.text,/地球：可直達。太陽：受遮蔽/);
 await scope.locator('[data-radio=time][data-value=day]').click();r.day=await get();assert.match(r.day.text,/地球：可直達。太陽：可直達/);
 if(mode==='standalone'){await p.getByRole('link',{name:'回島上觀月台',exact:true}).click();await p.waitForURL(/exhibit=observatory-sky/,{timeout:30000});}else{await p.locator('.city-study-return').click();await p.locator('#world').waitFor({state:'visible'});}
 await p.waitForFunction(()=>document.querySelector('#location')?.innerText.includes('觀月台'),null,{timeout:90000});r.return={url:p.url(),location:await p.locator('#location').textContent(),width:await check()};assert.match(r.return.location,/觀月台/);r.status='PASS';assert.deepEqual(errs,[]);
 }catch(e){r.status='FAIL';r.error=String(e);await p.screenshot({path:width+'-'+mode+'-failure.png'}).catch(()=>{});}r.errors=errs;reports.push(r);await ctx.close();
}
for(const width of [320,390,1363]){
 const ctx=await browser.newContext({viewport:{width,height:844},deviceScaleFactor:width===1363?1:2,isMobile:width!==1363,hasTouch:width!==1363});const p=await ctx.newPage(),r={width,mode:'phase-regression'};
 try{await p.goto(base+'moon-phase-experiment.html',{waitUntil:'domcontentloaded',timeout:90000});await p.locator('[data-angle="0"]').waitFor({state:'visible',timeout:90000});
 r.phases=[];for(const [angle,pct] of [[0,0],[90,50],[180,100]]){await p.locator('[data-angle="'+angle+'"]').click();const text=await p.locator('#city-phase-angle').getAttribute('aria-valuetext');assert.match(text,new RegExp('\\b'+pct+'%亮面'));r.phases.push(text);await p.screenshot({path:width+'-phase-'+angle+'.png'});}
 const req=await p.evaluate(()=>performance.getEntriesByType('resource').map(x=>x.name).filter(x=>x.includes('space-study.js')||x.includes('shared-space-experiment.mjs')));assert(req.some(x=>x.includes('shared-space-experiment.mjs?v=island-radio-feedback-1')));assert(req.some(x=>x.includes('space-study.js?v=island-radio-feedback-1')));r.requests=req;r.status='PASS';
 }catch(e){r.status='FAIL';r.error=String(e);await p.screenshot({path:width+'-phase-failure.png'}).catch(()=>{});}reports.push(r);await ctx.close();}
await browser.close();reports.push({post:await fingerprint()});console.log(JSON.stringify(reports,null,2));process.exitCode=reports.some(x=>x.status==='FAIL')?1:0;