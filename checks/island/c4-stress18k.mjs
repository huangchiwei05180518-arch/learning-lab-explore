import {chromium} from 'playwright';import fs from 'node:fs';
const width=Number(process.env.WIDTH),base='http://127.0.0.1:8000/learning-lab-explore/articles.html';
const cases=[["card","vivipary","胎生苗","assets/search-thumbs/eco-kandelia-propagules.webp","articles.html"],["card","moon-phase","月相","assets/search-thumbs/card-moon-phases.webp","articles.html"],["card","marine-snow","海雪","assets/search-thumbs/card-marine-snow.webp","articles.html"],["card","atomic-clock","原子鐘","assets/search-thumbs/card-nist-f2.webp","articles.html"],["card","antenna-array","天線陣列","assets/search-thumbs/card-alma-array.webp","articles.html"],["card","treeline","林線","assets/search-thumbs/card-xueshan-treeline.webp","articles.html"],["card","coral-bleaching","珊瑚白化","assets/search-thumbs/card-coral-bleaching.webp","articles.html"],["card","tide-pool","潮池","assets/search-thumbs/eco-shore-pools.webp","articles.html"],["card","seed-cone","毬果","assets/search-thumbs/forest-fir-foliage.webp","articles.html","assets/forest-fir-foliage.jpg"],["card","black-faced-spoonbill","黑面琵鷺","assets/search-thumbs/estuary-spoonbill.webp","articles.html","assets/estuary-spoonbill.jpg"],["card","miscanthus","芒草","assets/search-thumbs/eco-evidence-miscanthus.webp","articles.html","assets/eco-evidence-miscanthus.webp"],["card","taiwan-juniper","玉山圓柏","assets/search-thumbs/eco-juniper.webp","articles.html","assets/eco-juniper.jpg"],["card","taiwan-fir","臺灣冷杉","assets/search-thumbs/eco-fir.webp","articles.html","assets/eco-fir.webp"],["card","pallas-squirrel","赤腹松鼠","assets/search-thumbs/eco-evidence-squirrel.webp","articles.html","assets/eco-evidence-squirrel.webp"],["card","formosan-macaque","臺灣獼猴","assets/search-thumbs/eco-evidence-macaque.webp","articles.html","assets/eco-evidence-macaque.webp"],["card","caddisfly-larva","石蠶蛾幼蟲","assets/search-thumbs/eco-caddis-larva-full.webp","articles.html","assets/eco-caddis-larva-full.jpg"],["card","fabric-blood-stain","布料血跡處理","assets/card-diagrams/blood-stain-fabric.svg","articles.html"],["card","bath-itch","泡澡後皮膚搔癢","assets/card-diagrams/bath-itch-timeline.svg","articles.html"]];const browser=await chromium.launch({headless:true,executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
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