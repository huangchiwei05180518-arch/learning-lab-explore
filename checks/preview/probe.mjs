import {createRequire} from 'node:module';import {join} from 'node:path';
const {chromium}=createRequire(join(process.env.PLAYWRIGHT,'x.js'))('playwright-core');const a=process.argv[2];
const b=await chromium.launch({channel:'chrome'}),c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const p=await c.newPage();
await p.goto(a+'screenshot-wall.html',{waitUntil:'load'});
console.log('PROBE text',(await p.evaluate(()=>document.body.innerText)).replace(/\s+/g,' ').slice(0,1500));
console.log('PROBE controls',JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('button,a,input')].map(e=>[e.tagName,e.type||'',e.innerText.slice(0,40),e.href||'',e.id]))));
console.log('PROBE cookies',JSON.stringify((await c.cookies()).map(k=>[k.name,k.domain,k.path,k.expires])));
await b.close();
