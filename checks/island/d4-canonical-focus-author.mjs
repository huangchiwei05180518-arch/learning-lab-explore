import {chromium} from 'playwright';import fs from 'node:fs/promises';import assert from 'node:assert/strict';
const w=+process.env.WIDTH,b=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});await fs.mkdir('stress-out',{recursive:true});
const bases={formal:'https://huangchiwei05180518-arch.github.io/learning-lab-explore/',candidate:'http://127.0.0.1:8000/learning-lab-explore/'};
const ids=[['roots','呼吸根'],['mudskipper','彈塗魚'],['yushan-rhododendron','玉山杜鵑'],['alpine-accentor','岩鷚'],['copepods','橈腳類'],['moon-phase','月相']];
const rows=[];const context=()=>b.newContext({viewport:{width:w,height:844},isMobile:w<600,hasTouch:w<600,locale:'zh-TW'});
const focus=p=>p.evaluate(()=>({tag:document.activeElement.tagName,id:document.activeElement.id,close:document.activeElement.dataset.closeCard??null,scroll:scrollY}));
for(const [id,q] of ids){
 let values={};
 for(const [tag,base] of Object.entries(bases)){const c=await context(),p=await c.newPage();let r={tag,id,w};try{
 await p.goto(base+'articles.html?q='+encodeURIComponent(q)+'&content=card&card='+id+'#found-card-'+id,{waitUntil:'domcontentloaded'});await p.locator('#inline-card-'+id+' [data-close-card]').waitFor();
 if(tag==='candidate')await p.waitForFunction(x=>document.activeElement.dataset.closeCard===x,id,{timeout:5000});
 await p.waitForTimeout(700);r.state=await focus(p);
 r.panel=await p.locator('#inline-card-'+id+' [data-close-card]').evaluate(e=>({top:e.getBoundingClientRect().top,bottom:e.getBoundingClientRect().bottom}));
 assert(r.panel.top>=0&&r.panel.bottom<=844);assert.equal(await p.locator('#found-card-'+id).getAttribute('aria-expanded'),'true');
 if(tag==='candidate')assert.equal(r.state.close,id);else assert.equal(r.state.tag,'BODY');
 await p.screenshot({path:'stress-out/'+tag+'-'+id+'.png'});
 await p.locator('#inline-card-'+id+' [data-close-card]').press('Enter').catch(()=>p.locator('#inline-card-'+id+' [data-close-card]').click());await p.locator('#found-card-'+id).waitFor({state:'visible'});
 assert.equal((await focus(p)).id,'found-card-'+id);r.closeFocus=(await focus(p)).id;r.pass=true;
 }catch(e){r.error=String(e);await p.screenshot({path:'stress-out/'+tag+'-'+id+'-failure.png'}).catch(()=>{});}rows.push(r);values[tag]=r;await c.close();}
 if(values.formal.pass&&values.candidate.pass){let a=values.formal,z=values.candidate;let pass=Math.abs(a.state.scroll-z.state.scroll)<=1&&Math.abs(a.panel.top-z.panel.top)<=1;rows.push({id:'geometry-'+id,w,pass,delta:[z.state.scroll-a.state.scroll,z.panel.top-a.panel.top]});}
}
const cases=[['no-hash','articles.html?q='+encodeURIComponent('呼吸根')+'&content=card',null],['closed-card','articles.html?content=card#found-card-platelets','#found-card-platelets'],['article','articles.html?content=article&q='+encodeURIComponent('河口')+'#found-article-ecosystem-estuary-story.html','[id="found-article-ecosystem-estuary-story.html"]'],['series','articles.html?content=series#found-series-moon','#found-series-moon'],['guide','articles.html?content=guide#found-guide-galaxy','#found-guide-galaxy'],['graph','articles.html?content=concept&q='+encodeURIComponent('機率振幅')+'#found-concept-quantum-amplitude','#found-concept-quantum-amplitude'],['BIA','eco-cards.html#bioelectrical-impedance',null],['browser-back','articles.html?q='+encodeURIComponent('呼吸根')+'&content=card',null]];
for(const [id,path,selector] of cases){let compared={};for(const [tag,base] of Object.entries(bases)){const c=await context(),p=await c.newPage();let r={id,tag,w};try{
 await p.goto(base+path,{waitUntil:'domcontentloaded'});
 if(id==='BIA'){await p.locator('dialog.concept-card-dialog[open]').waitFor();r.before=await focus(p);await p.keyboard.press('Escape');await p.locator('dialog.concept-card-dialog[open]').waitFor({state:'hidden'});await p.waitForFunction(()=>document.activeElement.id==='found-concept-bioelectrical-impedance',null,{timeout:5000});r.after=await focus(p);}
 else if(id==='browser-back'){await p.locator('#found-card-roots').click();await p.locator('#inline-card-roots .inline-card-article').click();await p.waitForURL(/ecosystem-estuary-story/);await p.goBack({waitUntil:'domcontentloaded'});await p.locator('#inline-card-roots [data-close-card]').waitFor();await p.waitForTimeout(700);r.before=await focus(p);assert.equal(new URL(p.url()).searchParams.get('q'),'呼吸根');await p.locator('#inline-card-roots [data-close-card]').click();await p.locator('#found-card-roots').waitFor({state:'visible'});r.after=await focus(p);assert.equal(r.after.id,'found-card-roots');}
 else{if(selector)await p.locator(selector).waitFor({state:'visible'});else await p.locator('#found-card-roots').waitFor();await p.waitForTimeout(800);r.before=await focus(p);if(id==='closed-card')assert.equal(await p.locator('#found-card-platelets').getAttribute('aria-expanded'),'false');assert.equal(r.before.close,null);}
 r.pass=true;
 }catch(e){r.error=String(e);}rows.push(r);compared[tag]=r;await c.close();}
 let a=compared.formal,z=compared.candidate;if(a.pass&&z.pass){const comparable=x=>({tag:x?.tag,id:x?.id,close:x?.close});let pass=JSON.stringify(comparable(a.before))===JSON.stringify(comparable(z.before))&&JSON.stringify(comparable(a.after))===JSON.stringify(comparable(z.after));rows.push({id:'regression-'+id,w,pass,base:a.before,new:z.before});}
}
for(const r of rows)console.log(JSON.stringify(r));await b.close();await fs.writeFile('stress-out/results.json',JSON.stringify(rows,null,2));if(rows.some(x=>!x.pass))process.exitCode=1;