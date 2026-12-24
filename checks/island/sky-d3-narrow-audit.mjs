import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
const urls={
 live:'https://huangchiwei05180518-arch.github.io/learning-lab-explore/',
 isolated:'http://127.0.0.1:8123/learning-lab-explore/'
};
const hashes={
 'knowledge-city.html':'774063d507ad3d0f7e94f1d7f739ca9b1db4d9c4',
 'city/city.js':'2c544700b66b50307c9a534973484fa01d28bfd2',
 'city/expansion.js':'961a1f2e18492bf4b4f40c61c31f00b62ee8f2a9',
 'city/sky-study.min.js':'001bd761e1b233a260820c96b9b1e035a33b05f1',
 'city/sky-frame.js':'2aee09878976232245b53085fb25e984433641b1'
};
const refs={
 'knowledge-city.html':'?exhibit=observatory-sky&view=experiment',
 'city/city.js':'?v=island-double-slit-feedback-1',
 'city/expansion.js':'?v=island-planets-4',
 'city/sky-study.min.js':'?v=island-planets-3',
 'city/sky-frame.js':'?v=island-lift-1'
};
const blob=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
async function fingerprint(base){
 let out={};
 for(const path of Object.keys(hashes)){const rsp=await fetch(base+path+refs[path],{headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(25000)});const got=blob(Buffer.from(await rsp.arrayBuffer()));out[path]={status:rsp.status,blob:got,match:rsp.ok&&got===hashes[path]};}
 return out;
}
const reports=[];let base=urls.live,where='live';
try{const f=await fingerprint(base);reports.push({where:'live-preflight',fingerprints:f});if(Object.values(f).some(x=>!x.match))throw Error('live runtime differs from fixed audit SHA');}
catch(e){reports.push({where:'live-preflight-failed',error:String(e)});base=urls.isolated;where='isolated-fixed-927c885e';}
const fp=await fingerprint(base);assert(Object.values(fp).every(x=>x.match),JSON.stringify(fp));reports.push({where,fingerprints:fp});
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const width of [320,390]){
 const context=await browser.newContext({viewport:{width,height:width===320?720:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const p=await context.newPage(),r={where,width};const err=[];p.on('pageerror',e=>err.push(e.message));
 const checkWidths=async tag=>{const x=await p.evaluate(()=>({inner:innerWidth,client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));assert.equal(x.inner,width,tag+' real top-level');assert(x.scroll<=x.client+1,tag+' horizontal overflow '+JSON.stringify(x));return x};
 try{
  await p.goto(base+'knowledge-city.html?exhibit=observatory-sky&view=experiment',{waitUntil:'domcontentloaded',timeout:90000});
  await p.locator('#sky-moon').waitFor({state:'visible',timeout:90000});r.initial=await checkWidths('initial');
  await p.locator('#sky-site').selectOption('equator');
  const date=p.locator('#sky-date');
  if(!await date.isVisible())await p.locator('summary').filter({hasText:/調時間/}).click();
  await date.fill('2026-12-24T12:00');
  await p.locator('#sky-moon').click();
  await p.locator('#sky-next').waitFor({state:'visible',timeout:30000});
  const before=await p.locator('#city-study-controls').innerText();
  assert.match(before,/月亮在地平線下（[−-]63\.0°）/);
  assert.match(before,/找可觀月時段|找下一次可見時間/);
  r.before={time:await date.inputValue(),site:await p.locator('#sky-site').inputValue(),text:before.split('\n').filter(s=>/月亮在地平線下|找可觀月時段|找下一次可見時間/.test(s)),width:await checkWidths('before')};assert.equal(r.before.site,'equator');
  await p.locator('#sky-next').scrollIntoViewIfNeeded();await p.screenshot({path:'sky-'+width+'-before.png'});
  await p.locator('#sky-next').click();
  await p.waitForFunction(()=>document.querySelector('#sky-date')?.value==='2026-12-24T19:30');
  const after=await p.locator('#city-study-controls').innerText();
  assert.match(after,/月亮在東北方 64°，高度 8\.5°/);
  r.after={time:await date.inputValue(),site:await p.locator('#sky-site').inputValue(),text:after.split('\n').filter(s=>/月亮在東北方/.test(s)),width:await checkWidths('after')};
  assert.equal(r.after.site,r.before.site);
  await p.getByText(/月亮在東北方 64°，高度 8\.5°/).scrollIntoViewIfNeeded();await p.screenshot({path:'sky-'+width+'-after.png'});
  await p.getByRole('button',{name:'回觀月台',exact:true}).click();
  await p.waitForURL(/place=observatory/,{timeout:30000});
  await p.locator('#location').waitFor({state:'visible',timeout:30000});
  r.return={url:p.url(),location:await p.locator('#location').textContent(),width:await checkWidths('return')};assert.match(r.return.location,/觀月台/);
  r.status='PASS';r.errors=err;assert.deepEqual(err,[]);
 }catch(e){r.status='FAIL';r.error=String(e);r.errors=err;await p.screenshot({path:'sky-'+width+'-failure.png'}).catch(()=>{})}
 reports.push(r);await context.close();
}
await browser.close();
if(where==='live'){const f=await fingerprint(base);reports.push({where:'live-postflight',fingerprints:f});if(Object.values(f).some(x=>!x.match))reports.push({status:'FAIL',error:'live runtime changed during test; do not claim fixed SHA live verification'});}
console.log(JSON.stringify(reports,null,2));process.exitCode=reports.some(x=>x.status==='FAIL')?1:0;
