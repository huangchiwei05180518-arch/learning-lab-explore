import {chromium} from 'playwright';import fs from 'node:fs';
const width=Number(process.env.WIDTH),base='http://127.0.0.1:8000/learning-lab-explore/articles.html';
const cases=[["card","intertidal-zone","潮間帶","assets/card-diagrams/intertidal-zone.svg","articles.html"],["card","stolon","匍匐莖","assets/card-diagrams/stolon.svg","articles.html"],["card","magnetotail","地球磁尾","assets/card-diagrams/magnetotail.svg","articles.html"],["card","isotope","同位素","assets/card-diagrams/isotope.svg","articles.html"],["card","magnetosheath","磁鞘","assets/card-diagrams/magnetosheath.svg","articles.html"],["card","neutral-hydrogen","中性氫","assets/card-diagrams/neutral-hydrogen.svg","articles.html"],["card","wavelength","波長","assets/card-diagrams/wavelength.svg","articles.html"],["card","solar-wind","太陽風","assets/card-diagrams/solar-wind.svg","articles.html"],["card","pesticide-selectivity","選擇性","assets/card-diagrams/pesticide-selectivity.svg","articles.html"],["card","symbiotic-algae","共生藻","assets/card-diagrams/symbiotic-algae.svg","articles.html"],["card","photosynthesis","光合作用","assets/card-diagrams/photosynthesis.svg","articles.html"],["card","food-web","食物網","assets/card-diagrams/food-web.svg","articles.html"],["card","ionosphere","電離層","assets/card-diagrams/ionosphere.svg","articles.html"],["card","forest-type","林型","assets/forest-story-layers.svg","articles.html"],["card","forest-vegetation-belt","森林植群帶","assets/forest-story-conditions.svg","articles.html"],["card","cupule","殼斗","assets/forest-story-leaf-acorn.svg","articles.html"],["card","slope-aspect","坡向","assets/forest-story-monsoon.svg","articles.html"],["card","turbidity","濁度","assets/freshwater-turbidity-usgs.jpg","articles.html"],["card","organic-detritus","有機碎屑","assets/card-diagrams/organic-detritus.svg","articles.html"],["card","preharvest-interval","安全採收期","assets/card-diagrams/preharvest-interval.svg","articles.html"],["card","pesticide-mrl","農藥殘留容許量","assets/card-diagrams/pesticide-mrl.svg","articles.html"],["card","vascular-cambium","形成層","assets/card-diagrams/vascular-cambium.svg","articles.html"],["card","moonquake","月震","assets/card-diagrams/moonquake.svg","articles.html"],["card","hydrothermal-vent","海底熱泉","assets/card-diagrams/hydrothermal-vent.svg","articles.html"],["card","platelets","血小板","assets/card-diagrams/platelets.svg","articles.html"],["article","ecosystem-dune-story.html","草坡與沙丘","assets/search-thumbs/eco-grassland.webp","ecosystem-dune-story.html"],["card","taro","芋頭","assets/card-diagrams/taro-plant.svg","articles.html"],["scene","ecosystem-lake","湖泊探索","assets/search-thumbs/lake-ai-shore-preview.webp","ecosystem-lake.html"],["concept","quantum-de-broglie-wavelength","德布羅意波長","assets/concept-diagrams/quantum-de-broglie-wavelength.svg","quantum.html"],["series","quantum","量子力學專題","assets/quantum-series-cover.webp","series-quantum.html"],["card","brown-dipper","河烏","assets/search-thumbs/freshwater-dipper-japan.webp","articles.html","assets/freshwater-dipper-japan.jpg"],["card","seed-cone","毬果","assets/search-thumbs/forest-fir-foliage.webp","articles.html","assets/forest-fir-foliage.jpg"],["card","tide-pool","潮池","assets/search-thumbs/eco-shore-pools.webp","articles.html"],["card","bamboo","玉山箭竹","assets/search-thumbs/eco-bamboo.webp","articles.html"],["card","bird","金翼白眉","assets/search-thumbs/eco-alpine-bird.webp","articles.html"],["card","pesticide-fate","農藥環境流布","assets/card-diagrams/pesticide-fate.svg","articles.html"]];const browser=await chromium.launch({headless:true,executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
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