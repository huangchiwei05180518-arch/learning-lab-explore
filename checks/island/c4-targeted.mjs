import { chromium } from 'playwright';import fs from 'node:fs';
const base='http://127.0.0.1:8000/learning-lab-explore/';
const browser=await chromium.launch({headless:true,executablePath:'/usr/bin/google-chrome',args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const out={fixed:'c3e6cd1163b319cb98747e941393e36416cd4087',search:null,routes:[],targeted:[]};
fs.mkdirSync('/tmp/c4-targeted',{recursive:true});
const targets=[
 ['article','human-circulation.html','紅血球','assets/human/red-blood-cells.webp'],
 ['experiment','qiaotou-sugar-press','甘蔗','assets/qiaotou-sugar-press.webp'],
 ['concept','math-probability-density','機率密度','assets/concept-diagrams/math-probability-density.svg']
];
for(const width of [1363,390,320])for(const [type,id,q,src] of targets)for(const mode of ['load','error']){
 const ctx=await browser.newContext({viewport:{width,height:width<400?844:936},hasTouch:width<400,isMobile:width<400}),p=await ctx.newPage();
 const r={width,type,id,q,src,mode};let release,seen=false;const gate=new Promise(a=>release=a);
 await p.route('**/'+src,async route=>{if(!seen){seen=true;await gate;}return mode==='error'?route.abort('failed'):route.continue()});
 try{
  await p.goto(base+'articles.html?content='+type+'&q='+encodeURIComponent(q),{waitUntil:'domcontentloaded'});
  const card=p.locator('[data-key="'+type+':'+id+'"]');await card.waitFor({state:'visible',timeout:15000});
  const img=card.locator('.art img');await img.scrollIntoViewIfNeeded();await p.waitForFunction(()=>document.fonts.status==='loaded');
  for(let i=0;!seen&&i<30;i++)await p.waitForTimeout(100);if(!seen)throw Error('source request not reached');
  await p.waitForTimeout(400);
  const read=()=>card.evaluate(e=>{const box=x=>{const r=x.getBoundingClientRect();return[r.x,r.y+scrollY,r.width,r.height]};const im=e.querySelector('.art img');return {card:box(e),art:box(e.querySelector('.art')),title:box(e.querySelector('h3 a')),copy:box(e.querySelector('.copy')),src:im.getAttribute('src'),complete:im.complete,natural:im.naturalWidth,alt:im.alt,fallback:e.querySelector('.art')?.innerText.trim(),css:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}});
  r.before=await read();release();
  await p.waitForFunction(k=>document.querySelector('[data-key="'+k+'"] .art img')?.complete,type+':'+id,{timeout:10000});
  await p.waitForTimeout(250);r.after=await read();
  r.maxShift=Math.max(...['card','art','title','copy'].flatMap(k=>r.after[k].map((v,i)=>Math.abs(v-r.before[k][i]))));
  r.noOverflow=r.after.scroll<=r.after.css+1;
  r.expected=mode==='load'?r.after.natural>0:r.after.natural===0;
  r.url=p.url();
  await card.screenshot({path:'/tmp/c4-targeted/'+width+'-'+id+'-'+mode+'.png'});
 }catch(e){r.error=String(e);release();}
 out.targeted.push(r);await ctx.close();
 fs.writeFileSync('/tmp/c4-targeted/targeted.json',JSON.stringify(out.targeted,null,2));
}
await browser.close();
console.log(JSON.stringify({search:{count:out.search?.visibleRecords,unique:out.search?.uniqueKeys,states:out.search?.result.reduce((a,r)=>(a[r.state]=(a[r.state]||0)+1,a),{})},routes:out.routes.map(r=>({id:r.id,type:r.type,count:r.mainImgCount,error:r.error,states:r.slots.reduce((a,x)=>(a[x.state]=(a[x.state]||0)+1,a),{})})),targeted:out.targeted.map(r=>({width:r.width,id:r.id,mode:r.mode,shift:r.maxShift,expected:r.expected,overflow:r.noOverflow,fallback:r.after?.fallback,alt:r.after?.alt,error:r.error}))},null,2));
