import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
const base='https://huangchiwei05180518-arch.github.io/learning-lab-explore/';
const hashes={"moon-phase-experiment.html":"bbbb6fcffdfd6d717c954dc25251528cdd55cc7c","radio-experiment.html":"a5a5a245cd2e2a6e51e22cfd38ba848f69485506","shared-space-experiment.mjs":"22c62be816f8e7e0a6c8804e8cc6ffc94f22fd0b","city/space-study.js":"f8e3f5dca7d0289a94e40dc6d8096db01578e52e","city/sky-study.min.js":"51ea5de683085a501f0cfb8463c8f5fd1fbe6a37","knowledge-city.html":"cdf2d170b5f223ab59c268c17552fcd8f5511445","radio-model.js":"54a788bc4ab9a7811e690deb021dfdaf71e4265d","city/sky-frame.js":"2aee09878976232245b53085fb25e984433641b1","city/city.js":"2c544700b66b50307c9a534973484fa01d28bfd2","city/expansion.js":"961a1f2e18492bf4b4f40c61c31f00b62ee8f2a9"};
const refs={"shared-space-experiment.mjs":"?v=island-phase-feedback-1","city/space-study.js":"?v=island-phase-feedback-1","city/sky-study.min.js":"?v=island-phase-feedback-1","city/sky-frame.js":"?v=island-lift-1","city/city.js":"?v=island-double-slit-feedback-1","city/expansion.js":"?v=island-planets-4"};
const width=Number(process.env.WIDTH),mobile=width<500;
async function fingerprint(){let out={};for(const [path,sha] of Object.entries(hashes)){const r=await fetch(base+path+(refs[path]||''));const b=Buffer.from(await r.arrayBuffer());const h=createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');out[path]={h,match:r.ok&&h===sha};}assert(Object.values(out).every(x=>x.match),JSON.stringify(out));return out;}
const reports=[{pre:await fingerprint()}],browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
async function click(l){await l.waitFor({state:'visible',timeout:30000});if(mobile)await l.tap();else await l.click();}
async function dims(p){const x=await p.evaluate(()=>({inner:innerWidth,client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));assert.equal(x.inner,width);assert(x.scroll<=x.client+1,JSON.stringify(x));return x;}
for(const mode of ['standalone','island']){
 const ctx=await browser.newContext({viewport:{width,height:width===1363?936:844},deviceScaleFactor:mobile?2:1,hasTouch:mobile,isMobile:mobile});await ctx.addInitScript(()=>performance.setResourceTimingBufferSize(1200));
 const p=await ctx.newPage(),r={width,mode};const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const shot=async tag=>p.screenshot({path:width+'-'+mode+'-'+tag+'.png'});
 try{
  if(mode==='standalone')await p.goto(base+'moon-phase-experiment.html',{waitUntil:'domcontentloaded',timeout:90000});
  else{
   await p.goto(base+'knowledge-city.html?exhibit=observatory-sky',{waitUntil:'domcontentloaded',timeout:90000});await p.waitForFunction(()=>document.querySelector('#location')?.innerText.includes('觀月台'),null,{timeout:90000});
   const t=p.locator('#building-use[data-equipment="studySky"]');await click(t);
   await click(p.getByRole('button',{name:'飛到地月軌道',exact:true}));
   const angle=p.locator('[data-angle="90"]'),skip=p.getByRole('button',{name:'跳過飛行',exact:true});
   await Promise.race([angle.waitFor({state:'visible',timeout:30000}),skip.waitFor({state:'visible',timeout:30000})]).catch(()=>{});
   if(await skip.isVisible())await click(skip);
  }
  const scope=mode==='standalone'?p.locator('.shared-space-controls'):p.locator('#city-study-controls'),f=scope.locator('.city-study-detail > p[role=status]'),slider=scope.locator('#city-phase-angle'),disk=p.locator('.city-phase-dial [role=status]');
  await f.waitFor({state:'visible',timeout:90000});r.initial=await f.innerText();assert.match(r.initial,/先猜：從上弦月移到滿月.*變多、變少，還是不變/);assert.doesNotMatch(r.initial,/% →|比例增加|比例減少/);await f.scrollIntoViewIfNeeded();await dims(p);await shot('initial');
  const record=[];
  const button=angle=>scope.locator('[data-angle="'+angle+'"]');
  const act=async(angle,expected,desc)=>{await click(button(angle));const got=await disk.innerText(),text=await f.innerText();assert.match(got,new RegExp(expected+'%亮面'));if(desc)assert.match(text,desc);assert.equal(await button(angle).getAttribute('aria-pressed'),'true');await dims(p);record.push({angle,got,text});return text;};
  await act(90,50);await act(180,100,/50% → 100%.*比例增加/);await f.scrollIntoViewIfNeeded();await shot('full');
  await act(90,50,/100% → 50%.*比例減少/);
  const same=await act(270,50,/50% → 50%.*比例相同/);assert.match(same,/上弦月.*下弦月/);await f.scrollIntoViewIfNeeded();await shot('same50');
  await click(button(270));assert.equal(await f.innerText(),same);
  const zero=await act(0,0,/50% → 0%.*比例減少/);
  await slider.fill('360');assert.match(await disk.innerText(),/0%亮面/);assert.equal(await f.innerText(),zero);assert.equal(await slider.inputValue(),'360');
  await click(button(0));assert.equal(await slider.inputValue(),'0');assert.match(await disk.innerText(),/0%亮面/);assert.equal(await f.innerText(),zero);
  await act(90,50,/0% → 50%.*比例增加/);r.phaseSteps=record;
  if(mode==='standalone'){
   await click(p.locator('details.experiment-more summary'));const more=await p.locator('details.experiment-more').innerText();assert.match(more,/月相是從地球能看見多少受光面；不是地球的影子/);assert.match(await p.locator('a[data-original-phase]').getAttribute('href'),/angle=90/);
   const phaseRequests=await p.evaluate(()=>performance.getEntriesByType('resource').map(x=>x.name).filter(x=>x.includes('space-study.js')||x.includes('shared-space-experiment.mjs')));assert(phaseRequests.some(x=>x.includes('space-study.js?v=island-phase-feedback-1')));assert(phaseRequests.some(x=>x.includes('shared-space-experiment.mjs?v=island-phase-feedback-1')));r.phaseRequests=phaseRequests;
   await click(p.getByRole('link',{name:'到知識島嶼觀月台',exact:true}));await p.waitForFunction(()=>document.querySelector('#location')?.innerText.includes('觀月台'),null,{timeout:90000});assert.match(await p.locator('#location').innerText(),/觀月台/);
   await p.goto(base+'radio-experiment.html',{waitUntil:'domcontentloaded',timeout:90000});
  }else{
   await click(p.getByRole('button',{name:'月背電波實驗',exact:true}));
  }
  const radioScope=mode==='standalone'?p.locator('.shared-space-controls'):p.locator('#city-study-controls'),rf=radioScope.locator('.city-study-detail > p[role=status]');await rf.waitFor({state:'visible',timeout:90000});assert.match(await radioScope.innerText(),/先猜：同是白天/);
  const first=await rf.innerText();assert.match(first,/正面＋白天.*地球：可直達。太陽：可直達/);assert.doesNotMatch(first,/換到/);r.radio=[];
  for(const [axis,value,re] of [['side','near',/正面＋白天/],['time','day',/正面＋白天/],['side','far',/地球：受遮蔽。太陽：可直達/],['time','night',/地球：受遮蔽。太陽：受遮蔽/],['side','near',/地球：可直達。太陽：受遮蔽/],['time','day',/地球：可直達。太陽：可直達/]]){
   const ctl=radioScope.locator('[data-radio="'+axis+'"][data-value="'+value+'"]');await click(ctl);const txt=await rf.innerText();assert.match(txt,re);assert.equal(await ctl.getAttribute('aria-pressed'),'true');await click(ctl);assert.equal(await rf.innerText(),txt);r.radio.push(txt);await dims(p);
  }await rf.scrollIntoViewIfNeeded();await shot('radio');
  const req=await p.evaluate(()=>performance.getEntriesByType('resource').map(x=>x.name).filter(x=>x.includes('sky-study.min.js')||x.includes('shared-space-experiment.mjs')||x.includes('space-study.js')));assert(req.some(x=>x.includes((mode==='standalone'?'space-study.js':'sky-study.min.js')+'?v=island-phase-feedback-1')));r.radioRequests=req;
  if(mode==='standalone')await click(p.getByRole('link',{name:'回島上觀月台',exact:true}));else await click(p.locator('.city-study-return'));
  await p.waitForFunction(()=>document.querySelector('#location')?.innerText.includes('觀月台'),null,{timeout:90000});r.return=await p.locator('#location').innerText();await click(p.locator('#plaza'));await p.waitForFunction(()=>document.querySelector('#location')?.innerText==='中央廣場',null,{timeout:90000});r.plaza=await p.locator('#location').innerText();await dims(p);assert.deepEqual(errors,[]);r.status='PASS';
 }catch(e){r.status='FAIL';r.error=String(e);await shot('failure').catch(()=>{});}
 r.errors=errors;reports.push(r);await ctx.close();
}
await browser.close();reports.push({post:await fingerprint()});console.log(JSON.stringify(reports,null,2));process.exitCode=reports.some(x=>x.status==='FAIL')?1:0;