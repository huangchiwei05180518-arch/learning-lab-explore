// Opens a published preview as a phone and reports what works. PLAYWRIGHT is
// the folder that holds playwright-core.
//   node checks/preview/visit.mjs <preview address> <head sha> <out folder> [page.html ...]
import {createRequire} from 'node:module';
import {mkdirSync,writeFileSync,appendFileSync} from 'node:fs';
import {join} from 'node:path';

const [address,sha,out,...extra]=process.argv.slice(2),WALL='screenshot-wall.html';
const {chromium}=createRequire(join(process.env.PLAYWRIGHT||process.cwd(),'x.js'))(process.env.PLAYWRIGHT?'playwright-core':'playwright');
mkdirSync(out,{recursive:true});
const root=new URL(address),report={address,sha,width:390,checks:[],problems:[]};
const pause=ms=>new Promise(r=>setTimeout(r,ms));

// The host keeps a copy for a while, so wait for this version.
const began=Date.now();
for(;;){
  const r=await fetch(address+WALL,{cache:'no-store'}).catch(()=>null),text=r?.ok?await r.text():'';
  if(text.includes(`data-sha="${sha}"`)){report.headers=Object.fromEntries(['content-type','cache-control','server','x-robots-tag'].map(k=>[k,r.headers.get(k)]));break;}
  if(Date.now()-began>420000){report.problems.push(`預覽主機還沒換成這一版（HTTP ${r?.status??'無回應'}）`);break;}
  await pause(5000);
}
report.waited=Math.round((Date.now()-began)/1000);

const browser=await chromium.launch(process.env.PLAYWRIGHT?{channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']}:{args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'zh-TW'});
// raw.githack.com shows each browser its own notice once a day. Press the
// button a reader would press, and report that it was there.
{
  const page=await context.newPage();
  await page.goto(address+WALL,{waitUntil:'load',timeout:90000}).catch(()=>{});
  const go=page.getByRole('button',{name:'Open the page'});
  report.notice=root.hostname==='raw.githack.com'&&await go.isVisible();
  if(report.notice){
    await page.screenshot({path:join(out,'notice.png')});
    await go.tap();
    // The address does not change, so wait for the wall itself.
    await page.locator('body[data-sha]').waitFor({timeout:60000}).catch(()=>report.problems.push('按了提醒頁的按鈕仍進不去'));
  }
  await page.close();
}
async function visit(name,path,action){
  const page=await context.newPage(),bad=[];
  page.on('pageerror',e=>bad.push('程式錯誤：'+e.message));
  page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))bad.push(r.status()+' '+r.url());});
  page.on('requestfailed',r=>{if(!/ERR_ABORTED/.test(r.failure()?.errorText))bad.push('連線失敗 '+r.url());});
  page.on('request',r=>{const u=new URL(r.url());
    if(u.hostname.endsWith('.github.io')||u.origin===root.origin&&!u.pathname.startsWith(root.pathname))bad.push('離開預覽：'+r.url());});
  try{
    const r=await page.goto(address+path,{waitUntil:'load',timeout:90000});
    if(!r.ok())throw new Error('HTTP '+r.status());
    const robots=await page.locator('meta[name=robots]').first().getAttribute('content',{timeout:5000});
    if(!robots?.includes('noindex'))bad.push('沒有 noindex');
    const note=await action(page);
    await page.screenshot({path:join(out,name+'.png')});
    report.checks.push({name,url:page.url(),note});
  }catch(error){
    bad.push(error.message.split('\n')[0]);
    const seen=await page.evaluate(()=>document.title+'｜'+document.body.innerText.replace(/\s+/g,' ').slice(0,300)).catch(()=>'讀不到頁面');
    console.log(name,'stopped at',page.url(),seen);
    await page.screenshot({path:join(out,name+'.png')}).catch(()=>{});}
  report.problems.push(...[...new Set(bad)].slice(0,6).map(b=>name+'：'+b));
  await page.close();
}
await visit('island','knowledge-city.html',async page=>{
  await page.locator('#walk').tap();
  await page.waitForFunction(()=>document.querySelector('#street-load')?.hidden&&document.querySelector('#location')?.innerText,null,{timeout:120000});
  await page.waitForTimeout(1500);
  return page.locator('#location').innerText();
});
// This page only redirects, through an address written from the site root.
await visit('redirect','articles/index.html',async page=>{
  await page.waitForURL(u=>u.pathname===root.pathname+'articles.html',{timeout:30000});
  await page.waitForLoadState('load');
  return page.title();
});
for(const path of extra)await visit('page-'+path.replace(/\W+/g,'-'),path,page=>page.title());
await visit('wall',WALL,async page=>{
  const images=page.locator('img');
  for(let i=0;i<await images.count();i++){
    await images.nth(i).scrollIntoViewIfNeeded();
    await images.nth(i).evaluate(e=>e.complete?0:new Promise((done,fail)=>{e.onload=done;e.onerror=()=>fail(new Error('圖片載不到 '+e.src));}));
    if(!await images.nth(i).evaluate(e=>e.naturalWidth))throw new Error('圖片載不到');
  }
  if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))throw new Error('左右超出畫面');
  await page.evaluate(()=>scrollTo(0,0));
  await page.screenshot({path:join(out,'wall-full.png'),fullPage:true,scale:'css'});
  return `${await images.count()} 張圖，${Math.round(await page.evaluate(()=>document.documentElement.scrollHeight/innerHeight)*10)/10} 個螢幕長`;
});
await browser.close();
writeFileSync(join(out,'report.json'),JSON.stringify(report,null,1)+'\n');
console.log(JSON.stringify(report,null,1));
if(process.env.GITHUB_OUTPUT)appendFileSync(process.env.GITHUB_OUTPUT,`problems=${JSON.stringify(report.problems)}\nchecked=${JSON.stringify(report.checks.map(c=>c.note))}\n`);
if(report.problems.length)process.exitCode=1;
