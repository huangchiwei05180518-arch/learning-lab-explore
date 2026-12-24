import {chromium} from 'playwright';import fs from 'node:fs';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
const base='http://127.0.0.1:8000/learning-lab-explore/';
const city=['knowledge-city.html?exhibit=double-slit&view=experiment#city-lab','knowledge-city.html?exhibit=observatory-sky&view=experiment','knowledge-city.html?exhibit=studySolar'];
const all=[];async function snap(p){return await p.evaluate(()=>({title:document.title,mode:document.body.className,world:document.querySelector('#world')?.hidden,poster:document.querySelector('#view-poster')?.hidden,guide:document.querySelector('#ribbon-guide')?.hidden,dialog:document.querySelector('#exhibit')?.open,dialogTitle:document.querySelector('#exhibit-title')?.textContent,lab:document.querySelector('#city-lab')?.hidden,loading:document.querySelector('#street-load')?.hidden,status:document.querySelector('#ribbon-lab-status')?.textContent,slots:[...document.querySelectorAll('main img')].filter(img=>img.id==='view-poster'||img.id==='ribbon-lab-fallback'||img.closest('.hall-cards,#ribbon-guide')).map(img=>({src:img.getAttribute('src'),alt:img.alt,id:img.id,shown:img.checkVisibility({checkVisibilityCSS:true}),complete:img.complete,natural:[img.naturalWidth,img.naturalHeight]}))}));}
for(const mode of ['walk-module-failure','noJS','blocking-ribbon-2d'])for(const [i,path] of (mode==='blocking-ribbon-2d'?['ribbon-experiment.html']:city).entries()){
 const p=await b.newPage({viewport:{width:1363,height:936},javaScriptEnabled:mode!=='noJS'}),errors=[],aborted=[];
 p.on('pageerror',e=>errors.push(String(e)));
 if(mode==='walk-module-failure')await p.route('**/city/walk.js*',async r=>{aborted.push(r.request().url());await r.abort()});
 if(mode==='blocking-ribbon-2d')await p.addInitScript(()=>{const orig=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...args){if(this.id==='ribbon-lab-canvas'&&t==='2d')return null;return orig.call(this,t,...args)}});
 const response=await p.goto(base+path,{waitUntil:'domcontentloaded'});
 await p.waitForTimeout(1700);
 if(mode==='noJS'){
   let guide=p.locator('#ribbon-guide summary');
   await guide.scrollIntoViewIfNeeded();await guide.click();let img=p.locator('#ribbon-guide figure img').first();await img.scrollIntoViewIfNeeded();
   await p.waitForFunction(()=>{let im=document.querySelector('#ribbon-guide figure img');return im.naturalWidth>0},{},{timeout:15000});
 }
 await p.waitForTimeout(600);let final=await snap(p);
 await p.screenshot({path:'deferred-out/'+mode+'-'+i+'.png'});
 all.push({mode,path,status:response.status(),final,aborted,errors});await p.close();
}
fs.writeFileSync('deferred-out/results.json',JSON.stringify(all,null,2));await b.close();