// Quantitative invariants, boundaries and a few real sightlines.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {locations,calculateSky,decodeStars,parseUTC} from '../../city/taiwan-sky.js';
import {sample,contrast} from '../../city/scintillation.js';
import {fieldOfView} from '../../city/star-field.js';
import {challenges,twinkleSeal} from '../../city/challenge-labels.js';
import {lessonFor} from '../../city/film-catalog.js';

assert.deepEqual(challenges.filter(c=>c.id===twinkleSeal.id),[twinkleSeal]);
assert.equal(twinkleSeal.place,'observatory');
assert.equal(twinkleSeal.id,'sky-twinkle');
const {clip}=lessonFor(twinkleSeal);
assert.equal(clip.video,'./assets/space/star_twinkle_hybrid_v4.mp4');
assert.equal(clip.captions,clip.video.replace('.mp4','.zh-Hant.vtt'));
const media=Object.values(clip).map(file=>readFileSync(new URL('../../'+file,import.meta.url)));
assert.equal(media[0].length,933632);
assert.ok(media[0].length+media[1].length<=1024**2);
assert.equal(media[1].toString().split(' --> ').length-1,9);
const still=sample(0,20),short=sample(2,20),weak=sample(2,500),strong=sample(4,20);
assert.ok(still.values.every(n=>n===100));
assert.equal(short.values.length,201);
assert.deepEqual([short.low,short.high,short.swing],[90.3,106.3,16]);
assert.equal(weak.swing,5.3);assert.equal(strong.swing,32.2);
assert.equal(sample(4,500).swing,10.6);
assert.ok(Math.abs(strong.values.slice(0,200).reduce((a,b)=>a+b)/200-100)<1e-8);
assert.ok(weak.swing<sample(2,100).swing&&sample(2,100).swing<short.swing);
assert.deepEqual(short,sample(2,20));
for(const args of [[0,0],[5,20],[1.1,500]])assert.throws(()=>sample(...args),RangeError);
for(const [a,b] of [[null,short],[short,short],[short,sample(0,500)],[still,sample(0,100)]]){
  assert.ok(!contrast(a,b).ready);
}
assert.match(contrast(short,still).conclusion,/擾動/);
assert.equal(contrast(weak,short).change,'變大');
assert.match(contrast(short,weak).conclusion,/曝光/);
assert.equal(contrast(strong,short).change,'變小');

const file=readFileSync(new URL('../../assets/space/hyg-v41-bright.bin',import.meta.url));
const rows=decodeStars(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength));
assert.equal(fieldOfView(),undefined);
assert.equal(fieldOfView({skyStars:[]}),undefined);
for(const [id,time,target] of [
  ['equator','2026-12-28T21:00','Sirius'],
  ['north','2000-01-01T00:00','Polaris'],
  ['sydney','2026-12-28T11:00','Canopus'],
  ['south','2099-12-31T23:59','Polaris']
]){
  const site=locations.find(p=>p.id===id),date=parseUTC(time);
  const sky=calculateSky(date,rows,site),chart=fieldOfView(sky,site,date,target);
  assert.equal(chart.redirect,id==='south');
  if(id==='south')assert.notEqual(chart.id,'Polaris');
  else assert.equal(chart.id,target);
  assert.equal(chart.epoch,+date);
  const s=rows.find(r=>r.id===chart.id);
  assert.equal(chart.alt,s.altitude);assert.equal(chart.az,s.azimuth);
  assert.ok(chart.alt>=0&&chart.alt<=90&&chart.points.length>0);
  assert.ok(chart.points.every(([x,y,m])=>Number.isFinite(m)&&x*x+y*y<1));
  const dot=r=>r.vector.reduce((v,n,i)=>v+n*s.vector[i],0);
  // The lens contains exactly the HYG stars above the horizon and inside
  // its circular aperture. It must not acquire decorative points.
  const cutoff=1/Math.hypot(1,Math.sqrt(.95)*Math.tan(16*Math.PI/180));
  assert.equal(chart.points.length,rows.filter(r=>r!==s&&r.vector[2]>=0&&dot(r)>cutoff).length);
  console.log(site.name,chart.name,chart.alt.toFixed(2),chart.az.toFixed(2),chart.points.length);
}
console.log('PASS real sky snapshots, signal, exposure, controlled comparison and no arrival credit');
