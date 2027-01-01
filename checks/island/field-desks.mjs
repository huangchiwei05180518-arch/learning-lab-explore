// Run with node checks/island/field-desks.mjs. No network or browser.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {districtById,districtAt} from '../../city/districts.js';
import {challenges,fieldDesks} from '../../city/challenge-labels.js';
import {notes} from '../../city/careers/field-sources.js';
import {films,filmAt,cueAt,poster} from '../../city/careers/field-films.js';
import {begin as gallery} from '../../city/careers/field-prints.js';
import * as day from '../../city/careers/cadet-model.js';
import * as game from '../../city/careers/tokens-model.js';

const tasks=fieldDesks.flatMap(d=>d.seals);
assert.equal(tasks.length,5);
assert.equal(new Set(challenges.map(t=>t.id)).size,challenges.length);
for(const desk of fieldDesks){
  const [x,z]=districtById.get(desk.place).entry;
  assert.equal(districtAt(x,z,0).id,desk.place);
  for(const t of desk.seals){
    assert.equal(t.place,desk.place);
    assert.equal(challenges.find(v=>v.id===t.id),t);
    assert.ok(t.name&&t.zone&&t.instruction&&t.source);
    assert.ok(notes[t.id]?.length);
    if(t.id!=='camp-command')assert.ok(notes[t.id].some(([,ref])=>ref.startsWith('https://')));
    for(const alias of t.aliases)assert.ok(!challenges.some(r=>r!==t&&(r.name===alias||r.aliases?.includes(alias))));
  }
}
const file=name=>readFileSync(new URL('../../'+name,import.meta.url),'utf8');
const articleMap=file('articles.html').match(/src="(unified-search\.js\?[^"]+)"/)[1];
const labels=file(articleMap.split('?')[0]).match(/from '(\.\/city\/challenge-labels\.js[^']+)'/)[1];
const imports=JSON.parse(file('knowledge-city.html').match(/<script type="importmap">([\s\S]+?)<\/script>/)[1]).imports;
for(const k of ['1','3'])assert.equal(imports['./city/challenge-labels.js?v='+k],labels);

const clips=new Set();
for(const film of films){
  const table=fieldDesks.find(d=>d.place===film.place);
  for(const id of [film.exhibit,film.stamp]){
    assert.ok(table.seals.some(s=>s.id===id));
    assert.equal(filmAt(table.place,id),film);
  }
  assert.equal(filmAt(film.place,film.post),film);
  assert.equal(filmAt('plaza',film.stamp),undefined);
  const u=new URL(film.src);
  assert.equal(u.protocol,'https:');
  assert.ok(u.pathname.endsWith('.mp4'));
  assert.ok(!clips.has(u.href));
  clips.add(u.href);
  assert.ok(film.title&&film.cover&&film.by&&film.seconds>0&&film.exercise.choices[film.exercise.answer]);
  assert.equal(film.captions[0][0],0);
  for(const [i,[t,text]] of film.captions.entries()){
    assert.ok(text.trim()&&Number.isFinite(t));
    assert.equal(cueAt(film,t),i);
    if(i)assert.equal(cueAt(film,t-.001),i-1);
  }
}
const short=filmAt('camp-visitor','camp-compare');
assert.deepEqual([short.stamp,short.captions.length,short.seconds],['camp-command',9,30]);
assert.ok(short.captions.at(-1)[1].includes('熱焰彈'));
assert.equal(cueAt(short,32.5),8);
for(const [id,answer] of [['camp-compare',1],['air-sidewinder',0],['port-hf3',1]]){
  let last,reward=0;
  const state={};
  const cover=poster((k,text,extra)=>k+text+extra,filmAt(tasks.find(t=>t.id===id).place,id));
  const p=gallery(id,state,{btn:k=>k,cover,draw:o=>last=o,award:()=>reward++});
  p.render();p.act('quiz');p.act('answer',answer);
  assert.equal(reward,0);
  assert.equal(last.page,'see');
  if(id==='camp-compare'){
    assert.ok(last.body.includes('data-clip')&&last.body.includes('30 秒先看懂'));
    assert.doesNotMatch(last.body,/<video|\.mp4/);
    p.act('pair');assert.equal(state.index,0);
    p.act('flip');p.act('pair');assert.equal(state.index,1);
    assert.ok(!last.body.includes('data-clip'));
  }
  p.act('flip');p.act('quiz');assert.equal(last.page,'quiz');
  p.act('answer',1-answer);
  assert.equal(reward,0);assert.ok(state.wrong);
  p.act('answer',answer);p.act('answer',answer);
  assert.equal(last.page,'done');assert.equal(reward,1);
}
const r=day.enlist();
day.step(r,'左',.5);day.advance(r);
assert.equal(r.stage,'issue');
for(const i of [0,2,0])day.badge(r,i);
assert.equal(r.stage,'failed');
day.retry(r);
for(const i of [1,2,0]){day.badge(r,i);day.advance(r);}
assert.equal(r.stage,'pace');
day.cadence(r,'steady');
day.step(r,'右',.5);
day.step(r,'左',.309);
day.step(r,'左',.691);
assert.equal(r.stage,'failed');
day.retry(r);assert.equal(r.index,3);
day.cadence(r,'slow');
for(const [i,side] of day.feet.entries())day.step(r,side,i%2?.31:.69);
assert.equal(r.stage,'passed');
assert.equal(r.attempts,4);
assert.equal(day.inBand(NaN),false);

const deck=game.deck(n=>n-1);
const c=game.ready(deck);
for(const h of deck)assert.equal(h.cards.filter(t=>game.name(t)===game.name(h.sample)).length,1);
game.check(c);game.start(c,false);game.select(c,0);
assert.equal(c.choice,-1);
assert.equal(c.ammo,4);
game.scan(c);game.advance(c,game.period-1);
assert.equal(c.heat,1);
game.advance(c,1);assert.equal(c.heat,2);
game.off(c);game.advance(c,game.period*6);
assert.equal(c.heat,2);
game.scan(c);game.advance(c,2*game.period);
assert.equal(c.cause,'light');
assert.equal(c.ammo,4);
game.retry(c);assert.equal(c.hands,deck);
game.scan(c);game.off(c);
game.select(c,0);game.check(c);
assert.equal(c.ammo,3);
game.select(c,0);game.check(c);
assert.equal(c.ammo,3);
game.select(c,1);game.check(c);
assert.equal(c.cause,'stock');
game.retry(c);
for(let i=0;i<3;i++){
  game.scan(c);game.off(c);game.select(c,2);game.check(c);
  if(i<2)game.next(c);
}
assert.equal(c.stage,'won');
assert.equal(c.ammo,1);
const manual=game.ready(deck);
game.start(manual,true);
for(let i=0;i<2;i++){
  game.scan(manual);game.advance(manual,game.period*6);
  assert.equal(manual.heat,i*2+1);
  game.select(manual,2);game.check(manual);game.next(manual);
}
game.scan(manual);
assert.equal(manual.stage,'lost');assert.equal(manual.cause,'light');
console.log('PASS five field tasks, matching labels, no arrival credit, three observations, rhythm edges, pulses, two loss causes and same-deck retry');
