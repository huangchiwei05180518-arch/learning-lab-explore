import {chromium} from 'playwright';
import assert from 'node:assert/strict';import fs from 'node:fs';
const base=process.env.QA_URL;assert.ok(base);const out='first-route-artifacts';fs.mkdirSync(out,{recursive:true});
const stops=[{id:'physics',path:'physics-lab',name:'物理實驗樓',minutes:3,goal:'逐顆發射電子，比較三種落點'},{id:'museum',path:'museum',name:'博物館',minutes:2,goal:'沿扭轉帶的一條邊走'},{id:'power-hall',path:'power-hall',name:'電力教學站',minutes:3,goal:'跟著五站點亮燈具'}];
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const widths=[1363,390,320],results=[];const key='knowledge-island:first-route:visited';
const noOverflow=async p=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
const readNav=async(p)=>p.locator('.first-route').evaluate(e=>({title:e.querySelector('strong').innerText,status:e.querySelector('[role=status]').innerText,links:[...e.querySelectorAll('a')].map(a=>({text:a.innerText,path:new URL(a.href).searchParams.get('place'),visited:a.dataset.visited==='true'}))}));
function checkNav(nav,visited=[]){assert.ok(nav.title.includes('三站入門，不用先備'));assert.equal(nav.links.length,3);for(let i=0;i<3;i++){const l=nav.links[i],s=stops[i];assert.equal(l.path,s.path);assert.ok(l.text.includes(s.name)&&l.text.includes(s.goal)&&new RegExp(s.minutes+'\\s*分鐘').test(l.text),'route copy lost '+s.id);assert.equal(l.visited,visited.includes(s.id));assert.equal(l.text.includes('已抵達'),visited.includes(s.id));}}
const checkAux=async(p,visited)=>{const o=await p.evaluate(ids=>ids.map(id=>{const cards=[...document.querySelectorAll('.hall-card[data-go]')].filter(x=>x.dataset.go===id);const map=[...document.querySelectorAll('#city-map-content [data-place-id]')].filter(x=>x.dataset.placeId===id);return {id,cards:cards.map(x=>({text:x.textContent,visited:x.dataset.visited==='true'})),map:map.map(x=>({text:x.textContent,visited:x.dataset.visited==='true'}))}}),stops.map(x=>x.id));for(const x of o){assert(x.map.length>0,'map id '+x.id);for(const n of [...x.cards,...x.map]){assert.equal(n.visited,visited.includes(x.id));assert.equal(n.text.includes('已抵達'),visited.includes(x.id));assert(!n.text.includes('已訪'));}}return o;};
const marker=async p=>p.evaluate(k=>JSON.parse(sessionStorage.getItem(k)||'[]'),key);
for(const width of widths){
 const mobile=width<400;const ctx=await b.newContext({viewport:{width,height:width===1363?936:844},hasTouch:mobile,isMobile:mobile,deviceScaleFactor:mobile?2:1,locale:'zh-TW'});
 await ctx.addInitScript(()=>performance.setResourceTimingBufferSize(1200));const p=await ctx.newPage(),faults=[],r={width};p.on('pageerror',e=>faults.push(e.message));
 const screenshot=async s=>p.screenshot({path:out+'/'+width+'-'+s+'.png'});const click=async q=>{if(mobile)await q.tap();else await q.click()};
 try{
  r.step='cold-plaza';await p.goto(base,{waitUntil:'networkidle'});await p.locator('#world').waitFor({state:'visible'});assert.equal(await p.evaluate(()=>innerWidth),width);assert.ok(await noOverflow(p));r.coldNav=await readNav(p);checkNav(r.coldNav);r.coldAux=await checkAux(p,[]);assert.ok(!(await marker(p)).length);
  r.cold=await p.evaluate(()=>{const list=[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')].filter(r=>new URL(r.name).origin===location.origin);return {requests:list.length,encoded:list.reduce((n,r)=>n+r.encodedBodySize,0)}});assert.ok(r.cold.encoded<=917504,'cold plaza exceeds 896 KiB');await screenshot('cold-plaza');
  r.step='homepage';await p.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});await p.locator('.first-route').waitFor();r.homeBefore=await readNav(p);checkNav(r.homeBefore);assert.ok(await noOverflow(p));await p.locator('.first-route').scrollIntoViewIfNeeded();await screenshot('homepage');
  const arrived=[];
  for(const [i,s] of stops.entries()){
    r.step='entry-'+s.id;const link=p.locator('.first-route a').nth(i);
    assert.equal(new URL(await link.getAttribute('href'),p.url()).searchParams.get('place'),s.path);assert.ok(await noOverflow(p));
    let release,seen=false,gate;
    if(s.id==='power-hall'){gate=new Promise(resolve=>release=resolve);await p.route('**/city/architecture/power-studio.js*',async route=>{seen=true;await gate;return route.continue()});}
    await click(link);
    await p.waitForURL(u=>u.searchParams.get('place')===s.path,{timeout:30000});
    if(gate){for(let t=0;!seen&&t<100;t++)await p.waitForTimeout(100);assert.ok(seen,'cold power request was not gated');assert.ok(!(await marker(p)).includes(s.id),'visited recorded before actual room load');assert.equal(await p.locator('.first-route a').nth(i).getAttribute('data-visited'),null);r.blockedBeforeArrival=true;release();}
    await p.waitForFunction(({i})=>document.querySelectorAll('.first-route a')[i]?.dataset.visited==='true',{i},{timeout:90000});
    const place=(await p.locator('#location').innerText()).trim();assert.ok(place.includes(s.name),'wrong arrival '+place);arrived.push(s.id);r.arrivals??=[];r.arrivals.push({name:place,path:p.url(),nav:await readNav(p)});checkNav(r.arrivals.at(-1).nav,arrived);r.arrivals.at(-1).aux=await checkAux(p,arrived);assert.ok(await noOverflow(p));await screenshot('arrived-'+s.id);
    await p.locator('#plaza').waitFor({state:'visible'});await click(p.locator('#plaza'));await p.waitForFunction(()=>document.querySelector('#location')?.innerText==='中央廣場',null,{timeout:30000});assert.ok(await noOverflow(p));const seenIds=await marker(p);for(const id of arrived)assert.ok(seenIds.includes(id));await screenshot('plaza-after-'+s.id);
  }
  r.step='reload';await p.reload({waitUntil:'networkidle'});await p.locator('#island-stops .first-route').waitFor();r.afterReload=await readNav(p);checkNav(r.afterReload,arrived);r.reloadAux=await checkAux(p,arrived);assert.ok(r.afterReload.status.includes('三站都抵達過了'));assert.ok(await noOverflow(p));
  r.step='return-home';await p.goto(new URL('index.html',base).href,{waitUntil:'domcontentloaded'});await p.locator('.first-route').waitFor();r.homeAfter=await readNav(p);checkNav(r.homeAfter,arrived);assert.ok(r.homeAfter.status.includes('三站都抵達過了'));assert.ok(await noOverflow(p));await p.locator('.first-route').scrollIntoViewIfNeeded();await screenshot('homepage-visited');assert.deepEqual(faults,[]);r.status='PASS';
 }catch(e){r.status='FAIL';r.error=String(e);r.stack=e.stack;try{await screenshot('failure')}catch{}}
 finally{r.faults=faults;results.push(r);console.log(JSON.stringify(r));await ctx.close()}
}
await b.close();fs.writeFileSync(out+'/results.json',JSON.stringify(results,null,2));if(results.some(x=>x.status!=='PASS'))process.exitCode=1;
