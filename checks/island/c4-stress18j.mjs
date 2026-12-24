import {chromium} from 'playwright';import fs from 'node:fs';
const width=Number(process.env.WIDTH),base='http://127.0.0.1:8000/learning-lab-explore/articles.html';
const cases=[["concept","quantum-boundary-matching","邊界條件","assets/concept-diagrams/quantum-boundary-matching.svg","quantum.html"],["concept","quantum-probability-current","機率流","assets/concept-diagrams/quantum-probability-current.svg","quantum.html"],["concept","quantum-tunneling","量子穿隧","assets/concept-diagrams/quantum-tunneling.svg","quantum.html"],["concept","quantum-harmonic-oscillator","量子簡諧振子","assets/concept-diagrams/quantum-harmonic-oscillator.svg","quantum.html"],["concept","quantum-spin","自旋","assets/concept-diagrams/quantum-spin.svg","quantum.html"],["concept","quantum-stern-gerlach","史登－革拉赫實驗","assets/concept-diagrams/quantum-stern-gerlach.svg","quantum.html"],["concept","quantum-qubit","量子位元","assets/concept-diagrams/quantum-qubit.svg","quantum.html"],["concept","quantum-entanglement","量子糾纏","assets/concept-diagrams/quantum-entanglement.svg","quantum.html"],["card","giant-tubeworm","巨型管蟲","assets/search-thumbs/eco-riftia-gills.webp","articles.html","assets/eco-riftia-gills.webp"],["card","diadema-sea-urchin","刺冠海膽","assets/search-thumbs/eco-diadema-ring.webp","articles.html","assets/eco-diadema-ring.jpg"],["card","indo-pacific-sergeant","條紋豆娘魚","assets/search-thumbs/eco-indo-pacific-sergeant.webp","articles.html","assets/eco-indo-pacific-sergeant.jpg"],["card","mudskipper","彈塗魚","assets/search-thumbs/eco-evidence-mudskipper.webp","articles.html","assets/eco-evidence-mudskipper.webp"],["card","formosan-alder","臺灣赤楊","assets/search-thumbs/eco-evidence-alder.webp","articles.html","assets/eco-evidence-alder.webp"],["card","fiddler-crab","招潮蟹","assets/search-thumbs/eco-evidence-crab.webp","articles.html","assets/eco-evidence-crab.webp"],["card","ulva","石蓴","assets/search-thumbs/coast-ulva.webp","articles.html","assets/coast-ulva.jpeg"],["card","taiwan-quillwort","臺灣水韭","assets/search-thumbs/eco-evidence-quillwort.webp","articles.html","assets/eco-evidence-quillwort.webp"],["card","alpine-accentor","岩鷚","assets/search-thumbs/eco-evidence-accentor.webp","articles.html","assets/eco-evidence-accentor.webp"],["card","bird-nest-fern-antiquum","山蘇花","assets/search-thumbs/eco-evidence-fern.webp","articles.html","assets/eco-evidence-fern.webp"]];const browser=await chromium.launch({headless:true,executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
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