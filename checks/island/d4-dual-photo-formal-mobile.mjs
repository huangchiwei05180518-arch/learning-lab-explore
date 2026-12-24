import {chromium} from 'playwright';import fs from 'node:fs/promises';import assert from 'node:assert/strict';
const w=+process.env.WIDTH,base='https://huangchiwei05180518-arch.github.io/learning-lab-explore/',rows=[{"id":"lunar-mare","topic":"universe","kind":"structure","name":"月海","label":"月球術語","aliases":"mare maria 玄武岩 熔岩平原","teaser":"滿月照片上的灰斑，是陰影還是月面地形？","description":"月海是古老熔岩冷卻後留下的大片暗色平原，不是海水。看滿月照時，先找雨海那片仍較暗的平原，再找第谷撞擊坑向外放射的亮紋。月海是月面地形；月相改變的是我們看得見的受光範圍。","article":"moon.html#observe","articleTitle":"月海與撞擊坑，長什麼樣？","reference":"https://science.nasa.gov/moon/moon-water-and-ices/","photo":{"path":"assets/card-lunar-mare.webp","alt":"滿月正面的灰白表面上分布著幾片深灰色的月海，下半部可見亮紋。","credit":"Gregory H. Revera","source":"https://commons.wikimedia.org/wiki/File:FullMoon2010.jpg","license":"https://creativecommons.org/licenses/by-sa/3.0/","licenseLabel":"CC BY-SA 3.0","photoNote":"這張滿月照片攝於 2010 年。先找月面上大片、邊緣不規則的深灰色斑塊，再和四周較亮的高地比較。這些暗斑就是古老熔岩形成的月海。"},"diagram":{"path":"assets/card-diagrams/lunar-mare.svg","alt":"圓形月面上的深色平原與撞擊坑，深色區不是水"}}];
await fs.mkdir('stress-out',{recursive:true});const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});
const results=[];
for(const row of rows){const {id,name,description,article,photo,diagram,reference}=row,anchor=id+'-1',ctx=await browser.newContext({viewport:{width:w,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,locale:'zh-TW'}),p=await ctx.newPage(),r={id,w};
const ss=(n)=>p.screenshot({path:'stress-out/'+id+'-'+n+'.png'});
const imgs=async(loc)=>loc.locator('img').evaluateAll(es=>es.map(e=>({src:e.getAttribute('src'),alt:e.alt,naturalWidth:e.naturalWidth,naturalHeight:e.naturalHeight,visible:!!e.getClientRects().length})));
const waitImage=async(loc)=>{await loc.scrollIntoViewIfNeeded();await loc.evaluate(e=>e.decode());assert(await loc.evaluate(e=>e.naturalWidth>0));};
const geom=async()=>p.evaluate(()=>({client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,inner:innerWidth}));
try{
 let response=await p.goto(base+article,{waitUntil:'domcontentloaded'});assert(response.ok());let term=p.locator('a[data-term-anchor="'+anchor+'"]:visible');await term.waitFor();await term.scrollIntoViewIfNeeded();r.originY=await term.evaluate(e=>e.getBoundingClientRect().top);
 await term.click();let dlg=p.locator('dialog.article-term-dialog[open]');await dlg.waitFor();assert.equal(await dlg.locator('h2').innerText(),name);assert((await dlg.innerText()).includes(description));
 for(let i=0;i<await dlg.locator('img').count();i++)await waitImage(dlg.locator('img').nth(i));
 r.modalImages=await imgs(dlg);r.modalFigures=await dlg.locator('figure').evaluateAll(es=>es.map(e=>({caption:e.querySelector('figcaption')?.innerText,links:[...e.querySelectorAll('figcaption a')].map(a=>[a.innerText,a.href])})));
 assert.deepEqual(r.modalImages.map(e=>[e.src,e.alt]),[[photo.path,photo.alt],[diagram.path,diagram.alt]]);
 assert(r.modalFigures[0].links.some(x=>x[0]===photo.credit&&decodeURI(x[1])===decodeURI(photo.source)));assert(r.modalFigures[0].links.some(x=>x[0]===photo.licenseLabel&&x[1]===photo.license));
 assert(r.modalFigures[1].caption.includes('原創圖解・非實拍'));assert.equal(await dlg.getByRole('link',{name:'閱讀資料來源'}).getAttribute('href'),reference);
 await dlg.locator('figure').first().scrollIntoViewIfNeeded();await ss('modal-photo');await dlg.locator('figure').last().scrollIntoViewIfNeeded();await ss('modal-diagram');
 await dlg.getByRole('button',{name:'關閉知識卡'}).click();await dlg.waitFor({state:'hidden'});await p.waitForFunction(a=>document.activeElement?.dataset.termAnchor===a,anchor);r.modalCloseFocus=await p.evaluate(()=>document.activeElement.dataset.termAnchor);
 await term.click();await dlg.waitFor();await dlg.getByRole('link',{name:'開啟完整知識卡'}).click();await p.waitForURL(/articles\.html/);
 let panel=p.locator('#inline-card-'+id);await panel.waitFor();assert.equal(new URL(p.url()).searchParams.get('card'),id);assert((await panel.innerText()).includes(description));
 let primary=panel.locator('.inline-card-media img');await waitImage(primary);r.primary=await imgs(panel.locator('.inline-card-media'));r.primaryCaption=await panel.locator('.inline-card-media').innerText();
 await panel.scrollIntoViewIfNeeded();await ss('full-primary');
 let more=panel.locator('.inline-card-extra');await more.locator('summary').click();for(let i=0;i<await more.locator('img').count();i++)await waitImage(more.locator('img').nth(i));
 r.extraImages=await imgs(more);r.extraFigures=await more.locator('figure').evaluateAll(es=>es.map(e=>({caption:e.querySelector('figcaption')?.innerText??'',links:[...e.querySelectorAll('a')].map(a=>[a.innerText,a.href])})));
 r.fullPhotoVisible=Boolean((await imgs(panel)).find(e=>e.src===photo.path&&e.visible));r.primaryAltMatches=r.primary[0]?.src===diagram.path&&r.primary[0]?.alt===diagram.alt;
 r.fullDiagramCount=(await imgs(panel)).filter(e=>e.src===diagram.path&&e.visible).length;
 r.fullPhotoCreditPresent=await panel.locator('a').evaluateAll((es,expected)=>es.some(a=>decodeURI(a.href)===decodeURI(expected)),photo.source);
 r.fullReference=await more.getByRole('link',{name:'參考資料 ↗',exact:true}).getAttribute('href');assert.equal(r.fullReference,reference);
 await more.locator('figure').first().scrollIntoViewIfNeeded();await ss('full-extra');r.fullGeom=await geom();assert(r.fullGeom.scroll<=r.fullGeom.client+1);
 let back=panel.getByRole('link',{name:'← 回到剛才的文章位置',exact:true});await back.click();await p.waitForURL(u=>u.pathname.endsWith('/'+article.split('#')[0]));await p.waitForFunction(a=>document.activeElement?.dataset.termAnchor===a,anchor);r.returnFocus=await p.evaluate(()=>document.activeElement.dataset.termAnchor);r.returnY=await p.locator('a[data-term-anchor="'+anchor+'"]:visible').evaluate(e=>e.getBoundingClientRect().top);await ss('returned');
 // Search card chooses the existing SVG preview; record what the UI exposes, without altering it.
 await p.goto(base+'articles.html?content=card&q='+encodeURIComponent(name),{waitUntil:'domcontentloaded'});let card=p.locator('#items li[data-key="card:'+id+'"]');await card.waitFor();await waitImage(card.locator('img').first());r.searchPreview=await imgs(card);r.searchCredit=await card.innerText();assert.equal(r.searchPreview[0].src,diagram.path);await card.scrollIntoViewIfNeeded();await ss('search');
 r.routePass=true;
}catch(e){r.error=String(e);r.failedURL=p.url();await ss('failure').catch(()=>{});}
results.push(r);console.log(JSON.stringify(r));await ctx.close();}
await browser.close();await fs.writeFile('stress-out/results.json',JSON.stringify(results,null,2));if(results.some(x=>!x.routePass))process.exitCode=1;