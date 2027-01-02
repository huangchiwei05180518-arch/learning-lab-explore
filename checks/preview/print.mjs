import {createRequire} from 'node:module';import {join} from 'node:path';import {readFileSync} from 'node:fs';
const {chromium}=createRequire(join(process.env.PLAYWRIGHT,'x.js'))('playwright-core'),b=await chromium.launch({channel:'chrome'});
for(const n of ['notice','island','wall-full']){const p=await b.newPage({viewport:{width:390,height:200}});
 await p.setContent(`<body style="margin:0"><img style="display:block;width:390px" src="data:image/png;base64,${readFileSync(process.argv[2]+'/'+n+'.png').toString('base64')}">`);
 const s=(await p.screenshot({fullPage:true,type:'jpeg',quality:70})).toString('base64');for(let i=0;i<s.length;i+=4000)console.log('SHOT',n,i,s.slice(i,i+4000),'.');}
await b.close();
