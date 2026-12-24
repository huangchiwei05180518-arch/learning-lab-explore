import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
const base='https://huangchiwei05180518-arch.github.io/learning-lab-explore/';
const width=Number(process.env.WIDTH);
const hashes={"wafer-experiment.html":"bdc36e163903c287c4f38e46fc52b31c0d08b85a","city/wafer-focused.mjs":"60c03c767f0660fbfff3d1de7606d901a399bbe3","city/wafer-line-model.mjs":"3ab15c5d20fed09db7f88f01d1d3553d55c1bd93","city/wafer-line-ui.js":"b6b7b4fe45cf7c275cd1aa6e8cab9c827204500d","city/overlay.mjs":"cebb766c433f92dc72bd2802bec4acb2e7c9c7dd","knowledge-city.html":"23333f1dfecc43b19b273413e5457db12461cc16","city/expansion.js":"961a1f2e18492bf4b4f40c61c31f00b62ee8f2a9","city/wafer-line-expose.css":"4c6b8113be9b96e9a42b9510a30257013b2aaf7e","city/wafer-line.css":"43b9f558b37dba3805248655c6ee76cfdd27b669"};
const refs={"city/wafer-line-ui.js":"?v=city-wafer-prediction-2","city/wafer-line-model.mjs":"?v=city-wafer-line-1-probe-compact-1","city/overlay.mjs":"?v=city-wafer-overlay-1","city/expansion.js":"?v=island-planets-4","city/wafer-line-expose.css":"?v=wafer-prediction-2","city/wafer-line.css":"?v=city-wafer-line-1-probe-compact-1"};
async function fingerprint(){let out={};for(const [path,sha]of Object.entries(hashes)){const r=await fetch(base+path+(refs[path]||''));let b=Buffer.from(await r.arrayBuffer());const h=createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');out[path]={h,match:r.ok&&h===sha};}assert(Object.values(out).every(x=>x.match),JSON.stringify(out));return out;}
const reports=[{pre:await fingerprint()}];
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const mobile=width<500;
async function click(l){await l.waitFor({state:'visible',timeout:30000});if(mobile)await l.tap();else await l.click();}
async function geometry(p){const g=await p.evaluate(()=>({inner:innerWidth,client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));assert.equal(g.inner,width);assert(g.scroll<=g.client+1,JSON.stringify(g));return g;}
const waitText=(p,selector,pattern)=>p.waitForFunction(({selector,pattern})=>new RegExp(pattern).test(document.querySelector(selector)?.textContent||''),{selector,pattern:pattern.source},{timeout:90000});
const target=width===1363?5:width===390?3:1;
const ctx=await browser.newContext({viewport:{width,height:width===1363?936:844},deviceScaleFactor:mobile?2:1,hasTouch:mobile,isMobile:mobile});const p=await ctx.newPage(),r={width,target};const errs=[];p.on('pageerror',e=>errs.push(e.message));const screenshot=tag=>p.screenshot({path:width+'-'+tag+'.png'});
try{
 await p.goto(base+'knowledge-city.html?exhibit=wafer-hall',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>document.querySelector('#location')?.innerText.includes('晶圓學習館'),null,{timeout:90000});
 await p.locator('#world').waitFor({state:'visible',timeout:90000});
 const operation=p.locator('#building-use[data-equipment="studyWafer"]'),guide=p.locator('#building-visit'),panel=p.locator('#wafer-lab .wf-line'),drawerClose=p.getByRole('button',{name:'關閉觀察選單',exact:true});
 const atTarget=async()=>await operation.isVisible()&&(await operation.innerText()).includes('操作 '+target+'・');
 let walked=[];
 for(let n=0;n<16&&!(await atTarget());n++){
   if(await panel.isVisible())await click(drawerClose);
   await guide.waitFor({state:'visible',timeout:30000});
   // Wait for the real guide to finish, then follow its next visible stop, not a model coordinate.
   await p.waitForFunction(()=>{const e=document.querySelector('#building-visit');return e&&!e.hidden&&!e.innerText.includes('停下來');},null,{timeout:90000});
   if(await atTarget())break;
   const label=await guide.innerText();walked.push(label);
   await click(guide);
   await p.waitForFunction(label=>{const e=document.querySelector('#building-visit');return e&&(!e.innerText.includes('停下來')&&e.innerText!==label);},label,{timeout:90000});
 }
 assert(await atTarget(),'did not physically reach target station '+target+' after '+walked.join('→'));
 await click(operation);await panel.waitFor({state:'visible',timeout:30000});
 const prediction=panel.locator('.wf-line-caption');
 assert.equal(await panel.getAttribute('data-wafer-stage'),['load','coat','expose','etch','inspect'][target-1]);
 assert.match(await panel.locator('.wf-line-id').innerText(),/尚未進料/);
 assert(await panel.getAttribute('data-wafer-unstarted')!==null);assert(await prediction.isVisible(),'prediction physically hidden');
 await prediction.scrollIntoViewIfNeeded();assert.match(await prediction.innerText(),/先猜：保留對準偏差曝光，會在哪一站被攔下？/);
 r.initial={walked,stage:await panel.getAttribute('data-wafer-stage'),caption:await prediction.innerText(),width:await geometry(p)};await screenshot('visible-prediction');
 const walk=panel.locator('.wf-line-walk'),main=panel.locator('.wf-line-main'),status=panel.locator('.wf-line-ready'),work=panel.locator('.wf-line-id');
 const at=async stage=>{if(await panel.getAttribute('data-wafer-stage')!==stage){await click(walk);await p.waitForFunction(stage=>document.querySelector('.wf-line')?.dataset.waferStage===stage,stage,{timeout:90000});}assert.equal(await panel.getAttribute('data-wafer-stage'),stage)};
 const enabled=()=>p.waitForFunction(()=>{const el=document.querySelector('.wf-line-main');return el&&!el.disabled&&!el.hidden},null,{timeout:40000});
 const action=async stage=>{await at(stage);await enabled();await click(main);};
 await action('load');assert.match(await work.innerText(),/W001/);assert.equal(await panel.getAttribute('data-wafer-unstarted'),null);assert.doesNotMatch(await prediction.textContent(),/先猜：/);await screenshot('after-loading');
 await action('coat');await at('expose');await enabled();assert.equal(await panel.getAttribute('data-wafer-unstarted'),null);assert.doesNotMatch(await prediction.textContent(),/先猜：/);if(width<500)assert(!(await prediction.isVisible()),'compact exposure caption should remain hidden');await geometry(p);await screenshot('exposure-layout');
 if(width===1363){
   await panel.locator('[data-wf=slider]').fill('-6');await click(main);assert.match(await status.innerText(),/-6 格已寫入這片/);await action('etch');await action('inspect');assert(!(await prediction.isVisible()),'original inspect caption should remain hidden');assert.match(await status.innerText(),/圖樣量測不合格：0% 重疊.*不電測、不切割/);assert(!await panel.locator('.wf-probe-map').isVisible());r.negative=await status.innerText();await screenshot('negative');
   await action('load');assert.match(await work.innerText(),/W002/);await action('coat');await at('expose');await enabled();await panel.locator('[data-wf=slider]').fill('0');await click(main);await action('etch');await action('inspect');assert.match(await status.innerText(),/圖樣量測通過/);await enabled();await click(main);assert.match(await panel.locator('.wf-probe-selection').innerText(),/送切割：A2.*W002/);await action('dice');await action('pack');await action('test');assert.match(await work.innerText(),/W002·A2/);assert.match(await status.innerText(),/外部端點接通、基本功能回應/);r.positive=await status.innerText();r.work=await work.innerText();await screenshot('positive');
 }
 await click(p.locator('#plaza'));await p.waitForFunction(()=>document.querySelector('#location')?.innerText==='中央廣場',null,{timeout:90000});assert.deepEqual(errs,[]);r.return=await p.locator('#location').innerText();const res=await p.evaluate(()=>performance.getEntriesByType('resource').map(x=>x.name).filter(x=>x.includes('wafer-line-ui.js')||x.includes('wafer-line-expose.css')));assert(res.some(x=>x.includes('wafer-line-ui.js?v=city-wafer-prediction-2')));assert(res.some(x=>x.includes('wafer-line-expose.css?v=wafer-prediction-2')));r.query=res;r.status='PASS';
}catch(e){r.status='FAIL';r.error=String(e);await screenshot('failure').catch(()=>{});}
r.errors=errs;reports.push(r);await ctx.close();await browser.close();reports.push({post:await fingerprint()});console.log(JSON.stringify(reports,null,2));process.exitCode=reports.some(x=>x.status==='FAIL')?1:0;