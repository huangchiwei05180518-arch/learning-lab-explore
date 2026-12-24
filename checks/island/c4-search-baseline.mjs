// C4 source-only baseline harness: no runtime changes or deployment.
import { chromium } from 'playwright';
import fs from 'node:fs';
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
const base=process.env.QA_URL||'http://127.0.0.1:8000/learning-lab-explore/articles.html';
const cases=[
 ['ecosystem-lake-waterline.html','夢幻湖','assets/eco-lake.webp'],
 ['ecosystem-pond-birds.html','紅冠水雞','assets/eco-pond-lily.webp'],
 ['quantum-double-slit.html','電子雙縫實驗','assets/quantum-tonomura.jpg']
];
const out=[];fs.mkdirSync('/tmp/c4-baseline',{recursive:true});
for(const width of [1363,390,320]){
 for(const [id,q,src] of cases){
  for(const kind of ['load','error']){
   const ctx=await b.newContext({viewport:{width,height:width===1363?936:844},isMobile:width<400,hasTouch:width<400});
   const p=await ctx.newPage();let release;const gate=new Promise(r=>release=r);let seen=false, fault=[];
   p.on('pageerror',err=>fault.push(err.message));
   await p.route('**/'+src,async route=>{if(!seen){seen=true;await gate;}if(kind==='error')return route.abort('failed');return route.continue()});
   const r={width,id,kind};
   try{
    const url=base+'?content=article&q='+encodeURIComponent(q);
    await p.goto(url,{waitUntil:'domcontentloaded'});const card=p.locator('[data-key="article:'+id+'"]');
    await card.waitFor({state:'visible',timeout:20000});
    const img=card.locator('.art img');await img.scrollIntoViewIfNeeded();
    await p.waitForFunction(() => document.fonts.status === 'loaded');
    for(let i=0;!seen&&i<50;i++)await p.waitForTimeout(100);
    if(!seen)throw Error('target request not reached');
    await p.waitForTimeout(500);
    const read=()=>card.evaluate(e=>{const box=x=>{const t=x.getBoundingClientRect();return [t.x,t.y+scrollY,t.width,t.height]};const im=e.querySelector('.art img');return {card:box(e),art:box(e.querySelector('.art')),title:box(e.querySelector('h3 a')),copy:box(e.querySelector('.copy')),source:im.getAttribute('src'),complete:im.complete,natural:im.naturalWidth,css:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}});
    r.before=await read(); release();
    await p.waitForFunction(id=>document.querySelector('[data-key="article:'+id+'"] .art img')?.complete,id,{timeout:15000});await p.waitForTimeout(250);
    r.after=await read();
    r.delta=Math.max(...['card','art','title','copy'].flatMap(key=>r.after[key].map((x,i)=>Math.abs(x-r.before[key][i]))));
    r.expected=kind==='load'?r.after.natural>0:r.after.natural===0;
    r.noOverflow=r.after.scroll<=r.after.css+1;
    if(kind==='load'){
     await card.locator('h3 a').click();await p.waitForURL(u=>u.pathname.endsWith('/'+id),{timeout:15000});
     await p.goBack({waitUntil:'domcontentloaded'});await card.waitFor({state:'visible',timeout:15000});
     r.back=new URL(p.url()).searchParams.get('q')===q;
    }
    await p.screenshot({path:'/tmp/c4-baseline/'+width+'-'+id+'-'+kind+'.png'});
    r.status=r.delta<=1&&r.expected&&r.noOverflow&&(kind!=='load'||r.back)?'PASS':'FAIL';
   }catch(e){r.error=String(e);r.status='FAIL';release();try{await p.screenshot({path:'/tmp/c4-baseline/'+width+'-'+id+'-'+kind+'-error.png'})}catch{}}
   r.fault=fault;out.push(r);console.log(JSON.stringify(r));await ctx.close();
  }
 }
}
await b.close();fs.writeFileSync('/tmp/c4-baseline/results.json',JSON.stringify(out,null,2));if(out.some(r=>r.status!=='PASS'))process.exitCode=1;
