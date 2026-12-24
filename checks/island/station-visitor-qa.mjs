// Independent station visitor QA. Run against served fixed candidate; no deployment.
// npm install --no-save playwright && npx playwright install chromium
// QA_URL=http://127.0.0.1:8000/learning-lab-explore/knowledge-city.html node checks/island/station-visitor-qa.mjs
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const base=process.env.QA_URL;
assert.ok(base,'QA_URL must identify the fixed candidate');
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const reports=[];
const widths=[{width:1363,height:936},{width:390,height:844},{width:320,height:720}];
const getHud=page=>page.locator('#mission');
const snap=async page=>getHud(page).evaluate(e=>({state:e.dataset.state,time:Number(e.dataset.time),paused:e.dataset.paused,view:e.dataset.view||'',camera:e.dataset.camera||'',alt:e.dataset.altitude}));
const visible=async (p,sel)=>p.locator(sel).isVisible();
const waitState=async (p,s)=>p.waitForFunction(s=>document.querySelector('#mission')?.dataset.state===s,s,{timeout:90000});
const noOverflow=async(p,where)=>{const r=await p.evaluate(()=>({scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth}));assert.ok(r.scroll<=r.client+1,where+' overflow '+JSON.stringify(r));};
const exact=async(p,role,name)=>(p.getByRole(role,{name,exact:true}));
const setSlider=async (p,k,val)=>p.locator('[data-kse="'+k+'"]').fill(String(val));
const stationRoot=p=>p.locator('.station-tour');
const stationPose=p=>stationRoot(p).evaluate(e=>({position:e.dataset.position,room:e.dataset.room,yaw:Number(e.dataset.yaw),pitch:Number(e.dataset.pitch)}));
const heldMove=async (p,label,ms,touch)=>{const b=p.getByRole('button',{name:label,exact:true});const box=await b.boundingBox();assert.ok(box,'move control not visible: '+label);const x=box.x+box.width/2,y=box.y+box.height/2;if(touch){const cdp=await p.context().newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await p.waitForTimeout(ms);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach()}else{await p.mouse.move(x,y);await p.mouse.down();await p.waitForTimeout(ms);await p.mouse.up()}};
const moveTo=async(p,key,label,axis,target,sign,mobile)=>{const stop=async()=>p.waitForFunction(({axis,target,sign})=>{let v=document.querySelector('.station-tour')?.dataset.position?.split(',').map(Number);return v&&sign*(v[axis]-target)>=0},{axis,target,sign},{timeout:30000});if(mobile){const b=p.getByRole('button',{name:label,exact:true});const box=await b.boundingBox();assert.ok(box,'missing touch target');const c=await p.context().newCDPSession(p);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});try{await stop()}finally{await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach()}}else{await stationRoot(p).focus();await p.keyboard.down(key);try{await stop()}finally{await p.keyboard.up(key)}}};
const rotateBack=async(p,mobile)=>{const stop=()=>p.waitForFunction(()=>Number(document.querySelector('.station-tour')?.dataset.yaw)>=-0.025,null,{timeout:10000});if(mobile){const b=p.getByRole('button',{name:'向左轉',exact:true});const box=await b.boundingBox();assert.ok(box);const c=await p.context().newCDPSession(p);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});try{await stop()}finally{await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach()}}else{await stationRoot(p).focus();await p.keyboard.down('q');try{await stop()}finally{await p.keyboard.up('q')}};await p.waitForTimeout(150);};
for(const viewport of widths){
 const ctx=await browser.newContext({viewport,deviceScaleFactor:viewport.width<400?2:1,isMobile:viewport.width<400,hasTouch:viewport.width<400,ignoreHTTPSErrors:false,locale:'zh-TW'});
 const p=await ctx.newPage();await p.addInitScript(()=>{const mark=performance.mark.bind(performance);window.__stationQaMemory=[];performance.mark=(name,options)=>{const m=mark(name,options);if(name==='island:memory'&&m.detail&&typeof m.detail.total==='number')window.__stationQaMemory.push({phase:m.detail.phase,id:m.detail.id,total:m.detail.total,local:m.detail.local,near:m.detail.near,build:m.detail.build});return m;}});const capture=async name=>p.screenshot({path:'station-qa-'+viewport.width+'-'+name+'.png'});const faults=[],requests=[],r={viewport};p.on('pageerror',e=>faults.push(e.message));p.on('request',q=>requests.push(q.url()));
 try{
  await p.goto(base,{waitUntil:'networkidle'});
  await noOverflow(p,'initial');assert.equal(await p.evaluate(()=>window.innerWidth),viewport.width,'actual top-level viewport mismatch');
  const cold=await p.evaluate(()=>[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')].filter(e=>new URL(e.name).origin===location.origin).map(e=>({name:e.name,size:e.encodedBodySize})));
  r.cold={resourceCount:cold.length,bodyBytes:cold.reduce((n,e)=>n+e.size,0),stationRequests:requests.filter(x=>/station-experiments|station-tour/.test(x))};
  assert.equal(r.cold.stationRequests.length,0,'station module loaded before entry');
  if(process.env.QA_ASSERT_COMPRESSED_BUDGET==='1')assert.ok(r.cold.bodyBytes<=917504,'initial encoded bytes too large');
  await p.locator('#port-shortcut').click();
  await p.locator('#building-use').waitFor({state:'visible',timeout:90000});
  await p.locator('#building-use').click();await getHud(p).waitFor({state:'visible',timeout:90000});
  await waitState(p,'ready');
  const fallback=await snap(p); assert.notEqual(fallback.view,'flat','3D unavailable; this is not a first-person 3D pass');
  await p.locator('#flight-go').click();await waitState(p,'ascent');
  r.step='pause'; await p.locator('#flight-mode').waitFor({state:'visible'});r.prePause=await snap(p);await p.locator('#flight-go').click();
  await p.waitForFunction(()=>document.querySelector('#mission')?.dataset.paused==='true',null,{timeout:5000});
  const paused=await snap(p);r.paused=paused;await capture('ascent-external');assert.equal(paused.paused,'true');await p.waitForTimeout(500);assert.equal((await snap(p)).time,paused.time,'pause time advances');
  const mode=p.locator('#flight-mode');r.modeBefore=await mode.getAttribute('aria-pressed');
  r.step='paused-mode-first';await mode.click();await p.waitForFunction(before=>document.querySelector('#mission')?.dataset.camera!==before,paused.camera,{timeout:5000});await p.waitForTimeout(500);
  const pausedA=await snap(p);await capture('ascent-first-person');assert.deepEqual([pausedA.time,pausedA.paused],[paused.time,'true']);assert.notEqual(await mode.getAttribute('aria-pressed'),r.modeBefore);assert.notEqual(pausedA.camera,paused.camera);assert.ok(['first-person','external'].includes(pausedA.camera));
  r.step='paused-mode-second';await mode.click();await p.waitForFunction(before=>document.querySelector('#mission')?.dataset.camera===before,paused.camera,{timeout:5000});const pausedB=await snap(p);assert.deepEqual([pausedB.time,pausedB.paused],[paused.time,'true']);
  assert.equal(await mode.getAttribute('aria-pressed'),r.modeBefore);assert.equal(pausedB.camera,paused.camera);
  r.step='resume';await p.locator('#flight-go').click();await p.waitForFunction(()=>document.querySelector('#mission')?.dataset.paused==='false',null,{timeout:5000});await p.waitForTimeout(400);const moving=await snap(p);
  r.step='moving-mode';await mode.click();await p.waitForFunction(before=>document.querySelector('#mission')?.dataset.camera!==before,moving.camera,{timeout:5000});await p.waitForTimeout(400);const movingA=await snap(p);assert.ok(movingA.time>=moving.time&&movingA.time>paused.time,'time reset during mode switch');assert.equal(movingA.paused,'false');
  r.modeProof={paused,pausedA,pausedB,moving,movingA};await mode.click();await noOverflow(p,'ascent');r.step='docking';
  // Use existing visitor skip (not internal mutation) to reach station.
  await p.locator('#flight-jump').click();await p.locator('[data-station="57"]').click();
  await waitState(p,'docked');r.stationBefore=await p.evaluate(()=>window.__stationQaMemory.at(-1)||null);r.step='station-entry';await p.locator('#flight-station').waitFor({state:'visible'});await p.locator('#flight-station').click();
  await stationRoot(p).waitFor({state:'visible'});assert.notEqual((await snap(p)).view,'flat');
  await p.waitForFunction(()=>document.querySelector('.station-tour')?.dataset.position);const before=await stationPose(p);assert.ok(before.position);const look=p.locator('#station-look-equipment');assert.equal(await look.isVisible(),false,'look visible before microgravity');assert.equal(await look.isEnabled(),false,'look enabled before microgravity');assert.ok(Math.abs(before.yaw)<0.001&&Math.abs(before.pitch)<0.001);r.stationMemory=await p.evaluate(()=>window.__stationQaMemory.at(-1)||null);assert.ok(r.stationBefore&&r.stationMemory&&Number.isFinite(r.stationMemory.total),'station memory unmeasured');r.stationMemoryDelta=r.stationMemory.total-r.stationBefore.total;const guides=p.locator('.station-guide');if(process.env.QA_REQUIRE_GUIDE==='1'){assert.ok(await guides.isVisible(),'wayfinding missing');assert.match(await guides.innerText(),/直走青綠門.*右側琥珀門/);}await capture('entrance');
  // Walking, rotation and room access; selectors are the route candidate's public UI.
  const mobile=viewport.width<400;
  r.step='corridor-forward';await moveTo(p,'w','前進',1,-1,-1,mobile);
  let after=await stationPose(p);assert.notEqual(after.position,before.position,'walking did not move');
  r.tour={before,after};
  r.roomChecks=[];
  for(const kind of ['microgravity','observation']){
    r.step='room-'+kind;if(kind==='microgravity'){await moveTo(p,'d','向右走',0,4.35,1,mobile)}
    else{await moveTo(p,'a','向左走',0,.1,-1,mobile);await moveTo(p,'w','前進',1,-9.65,-1,mobile)}
    const actual=await stationPose(p);assert.equal(actual.room,kind,kind+' room not reached: '+JSON.stringify(actual));await p.waitForTimeout(250);assert.equal(await p.getByRole('button',{name:'關閉實驗',exact:true}).isVisible(),false,'unintended experiment launch immediately after navigation release');if(process.env.QA_REQUIRE_GUIDE==='1')assert.match(await guides.innerText(),/已抵達/);r.layout??=[];r.layout.push(await stationRoot(p).evaluate(e=>({room:e.dataset.room,rect:e.getBoundingClientRect().toJSON(),buttons:[...e.querySelectorAll('button')].filter(b=>!b.hidden&&getComputedStyle(b).visibility!=='hidden'&&b.getClientRects().length&&!b.closest('.ki-station-exp')).map(b=>({label:b.getAttribute('aria-label')||b.textContent,rect:b.getBoundingClientRect().toJSON()}))})));const check=r.layout.at(-1);for(const b of check.buttons){assert.ok(b.rect.width>=43.9&&b.rect.height>=43.9,kind+' touch target too small '+b.label);assert.ok(b.rect.x>=check.rect.x-1&&b.rect.x+b.rect.width<=check.rect.x+check.rect.width+1&&b.rect.y>=check.rect.y-1&&b.rect.y+b.rect.height<=check.rect.y+check.rect.height+1,kind+' touch target clipped '+b.label);}await capture(kind+'-room');if(kind==='microgravity'){assert.ok(await look.isVisible()&&await look.isEnabled(),'look equipment not available');const actionGeo=await stationRoot(p).locator('.station-room-actions').evaluate(e=>[...e.querySelectorAll('button')].filter(b=>getComputedStyle(b).visibility!=='hidden').map(b=>({text:b.textContent,rect:b.getBoundingClientRect().toJSON()})));assert.equal(actionGeo.length,2,'two independent action buttons required');assert.ok(actionGeo.every(z=>z.rect.width>=43.9&&z.rect.height>=43.9),'action target below 44px');assert.ok(actionGeo[0].rect.right<=actionGeo[1].rect.left+0.5||actionGeo[1].rect.right<=actionGeo[0].rect.left+0.5,'look and experiment buttons overlap');r.lookActions=actionGeo;const preLook=await stationPose(p);assert.ok(Math.abs(preLook.yaw)<0.001&&Math.abs(preLook.pitch)<0.001,'camera turned automatically before requested click');if(mobile)await look.tap();else await look.click();await p.waitForFunction(()=>Math.abs(Number(document.querySelector('.station-tour')?.dataset.yaw))>1,null,{timeout:5000});const postLook=await stationPose(p);assert.equal(postLook.position,preLook.position,'optional look changed visitor position');const [x,z]=postLook.position.split(',').map(Number);assert.ok(Math.abs(postLook.yaw-Math.atan2(-(6.45-x),-(-1.35-z)))<0.02,'look yaw does not point to rack');assert.ok(Math.abs(postLook.pitch-Math.atan2(-0.20,Math.hypot(6.45-x,-1.35-z)))<0.02,'look pitch does not point to rack');assert.equal(await p.getByRole('button',{name:'關閉實驗',exact:true}).isVisible(),false,'look unexpectedly opens experiment');r.lookProof={preLook,postLook};await capture('microgravity-look-equipment');}else{assert.equal(await look.isVisible(),false,'look visible in observation');assert.equal(await look.isEnabled(),false,'look enabled in observation');}
    const pattern=kind==='observation'?/操作觀景艙實驗/:/操作微重力實驗艙實驗/;
    const b=p.getByRole('button',{name:pattern});assert.ok(await b.isVisible(),kind+' experiment not accessible');
    if(mobile)await b.tap();else await b.click();await p.locator('.ki-station-exp').waitFor({state:'visible'});await noOverflow(p,kind);await capture(kind+'-controls');
    if(kind==='observation'){await setSlider(p,'height',100);assert.match(await p.locator('[data-kse=result]').innerText(),/10\.1°/);await setSlider(p,'height',600);assert.match(await p.locator('[data-kse=result]').innerText(),/23\.9°/);await setSlider(p,'minute',45);assert.match(await p.locator('[data-kse=result]').innerText(),/夜/)}
    else{await setSlider(p,'elapsed',0.3);assert.match(await p.locator('[data-kse=result]').innerText(),/0\.441 m.*0\.000 m/)}
    const resetBtn=p.locator('[data-kse=reset]');await resetBtn.scrollIntoViewIfNeeded();const resetGeo=await resetBtn.evaluate(e=>{const x=e.getBoundingClientRect(),hit=document.elementFromPoint(x.x+x.width/2,x.y+x.height/2);return {width:x.width,height:x.height,hit:!!hit&&e.contains(hit)}});assert.ok(resetGeo.width>=43.9&&resetGeo.height>=43.9&&resetGeo.hit,'scrollable experiment reset not reachable '+JSON.stringify(resetGeo));await resetBtn.click();r.roomChecks.push({kind,reset:await p.locator('[data-kse=result]').innerText()});
    // Close via candidate public UI; assert focus and scene persist.
    const exitExperiment=p.getByRole('button',{name:'關閉實驗',exact:true});assert.ok(await exitExperiment.isVisible(),'experiment return control missing');if(kind==='observation'){await p.locator('[data-kse=height]').focus();await p.keyboard.press('Escape')}else await exitExperiment.click();await p.locator('.ki-station-exp').waitFor({state:'hidden'});assert.equal(await stationRoot(p).evaluate(e=>document.activeElement===e),true,'station keyboard focus not restored');if(kind==='microgravity'){await rotateBack(p,mobile);const turned=await stationPose(p);assert.ok(Math.abs(turned.yaw)<.15,'failed to return camera direction via public controls');}
  }
  if(viewport.width===1363)await p.keyboard.press('Escape');else await p.getByRole('button',{name:'回到停靠畫面',exact:true}).click();await stationRoot(p).waitFor({state:'hidden'});await waitState(p,'docked');
  await p.locator('#flight-go').click();await waitState(p,'window');await p.locator('#flight-moon').waitFor({state:'visible'});await noOverflow(p,'window');
  r.step='moon-return';// Confirm the lunar module starts, then choose the existing safe return controls.
  await p.locator('#flight-moon').click();await p.locator('#lunar-controls').waitFor({state:'visible',timeout:90000});await capture('moon-leg');
  await p.locator('#lunar-back').click();
  // An early return may auto-complete faster than the optional fast-forward button can be clicked.
  // Wait for the actual landing/return state rather than requiring the transient button.
  await p.locator('#lunar-controls').waitFor({state:'hidden',timeout:90000});
  await p.waitForFunction(()=>{const h=document.querySelector('#mission');return !h||['return','landed'].includes(h.dataset.state)},null,{timeout:90000});
  if(await getHud(p).isVisible()){
    const old=await snap(p);r.moonReturn=old;
    if(old.state==='landed')await p.locator('#flight-go').click();
    else if(old.state==='return'){
      // A normal return can complete while we are waiting; either public action is valid.
      if((await snap(p)).state==='landed')await p.locator('#flight-go').click();
      else await p.locator('#flight-back').click();
    }
  }
  await getHud(p).waitFor({state:'hidden',timeout:90000});await p.locator('#world').waitFor({state:'visible',timeout:90000});assert.match(await p.locator('#location').innerText(),/太空中心|太空|塔/);
  await noOverflow(p,'ground');r.flatModuleFixture=await p.evaluate(async()=>{const host=document.createElement('div');host.style.cssText='position:relative;width:320px;height:480px';document.body.append(host);const {mountStationTour}=await import(new URL('city/flight/station-tour.js',location.href).href);const dispose=mountStationTour({viewport:host,view:null,onExit:()=>{}});const found={fallback:host.textContent.includes('文字備援'),lookPresent:!!host.querySelector('#station-look-equipment')};dispose();host.remove();return found;});assert.deepEqual(r.flatModuleFixture,{fallback:true,lookPresent:false},'look must not appear in flat component fixture');assert.deepEqual(faults,[],'browser page errors');
  const mem=await p.evaluate(()=>window.__stationQaMemory||[]);r.memory={events:mem.length,peak:mem.length?mem.reduce((a,b)=>a.total>b.total?a:b):null};assert.ok(r.memory.peak&&r.memory.peak.total<=25165824,'scene memory budget exceeded or unmeasured');await capture('ground');r.status='PASS';
 } catch(e){r.error=String(e);r.stack=e.stack;r.status='FAIL';try{r.finalHud=await snap(p)}catch{};try{await p.screenshot({path:'station-qa-'+viewport.width+'-failure.png'})}catch{}}
 finally{try{const mem=await p.evaluate(()=>window.__stationQaMemory||[]);r.memory={events:mem.length,peak:mem.length?mem.reduce((a,b)=>a.total>b.total?a:b):null}}catch{}r.faults=faults;r.requestCount=requests.length;reports.push(r);await ctx.close()}
}
await browser.close();
console.log(JSON.stringify(reports,null,2));
process.exitCode=reports.some(r=>r.status!=='PASS')?1:0;
