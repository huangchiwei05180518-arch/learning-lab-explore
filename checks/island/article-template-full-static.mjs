import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const base='https://huangchiwei05180518-arch.github.io/learning-lab-explore/';
const expected=[{"p":"mars.html","sha":"ac28b6ff9b49cd9250a7a7eb89ae17f837c4eb1f"},{"p":"quantum-probability-amplitude.html","sha":"93f4ca7cb2f747449e36ddeecef79b622de4cb58"},{"p":"moon.html","sha":"24fccb17f7c64114b3db73e950080bfa09c5a137"},{"p":"moon-research.html","sha":"4099272a5be28646973cf6fbc95023c4772a2d4b"},{"p":"pesticide.html","sha":"133d28754914a1f743a57153de5270bf19fc0d7a"},{"p":"ecosystem-alpine-story.html","sha":"88afa15fa80d523b6c231336bde94094be49ec56"},{"p":"ecosystem-forest-story-scroll.html","sha":"3413177f613fad0fe7dbc386942a9b43ea02367d"},{"p":"ecosystem-estuary-story.html","sha":"c2c2ce70b868aac2e9a7b2dc1ad95d1057e65189"},{"p":"ecosystem-lake-waterline.html","sha":"edf73434dbc2699d74c8d78c31999b8b0ca15b42"},{"p":"ecosystem-estuary-shorebirds.html","sha":"480ded38bf87664b225cca56c84b6aa39d74c248"},{"p":"ecosystem-pond-birds.html","sha":"d62e38205b4c360b4a2a27c7aeee334e465a716f"},{"p":"ecosystem-dune-story.html","sha":"cc578f25c3b6b9bbaf0e248c97a30d2e9b0fb389"},{"p":"ecosystem-coast-story.html","sha":"0a63b8a702ddf3c98f694cf8d1fc294fbf0e30b9"},{"p":"ecosystem-ocean-story.html","sha":"48397bb580c91ff6d36ea0b55f9cdd878a56b201"},{"p":"human-digestion.html","sha":"8301d6dd55df336d6b993e8192b5a1912ae57595"}];
const results=await Promise.all(expected.map(async ({p,sha})=>{
 const res=await fetch(base+p+'?template-inventory=b13a1efc');
 assert.equal(res.status,200);const bytes=Buffer.from(await res.arrayBuffer());
 const got=crypto.createHash('sha1').update('blob '+bytes.length+String.fromCharCode(0)).update(bytes).digest('hex');assert.equal(got,sha);
 const html=bytes.toString('utf8');
 const strip=s=>s.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
 const h1=strip(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1]??'');
 const toc=html.match(/<details[^>]+id="article-toc"[\s\S]*?<\/details>/)?.[0]??'';
 const sources=[...html.matchAll(/<details[^>]*data-article-sources[^>]*>[\s\S]*?<\/details>/g)].map(m=>({label:strip(m[0].match(/<summary[^>]*>([\s\S]*?)<\/summary>/)?.[1]??''),links:[...m[0].matchAll(/<a[^>]+href="([^"]+)"/g)].length}));
 let labels=[...html.matchAll(/<(?:(?:p|span|small|strong|li|h[1-6])\b)[^>]*>([^<]{0,150}(?:難度|先備)[^<]{0,150})<\//g)].length;
 let conclusion=[...html.matchAll(/<(?:(?:h[1-6]|strong|summary)\b)[^>]*>([^<]{0,100}(?:白話結論|結論|一句話|重點回顧|總結)[^<]{0,100})<\//g)].length;
 return {p,status:res.status,sha:got,title:h1,tocPresent:!!toc,tocLinks:[...toc.matchAll(/<a[^>]+href=/g)].length,sourceGroups:sources.length,sourceLinks:sources.reduce((n,x)=>n+x.links,0),terms:[...html.matchAll(/data-term-anchor="[^"]+"/g)].length,difficultyPrereqLabels:labels,conclusionLabels:conclusion};
}));
await fs.mkdir('qa-out',{recursive:true});await fs.writeFile('qa-out/results.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));