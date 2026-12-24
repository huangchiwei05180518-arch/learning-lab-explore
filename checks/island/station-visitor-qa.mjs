// Independent station visitor QA. Run against served fixed candidate; no deployment.
// npm install --no-save playwright && npx playwright install chromium
// QA_URL=http://127.0.0.1:8000/learning-lab-explore/knowledge-city.html node checks/island/station-visitor-qa.mjs
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const base=process.env.QA_URL;
assert.ok(base,'QA_URL must identify the fixed candidate');
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const reports=[];
const widths=[{width:1363,height:936},{width:390,height:844},{width:320,height:720}];
const getHud=page=>page.locator('#mission');
const snap=async page=>getHud(page).evaluate(e=>({state:e.dataset.state,time:Number(e.dataset.time),paused:e.dataset.paused,view:e.dataset.view||'',alt:e.dataset.altitude}));
const visible=async (p,sel)=>p.locator(sel).isVisible();
const waitState=async (p,s)=>p.waitForFunction(s=>document.querySelector('#mission')?.dataset.state===s,s,{timeout:90000});
const noOverflow=async(p,where)=>{const r=await p.evaluate(()=>({scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth}));assert.ok(r.scroll<=r.client+1,where+' overflow '+JSON.stringify(r));};
const exact=async(p,role,name)=>(p.getByRole(role,{name,exact:true}));
const setSlider=async (p,k,val)=>p.locator('[data-kse="'+k+'"]').fill(String(val));
const stationRoot=p=>p.locator('.station-tour');
const stationPose=p=>stationRoot(p).evaluate(e=>({position:e.dataset.position,room:e.dataset.room}));
const heldMove=async (p,label,ms)=>{const b=p.getByRole('button',{name:label,exact:true});const box=await b.boundingBox();assert.ok(box,'move control not visible: '+label);await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();await p.waitForTimeout(ms);await p.mouse.up()};
for(const viewport of widths){
 const ctx=await browser.newContext({viewport,deviceScaleFactor:viewport.width<400?2:1,isMobile:viewport.width<400,hasTouch:viewport.width<400,ignoreHTTPSErrors:false});
 const p=await ctx.newPage();const faults=[],requests=[],r={viewport};p.on('pageerror',e=>faults.push(e.message));p.on('request',q=>requests.push(q.url()));
 try{
  await p.goto(base,{waitUntil:'networkidle'});
  await noOverflow(p,'initial');
  const cold=await p.evaluate(()=>performance.getEntriesByType('resource').filter(e=>new URL(e.name).origin===location.origin).map(e=>({name:e.name,size:e.encodedBodySize})));
  r.cold={resourceCount:cold.length,bodyBytes:cold.reduce((n,e)=>n+e.size,0),stationRequests:requests.filter(x=>/station-experiments|station-tour/.test(x))};
  assert.equal(r.cold.stationRequests.length,0,'station module loaded before entry');
  if(process.env.QA_ASSERT_COMPRESSED_BUDGET==='1')assert.ok(r.cold.bodyBytes<=917504,'initial encoded bytes too large');
  await p.locator('#port-shortcut').click();
  await p.locator('#building-use').waitFor({state:'visible',timeout:90000});
  await p.locator('#building-use').click();await getHud(p).waitFor({state:'visible',timeout:90000});
  await waitState(p,'ready');
  const fallback=await snap(p); assert.notEqual(fallback.view,'flat','3D unavailable; this is not a first-person 3D pass');
  await p.locator('#flight-go').click();await waitState(p,'ascent');
  await p.locator('#flight-mode').waitFor({state:'visible'});await p.locator('#flight-go').click();
  const paused=await snap(p);assert.equal(paused.paused,'true');
  const mode=p.locator('#flight-mode');r.modeBefore=await mode.getAttribute('aria-pressed');
  await mode.click();await p.waitForTimeout(500);
  const pausedA=await snap(p);assert.deepEqual([pausedA.time,pausedA.paused],[paused.time,'true']);assert.notEqual(await mode.getAttribute('aria-pressed'),r.modeBefore);
  await mode.click();const pausedB=await snap(p);assert.deepEqual([pausedB.time,pausedB.paused],[paused.time,'true']);
  assert.equal(await mode.getAttribute('aria-pressed'),r.modeBefore);
  await p.locator('#flight-go').click();await p.waitForTimeout(400);const moving=await snap(p);
  await mode.click();await p.waitForTimeout(400);const movingA=await snap(p);assert.ok(movingA.time>=moving.time&&movingA.time>paused.time,'time reset during mode switch');assert.equal(movingA.paused,'false');
  await mode.click();await noOverflow(p,'ascent');
  // Use existing visitor skip (not internal mutation) to reach station.
  await p.locator('#flight-jump').click();await p.getByRole('button',{name:'停靠',exact:true}).click();
  await waitState(p,'docked');await p.locator('#flight-station').waitFor({state:'visible'});await p.locator('#flight-station').click();
  await stationRoot(p).waitFor({state:'visible'});assert.notEqual((await snap(p)).view,'flat');
  const before=await stationPose(p);assert.ok(before.position);
  // Walking, rotation and room access; selectors are the route candidate's public UI.
  if(viewport.width<400){const up=p.getByRole('button',{name:'前進',exact:true});await up.tap();await heldMove(p,'前進',450)}else{await p.keyboard.press('w');await heldMove(p,'前進',450)}
  let after=await stationPose(p);assert.notEqual(after.position,before.position,'walking did not move');
  r.tour={before,after};
  // Room navigation requires actual move, no teleport to arbitrary coordinate and no DOM mutation.
  // Independent route map supplied after candidate integration enables deterministic move commands.
  // Use operator taps here only if those buttons are visible after walking.
  r.roomChecks=[];
  for(const kind of ['observation','microgravity']){
    const pattern=kind==='observation'?/操作觀景艙實驗/:/操作微重力實驗艙實驗/;
    const b=p.getByRole('button',{name:pattern});assert.ok(await b.isVisible(),kind+' room not reached: use actual candidate route moves before this assertion');
    await b.click();await p.locator('.ki-station-exp').waitFor({state:'visible'});await noOverflow(p,kind);
    if(kind==='observation'){await setSlider(p,'height',100);assert.match(await p.locator('[data-kse=result]').innerText(),/10\.1°/);await setSlider(p,'height',600);assert.match(await p.locator('[data-kse=result]').innerText(),/23\.9°/);await setSlider(p,'minute',45);assert.match(await p.locator('[data-kse=result]').innerText(),/夜/)}
    else{await setSlider(p,'elapsed',0.3);assert.match(await p.locator('[data-kse=result]').innerText(),/0\.441 m.*0\.000 m/)}
    await p.locator('[data-kse=reset]').click();r.roomChecks.push({kind,reset:await p.locator('[data-kse=result]').innerText()});
    // Close via candidate public UI; assert focus and scene persist.
    const exitExperiment=p.getByRole('button',{name:/關閉實驗|返回艙內/});assert.ok(await exitExperiment.isVisible(),'experiment return control missing');await exitExperiment.click();await p.locator('.ki-station-exp').waitFor({state:'hidden'});
  }
  await p.getByRole('button',{name:'回到停靠畫面',exact:true}).click();await stationRoot(p).waitFor({state:'hidden'});await waitState(p,'docked');
  await p.locator('#flight-go').click();await waitState(p,'window');await p.locator('#flight-moon').waitFor({state:'visible'});await noOverflow(p,'window');
  // Moon selectors verified only after exact integrated candidate; don't mark pass from load.
  await p.locator('#flight-moon').click();await p.getByText(/月球|登月/).first().waitFor({state:'visible',timeout:90000});
  r.integratedPending='moon return controls and full route moves still require fixed candidate selectors';
  r.status='PARTIAL';
 } catch(e){r.error=String(e);r.status='FAIL';try{await p.screenshot({path:'station-qa-'+viewport.width+'-failure.png'})}catch{}}
 finally{r.faults=faults;r.requestCount=requests.length;reports.push(r);await ctx.close()}
}
await browser.close();
console.log(JSON.stringify(reports,null,2));
process.exitCode=reports.some(r=>r.status!=='PASS')?1:0;
