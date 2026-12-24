// Reusable non-author D5 experiment QA. Runtime is fixed externally by checkout.
// Only cases explicitly selected in QA_CASE are run. Add config, not duplicated site entry.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const out=process.env.QA_OUT||'d5-artifacts';fs.mkdirSync(out,{recursive:true});
const origin=process.env.QA_URL;assert.ok(origin,'QA_URL exact candidate search URL required');
const selected=process.env.QA_CASE||'shadow';
const sleep=(p,ms)=>p.waitForTimeout(ms);
const configs={
 shadow:{id:'city-museum-shadow',query:'皮影',page:'shadow-experiment.html',heading:'皮影小試驗',goal:/學習目標.*固定燈與幕.*影高/,source:'https://www.pa.uky.edu/sciworks/courses/light/sh3.htm',limit:['理想點光源','薄影偶','影偶與幕平行','格數是模型單位','不是劇場尺寸'],summary:'詳細說明',islandHref:'knowledge-city.html?exhibit=museum-shadow',islandLabel:'回島上皮影裝置',islandTitle:/皮影小試驗/,islandLocation:/博物館/,modelPath:'/city/shadow/model.mjs',steps:[{type:'range',selector:'#shadow-distance',read:'#shadow-h',values:[[2,'3 格'],[3,'2 格'],[4,'1.5 格']]},{type:'toggle',selector:'[data-view="screen"]',attr:'aria-pressed',value:'true'},{type:'toggle',selector:'[data-view="side"]',attr:'aria-pressed',value:'true'}],islandSteps:[{type:'range',selector:'#city-shadow-distance',read:'#city-shadow-measurement',values:[[2,'3 格'],[3,'2 格'],[4,'1.5 格']]}],islandDialog:'#exhibit',islandClose:'#close-exhibit'},
 // Future case format: configure stable ID, search/actual href, teaching goal/source/limitations, declarative range or click/toggle steps and island entry/close.
 // Do not rerun already accepted ribbon or power unless a later candidate changes their shared runtime.
};
const spec=configs[selected];assert.ok(spec,'unknown configured experiment '+selected);
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const widths=[1363,390,320],results=[];
const norm=s=>s.trim().replace(/\s+/g,' ');
const ensureText=async(locator,expected,tag)=>{const actual=norm(await locator.innerText());if(expected instanceof RegExp)assert.match(actual,expected,tag);else assert.equal(actual,expected,tag);return actual;};
const noOverflow=async scope=>scope.locator('html').evaluate(e=>({client:e.clientWidth,scroll:e.scrollWidth,ok:e.scrollWidth<=e.clientWidth+1}));
const resources=async scope=>scope.locator('html').evaluate(()=>[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')].filter(x=>new URL(x.name).origin===location.origin).map(x=>({path:new URL(x.name).pathname,encoded:x.encodedBodySize,decoded:x.decodedBodySize})));
const summarize=rs=>({requests:rs.length,distinctPaths:new Set(rs.map(x=>x.path)).size,encodedBytes:rs.reduce((s,x)=>s+x.encoded,0),decodedBytes:rs.reduce((s,x)=>s+x.decoded,0),paths:rs.map(x=>x.path)});
async function operate(scope,steps,mobile){
 const proof=[];
 for(const s of steps){
  if(s.type==='range'){
   const ctl=scope.locator(s.selector);await ctl.waitFor({state:'visible',timeout:30000});
   assert.equal(await ctl.count(),1,'range unique '+s.selector);
   for(const [v,expected] of s.values){
    await ctl.fill(String(v));const output=scope.locator(s.read);await output.waitFor({state:'visible'});
    const actual=await ensureText(output,expected,s.selector+' '+v);proof.push({kind:s.type,selector:s.selector,value:v,read:actual});
   }
  }else if(s.type==='toggle'){
   const ctl=scope.locator(s.selector);await ctl.waitFor({state:'visible'});if(mobile)await ctl.tap();else await ctl.click();
   assert.equal(await ctl.getAttribute(s.attr),s.value,'toggle '+s.selector);proof.push({kind:s.type,selector:s.selector,value:s.value});
  }else if(s.type==='click'){
   const ctl=scope.locator(s.selector);await ctl.waitFor({state:'visible'});if(mobile)await ctl.tap();else await ctl.click();
   if(s.read)proof.push({kind:s.type,selector:s.selector,read:await ensureText(scope.locator(s.read),s.expect,s.selector)});
  }else throw Error('unknown configured operation '+s.type);
 }
 return proof;
}
async function verifyFeedback(scope,selector,read,feedback){const slider=scope.locator(selector),output=scope.locator(read),fb=scope.locator(feedback);await slider.waitFor({state:'visible'});assert.equal(await slider.inputValue(),'3');assert.equal(await output.innerText(),'2 格');assert(await fb.isHidden());await slider.focus();await slider.press('Home');await fb.waitFor({state:'visible'});assert.equal(await slider.inputValue(),'2');assert.equal(await output.innerText(),'3 格');assert.match(await fb.innerText(),/更近.*增至 3 格/);await slider.press('End');assert.equal(await slider.inputValue(),'4');assert.equal(await output.innerText(),'1.5 格');assert.match(await fb.innerText(),/更遠.*降至 1.5 格/);await slider.press('ArrowLeft');assert.equal(await slider.inputValue(),'3');assert.equal(await output.innerText(),'2 格');assert.match(await fb.innerText(),/回到原先的 3 格.*回到 2 格/);assert.equal(await slider.getAttribute('aria-valuetext'),'3 格');await fb.scrollIntoViewIfNeeded();return await fb.innerText();}
for(const width of widths){
 const mobile=width<400;const ctx=await browser.newContext({viewport:{width,height:width===1363?936:844},isMobile:mobile,hasTouch:mobile,locale:'zh-TW',deviceScaleFactor:mobile?2:1});
 await ctx.addInitScript(()=>performance.setResourceTimingBufferSize(1200));
 const p=await ctx.newPage();const faults=[],httpErrors=[],r={width,id:spec.id,case:selected};p.on('pageerror',e=>faults.push(e.message));p.on('response',resp=>{if(resp.status()>=400)httpErrors.push([resp.status(),resp.url()])});
 const capture=async suffix=>p.screenshot({path:out+'/'+width+'-'+selected+'-'+suffix+'.png'});
 try{
  r.step='search';await p.goto(origin,{waitUntil:'domcontentloaded'});
  await p.locator('#q').waitFor({state:'visible',timeout:30000});await p.locator('#types [data-t="experiment"]').click();await p.locator('#q').fill(spec.query);
  const card=p.locator('[data-key="experiment:'+spec.id+'"]');await card.waitFor({state:'visible'});assert.equal(await card.count(),1,'one stable catalog entry');
  const anchor=card.locator('h3 a');assert.equal(await anchor.count(),1,'one title link');const href=await anchor.getAttribute('href'),aid=await anchor.getAttribute('id');
  const actualHref=new URL(href,p.url());assert.ok(actualHref.pathname.endsWith('/'+spec.page),'standalone target mismatch');
  assert.equal(new URL(p.url()).searchParams.get('q'),spec.query);assert.equal(await p.evaluate(()=>innerWidth),width);
  r.search={href:actualHref.href,id:aid,cardCount:1,linkCount:1,overflow:await noOverflow(p)};assert.ok(r.search.overflow.ok);
  r.searchAssets=summarize(await resources(p));await capture('search');
  const dialog=p.locator('dialog.lab-inline-dialog'),iframe=dialog.locator('iframe');
  const open=async()=>{if(mobile)await anchor.tap();else await anchor.click();await dialog.waitFor({state:'visible'});assert.equal(await dialog.count(),1);assert.equal(await iframe.count(),1);const iframeUrl=new URL(await iframe.getAttribute('src'));assert.ok(iframeUrl.pathname.endsWith('/'+spec.page)&&iframeUrl.searchParams.get('embed')==='lab');await dialog.locator('.lab-inline-load').waitFor({state:'hidden',timeout:30000});return p.frameLocator('dialog.lab-inline-dialog iframe')};
  r.step='inline experiment';const f=await open();await f.locator('h1').waitFor({state:'attached',timeout:20000});
  const h=norm(await f.locator('h1').textContent());assert.equal(h,spec.heading);r.inline={heading:h,dialogCount:1,iframeCount:1};
  assert.match(await f.locator('body').innerText(),spec.goal,'learning goal visible');
  const details=f.getByText(spec.summary,{exact:true});await details.waitFor({state:'visible'});if(!await f.locator('details[open]').count())await details.click();
  const source=f.locator('a[href="'+spec.source+'"]');assert.equal(await source.count(),1,'one source link');await source.waitFor({state:'visible'});
  const body=await f.locator('body').innerText();for(const fact of spec.limit)assert.ok(body.includes(fact),'missing model limitation '+fact);
  r.inline.source={href:await source.getAttribute('href'),text:await source.innerText(),limits:spec.limit};
  r.inline.feedback=await verifyFeedback(f,'#shadow-distance','#shadow-h','#shadow-feedback');r.inline.operations=await operate(f,spec.steps,mobile);r.inline.overflow=await noOverflow(f);assert.ok(r.inline.overflow.ok,'inline overflow');r.inline.assets=summarize(await resources(f));if(spec.modelPath)assert.ok(r.inline.assets.paths.some(x=>x.endsWith(spec.modelPath)),'shared model missing in inline');
  await capture('inline-controls');
  const checkReturn=async()=>{await dialog.waitFor({state:'hidden'});assert.equal(new URL(p.url()).searchParams.get('q'),spec.query,'search q lost');assert.equal(await p.evaluate(id=>document.activeElement?.id===id,aid),true,'search focus lost');assert.ok(await card.isVisible());};
  r.step='return search';await dialog.getByRole('button',{name:'關閉實驗',exact:true}).click();await checkReturn();r.closeReturn=true;await open();assert(await p.frameLocator('dialog.lab-inline-dialog iframe').locator('#shadow-feedback').isHidden());await p.keyboard.press('Escape');await checkReturn();r.escReturn=true;await capture('return-search');
  // Open the actual href from the same confirmed search result in the top-level tab (not an invented deep link).
  r.step='standalone';await p.goto(actualHref.href,{waitUntil:'domcontentloaded'});await p.locator('h1').waitFor({state:'visible'});await ensureText(p.locator('h1'),spec.heading,'top-level standalone heading');assert.equal(await p.evaluate(()=>window.parent===window),true);
  const island=p.getByRole('link',{name:spec.islandLabel,exact:true});await island.waitFor({state:'visible'});const actualIsland=new URL(await island.getAttribute('href'),p.url()),expectedIsland=new URL(spec.islandHref,p.url());assert.equal(actualIsland.href,expectedIsland.href,'island return target mismatch');
  r.standalone={heading:spec.heading,href:p.url(),islandHref:actualIsland.href,overflow:await noOverflow(p)};assert.ok(r.standalone.overflow.ok);r.standalone.feedback=await verifyFeedback(p,'#shadow-distance','#shadow-h','#shadow-feedback');await capture('standalone');
  r.step='island entrance';if(mobile)await island.tap();else await island.click();await p.waitForURL(u=>u.pathname.endsWith('/knowledge-city.html'),{timeout:30000});assert.equal(await p.evaluate(()=>window.parent===window),true);
  const exhibit=p.locator(spec.islandDialog);await exhibit.waitFor({state:'visible',timeout:90000});assert.match(await exhibit.innerText(),spec.islandTitle,'wrong in-island exhibit');
  const world=p.locator('#world');await world.waitFor({state:'visible',timeout:30000});
  const location=norm(await p.locator('#location').innerText());assert.match(location,spec.islandLocation,'wrong venue');
  r.step='island operation';const islandFeedback=await verifyFeedback(p,'#city-shadow-distance','#city-shadow-measurement','#city-shadow-feedback');r.island={location,href:p.url(),operations:await operate(p,spec.islandSteps,mobile),overflow:await noOverflow(p)};assert.ok(r.island.overflow.ok,'island overflow');
  r.island.feedback=islandFeedback;r.island.assets=summarize(await resources(p));if(spec.modelPath)assert.ok(r.island.assets.paths.some(x=>x.endsWith(spec.modelPath)),'shared model missing in island');await p.locator('#city-shadow-feedback').scrollIntoViewIfNeeded();await capture('island-controls');
  r.step='return plaza';await p.locator(spec.islandClose).click();await exhibit.waitFor({state:'hidden'});await p.goto(actualIsland.href,{waitUntil:'domcontentloaded'});await exhibit.waitFor({state:'visible',timeout:90000});assert(await p.locator('#city-shadow-feedback').isHidden());await p.locator(spec.islandClose).click();await exhibit.waitFor({state:'hidden'});assert.match(norm(await p.locator('#location').innerText()),spec.islandLocation,'closed exhibit must remain at venue');await p.locator('#plaza').waitFor({state:'visible'});if(mobile)await p.locator('#plaza').tap();else await p.locator('#plaza').click();await p.waitForFunction(()=>document.querySelector('#location')?.innerText==='中央廣場',null,{timeout:30000});
  r.plaza={location:norm(await p.locator('#location').innerText()),overflow:await noOverflow(p)};assert.ok(r.plaza.overflow.ok);await capture('plaza');
  assert.equal(faults.length,0,'page error');r.status='PASS';
 }catch(e){r.status='FAIL';r.error=String(e);r.stack=e.stack;try{await capture('failure')}catch{}}
 finally{r.faults=faults;r.httpErrors=httpErrors;results.push(r);console.log(JSON.stringify(r));await ctx.close()}
}
await browser.close();fs.writeFileSync(out+'/results.json',JSON.stringify(results,null,2));if(results.some(r=>r.status!=='PASS'))process.exitCode=1;
