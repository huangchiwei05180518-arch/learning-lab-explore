import {chromium} from 'playwright';import assert from 'node:assert/strict';import fs from 'node:fs';
const width=Number(process.env.WIDTH),mobile=width<500,base='http://127.0.0.1:8766/learning-lab-explore/',out='port-evidence';
fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const ctx=await b.newContext({viewport:{width,height:mobile?844:936},locale:'zh-TW',hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce'});const p=await ctx.newPage();let faults=[],result={width,pass:false};p.on('pageerror',e=>faults.push(String(e)));
const snap=name=>p.screenshot({path:out+'/'+width+'-'+name+'.png'});
const click=async l=>{await l.waitFor({state:'visible',timeout:30000});if(mobile)await l.tap();else await l.click()};
try{
 result.step='entry';await p.goto(base+'knowledge-city.html');const a=p.locator('#port-shortcut'),small=a.locator('small');await a.waitFor({state:'visible'});await small.waitFor({state:'visible'});
 assert.equal(await small.innerText(),'第一人稱升空・太空站參觀・可選登月');
 assert.equal(new URL(await a.getAttribute('href'),p.url()).searchParams.get('place'),'spaceport');
 await a.scrollIntoViewIfNeeded();
 result.layout=await small.evaluate(el=>{const p=el.closest('a'),r=p.getBoundingClientRect(),x=el.getBoundingClientRect(),q=document.createRange();q.selectNodeContents(el);const lines=[...q.getClientRects()].map(l=>[l.left,l.top,l.right,l.bottom]);return {rect:[r.left,r.top,r.right,r.bottom],small:[x.left,x.top,x.right,x.bottom],lines,client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,smallClient:el.clientWidth,smallScroll:el.scrollWidth}});
 for(const [l,t,rr,bb] of result.layout.lines){let [ll,tt,R,B]=result.layout.rect;assert(l>=ll-1&&t>=tt-1&&rr<=R+1&&bb<=B+1,'clipped text');assert(l>=-1&&rr<=result.layout.client+1,'text outside viewport')}
 assert(result.layout.scroll<=result.layout.client+1&&result.layout.smallScroll<=result.layout.smallClient+1);
 await snap('entry');
 result.step='spaceport';await click(a);await p.waitForFunction(()=>document.querySelector('#location')?.innerText.includes('太空中心'),null,{timeout:90000});
 await snap('arrival');result.arrival=await p.locator('#location').innerText();
 const action=p.locator('#city-place-action');const fixture=p.locator('#building-use');const mission=p.locator('#mission');
 result.step='board';if(await action.isVisible())await click(action);else if(await fixture.isVisible())await click(fixture);
 for(let i=0;i<5&&!await mission.isVisible();i++){
   await p.waitForTimeout(1400);
   if(await mission.isVisible())break;
   let actual=p.locator('#building-use[data-equipment="studyFlight"]');if(await actual.isVisible()){await click(actual);break}
   if(await action.isVisible()){await click(action);break}
 }
 await mission.waitFor({state:'visible',timeout:60000});await p.locator('#flight-go').waitFor({state:'visible'});result.board={view:await mission.getAttribute('data-view'),text:(await mission.innerText()).slice(0,700)};
 assert.equal(result.board.view,'3d');assert.match(result.board.text,/登艙|乘員艙|倒數/);await snap('board');
 result.step='exit';await p.keyboard.press('Escape');await mission.waitFor({state:'hidden'});await p.waitForFunction(()=>document.querySelector('#location')?.innerText.includes('太空中心'));await snap('exit');
 result.step='fallback';await p.goto(base+'knowledge-city.html');await click(p.locator('#port-shortcut'));await p.waitForFunction(()=>document.querySelector('#location')?.innerText.includes('太空中心'),null,{timeout:90000});await p.waitForTimeout(1200);
 if(await action.isVisible())await click(action);else if(await fixture.isVisible())await click(fixture);
 for(let i=0;i<5&&!await mission.isVisible();i++){await p.waitForTimeout(1400);if(await mission.isVisible())break;const actual=p.locator('#building-use[data-equipment="studyFlight"]');if(await actual.isVisible()){await click(actual);break}if(await action.isVisible()){await click(action);break}}
 await mission.waitFor({state:'visible',timeout:60000});assert.equal(await mission.getAttribute('data-view'),'3d');
 const lost=await p.locator('#world').evaluate(canvas=>{const gl=canvas.getContext('webgl2')||canvas.getContext('webgl');const ex=gl?.getExtension('WEBGL_lose_context');if(!ex)return false;ex.loseContext();return true});assert(lost,'real WebGL context-loss extension not available');
 await p.locator('#mission[data-view="flat"]').waitFor({state:'visible',timeout:30000});
 await p.waitForFunction(()=>/平面備援|平面示意/.test(document.querySelector('#mission')?.innerText||''),null,{timeout:10000});result.fallback=(await mission.innerText()).slice(0,700);assert.match(result.fallback,/平面備援|平面示意/);
 await snap('fallback');
 await p.keyboard.press('Escape');await mission.waitFor({state:'hidden',timeout:30000});await p.waitForFunction(()=>document.querySelector('#location')?.innerText.includes('太空中心'));
 result.faults=faults;assert.equal(faults.length,0);result.pass=true;
}catch(e){result.error=String(e);result.faults=faults;await snap('failure').catch(()=>{})}
console.log(JSON.stringify(result));fs.writeFileSync(out+'/results.json',JSON.stringify(result,null,2));await ctx.close();await b.close();if(!result.pass)process.exit(1);
