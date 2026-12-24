import { chromium } from 'playwright';import assert from 'node:assert/strict';import fs from 'node:fs';
const out='wafer-artifacts';fs.mkdirSync(out,{recursive:true});const base='http://127.0.0.1:8766/learning-lab-explore/',q='晶圓產線',id='city-wafer-line';
const urls=['https://www.asml.com/en/company/stories/2021/semiconductor-manufacturing-process-steps','https://www.asml.com/en/technology/lithography-principles/measuring-accuracy','https://ase.aseglobal.com/ch/test-services/'];
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-sandbox']});
const sums=async scope=>scope.locator('html').evaluate(()=>{const t=[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')].filter(x=>new URL(x.name).origin===location.origin);return {requests:t.length,paths:[...new Set(t.map(x=>new URL(x.name).pathname))],urls:[...new Set(t.map(x=>new URL(x.name).pathname+new URL(x.name).search))],encoded:t.reduce((s,x)=>s+x.encodedBodySize,0),client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}});
const results=[];for(const width of [Number(process.env.WIDTH)]){let row={width,pass:false};const mobile=width<500;const ctx=await b.newContext({viewport:{width,height:width>500?936:844},hasTouch:mobile,isMobile:mobile,locale:'zh-TW',deviceScaleFactor:1});await ctx.addInitScript(()=>performance.setResourceTimingBufferSize(1200));const p=await ctx.newPage();let faults=[];p.on('pageerror',e=>faults.push(String(e)));const snap=(n)=>p.screenshot({path:out+'/'+width+'-'+n+'.png'});const click=async l=>{await l.waitFor({state:'visible'});if(mobile)await l.tap();else await l.click()};
try{row.step='search';await p.goto(base+'articles.html?content=experiment&q='+encodeURIComponent(q));const card=p.locator('[data-key="experiment:'+id+'"]');await card.waitFor({state:'visible'});assert.equal(await card.count(),1);const a=card.locator('h3 a'),aid=await a.getAttribute('id'),href=new URL(await a.getAttribute('href'),p.url());assert(href.pathname.endsWith('/wafer-experiment.html'));const dialog=p.locator('dialog.lab-inline-dialog');let f;const open=async()=>{await click(a);await dialog.waitFor({state:'visible'});await dialog.locator('.lab-inline-load').waitFor({state:'hidden'});assert((await dialog.locator('iframe').getAttribute('src')).includes('/wafer-experiment.html'));f=p.frameLocator('dialog.lab-inline-dialog iframe');await f.locator('#wafer-action').waitFor({state:'visible'});};await open();
row.step='initial-prediction';const prompt='先猜：保留對準偏差曝光，會在哪一站被攔下？';assert(await f.locator('.wafer-controls > .wafer-tip').isVisible());assert.match(await f.locator('.wafer-controls > .wafer-tip').innerText(),/先猜：保留對準偏差曝光，會在哪一站被攔下？/);assert.match(await f.locator('#wafer-station').innerText(),/第 1／8 站/);assert(!/量測不合格|不電測、不切割/.test(await f.locator('#wafer-result').innerText()));await snap('inline-initial');row.step='sources';assert.match(await f.locator('body').innerText(),/學習目標：追蹤同一片晶圓/);await click(f.getByText('詳細說明',{exact:true}));for(const url of urls){assert.equal(await f.locator('a[href="'+url+'"]').count(),1);assert(await f.locator('a[href="'+url+'"]').isVisible())};assert.match(await f.locator('body').innerText(),/不代表量產的站數、參數或良率/);await snap('sources');
row.step='reject-and-pass';const act=f.locator('#wafer-action'),read=f.locator('#wafer-result'),wid=f.locator('#wafer-id'),slider=f.locator('#align'),aligned=f.locator('#align-result');const steps=[];const step=async pattern=>{await click(act);const value=await read.innerText(),work=await wid.innerText();assert.match(value,pattern);steps.push({value,work,station:await f.locator('#wafer-station').innerText()});return work};
await step(/裸晶圓已由載具進站/);assert.match(await wid.innerText(),/W001/);await step(/矽、薄膜、感光光阻/);await slider.fill('-6');assert.match(await aligned.innerText(),/-6 格.*0%/);await snap('misaligned');await step(/曝光完成，偏移 -6 格/);await step(/已顯影、蝕刻、剝膠/);await step(/量測不合格：0%.*不電測、不切割/);assert.match(await act.innerText(),/換一片晶圓/);await snap('reject');
await step(/前片已隔離/);assert.match(await wid.innerText(),/W002/);await step(/矽、薄膜、感光光阻/);await slider.fill('0');assert.match(await aligned.innerText(),/0 格.*100%/);await snap('aligned');await step(/曝光完成，偏移 0 格/);await step(/已顯影、蝕刻、剝膠/);await step(/圖樣量測通過，還不能切割/);await step(/電性通過的 A2/);assert.equal(await f.locator('#wafer-map li').count(),9);assert.equal(await f.locator('#wafer-map li[data-pass]').count(),3);assert.match(await f.locator('#wafer-map li[data-selected]').innerText(),/A2/);await snap('sort');assert.match(await step(/帶走原片電性通過的 A2 裸晶/),/W002·A2/);assert.match(await step(/A2 已在帶外部端點的基板上/),/W002·A2/);assert.match(await step(/外部端點接通、基本功能回應/),/W002·A2/);await snap('final');row.operations=steps;assert.equal(await f.locator('#wafer-fallback').isVisible(),false,'not text-only fallback');row.inlineAssets=await sums(f);assert(row.inlineAssets.scroll<=row.inlineAssets.client+1);assert(row.inlineAssets.paths.some(x=>x.endsWith('/city/wafer-line-model.mjs')));
row.step='search-return';const check=async()=>{await dialog.waitFor({state:'hidden'});assert.equal(await p.evaluate(()=>document.activeElement.id),aid);assert.equal(await p.locator('#q').inputValue(),q)};await click(dialog.getByRole('button',{name:'關閉實驗',exact:true}));await check();await open();await p.keyboard.press('Escape');await check();
row.step='standalone';await p.goto(href.href);assert(await p.locator('h1').isVisible());assert.equal(await p.evaluate(()=>window.parent===window),true);const island=p.getByRole('link',{name:'回島上晶圓學習館'});await island.waitFor({state:'visible'});assert.equal(new URL(await island.getAttribute('href'),p.url()).searchParams.get('exhibit'),'wafer-hall');assert.match(await p.locator('.wafer-controls > .wafer-tip').innerText(),/先猜：保留對準偏差曝光，會在哪一站被攔下？/);await snap('standalone');
row.step='island';await click(island);await p.waitForURL('**/knowledge-city.html?exhibit=wafer-hall');await p.waitForFunction(()=>document.querySelector('#location')?.innerText.includes('晶圓學習館'),null,{timeout:90000});row.islandLocation=await p.locator('#location').innerText();await snap('island');await p.locator('#world').waitFor({state:'visible',timeout:30000});await p.waitForTimeout(600);await p.waitForFunction(()=>document.querySelector('#location')?.innerText.includes('晶圓學習館'));row.islandAssets=await sums(p);assert(row.islandAssets.scroll<=row.islandAssets.client+1);assert(row.islandAssets.paths.some(x=>x.endsWith('/city/wafer-line-model.mjs')),'island shares same wafer state model');assert(row.islandAssets.urls.some(x=>x.endsWith('/city/wafer-line-ui.js?v=city-wafer-prediction-2')));assert(row.islandAssets.urls.some(x=>x.endsWith('/city/wafer-line-expose.css?v=wafer-prediction-2')));
row.step='island-initial-prediction';const panel=p.locator('#wafer-lab .wf-line'), operation=p.locator('#building-use[data-equipment="studyWafer"]'), visit=p.locator('#building-visit'), action=p.locator('#city-place-action');
for(let n=0;n<10&&!(await panel.isVisible());n++){
 if(await operation.isVisible())await click(operation);
 else if(await action.isVisible()&&/操作.*進料|操作 1|操作圖文/.test(await action.innerText()))await click(action);
 else if(await visit.isVisible())await click(visit);
 await p.waitForTimeout(600);
}
await panel.waitFor({state:'visible',timeout:30000});
row.firstIslandStation=await panel.locator('.wf-line-title').innerText();assert.match(row.firstIslandStation,/第 [1-8] 站/);
const prediction=panel.locator('.wf-line-caption'), beforeStations=[];
async function checkPrediction(){
 assert(await prediction.isVisible(),'first prediction must actually be visible');
 assert.equal(await prediction.innerText(),prompt,'only prediction before first wafer, no station answer');
 assert.equal(await panel.getAttribute('data-wafer-unstarted'),'');
 assert(!/量測不合格|不電測、不切割/.test(await panel.locator('.wf-line-ready').innerText()));
 const n=Number((await panel.locator('.wf-line-title').innerText()).match(/第 (\d) 站/)[1]);
 beforeStations.push(n);await snap('island-prediction-'+n);
}
await checkPrediction();
const checkStation=n=>p.waitForFunction(n=>document.querySelector('#wafer-lab .wf-line-title')?.innerText.includes('第 '+n+' 站'),n,{timeout:40000});
if(!(await panel.locator('.wf-line-title').innerText()).includes('第 1 站')){
 await click(panel.locator('.wf-line-walk'));await checkStation(1);
}
await checkPrediction();
// The ordinary F guide has the next exact physical station. Visit 2,3,4,5
// before receiving any wafer, open the same drawer at each station and prove
// the prediction is actually visible in the exposure/measurement compact layout.
for(const n of [2,3,4,5]){
 const close=p.locator('#city-place-controls').getByRole('button',{name:'關閉觀察選單'});
 await click(close);await p.locator('#city-place-controls').waitFor({state:'hidden'});
 // The initial physical pose can already be at station 1 before the
 // guide has advanced through its entry stop. Walk only real offered stops.
 if(n===2){
   for(let j=0;j<3;j++){
     const offered=await visit.innerText();
     if(offered.includes('到 2・'))break;
     assert(/循青綠線進館|到 1・/.test(offered),'unexpected guide prelude: '+offered);
     await click(visit);
     await p.waitForFunction(old=>{const v=document.querySelector('#building-visit');return v&&!v.hidden&&!v.innerText.includes('停下來')&&v.innerText!==old;},offered,{timeout:40000});
   }
 }
 await p.waitForFunction(n=>document.querySelector('#building-visit')?.innerText.includes('到 '+n+'・'),n,{timeout:15000});
 await click(visit);
 await p.waitForFunction(n=>{const v=document.querySelector('#building-visit'),u=document.querySelector('#building-use[data-equipment="studyWafer"]');return v&&v.innerText.includes('到 '+(n+1)+'・')&&u&&!u.hidden&&u.getClientRects().length>0;},n,{timeout:40000});
 await click(operation);await panel.waitFor({state:'visible'});await checkStation(n);await checkPrediction();
}
row.beforeStations=beforeStations;
row.step='island-reject-pass';
const op=panel.locator('.wf-line-main'), travel=panel.locator('.wf-line-walk'), result=panel.locator('.wf-line-ready'), station=panel.locator('.wf-line-title');
const islandOps=[];row.islandOperations=islandOps;
async function goStation(n){
 const rx=new RegExp('第 '+n+' 站');
 if(!rx.test(await station.innerText())){
   await click(travel);
   await p.waitForFunction(({n})=>document.querySelector('#wafer-lab .wf-line-title')?.innerText.includes('第 '+n+' 站'),{n},{timeout:30000});
 }
 assert.match(await station.innerText(),rx);
}
async function operateIsland(n,pattern,offset){
 await goStation(n);
 if(n===5){assert(!(await prediction.isVisible()),'processed measurement caption remains compact');assert.equal(await panel.getAttribute('data-wafer-unstarted'),null);}
 if(offset!==undefined){const slider=panel.locator('input[type=range]');await slider.waitFor({state:'visible'});await slider.fill(String(offset));}
 await p.waitForFunction(()=>{const el=document.querySelector('#wafer-lab .wf-line-main');return el&&!el.disabled&&!el.hidden;},null,{timeout:40000});
 await click(op);
 const v=await result.innerText();assert.match(v,pattern);
 islandOps.push({n,value:v,id:await panel.locator('.wf-line-id').innerText()});
}
await operateIsland(1,/裸晶圓已由載具進站/);
await operateIsland(2,/矽、薄膜、感光光阻/);
await operateIsland(3,/曝光完成：偏移 -6 格/,-6);
await operateIsland(4,/已顯影、蝕刻、剝膠/);
await operateIsland(5,/圖樣量測不合格：0%.*不電測、不切割/);
await snap('island-reject');
await operateIsland(1,/前片已隔離/);
await operateIsland(2,/矽、薄膜、感光光阻/);
await operateIsland(3,/曝光完成：偏移 0 格/,0);
await operateIsland(4,/已顯影、蝕刻、剝膠/);
await operateIsland(5,/圖樣量測通過/);
await operateIsland(5,/分選完成/);
await operateIsland(6,/帶走原片電性通過的 A2 裸晶/);
await operateIsland(7,/A2 已在帶外部端點的基板上/);
await operateIsland(8,/外部端點接通、基本功能回應/);
row.islandOperations=islandOps;await snap('island-qualified');
row.step='plaza';await click(p.locator('#plaza'));await p.waitForFunction(()=>document.querySelector('#location')?.innerText==='中央廣場',null,{timeout:30000});await snap('plaza');assert.equal(faults.length,0);row.pass=true;
}catch(e){row.error=String(e);await snap('FAIL').catch(()=>{})}finally{row.faults=faults;results.push(row);console.log(JSON.stringify(row));await ctx.close()}}
await b.close();fs.writeFileSync(out+'/results.json',JSON.stringify(results,null,2));if(results.some(x=>!x.pass))process.exit(1);
