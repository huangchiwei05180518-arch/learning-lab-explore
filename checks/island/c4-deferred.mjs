import {chromium} from 'playwright';
import fs from 'node:fs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const base='http://127.0.0.1:8000/learning-lab-explore/';
const cases=['knowledge-city.html?exhibit=double-slit&view=experiment#city-lab','knowledge-city.html?exhibit=observatory-sky&view=experiment','knowledge-city.html?exhibit=studySolar','ribbon-experiment.html','knowledge-city.html'];
const all=[];
for(const mode of ['normal','noWebGL'])for(const [i,path] of cases.entries()){
 const p=await b.newPage({viewport:{width:1363,height:936}}),errors=[];
 p.on('pageerror',e=>errors.push(String(e)));
 if(mode==='noWebGL')await p.addInitScript(()=>{const orig=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...args){if(String(t).startsWith('webgl')||t==='experimental-webgl')return null;return orig.call(this,t,...args)}});
 const response=await p.goto(base+path,{waitUntil:'domcontentloaded'});
 await p.waitForTimeout(4500);
 async function snapshot(){return await p.evaluate(()=>({title:document.title,mode:document.body.className,world:document.querySelector('#world')?.hidden,poster:document.querySelector('#view-poster')?.hidden,dialog:document.querySelector('#exhibit')?.open,dialogTitle:document.querySelector('#exhibit-title')?.textContent,lab:document.querySelector('#city-lab')?.hidden,loading:document.querySelector('#street-load')?.hidden,status:document.querySelector('#ribbon-lab-status')?.textContent,slots:[...document.querySelectorAll('main img')].filter(img=>img.id==='view-poster'||img.id==='ribbon-lab-fallback'||img.closest('.hall-cards,#ribbon-guide')).map(img=>({src:img.getAttribute('src'),alt:img.alt,id:img.id,shown:img.checkVisibility({checkVisibilityCSS:true}),complete:img.complete,natural:[img.naturalWidth,img.naturalHeight]}))}));}
 let initial=await snapshot();
 if(i===4||i===2){
  const dialog=p.locator('#exhibit[open] #close-exhibit');
  if(await dialog.isVisible())await dialog.click();
  const guide=p.locator('#ribbon-guide summary');
  if(await guide.isVisible()){await guide.scrollIntoViewIfNeeded();await guide.click();await p.locator('#ribbon-guide figure img').first().scrollIntoViewIfNeeded();}
  await p.waitForTimeout(700);
 }
 const final=await snapshot();
 await p.screenshot({path:'deferred-out/'+mode+'-'+i+'.png'});
 all.push({mode,path,status:response.status(),initial,final,errors});
 await p.close();
}
fs.writeFileSync('deferred-out/results.json',JSON.stringify(all,null,2));await b.close();