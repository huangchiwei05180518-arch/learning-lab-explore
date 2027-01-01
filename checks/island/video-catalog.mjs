// Validate the live video library without writing another index or contacting a host.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {formats,series,videos,lessonFor,atPlace,mainTrack,mediaURL,youtubeURL} from '../../city/film-catalog.js';
import {challenges,twinkleSeal} from '../../city/challenge-labels.js';
import {filmAt} from '../../city/careers/field-films.js';
import {districtById} from '../../city/districts.js';

const read=path=>readFileSync(new URL('../../'+path,import.meta.url),'utf8');
const add=(set,v)=>{assert.ok(v&&!set.has(v),'missing or duplicate '+v);set.add(v);};
const stations=new Set(),ids=new Set(),titles=new Set(),urls=new Set();
assert.deepEqual(Object.values(formats),['橫中','橫英','直英']);
assert.deepEqual(Object.values(series).map(s=>s.name+s.tone),['天文深藍','軍事墨綠','化學紫','物理橘','生物綠','地科青']);
assert.equal(new Set(Object.values(series).map(s=>s.color)).size,6);
const production=['city/expansion.min.js','city/careers/field.min.js','city/challenge-labels.js',
 'city/short-lesson.min.js','city/video-shelf.min.js','unified-search.js'].map(read).join('\n');
for(const row of videos){
  add(ids,row.id);add(titles,row.title);
  assert.match(row.id,/^[a-z][a-z0-9-]+$/);
  assert.ok(row.subject&&row.title&&Object.hasOwn(series,row.series));
  assert.match(series[row.series].color,/^#[0-9a-fA-F]{6}$/);
  assert.ok(['live','listed','pending'].includes(row.status));
  assert.ok(row.place===null||districtById.has(row.place),row.place);
  if(row.stamp!=null)assert.ok(challenges.some(c=>c.id===row.stamp&&c.place===row.place),row.stamp);
  if(row.status==='live'){
    assert.ok(row.place&&row.exhibit&&atPlace(row.place).includes(row));
    add(stations,row.place+'/'+row.exhibit);
    assert.ok(Object.values(row.editions).some(e=>mediaURL(e)||youtubeURL(e)));
  }else assert.ok(!atPlace(row.place).includes(row));
  assert.match(row.cover,/^\.\/assets\/[\w./-]+\.(?:svg|webp|avif)$/);
  assert.ok(!row.cover.includes('..')&&read(row.cover).length);
  assert.ok(Object.keys(row.editions).length>0);
  for(const [version,edit] of Object.entries(row.editions)){
    assert.ok(Object.hasOwn(formats,version)&&edit.status);
    for(const key of ['cloud','youtube','transcript'])assert.ok(Object.hasOwn(edit,key));
    if(edit.cloud)assert.ok(mediaURL(edit)===edit.cloud&&edit.cloud.startsWith('https://'));
    if(edit.local)assert.ok(edit.local.startsWith('./assets/')&&!edit.local.includes('..'));
    if(edit.youtube)assert.equal(youtubeURL(edit),edit.youtube);
    for(const href of [edit.cloud,edit.youtube,edit.local].filter(Boolean)){
      add(urls,href);
      assert.ok(!production.includes(href),'duplicated in site JS '+href);
    }
    if(typeof edit.transcript==='string'&&!edit.transcript.startsWith('https://'))assert.match(read(edit.transcript),/^WEBVTT/);
    if(Array.isArray(edit.transcript))for(const [i,[t,words]] of edit.transcript.entries()){
      assert.ok(t>=0&&(!i||t>edit.transcript[i-1][0])&&t<edit.seconds&&words.trim());
    }
  }
}
const sky=lessonFor(twinkleSeal);
assert.equal(sky.film.id,'star-twinkle');
assert.equal(sky.youtube,'https://youtu.be/sws-fP47ewk');
assert.equal(mainTrack(sky.film).local,sky.clip.video);
assert.equal(mainTrack(sky.film).transcript,sky.clip.captions);
const field=videos.find(f=>f.id==='stinger');
for(const stop of [field.post,field.exhibit,field.stamp]){
  const mounted=filmAt(field.place,stop);
  assert.equal(mounted.editions,field.editions);
  assert.equal(mounted.captions,mainTrack(field).transcript);
  assert.equal(mounted.src,mainTrack(field).cloud);
}
assert.equal(mainTrack(field).youtube,null);
assert.equal(field.place,'camp-visitor');
assert.equal(field.stamp,'camp-command');
const show=videos.find(f=>f.id==='firework-colors');
assert.equal(show.place,null);
assert.equal(mainTrack(show).youtube,'https://youtu.be/KRs9ITts_fM');
const types=videos.find(f=>f.id==='missile-types');
assert.equal(types.place,field.place);
assert.notEqual(types.exhibit,field.exhibit);
assert.deepEqual(Object.keys(types.editions),Object.keys(formats));
assert.equal(filmAt(field.place,types.exhibit),undefined);
assert.equal(youtubeURL({youtube:'javascript:alert(1)'}),null);
assert.equal(mediaURL({cloud:'data:text/plain,not-media'}),null);
console.log('PASS',videos.length,'records',Object.keys(series).length,'series',stations.size,'stops, one source per film');
