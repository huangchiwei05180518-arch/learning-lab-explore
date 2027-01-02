// Compress board previews only. Each img.src and every credited original
// remain intact. The island and the standalone page use the same WebP.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const check=process.argv.includes('--check');
const dir='assets/diagram-thumbs';
const prefix='city/orrery/plates';
const read=file=>readFileSync(file,'utf8');
function publish(path,data){
  if(check)assert.ok(readFileSync(path).equals(Buffer.from(data)),path);
  else writeFileSync(path,data);
}
if(!check)mkdirSync(dir,{recursive:true});
// Per-image limits, including the denser boards with three photographs.
// Reuse the orrery's existing planetary plates.
const limits={
  'eco-alpine.webp': [480,19],'eco-fir.webp':[360,12],'eco-bamboo.webp':[360,13],
  'eco-lake.webp':[368,12],'eco-evidence-quillwort.webp':[342,11],'lake-cattail.jpg':[320,12],
  'eco-stream.webp':[316,9],'eco-little-egret.webp':[294,11],'estuary-spoonbill.jpg':[350,12],
  'eco-kentish-plover.webp':[360,13],'eco-deep.webp':[448,17],'eco-riftia-gills.webp':[360,14],
  'ocean-marine-snow-640.jpg':[388,10],'eco-moorhen.webp':[399,15],'lake-duck.jpg':[398,15],
  'eco-pond-lily.webp':[320,9],'eco-pond-lily-close.webp':[325,9],
  'forest-quercus-glauca-preview.webp':[494,26],'eco-forest.webp':[416,23],
  'human/red-blood-cells.webp':[552,32],'human/jejunum-histology.webp':[482,29],
  'eco-caddis-larva-full.jpg':[386,14],'freshwater-caddis-usgs.jpg':[356,13],
  'eco-evidence-caddis.webp':[361,14],'eco-stream-salmon.webp':[372,15],
  'freshwater-hehuan-detail.webp':[392,14],'freshwater-turbidity-usgs.jpg':[376,15],
  'lake-dragonfly.jpg':[368,14],'eco-evidence-nymph.webp':[379,15],
  'eco-anglerfish.webp':[346,12],'eco-proof-diatoms-identified.webp':[392,13],'eco-proof-diatoms.webp':[376,13],
  'research-farside.gif':[480,23],'research-soil.jpg':[380,16],
  'quantum-tonomura.jpg':[672,43]
};
const preview=new Map();
for(const name of ['apollo-flag.jpg','card-lunar-mare.webp','mars-viking-mosaic.jpg','mars-dust-devil.jpg']){
  preview.set('assets/'+name,prefix+'/'+name.split('.')[0]+'.webp');
}
for(const [name,[width,max]] of Object.entries(limits)){
  const file='assets/'+name;
  const thumb=dir+'/'+name.split('/').at(-1).split('.')[0]+'.webp';
  const converted=process.argv.includes('--link-only')?readFileSync(thumb):execFileSync(process.env.MAGICK||'convert',['-quiet',file,'-auto-orient','-resize',width+'x>','-strip',
    '-define','webp:method=6','-define','webp:target-size='+max*1024,'webp:-']);
  console.log(name,converted.length);
  publish(thumb,converted);
  preview.set(file,thumb);
}
const pages=JSON.parse(read('data/d4-qiaotou-pilot.json')).articles;
const index=read('knowledge-article-index.js');
for(const {reader,href} of pages){
  const file=reader||href;
  if(!index.includes('"href":"'+file+'#diagram"'))continue;
  const html=read(file);
  const result=html.replace(/<img\b[^>]+>/g,tag=>{
    const file=tag.match(/\bsrc="([^"]+)"/)?.[1];
    const small=preview.get(file);
    if(!small)return tag;
    const clean=tag.replace(/ srcset="(?:assets\/diagram-thumbs|city\/orrery\/plates)\/[\w.-]+\.webp 1x"/,'');
    assert.ok(!clean.includes('srcset='),file);
    return clean.replace(' src="',' srcset="'+small+' 1x" src="');
  });
  if(result!==html)publish(file,result);
}
