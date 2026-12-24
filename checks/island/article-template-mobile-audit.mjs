import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {chromium} from 'playwright';
const base='https://huangchiwei05180518-arch.github.io/learning-lab-explore/';
const rows=[
{p:'ecosystem-freshwater-story.html',sha:'24d4de91244f05c989c664320dd3035019e78f92',term:'habitat-1',first:'#page=concept-1',sources:'#page=sources'},
{p:'human-circulation.html',sha:'5b0b3f8ab38956536ba1d8dda2d4630dcdc9e71c',term:'heart-valves-1',first:'#two-pumps',sources:'#sources'},
{p:'quantum-double-slit.html',sha:'88d44fb5f16bb48fadf63591dd5f2c326a8cdb87',term:'double-slit-distribution',first:'#compare',sources:'#sources'}];
const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,locale:'zh-TW'});const p=await ctx.newPage();p.setDefaultTimeout(16000);
await fs.mkdir('qa-out',{recursive:true});const out=[];
const screenshot=async(name,s)=>p.screenshot({path:'qa-out/'+name+'-'+s+'.png'});
const viewport=()=>p.evaluate(()=>({w:document.documentElement.clientWidth,scrollW:document.documentElement.scrollWidth,y:window.scrollY,fonts:[...document.fonts].map(f=>[f.family,f.status])}));
const bounds=async l=>{await l.scrollIntoViewIfNeeded();return l.evaluate(e=>{const a=e.getBoundingClientRect(),s=getComputedStyle(e);return {left:a.left,right:a.right,w:a.width,h:a.height,font:s.fontSize,visible:a.width>0&&a.height>0,overflow:Math.max(0,e.scrollWidth-e.clientWidth)};});};
try{
for(const r of rows){let name=r.p.replace('.html',''),url=base+r.p,raw=await fetch(url+'?templatecheck=b13a1efc');assert(raw.ok);let bytes=Buffer.from(await raw.arrayBuffer()),sha=crypto.createHash('sha1').update('blob '+bytes.length+String.fromCharCode(0)).update(bytes).digest('hex');assert.equal(sha,r.sha);await p.goto(url,{waitUntil:'domcontentloaded'});
let x={page:r.p,sha,opening:await p.locator('h1').innerText(),headings:await p.locator('h1,h2,h3').allTextContents(),initial:await viewport()};
x.titleBounds=await bounds(p.locator('h1'));x.openingText=await p.locator('h1').evaluate(e=>e.parentElement.innerText.slice(0,1300));x.bodyLabels=await p.locator('body').evaluate(e=>({difficulty:[...e.querySelectorAll('span,p,li,small,h2,h3')].map(k=>k.innerText.trim()).filter(t=>t.length<150&&/難度|先備/.test(t)),explicitConclusion:[...e.querySelectorAll('h2,h3,strong,summary')].map(k=>k.innerText.trim()).filter(t=>/白話結論|結論|一句話|重點回顧/.test(t))}));
x.termCount=await p.locator('[data-term-anchor]').count();await screenshot(name,'opening');
const toc=p.locator('#article-toc'),sum=toc.locator(':scope>summary');await sum.scrollIntoViewIfNeeded();if(!(await toc.evaluate(e=>e.open)))await sum.click();x.tocText=await toc.locator('nav a').allTextContents();x.tocBounds=await bounds(toc);await screenshot(name,'toc');
await toc.locator('nav a[href="'+r.first+'"]').click();const first=p.locator('[id="'+r.first.slice(1)+'"]');await first.waitFor({state:'visible'});x.firstSection={heading:await first.locator('h2').first().innerText(),excerpt:(await first.innerText()).slice(0,420),bounds:await bounds(first.locator('h2').first())};
const term=p.locator('[data-term-anchor="'+r.term+'"]');await term.click();const dlg=p.locator('dialog.article-term-dialog[open]');await dlg.waitFor();let heading=await dlg.locator('h2').innerText();let rect=await dlg.evaluate(e=>{let r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height,scrollW:e.scrollWidth,clientW:e.clientWidth,scrollH:e.scrollHeight,clientH:e.clientHeight};});x.term={heading,rect};await screenshot(name,'term');await dlg.getByRole('button',{name:'關閉知識卡'}).click();await p.waitForFunction(t=>document.activeElement?.dataset.termAnchor===t,r.term);x.term.focus=r.term;
await toc.locator(':scope>summary').scrollIntoViewIfNeeded();if(!(await toc.evaluate(e=>e.open)))await sum.click();await toc.locator('nav a[href="'+r.sources+'"]').click();const section=p.locator('[id="'+r.sources.slice(1)+'"]');await section.waitFor({state:'visible'});const sources=section.locator('[data-article-sources]');if(!(await sources.evaluate(e=>e.open)))await sources.locator(':scope>summary').click();x.sources={heading:await sources.locator(':scope>summary').innerText(),links:await sources.locator('a').evaluateAll(a=>a.map(e=>({name:e.innerText,href:e.getAttribute('href')}))),bounds:await bounds(sources)};await screenshot(name,'sources');x.final=await viewport();out.push(x);console.log(JSON.stringify(x));}
}finally{await fs.writeFile('qa-out/results.json',JSON.stringify(out,null,2));await b.close();}
