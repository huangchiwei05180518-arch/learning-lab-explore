import {chromium} from 'playwright';import fs from 'node:fs/promises';
const w=+process.env.WIDTH;let b=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});await fs.mkdir('stress-out',{recursive:true});
const ids=[['roots','呼吸根'],['mudskipper','彈塗魚'],['yushan-rhododendron','玉山杜鵑'],['alpine-accentor','岩鷚'],['copepods','橈腳類']];
let rows=[];
for(const [id,q] of ids)for(const [tag,base] of [['formal','https://huangchiwei05180518-arch.github.io/learning-lab-explore/'],['candidate','http://127.0.0.1:8000/learning-lab-explore/']]){
 const c=await b.newContext({viewport:{width:w,height:844},isMobile:w<600,hasTouch:w<600,locale:'zh-TW'}),p=await c.newPage();
 let r={tag,id,w};try{
 await p.goto(base+'articles.html?q='+encodeURIComponent(q)+'&content=card&card='+id+'#found-card-'+id,{waitUntil:'domcontentloaded'});
 await p.locator('#inline-card-'+id+' [data-close-card]').waitFor();await p.waitForTimeout(1500);
 r.state=await p.evaluate(x=>{let a=document.activeElement,p=document.querySelector('#inline-card-'+x),c=p.querySelector('[data-close-card]');return {active:a.tagName,id:a.id,close:a.dataset.closeCard||null,panelTop:p.getBoundingClientRect().top,buttonTop:c.getBoundingClientRect().top,buttonBottom:c.getBoundingClientRect().bottom,scrollY:scrollY,innerHeight,expanded:document.getElementById('found-card-'+x).getAttribute('aria-expanded')}},id);
 await p.screenshot({path:'stress-out/'+tag+'-'+id+'.png'});
 await p.locator('#inline-card-'+id+' [data-close-card]').click();await p.locator('#found-card-'+id).waitFor({state:'visible'});r.closeFocus=await p.evaluate(()=>document.activeElement.id);
 }catch(e){r.error=String(e);}rows.push(r);console.log(JSON.stringify(r));await c.close();
}
await b.close();await fs.writeFile('stress-out/focus-results.json',JSON.stringify(rows,null,2));if(rows.some(r=>r.error))process.exitCode=1;