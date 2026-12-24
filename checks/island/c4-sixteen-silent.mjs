import {chromium} from 'playwright';import fs from 'node:fs';
const width=Number(process.env.WIDTH),base='http://127.0.0.1:8000/learning-lab-explore/articles.html';
const cases=[["article","moon-research.html","月球研究","assets/search-thumbs/earth-moon-article.webp","moon-research.html"],["article","pesticide.html","農藥","assets/search-thumbs/pesticide-garden.webp","pesticide.html"],["scene","ecosystem-coast","岩岸潮間帶","assets/shore-v148-rock-460.webp","ecosystem-coast.html"],["scene","mountain-band-fir","冷杉林帶","assets/catalog-covers/fir-cones.webp","ecosystem-mountain-band.html"],["card","deep-sea-anglerfish","深海鮟鱇魚","assets/eco-anglerfish.webp","articles.html"],["concept","bioelectrical-impedance","生物電阻抗","assets/card-diagrams/bioelectrical-impedance.svg","articles.html"],["concept","quantum-interference","量子干涉","assets/concept-diagrams/quantum-interference.svg","quantum.html"],["concept","quantum-amplitude","機率振幅","assets/concept-diagrams/quantum-amplitude.svg","quantum.html"],["concept","quantum-phase","相位","assets/concept-diagrams/quantum-phase.svg","quantum.html"],["experiment","city-observatory-sky","望遠鏡","assets/city-observatory-sky.webp","knowledge-city.html"],["article","ecosystem-estuary-story.html","紅樹林","assets/search-thumbs/eco-estuary.webp","ecosystem-estuary-story.html"],["article","moon.html","月面灰斑","assets/search-thumbs/card-lunar-mare.webp","moon.html"],["article","ecosystem-alpine-story.html","箭竹","assets/search-thumbs/eco-alpine.webp","ecosystem-alpine-story.html"],["scene","ecosystem-broadleaf","闊葉林","assets/search-thumbs/broadleaf-ai-forest-preview.webp","ecosystem-broadleaf.html"],["scene","ecosystem-ridge","岩稜","assets/search-thumbs/ridge-scene-preview.webp","ecosystem-ridge.html"],["card","copepods","橈腳類","assets/ocean-copepod.jpg","articles.html"],["article","human-circulation.html","紅血球","assets/human/red-blood-cells.webp","human-circulation.html"],["scene","mountain-band-alpine","高山植群","assets/mountain-realistic-ai-20261117-preview.webp","ecosystem-mountain-band.html"],["concept","math-expectation-value","期望值","assets/concept-diagrams/math-expectation-value.svg","concept-expectation-value.html"],["experiment","radio","無線電","assets/search-thumbs/city-radio-model.webp","radio-experiment.html"],["card","wafer-packaging","晶片封裝","assets/card-diagrams/wafer-packaging.webp","articles.html"],["series","quantum","量子力學專題","assets/quantum-series-cover.webp","series-quantum.html"],["guide","quantum","量子實驗室","assets/catalog-covers/quantum-guide.webp","quantum.html"],["card","brown-dipper","河烏","assets/search-thumbs/freshwater-dipper-japan.webp","articles.html","assets/freshwater-dipper-japan.jpg"],["card","barnacle","藤壺","assets/search-thumbs/coast-barnacles.webp","articles.html","assets/coast-barnacles.jpg"],["card","taiwan-pond-lily","臺灣萍蓬草","assets/search-thumbs/eco-pond-lily-close.webp","articles.html","assets/eco-pond-lily-close.webp"]];const browser=await chromium.launch({headless:true,executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const out=[];fs.mkdirSync('stress-out',{recursive:true});
async function one([type,id,q,src,href,original],kind){
 const ctx=await browser.newContext({viewport:{width,height:width===1363?936:844},hasTouch:width<400,isMobile:width<400});const p=await ctx.newPage();
 let release;const gate=new Promise(r=>release=r);let seen=false,requests=0;const faults=[];p.on('pageerror',e=>faults.push(String(e)));
 await p.route('**/'+src,async route=>{requests++;if(!seen){seen=true;await gate;if(kind!=='load')return route.abort('failed');}return route.continue()});
 if(kind==='dual-error'&&original)await p.route('**/'+original,route=>route.abort('failed')); const r={width,type,id,q,src,href,kind};
 try{
   await p.goto(base+'?content='+type+'&q='+encodeURIComponent(q),{waitUntil:'domcontentloaded'});
   const card=p.locator('[data-key="'+type+':'+id+'"]');
   await card.waitFor({state:'visible',timeout:12000});await card.locator('.art img').scrollIntoViewIfNeeded();await p.waitForFunction(()=>document.fonts.status==='loaded');
   for(let i=0;!seen&&i<75;i++)await p.waitForTimeout(100);
   if(!seen)throw Error('target request not reached');await p.waitForTimeout(350);
   const read=()=>card.evaluate(e=>{const box=x=>{const z=x.getBoundingClientRect();return [z.x,z.y+scrollY,z.width,z.height]},im=e.querySelector('.art img');return {card:box(e),art:box(e.querySelector('.art')),title:box(e.querySelector('h3 a')),copy:box(e.querySelector('.copy')),src:im.getAttribute('src'),current:im.currentSrc,complete:im.complete,natural:[im.naturalWidth,im.naturalHeight],alt:im.alt,text:e.querySelector('.art').innerText,credit:e.querySelector('.photo-attribution')?.innerText||e.querySelector('.media-credit')?.innerText||'',sources:[...e.querySelectorAll('.photo-attribution a')].map(a=>a.href),css:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}});
   r.before=await read();release();await p.waitForFunction(k=>document.querySelector('[data-key="'+k+'"] .art img')?.complete,type+':'+id,{timeout:15000});await p.waitForTimeout(500);
   r.after=await read();r.delta=Math.max(...['card','art','title','copy'].flatMap(k=>r.after[k].map((x,i)=>Math.abs(x-r.before[k][i]))));
   r.noOverflow=r.after.scroll<=r.after.css+1;r.asset=kind==='load'?r.after.natural[0]>0:(r.after.natural[0]>0?'recovered':'failed');
   r.evidence=kind!=='load'?(r.after.natural[0]>0?'recovered-original':r.after.text.trim()?'visible-message':r.after.alt?'alt-text':'no-visible-message'):'loaded';r.requests=requests;
   await card.screenshot({path:'stress-out/'+width+'-'+type+'-'+id+'-'+kind+'.png'});
   const a=card.locator('h3 a'),aid=await a.getAttribute('id'),originalURL=p.url();r.link=await a.getAttribute('href');await a.click();
   const inline=type==='card'?card.locator('.inline-card-panel'):p.locator(type==='concept'?'dialog.concept-card-dialog':'dialog.lab-inline-dialog');
   // Search can be either a same-page panel or a normal destination. Record the actual one.
   await Promise.race([inline.waitFor({state:'visible',timeout:16000}),p.waitForURL(u=>u.pathname!==new URL(originalURL).pathname,{timeout:16000})]).catch(()=>{});
   if(await inline.isVisible()){
     r.entry=type==='card'?'card-panel':type==='concept'?'concept-dialog':'experiment-dialog';
     if(type==='experiment'){
       let iframe=inline.locator('iframe');await iframe.waitFor({state:'visible',timeout:12000});r.frame=await iframe.getAttribute('src');
       r.destination=new URL(r.frame).pathname.endsWith('/'+href);await inline.locator('.lab-inline-load').waitFor({state:'hidden',timeout:18000});
     }else r.destination=true;
     if(type==='card')await inline.locator('button[data-close-card]').click();else await p.keyboard.press('Escape');
     await inline.waitFor({state:'hidden',timeout:6000});
     r.back=await card.isVisible()&&(new URL(p.url()).searchParams.get('q')===q);r.focus=await p.evaluate(id=>document.activeElement?.id===id,aid);
   }else{
      r.entry='page';r.destination=(new URL(p.url()).pathname.endsWith('/'+href)||(type==='scene'&&new URL(p.url()).pathname.endsWith('/ecology-profile.html')&&new URL(p.url()).searchParams.get('scene')===id));r.url=p.url();if(r.destination){await p.goBack({waitUntil:'domcontentloaded'});await card.waitFor({state:'visible',timeout:12000});r.back=new URL(p.url()).searchParams.get('q')===q;}
   }
 }catch(e){release();r.error=String(e);}
 r.faults=faults;await ctx.close();return r;
}
for(const row of cases){
 const pair=await Promise.all((row[5]?['load','error','dual-error']:['load','error']).map(kind=>one(row,kind)));out.push(...pair);fs.writeFileSync('stress-out/results.json',JSON.stringify(out,null,2));console.log(JSON.stringify(pair.map(x=>({width:x.width,id:x.id,kind:x.kind,delta:x.delta,evidence:x.evidence,entry:x.entry,destination:x.destination,back:x.back,error:x.error}))));
}
await browser.close();