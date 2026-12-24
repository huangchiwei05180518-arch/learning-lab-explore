// Equivalence before and after loading the optional planet and region data.
// Exercise both import orders in fresh module graphs.
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import * as original from '../../vendor/astronomy-sky-2.1.19.js';
import * as ground from '../../city/taiwan-sky.js';
const other=process.argv.includes('--observatory-first');
const extra=()=>import('../../city/flight/astronomy-sky-extra.min.js');
if(other)await extra();
const nav=await import('../../city/flight/nav.min.js');
const bin=readFileSync(new URL('../../assets/space/hyg-v41-bright.bin',import.meta.url));
const stars=decode=>decode(bin.buffer.slice(bin.byteOffset,bin.byteOffset+bin.length));
const a=stars(ground.decodeStars),b=stars(nav.decodeStars);
assert.equal(a.length,1839);
assert.deepEqual(a,b);
let sky=0,planets=0,bounds=0;
const dates=['2000-01-01T00:00Z','2024-04-08T18:18Z','2026-12-24T08:00Z','2074-02-01T16:22Z','2099-12-31T23:59Z'].map(s=>new Date(s));
function flight(){
  for(const t of dates)for(const site of ground.locations)for(const h of [0,100000,400000]){
    const loc={...site,elevationMeters:h};
    const reference=ground.calculateSky(t,a,loc,false),instant=nav.calculateSky(t,b,loc,false);
    assert.deepEqual(instant,reference,[t,site.id,h].join(' / '));
    sky++;
  }
}
flight();
const all=await extra();
assert.deepEqual(Object.keys(all),Object.keys(original));
assert.equal(all.Rotation_EQJ_HOR,nav.Rotation_EQJ_HOR);
assert.equal(all.Body,nav.Body);
flight();
const state=v=>[v.x,v.y,v.z,v.vx,v.vy,v.vz];
for(const t of dates)for(const name of ['Mercury','Venus','Earth','Mars','Jupiter','Saturn','Uranus','Neptune','Moon']){
  const eq=lib=>state(lib.HelioState(lib.Body[name],t));
  assert.deepEqual(eq(all),eq(original),name);
  planets++;
}
for(let h=.05;h<24;h+=.15)for(let d=-90;d<=90;d+=2){
  const region=lib=>lib.Constellation(h,d).symbol;
  assert.equal(region(all),region(original));
  bounds++;
}
console.log(other?'PASS observatory → crew':'PASS crew → observatory',{sky,starsPerSky:a.length,planets,bounds});
if(!other)execFileSync(process.execPath,[fileURLToPath(import.meta.url),'--observatory-first'],{stdio:'inherit'});
