import { chromium } from 'playwright';import fs from 'node:fs';
const base='http://127.0.0.1:8000/learning-lab-explore/';
const browser=await chromium.launch({headless:true,executablePath:'/usr/bin/google-chrome',args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const out={fixed:'c3e6cd1163b319cb98747e941393e36416cd4087',search:null,routes:[],targeted:[]};
fs.mkdirSync('/tmp/c4-inventory',{recursive:true});
const source=fs.readFileSync('unified-search-data.js','utf8');
const rows=JSON.parse(source.match(/const unifiedSearchItems=(\[.*\]);/s)[1]);
const sourceById=new Map(rows.map(x=>[x.type+':'+x.id,x]));
const searchCtx=await browser.newContext({viewport:{width:1363,height:936}}),sp=await searchCtx.newPage();
await sp.goto(base+'articles.html?shown=999',{waitUntil:'domcontentloaded'});
await sp.locator('#items > li[data-key]').first().waitFor({state:'visible'});
out.search=await sp.evaluate(async()=>{
 const cards=[...document.querySelectorAll('#items > li[data-key]')],result=[];
 for(const card of cards){
   const img=card.querySelector('.art img'),href=card.querySelector('h3 a')?.href||null;
   if(!img){result.push({key:card.dataset.key,href,state:'missing-preview-dom'});continue;}
   img.scrollIntoView({block:'center'});
   if(!img.complete)await new Promise(r=>{let timer=setTimeout(r,3500);const done=()=>{clearTimeout(timer);r()};img.addEventListener('load',done,{once:true});img.addEventListener('error',done,{once:true});});
   await new Promise(r=>setTimeout(r,35));
   result.push({key:card.dataset.key,href,src:img.getAttribute('src'),current:img.currentSrc,natural:[img.naturalWidth,img.naturalHeight],state:img.complete?(img.naturalWidth>0?'loaded':'error'):'pending',alt:img.alt,fallback:card.querySelector('.preview-unavailable')?.textContent||''});
 }
 return {visibleRecords:cards.length,uniqueKeys:new Set(cards.map(c=>c.dataset.key)).size,countText:document.querySelector('#count')?.textContent,result};
});
await searchCtx.close();
fs.writeFileSync('/tmp/c4-inventory/search.json',JSON.stringify(out.search,null,2));
const routes=rows.filter(x=>['article','experiment'].includes(x.type)).map(x=>({id:x.id,type:x.type,href:x.href}));
routes.push({id:'studySolar',type:'experiment-synthetic',href:'knowledge-city.html?exhibit=studySolar'});
for(const row of routes){
  const ctx=await browser.newContext({viewport:{width:1363,height:936}}),p=await ctx.newPage();
  const record={...row,slots:[]};let errors=[];p.on('pageerror',e=>errors.push(e.message));
  try{
    const resp=await p.goto(new URL(row.href,base).href,{waitUntil:'domcontentloaded',timeout:15000});
    record.http=resp?.status();await p.locator('main').first().waitFor({state:'attached',timeout:7000});
    try{await p.waitForLoadState('networkidle',{timeout:3500})}catch{}
    record.slots=await p.evaluate(async()=>{
      const imgs=[...document.querySelectorAll('main img')], result=[];
      const isShown=e=>!!e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none';
      for(let i=0;i<imgs.length;i++){
       const e=imgs[i],shown=isShown(e),s={position:i+1,id:e.id||null,src:e.getAttribute('src'),alt:e.alt,shown};
       if(!shown){s.state='hidden/deferred';result.push(s);continue;}
       if(!e.getAttribute('src')&&!e.getAttribute('srcset')){s.state='missing-src';result.push(s);continue;}
       e.scrollIntoView({block:'center'});
       if(!e.complete)await new Promise(r=>{let timer=setTimeout(r,2500);const done=()=>{clearTimeout(timer);r()};e.addEventListener('load',done,{once:true});e.addEventListener('error',done,{once:true});});
       await new Promise(r=>setTimeout(r,25));
       s.current=e.currentSrc;s.natural=[e.naturalWidth,e.naturalHeight];s.state=e.complete?(e.naturalWidth>0?'loaded':'error'):'pending';result.push(s);
      }return result;
    });
    record.mainImgCount=record.slots.length;
  }catch(e){record.error=String(e);}
  record.pageErrors=errors;out.routes.push(record);await ctx.close();
  fs.writeFileSync('/tmp/c4-inventory/routes.json',JSON.stringify(out.routes,null,2));
}
const targets=[
 ['article','human-circulation.html','紅血球','assets/human/red-blood-cells.webp'],
 ['experiment','qiaotou-sugar-press','甘蔗','assets/qiaotou-sugar-press.webp'],
 ['concept','math-probability-density','機率密度','assets/concept-diagrams/math-probability-density.svg']
];
for(const width of [1363,390,320])for(const [type,id,q,src] of targets)for(const mode of ['load','error']){
 const ctx=await browser.newContext({viewport:{width,height:width<400?844:936},hasTouch:width<400,isMobile:width<400}),p=await ctx.newPage();
 const r={width,type,id,q,src,mode};let release,seen=false;const gate=new Promise(a=>release=a);
 await p.route('**/'+src,async route=>{if(!seen){seen=true;await gate;}return mode==='error'?route.abort('failed'):route.continue()});
 try{
  await p.goto(base+'articles.html?content='+type+'&q='+encodeURIComponent(q),{waitUntil:'domcontentloaded'});
  const card=p.locator('[data-key="'+type+':'+id+'"]');await card.waitFor({state:'visible',timeout:15000});
  const img=card.locator('.art img');await img.scrollIntoViewIfNeeded();await p.waitForFunction(()=>document.fonts.status==='loaded');
  for(let i=0;!seen&&i<30;i++)await p.waitForTimeout(100);if(!seen)throw Error('source request not reached');
  await p.waitForTimeout(400);
  const read=()=>card.evaluate(e=>{const box=x=>{const r=x.getBoundingClientRect();return[r.x,r.y+scrollY,r.width,r.height]};const im=e.querySelector('.art img');return {card:box(e),art:box(e.querySelector('.art')),title:box(e.querySelector('h3 a')),copy:box(e.querySelector('.copy')),src:im.getAttribute('src'),complete:im.complete,natural:im.naturalWidth,alt:im.alt,fallback:e.querySelector('.art')?.innerText.trim(),css:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}});
  r.before=await read();release();
  await p.waitForFunction(k=>document.querySelector('[data-key="'+k+'"] .art img')?.complete,type+':'+id,{timeout:10000});
  await p.waitForTimeout(250);r.after=await read();
  r.maxShift=Math.max(...['card','art','title','copy'].flatMap(k=>r.after[k].map((v,i)=>Math.abs(v-r.before[k][i]))));
  r.noOverflow=r.after.scroll<=r.after.css+1;
  r.expected=mode==='load'?r.after.natural>0:r.after.natural===0;
  r.url=p.url();
  await card.screenshot({path:'/tmp/c4-inventory/'+width+'-'+id+'-'+mode+'.png'});
 }catch(e){r.error=String(e);release();}
 out.targeted.push(r);await ctx.close();
 fs.writeFileSync('/tmp/c4-inventory/targeted.json',JSON.stringify(out.targeted,null,2));
}
await browser.close();
console.log(JSON.stringify({search:{count:out.search?.visibleRecords,unique:out.search?.uniqueKeys,states:out.search?.result.reduce((a,r)=>(a[r.state]=(a[r.state]||0)+1,a),{})},routes:out.routes.map(r=>({id:r.id,type:r.type,count:r.mainImgCount,error:r.error,states:r.slots.reduce((a,x)=>(a[x.state]=(a[x.state]||0)+1,a),{})})),targeted:out.targeted.map(r=>({width:r.width,id:r.id,mode:r.mode,shift:r.maxShift,expected:r.expected,overflow:r.noOverflow,fallback:r.after?.fallback,alt:r.after?.alt,error:r.error}))},null,2));
