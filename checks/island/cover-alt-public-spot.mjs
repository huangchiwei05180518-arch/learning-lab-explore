import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import crypto from 'node:crypto';
import {chromium} from 'playwright';
const base='https://huangchiwei05180518-arch.github.io/learning-lab-explore/', w=390,root=process.env.PRODUCT||'.';
const read=async p=>fs.readFile(root+'/'+p,'utf8');
const search=vm.runInNewContext((await read('unified-search-data.js'))+'\nunifiedSearchItems');
const reader=vm.runInNewContext((await read('knowledge-card-data.js'))+'\nknowledgeCardRecords');
const old=await fs.readFile(process.env.BASELINE+'/unified-search.js','utf8'),src=await read('unified-search.js');
const begin=src.indexOf('const inlineCardCoverAlts='),end=src.indexOf('function makeInlineCard',begin);
const helper=vm.runInNewContext(src.slice(begin,end)+'\ninlineCardImageAlt');
const expect={
'forest-vegetation-belt':'森林條件受高度與地方環境共同影響',
'cupule':'闊葉與殼斗果實示意',
'habitat':'棲地的圖解（非實拍）',
'lunar-impact-crater':'撞擊坑的圖解（非實拍）',
'kentish-plover':'東方環頸鴴的圖解（非實拍）'};
const ids=Object.keys(expect),controls=['bamboo','roots','moon-phase','wafer-loading','forest-type','lunar-mare','intertidal-zone','stolon'];
const oldFn='(diagramFirst?r.diagram:r.photo??r.diagram)?.alt||item.name';
assert(old.includes(oldFn));assert.equal(src.slice(0,begin).replace(/\/\/ These five published search illustrations intentionally differ from the card's media\.\n$/,''),old.slice(0,old.indexOf('function makeInlineCard')));
assert.equal(src.slice(end).replace('inlineCardImageAlt(item,r,diagramFirst)',oldFn),old.slice(old.indexOf('function makeInlineCard')));
const records=new Map(reader.map(x=>[x.id,x])),items=new Map(search.filter(x=>x.type==='card').map(x=>[x.id,x]));
const first=(i,r)=>['lunar-mare','intertidal-zone','stolon'].includes(i.id)&&r.photo&&r.diagram&&i.src===r.diagram.path;
const oldAlt=(i,r,f)=>(f?r.diagram:r.photo??r.diagram)?.alt||i.name;
let exact={};for(const [path,want] of [['unified-search.js','15cf9bff331b7ae4fea97b18088f74e06f410043'],['unified-search.js?v=card-cover-alt-1','15cf9bff331b7ae4fea97b18088f74e06f410043'],['articles.html','09556035aa229c26161667f96e491120a4ad3be9']]){const u=new URL(path,base);u.searchParams.set('verify','5d711e5b');let res=await fetch(u);assert.equal(res.status,200);let bytes=Buffer.from(await res.arrayBuffer()),sha=crypto.createHash('sha1').update('blob '+bytes.length+String.fromCharCode(0)).update(bytes).digest('hex');assert.equal(sha,want);exact[path]=sha;}
let results={width:w,exact,static:{total:0,target:0,unchanged:0,negative:0},normal:[],fallback:[],term:[]};
for(const i of items.values()){let r=records.get(i.id);if(!i.src||!r)continue;let f=first(i,r),o=oldAlt(i,r,f);assert.equal(helper(i,r,f),expect[i.id]??o);results.static.total++;if(expect[i.id]){results.static.target++;assert.notEqual(o,expect[i.id]);for(const x of [{...i,id:'other'},{...i,src:'other'},{...i,type:'article'},{...i,thumb:'other'}]){assert.equal(helper(x,r,f),oldAlt(x,r,f));results.static.negative++;}}else results.static.unchanged++;}
assert.deepEqual(results.static,{total:118,target:5,unchanged:113,negative:20});
await fs.mkdir('qa-out',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});
const context=await browser.newContext({viewport:{width:w,height:844},deviceScaleFactor:1,isMobile:w<600,hasTouch:w<600,locale:'zh-TW'});
const p=await context.newPage();p.setDefaultTimeout(15000);
const image=async(l)=>{await l.scrollIntoViewIfNeeded();await l.evaluate(e=>e.decode());return l.evaluate(e=>({src:e.getAttribute('src'),alt:e.getAttribute('alt'),w:e.naturalWidth}));};
const overflow=()=>p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
const shot=async n=>p.screenshot({path:'qa-out/'+n+'.png'});
const query=async i=>{await p.goto(base+'articles.html?content=card&q='+encodeURIComponent(i.name));const card=p.locator('#items li[data-key="card:'+i.id+'"]');await card.waitFor();return card;};
const credit=async(l,r)=>{const links=await l.locator('a').evaluateAll(es=>es.map(a=>[a.getAttribute('href'),a.innerText]));assert(links.some(([url,t])=>decodeURI(url)===decodeURI(r.photo.source)&&t.includes(r.photo.credit)));assert(links.some(([url])=>decodeURI(url)===decodeURI(r.photo.license)));};
try{
for(const id of ['habitat','roots','lunar-mare']){
 const i=items.get(id),r=records.get(id),card=await query(i),pic=await image(card.locator('img').first());assert.equal(pic.alt,'');
 await card.locator('#found-card-'+id).click();const panel=p.locator('#inline-card-'+id);await panel.waitFor();let im=await image(panel.locator('.inline-card-media img')),want=expect[id]??oldAlt(i,r,first(i,r));assert.equal(im.alt,want);assert.equal(im.src,i.thumb||i.src);assert(im.w>0);
 if(expect[id])assert.equal(await panel.locator('.inline-card-media .preview-type').innerText(),'圖解');
 if(r.photo&&first(i,r)){const d=panel.locator('.inline-card-extra');await d.locator(':scope>summary').click();let original=await image(d.locator('img[src="'+r.photo.path+'"]'));assert.equal(original.alt,r.photo.alt);await credit(d,r);}
 else if(r.photo&&i.src===r.photo.path)await credit(panel.locator('.inline-card-media'),r);
 assert((await overflow())<=1);await shot(id+'-normal');await panel.locator('[data-close-card]').click();assert.equal(await p.evaluate(()=>document.activeElement.id),'found-card-'+id);
 results.normal.push({id,pic,im});
}
for(const id of ['habitat']){const i=items.get(id);let intercept=async route=>route.abort();await p.route('**/'+i.src,intercept);const card=await query(i);await card.locator('.preview-unavailable').waitFor();assert((await card.locator('.preview-unavailable').innerText()).includes('仍可查看知識卡'));await shot(id+'-fallback');
 await card.locator('#found-card-'+id).click();let panel=p.locator('#inline-card-'+id);await panel.waitFor();assert.equal(await panel.locator('.inline-card-media img').getAttribute('alt'),expect[id]);await panel.locator('[data-close-card]').click();assert.equal(await p.evaluate(()=>document.activeElement.id),'found-card-'+id);await p.unroute('**/'+i.src,intercept);results.fallback.push(id);}
for(const [id,anchor] of [['habitat','habitat-1']]){
 const i=items.get(id),r=records.get(id),card=await query(i);await card.locator('#found-card-'+id).click();let panel=p.locator('#inline-card-'+id);await panel.locator('.inline-card-article').click();let term=p.locator('[data-term-anchor="'+anchor+'"]');await term.waitFor({state:'attached'});let d=term.locator('xpath=ancestor::details[1]');if(await d.count()&&!(await d.evaluate(e=>e.open)))await d.locator(':scope>summary').click();
 await term.click();let dlg=p.locator('dialog.article-term-dialog[open]');await dlg.waitFor();const m=r.photo??r.diagram;let orig=await image(dlg.locator('img[src="'+m.path+'"]'));assert.equal(orig.alt,m.alt);if(r.photo)await credit(dlg,r);await shot(id+'-term');await dlg.getByRole('button',{name:'關閉知識卡'}).click();await p.waitForFunction(a=>document.activeElement?.dataset.termAnchor===a,anchor);
 await term.click();await dlg.waitFor();await dlg.getByRole('link',{name:'開啟完整知識卡'}).click();await p.waitForURL(/articles\.html/);panel=p.locator('#inline-card-'+id);await panel.getByRole('link',{name:'← 回到剛才的文章位置',exact:true}).click();await p.waitForFunction(a=>document.activeElement?.dataset.termAnchor===a,anchor);results.term.push({id,orig,focus:anchor});
}
console.log('PASS',JSON.stringify(results));}catch(e){await shot('failure');results.failure=String(e);console.log('FAIL',JSON.stringify(results));throw e;}finally{await fs.writeFile('qa-out/results.json',JSON.stringify(results,null,2));await browser.close();}