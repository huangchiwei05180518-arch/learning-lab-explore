import {chromium} from 'playwright';import fs from 'node:fs';
const width=Number(process.env.WIDTH),base='http://127.0.0.1:8000/learning-lab-explore/articles.html';
const cases=[["article","mars.html","火星","assets/mars-viking-mosaic.jpg","mars.html"],["scene","mountain-band-alpine","高山植群","assets/mountain-realistic-ai-20261117-preview.webp","ecosystem-mountain-band.html"],["article","ecosystem-estuary-shorebirds.html","潮水漲退","assets/eco-kentish-plover.webp","ecosystem-estuary-shorebirds.html"],["card","kandelia-obovata","水筆仔","assets/eco-evidence-kandelia.webp","articles.html"],["card","diatoms","矽藻","assets/eco-proof-diatoms.webp","articles.html"],["card","red-cypress","紅檜","assets/eco-evidence-cypress.webp","articles.html"],["card","yushan-rhododendron","玉山杜鵑","assets/eco-evidence-rhodo.webp","articles.html"],["card","swinhoes-pheasant","藍腹鷴","assets/eco-forest-bird.webp","articles.html"],["card","antlion","蟻獅","assets/dune-antlion-larva-880.webp","articles.html"],["card","rhizome","地下莖","assets/card-diagrams/rhizome.svg","articles.html"],["card","barnacle-cirri","蔓足","assets/coast-barnacle-patagonia.webp","articles.html"],["experiment","electron-slits","電子雙縫","assets/quantum-guide-cover.webp","knowledge-city.html"],["card","wafer-alignment-exposure","晶圓對準與曝光","assets/card-diagrams/wafer-alignment-exposure.webp","articles.html"],["card","wafer-inspection-sorting","光學量測與電性分選","assets/card-diagrams/wafer-inspection-sorting.webp","articles.html"],["experiment","moon-phase","月相","assets/search-thumbs/city-phase-model.webp","moon-phase-experiment.html"],["scene","ecosystem-nearshore","近岸淺海","assets/search-thumbs/nearshore-realistic-cover.webp","ecosystem-nearshore.html"],["scene","ecosystem-ocean","海面到深海","assets/search-thumbs/ocean-realistic-cover.webp","ecosystem-ocean.html"],["scene","mountain-band-nan-oak","楠櫧","assets/forest-panorama-ai-v1-small.webp","ecosystem-mountain-band.html"],["card","fibrous-roots","鬚根","assets/dune-switchgrass-detail.webp","articles.html"],["card","heart-valves","心臟瓣膜","assets/human/card-valves.webp","articles.html"],["article","human-circulation.html","紅血球","assets/human/red-blood-cells.webp","human-circulation.html"],["concept","math-expectation-value","期望值","assets/concept-diagrams/math-expectation-value.svg","concept-expectation-value.html"],["experiment","radio","無線電","assets/search-thumbs/city-radio-model.webp","radio-experiment.html"],["guide","quantum","量子實驗室","assets/catalog-covers/quantum-guide.webp","quantum.html"],["series","quantum","量子力學專題","assets/quantum-series-cover.webp","series-quantum.html"],["card","little-egret","小白鷺","assets/search-thumbs/eco-little-egret.webp","articles.html","assets/eco-little-egret.webp"]];const browser=await chromium.launch({headless:true,executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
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