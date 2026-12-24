// C4 source-only baseline harness: no runtime changes or deployment.
import { chromium } from 'playwright';
import fs from 'node:fs';
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
const base=process.env.QA_URL||'http://127.0.0.1:8000/learning-lab-explore/articles.html';
const cases=[
 ['city-museum-ribbon','迴帶','city/ribbon.webp','ribbon-experiment.html'],
 ['city-museum-shadow','皮影小試驗','assets/city-museum-shadow.webp','shadow-experiment.html'],
 ['city-wafer-line','晶圓館','city/wafer-hall.svg','wafer-experiment.html']
];
const dir=process.env.QA_OUT||'c4-artifacts'; const out=[];fs.mkdirSync(dir,{recursive:true});
for(const width of [1363,390,320]){
 for(const [id,q,src,href] of cases){
  for(const kind of ['load','error']){
   const ctx=await b.newContext({viewport:{width,height:width===1363?936:844},isMobile:width<400,hasTouch:width<400,locale:'zh-TW'});
   const p=await ctx.newPage();let release;const gate=new Promise(r=>release=r);let seen=false, fault=[];
   p.on('pageerror',err=>fault.push(err.message));
   await p.route('**/'+src,async route=>{if(route.request().frame()!==p.mainFrame())return route.continue();if(!seen){seen=true;await gate;}if(kind==='error')return route.abort('failed');return route.continue()});
   const r={width,id,kind};
   try{
    const url=base+'?content=experiment&q='+encodeURIComponent(q);
    await p.goto(url,{waitUntil:'domcontentloaded'});const card=p.locator('[data-key="experiment:'+id+'"]');
    await card.waitFor({state:'visible',timeout:20000});
    const img=card.locator('.art img');await img.scrollIntoViewIfNeeded();
    await p.waitForFunction(() => document.fonts.status === 'loaded');
    for(let i=0;!seen&&i<50;i++)await p.waitForTimeout(100);
    if(!seen)throw Error('target request not reached');
    await p.waitForTimeout(500);
    const read=()=>card.evaluate(e=>{const box=x=>{const t=x.getBoundingClientRect();return [t.x,t.y+scrollY,t.width,t.height]};const im=e.querySelector('.art img');return {card:box(e),art:box(e.querySelector('.art')),title:box(e.querySelector('h3 a')),copy:box(e.querySelector('.copy')),source:im.getAttribute('src'),complete:im.complete,natural:im.naturalWidth,css:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}});
    r.before=await read();const fallback=card.locator('.preview-unavailable');r.pendingFallback=await fallback.isVisible();release();
    await p.waitForFunction(id=>document.querySelector('[data-key="experiment:'+id+'"] .art img')?.complete,id,{timeout:15000});await p.waitForTimeout(250);
    r.after=await read();
    r.delta=Math.max(...['card','art','title','copy'].flatMap(key=>r.after[key].map((x,i)=>Math.abs(x-r.before[key][i]))));
    r.expected=kind==='load'?r.after.natural>0:r.after.natural===0;
    r.noOverflow=r.after.scroll<=r.after.css+1&&r.before.scroll<=r.before.css+1;r.actualWidth=await p.evaluate(()=>innerWidth);
    if(kind==='error')await fallback.waitFor({state:'visible',timeout:5000});
    r.messageVisible=await fallback.isVisible();r.messageText=r.messageVisible?await fallback.innerText():null;
    if(r.messageVisible){r.messageGeometry=await fallback.evaluate(e=>{const b=e.getBoundingClientRect(),a=e.closest('.art').getBoundingClientRect();return {visible:b.width>0&&b.height>0,contained:b.left>=a.left-0.5&&b.right<=a.right+0.5&&b.top>=a.top-0.5&&b.bottom<=a.bottom+0.5,wrap:e.scrollWidth<=e.clientWidth+1&&e.scrollHeight<=e.clientHeight+1,pointer:getComputedStyle(e).pointerEvents};});}
    r.messageOk=!r.pendingFallback&&(kind==='error'?r.messageVisible&&r.messageText==='預覽載入失敗，仍可開啟實驗'&&r.messageGeometry.visible&&r.messageGeometry.contained&&r.messageGeometry.wrap&&r.messageGeometry.pointer==='none':!r.messageVisible);
    await card.screenshot({path:dir+'/'+width+'-'+id+'-'+kind+'-card.png'});await card.scrollIntoViewIfNeeded();await p.screenshot({path:dir+'/'+width+'-'+id+'-'+kind+'-viewport.png'});
    {
     const anchor=card.locator('h3 a'), aid=await anchor.getAttribute('id');
     const dialog=p.locator('dialog.lab-inline-dialog'), clickOpen=async()=>{
       if(width<400)await anchor.tap();else await anchor.click();
       await dialog.waitFor({state:'visible',timeout:10000});
       const url=new URL(await dialog.locator('iframe').getAttribute('src'));
       if(!url.pathname.endsWith('/'+href)||url.searchParams.get('embed')!=='lab')throw Error('unexpected iframe '+url.href);
       await dialog.locator('.lab-inline-load').waitFor({state:'hidden',timeout:12000});
     };
     const checkReturn=async()=>{
       await dialog.waitFor({state:'hidden',timeout:5000});
       return new URL(p.url()).searchParams.get('q')===q&&await p.evaluate(id=>document.activeElement?.id===id,aid)&&await card.isVisible();
     };
     await clickOpen();await dialog.getByRole('button',{name:'關閉實驗',exact:true}).click();
     r.closeReturn=await checkReturn();
     await clickOpen();await p.keyboard.press('Escape');r.escReturn=await checkReturn();
     r.back=r.closeReturn&&r.escReturn;
    }
    await p.screenshot({path:dir+'/'+width+'-'+id+'-'+kind+'-returned.png'});
    r.status=r.delta===0&&r.expected&&r.noOverflow&&r.actualWidth===width&&r.messageOk&&r.back&&!fault.length?'PASS':'FAIL';
   }catch(e){r.error=String(e);r.status='FAIL';release();try{await p.screenshot({path:dir+'/'+width+'-'+id+'-'+kind+'-error.png'})}catch{}}
   r.fault=fault;out.push(r);console.log(JSON.stringify(r));await ctx.close();
  }
 }
}
await b.close();fs.writeFileSync(dir+'/results.json',JSON.stringify(out,null,2));if(out.some(r=>r.status!=='PASS'))process.exitCode=1;
