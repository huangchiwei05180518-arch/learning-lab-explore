import { chromium } from 'playwright';import fs from 'node:fs';
const targets=[{"href":"ecosystem-alpine-story.html","positions":[{"position":2,"src":"assets/eco-fir.webp"}]},{"href":"ecosystem-forest-story.html","positions":[{"position":3,"src":"assets/forest-quercus-glauca-preview.webp"},{"position":4,"src":"assets/eco-forest.webp"},{"position":5,"src":"assets/eco-fir.webp"},{"position":6,"src":"assets/eco-oak.jpg"},{"position":7,"src":"assets/forest-quercus-glauca.jpg"},{"position":8,"src":"assets/eco-forest-bird.webp"},{"position":10,"src":"assets/eco-evidence-cypress.webp"},{"position":15,"src":"assets/eco-fir.webp"}]},{"href":"ecosystem-freshwater-story.html","positions":[{"position":8,"src":"assets/lake-cattail.jpg"},{"position":9,"src":"assets/eco-lake.webp"},{"position":10,"src":"assets/lake-duck.jpg"},{"position":11,"src":"assets/lake-dragonfly.jpg"},{"position":12,"src":"assets/eco-evidence-nymph.webp"}]},{"href":"ecosystem-estuary-story.html","positions":[{"position":6,"src":"assets/eco-avicennia-roots.webp"},{"position":7,"src":"assets/eco-kandelia-propagules.webp"},{"position":9,"src":"assets/estuary-spoonbill.jpg"}]},{"href":"ecosystem-lake-waterline.html","positions":[{"position":2,"src":"assets/eco-evidence-quillwort.webp"},{"position":3,"src":"assets/lake-cattail.jpg"}]},{"href":"ecosystem-estuary-shorebirds.html","positions":[{"position":2,"src":"assets/eco-little-egret.webp"},{"position":3,"src":"assets/estuary-spoonbill.jpg"}]},{"href":"ecosystem-pond-birds.html","positions":[{"position":3,"src":"assets/lake-duck.jpg"},{"position":4,"src":"assets/eco-pond-lily-close.webp"}]},{"href":"ecosystem-dune-story.html","positions":[{"position":5,"src":"assets/eco-evidence-miscanthus.webp"},{"position":7,"src":"assets/dune-antlion-larva-880.webp"}]},{"href":"ecosystem-coast-story.html","positions":[{"position":2,"src":"assets/coast-barnacles.jpg"}]},{"href":"moon.html","positions":[{"position":8,"src":"assets/apollo-flag.jpg"}]}];const base='http://127.0.0.1:8000/learning-lab-explore/';
const b=await chromium.launch({headless:true,executablePath:'/usr/bin/google-chrome'});const results=[];fs.mkdirSync('/tmp/c4-pending',{recursive:true});
for(const row of targets){
 const ctx=await b.newContext({viewport:{width:1363,height:936}}),p=await ctx.newPage();const faults=[];p.on('pageerror',e=>faults.push(e.message));
 await p.goto(base+row.href,{waitUntil:'domcontentloaded'});try{await p.waitForLoadState('networkidle',{timeout:5000})}catch{}
 for(const t of row.positions){
  const r={route:row.href,...t};
  try{
   const im=p.locator('main img').nth(t.position-1);
   if(await im.getAttribute('src')!==t.src)throw Error('slot changed from inventory');
   const old=await im.evaluate(e=>{let closed=[];for(let n=e.parentElement;n;n=n.parentElement)if(n.tagName==='DETAILS'&&!n.open)closed.push(n.querySelector(':scope > summary')?.textContent.trim());const r=e.getBoundingClientRect();return {closed,complete:e.complete,natural:e.naturalWidth,rect:[r.width,r.height],loading:e.loading}});
   r.before=old;
   // Actuate the actual summary controls from outermost to innermost.
   if(old.closed.length)await im.evaluate(e=>{let ancestors=[];for(let n=e.parentElement;n;n=n.parentElement)if(n.tagName==='DETAILS'&&!n.open)ancestors.push(n);for(const n of ancestors.reverse())n.querySelector(':scope > summary')?.click()});
   await im.scrollIntoViewIfNeeded({timeout:5000});
   await im.evaluate(async e=>{if(!e.complete)await new Promise(r=>{let timer=setTimeout(r,5000);const done=()=>{clearTimeout(timer);r()};e.addEventListener('load',done,{once:true});e.addEventListener('error',done,{once:true})})});
   await p.waitForTimeout(100);
   r.after=await im.evaluate(e=>{let closed=[];for(let n=e.parentElement;n;n=n.parentElement)if(n.tagName==='DETAILS'&&!n.open)closed.push(n.querySelector(':scope > summary')?.textContent.trim());const b=e.getBoundingClientRect();return {closed,complete:e.complete,natural:[e.naturalWidth,e.naturalHeight],source:e.currentSrc,rect:[b.width,b.height]}});
   r.class=r.after.complete&&r.after.natural[0]>0?(old.closed.length?'deferred-open-loaded':'delayed-scroll-loaded'):r.after.complete?'error':'pending';
   if(r.class==='error'||r.class==='pending')await p.screenshot({path:'/tmp/c4-pending/'+row.href+'-'+t.position+'.png'});
  }catch(e){r.error=String(e);r.class='test-blocked';}
  results.push(r);
 }
 await ctx.close();fs.writeFileSync('/tmp/c4-pending/results.json',JSON.stringify(results,null,2));
}
await b.close();console.log(JSON.stringify(results,null,2));
