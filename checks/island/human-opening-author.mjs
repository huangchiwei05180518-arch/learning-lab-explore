import fs from 'node:fs/promises';import assert from 'node:assert/strict';import {chromium} from 'playwright';
const w=+process.env.WIDTH, old='http://127.0.0.1:8766/learning-lab-explore/', next='http://127.0.0.1:8765/learning-lab-explore/', file='human-circulation.html';
const h1text='血液為什麼要先經過肺？',short='血液先由右心送到肺，補充氧氣、釋放二氧化碳，再由左心送往全身。要分辨動脈與靜脈，重點是血液離開還是回到心臟，而不是含氧量高低。';
const rawOld=await fs.readFile('old-site/learning-lab-explore/'+file,'utf8'),rawNew=await fs.readFile('new-site/learning-lab-explore/'+file,'utf8');
const wrap=rawNew.match(/<div class="article-opening">[\s\S]*?<\/aside>\n<\/div>/)[0];
assert.equal(rawNew.replace(wrap,'<h1>'+h1text+'</h1>').replace('\n  <link rel="stylesheet" href="article-opening.css?v=1">',''),rawOld);
await fs.mkdir('qa-out',{recursive:true});
const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});
const results={w,staticReverse:true,variants:[]};
const ctx=async()=>b.newContext({viewport:{width:w,height:844},deviceScaleFactor:1,isMobile:w<600,hasTouch:w<600,locale:'zh-TW'});
async function verify(base,updated){
 const c=await ctx(),p=await c.newPage(),out={variant:updated?'new':'old',anchors:[]};p.setDefaultTimeout(18000);
 const url=base+file;
 const shot=n=>p.screenshot({path:'qa-out/'+out.variant+'-'+n+'.png'});
 const overflow=()=>p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
 const textBounds=async l=>l.evaluate(e=>{let r=e.getBoundingClientRect(),s=getComputedStyle(e);return {x:r.x,y:r.y,w:r.width,h:r.height,overflow:e.scrollWidth-e.clientWidth,font:parseFloat(s.fontSize),line:parseFloat(s.lineHeight),right:r.right,bottom:r.bottom};});
 const expect=(v,m)=>assert(v,m);
 try{
  await p.goto(url,{waitUntil:'domcontentloaded'});await p.locator('h1').waitFor();assert.equal(await p.locator('h1').count(),1);assert.equal(await p.locator('h1').innerText(),h1text);
  out.layout=await p.evaluate(()=>[...document.querySelectorAll('main section.story-section')].map(s=>({id:s.id,children:[...s.children].map(e=>e.classList.contains('article-opening')?e.querySelector('h1').outerHTML:e.tagName+':'+[...e.classList].sort().join('.')+':'+(e.id||''))})));
  out.title=await textBounds(p.locator('h1'));assert(out.title.w>0&&out.title.overflow<=1);
  if(updated){
   assert.equal(await p.locator('#start>.article-opening').count(),1);assert.equal(await p.locator('#start>.article-opening h1').innerText(),h1text);
   let meta=p.locator('.article-opening-meta'),answer=p.locator('.article-opening-answer');assert((await meta.innerText()).includes('難度：入門（編者分級）'));assert((await meta.innerText()).includes('先備：認得心臟與肺的名稱即可'));
   assert.equal(await answer.locator('p').last().innerText(),short);
   out.meta=await textBounds(meta.locator('p').first());out.answer=await textBounds(answer.locator('p').last());
   assert(out.meta.font>=14&&out.answer.font>=16&&out.answer.line/out.answer.font>=1.5&&out.meta.overflow<=1&&out.answer.overflow<=1);
   assert(out.meta.y>=out.title.bottom-1&&out.answer.y>=out.meta.bottom-1&&out.answer.right<=w&&out.answer.x>=0);
   assert.equal(await p.locator('h2').filter({hasText:'先知道答案'}).count(),0);
  }else assert.equal(await p.locator('.article-opening').count(),0);
  assert(await overflow()<=1);await shot('opening');
  const cover=p.locator('img[data-article-cover="photo"]');await cover.scrollIntoViewIfNeeded();await cover.evaluate(e=>e.decode());out.photo=await cover.evaluate(e=>({src:e.getAttribute('src'),alt:e.alt,width:e.naturalWidth}));assert.equal(out.photo.src,'assets/human/red-blood-cells.webp');assert.equal(out.photo.alt,'掃描電子顯微鏡下的紅血球，每個血球呈扁圓盤，中央較凹。');
  assert.equal(await p.locator('[data-cover-credit]').getAttribute('href'),'https://commons.wikimedia.org/wiki/File:Red_blood_cells_(2).jpg');assert.equal(await p.locator('[data-cover-license]').getAttribute('href'),'https://creativecommons.org/licenses/by-sa/3.0/');
  let trigger=p.locator('.cover-photo .pilot-zoom').first();await trigger.waitFor();await trigger.click();let zoom=p.locator('dialog.pilot-image-dialog[open]');await zoom.waitFor();let z=zoom.locator('img');assert.equal(await z.getAttribute('alt'),out.photo.alt);await shot('photo');await zoom.getByRole('button',{name:'關閉放大'}).click();await p.waitForFunction(()=>document.activeElement?.classList.contains('pilot-zoom'));
  let toc=p.locator('#article-toc');let sum=toc.locator(':scope>summary');if(!(await toc.evaluate(e=>e.open)))await sum.click();out.toc=await toc.locator('nav a').evaluateAll(es=>es.map(e=>[e.innerText,e.getAttribute('href')]));assert.equal(out.toc.length,6);
  await toc.locator('nav a[href="#two-pumps"]').click();await p.waitForFunction(()=>document.activeElement?.id==='two-pumps');
  const term=p.locator('[data-term-anchor="heart-valves-1"]');await term.click();let dlg=p.locator('dialog.article-term-dialog[open]');await dlg.waitFor();assert.equal(await dlg.locator('h2').innerText(),'心臟瓣膜');out.termImages=await dlg.locator('img').evaluateAll(es=>es.map(e=>[e.getAttribute('src'),e.alt]));await shot('term');await dlg.getByRole('button',{name:'關閉知識卡'}).click();await p.waitForFunction(()=>document.activeElement?.dataset.termAnchor==='heart-valves-1');
  await term.click();await dlg.getByRole('link',{name:'開啟完整知識卡'}).click();await p.waitForURL(/articles\.html/);await p.locator('#inline-card-heart-valves').getByRole('link',{name:'← 回到剛才的文章位置',exact:true}).click();await p.waitForFunction(()=>document.activeElement?.dataset.termAnchor==='heart-valves-1');assert.equal(new URL(p.url()).pathname,'/learning-lab-explore/'+file);out.termReturn=true;
  for(const [hash,id] of [['#start','start'],['#page=1','start'],['#two-pumps','two-pumps'],['#page=2','two-pumps'],['#lung-exchange','lung-exchange'],['#check','check']]){
    await p.goto(url+hash,{waitUntil:'domcontentloaded'});await p.waitForFunction(i=>Math.abs(document.getElementById(i).getBoundingClientRect().top)<180,id);out.anchors.push({hash,id});
  }
  await p.goto(url+'#sources',{waitUntil:'domcontentloaded'});const source=p.locator('[data-article-sources]');if(!(await source.evaluate(e=>e.open)))await source.locator(':scope>summary').click();out.sources=await source.locator('a').evaluateAll(es=>es.map(e=>[e.innerText,e.getAttribute('href')]));assert.equal(out.sources.length,3);await shot('sources');assert(await overflow()<=1);
  let intercept=route=>route.abort();await p.route('**/assets/human/red-blood-cells.webp',intercept);await p.goto(url+'?fault=1',{waitUntil:'domcontentloaded'});await p.locator('img[data-article-cover="photo"][data-unavailable]').waitFor();assert.equal(await p.locator('img[data-article-cover="photo"]').getAttribute('alt'),out.photo.alt);let retry=p.locator('.cover-photo .micrograph-retry');await retry.waitFor({state:'visible'});await shot('fault');assert(await overflow()<=1);out.fault=true;
  return out;
 }catch(e){out.error=String(e);await shot('failure');results.partial=out;throw e;}finally{await c.close();}
}
try{let a=await verify(old,false);results.variants.push(a);let z=await verify(next,true);results.variants.push(z);
 // Expected header wrapper occupies exactly the original H1 slot.
 const norm=x=>x.map(s=>({...s,children:s.children.map(e=>e.startsWith('<h1')?'H1::':e)}));
 assert.deepEqual(norm(z.layout),norm(a.layout));for(const k of ['photo','toc','sources','termImages','anchors'])assert.deepEqual(z[k],a[k]);assert.equal(z.title.y,a.title.y);assert.equal(z.title.w,a.title.w);console.log('PASS',JSON.stringify(results));
}catch(e){results.error=String(e);console.log('FAIL',JSON.stringify(results));throw e;}finally{await fs.writeFile('qa-out/results.json',JSON.stringify(results,null,2));await b.close();}
