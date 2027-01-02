/** Pure astronomy. No WebGL, live network or local timezone needed. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as reference from '../../vendor/astronomy-engine-2.1.19.js';
import {locations,calculateSky,equator,parseUTC,utcInputValue,namedStars,
  decodeStars,prepareStars,skyProjection,moonSunwardAngle,nextMoonView,observerAt,
  horizontal,regionAt,rowAt,DAY} from '../../city/taiwan-sky.js';
import {constellations,figures} from '../../city/sky-figures.js';
import {RAD,skyVector,groundOffset,azimuthFromYaw,yawFromAzimuth} from '../../city/sky-frame.js';
const read=name=>readFileSync(new URL('../../assets/space/hyg-v41-'+name,import.meta.url));
const rows=JSON.parse(read('mag6.json')),original=prepareStars(rows);
const bytes=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length);
const binary=bytes(read('bright.bin')),faint=bytes(read('faint.bin'));
const bright=decodeStars(binary),stars=decodeStars(faint,true).concat(bright);
assert.equal(bright.length,1839);
assert.equal(rowAt(bright,5022).id,'Polaris');
assert.throws(()=>decodeStars(faint));
assert.throws(()=>decodeStars(binary,true));
assert.throws(()=>decodeStars(binary.slice(0,-1)));
assert.deepEqual(locations.map(p=>p.id),['north','iceland','greenwich','equator','sydney','ushuaia','south']);
assert.equal(stars.length,5070);
assert.equal(Object.keys(constellations).length,88);
for(const [id,[i]] of Object.entries(namedStars))assert.equal(rows[i][5],id);
for(const [code,...paths] of figures){
  for(const i of paths.flat()){
    assert.equal(rowAt(bright,i),stars[i]);
    assert.ok(stars[i].mag<=5.1);
    const [ra,dec]=rows[i],area=reference.Constellation(ra/15,dec);
    // Alpheratz sits on the Great Square but belongs to Andromeda.
    assert.equal(area.symbol,code==='Peg'&&i===5010?'And':code);
  }
}
for(const invalid of ['2000-02-30T00:00','2026-03-01T24:00','2023-02-29T00:00','2100-01-01T00:00','1999-12-31T23:59','-','2026-01-01'])assert.equal(parseUTC(invalid),null);
assert.equal(utcInputValue(parseUTC('2000-02-29T00:00')),'2000-02-29T00:00');
for(const latitude of [NaN,Infinity,90.1,-91])assert.throws(()=>observerAt({latitude,longitude:0}));
assert.throws(()=>observerAt({latitude:0,longitude:181}));
const close=(a,b,tolerance=1e-6)=>assert.ok(Math.abs(a-b)<tolerance,[a,b,tolerance].join(' / '));
for(const az of [0,45,90,180,270,359]){
  close(azimuthFromYaw(yawFromAzimuth(az)),az);
  const [x,z]=groundOffset(az,1),v=skyVector(az,0);
  close(x,v[1]);close(-z,v[0]);
  for(const alt of [-9,0,16,57,89.8]){
    const lens=skyProjection(az,alt,110,387,280),f=skyVector(az,alt),center=lens.project(f);
    close(center.x,193.5);close(center.y,140);
    close(lens.horizon,lens.project(v).y);
    assert.ok(lens.project(skyVector(az+1,alt)).x>center.x);
    close(moonSunwardAngle(f,skyVector(az,alt+5),lens,center),-Math.PI/2);
  }
}
const separation=(a,b)=>2*Math.asin(Math.hypot(...a.map((n,i)=>n-b[i]))/2)/RAD;
let worst=0,rotError=0,regionChecks=0;
for(const time of ['2000-01-01T00:00','2026-12-15T21:00','2099-12-31T23:59']){
  const date=parseUTC(time),s=calculateSky(date,stars);
  calculateSky(date,original);
  const t=new reference.AstroTime(date);
  const rotation=reference.Rotation_EQJ_HOR(t,new reference.Observer(0,0,0));
  for(const [i,v] of stars.entries()){
    const source=original[i];
    assert.equal(source.mag,v.mag);
    worst=Math.max(worst,3600*separation(v.vector,source.vector));
    const y=t.tt/365.25;
    const pos=new reference.Vector(source.x+y*source.dx,source.y+y*source.dy,source.z+y*source.dz,t);
    const hor=reference.HorizonFromVector(reference.RotateVector(rotation,pos));
    rotError=Math.max(rotError,separation(source.vector,skyVector(hor.lon,hor.lat)));
    const region=regionAt(s.rotation,source.vector);
    const epoch=reference.SphereFromVector(pos);
    assert.equal(region,reference.Constellation(epoch.lon/15,epoch.lat).symbol);
    assert.ok(constellations[region]);regionChecks++;
  }
}
assert.ok(worst<.75&&rotError<1e-8,{worst,rotError});
console.log('HYG',stars.length,'stars, max packed error',worst.toFixed(5),'arcsec, frame error',rotError,'deg, IAU',regionChecks);
const date=parseUTC('2026-12-15T21:00');
for(let latitude=90;latitude>=-90;latitude-=.5){
  const position={latitude,longitude:0},s=calculateSky(date,stars,position);
  const pole=stars[5022];
  close(pole.altitude,latitude,.8);
  if(latitude<=-1)assert.ok(pole.altitude<0);
  if(latitude>=1)assert.ok(pole.altitude>0);
  close(horizontal(s.rotation[2]).altitude,latitude,.4);
}
const here=calculateSky(date,stars,equator);
const zero=stars[5022].altitude;
const there=calculateSky(date,stars,{latitude:0,longitude:180});
assert.ok(stars[5022].altitude<0&&zero>0&&there.sun.altitude*here.sun.altitude<0);
close(here.phase,there.phase);close(here.sunlit,there.sunlit);
assert.ok(separation(here.moon.vector,there.moon.vector)>90);
// United States Naval Observatory, 2026 phases in Universal Time.
// https://aa.usno.navy.mil/api/moon/phases/year?year=2026
for(const [instant,expected] of [['11-24T14:53',180],['12-01T06:08',270],['12-09T00:52',0],['12-17T05:42',90]]){
  for(const loc of locations){
    const sky=calculateSky(parseUTC('2026-'+instant),[],loc);
    const delta=Math.abs(sky.phase-expected);
    assert.ok(Math.min(delta,360-delta)<.1);
    close(sky.sunlit,.5-.5*Math.cos(expected*RAD),.005);
    for(const star of [sky.moon,sky.sun,...sky.planets]){
      assert.ok(Number.isFinite(star.azimuth)&&Math.abs(star.altitude)<=90);
      close(horizontal(star.vector).altitude,star.altitude);
    }
  }
}
assert.equal(nextMoonView(date,locations.at(-1)),null);
assert.equal(nextMoonView(parseUTC('2099-12-31T23:59'),equator),null);
for(const loc of locations.slice(0,-1)){
  const when=nextMoonView(date,loc);
  assert.ok(when>date&&when-date<=7*DAY);
  const s=calculateSky(when,[],loc);
  assert.ok(s.moon.altitude>5&&s.sun.altitude< -6&&s.sunlit>.02);
}
console.log('OK UTC, 7 sites, 361 latitudes, shared compass, 24 figures, 4 USNO phases and polar day');

// Physical alignment and blockers. Check the actual mounts, not only labels.
import {skyDeck as site} from '../../city/architecture/sites.js';
import {deckDecision,log,ends,telescope,bench,ring,moonDeck} from '../../city/architecture/sky-plan.js';
import {fixtureAt,walks} from '../../city/architecture/sky-studio.js';
import {deckElevation} from '../../city/sky-frame.js';
const [[,eyeX,eyeY,eyeZ],[,frontX,frontY,frontZ]]=telescope.ports;
close(frontX,eyeX);
assert.ok(frontZ<eyeZ);
close(Math.atan2(frontY-eyeY,eyeZ-frontZ)/RAD,deckElevation);
close(moonDeck.azimuth,0);
for(const p of [log.position,telescope.position,bench.position,...ends,[0,ring],[0,-ring]]){
  assert.equal(deckDecision(...site.world(...p)),false,p.join(','));
}
for(const p of [[0,0],[-ring,0],[ring,0],[-8,0],[0,-2],[0,2]]){
  assert.equal(deckDecision(...site.world(...p)),true,p.join(','));
}
const stops=walks[0].stops;
for(const [i,label] of ['skyLight','studyNorth','studySouth','skyAxis','skyAxis','studySky','studySky'].entries()){
  const [name,x,z,yaw]=stops[i];
  assert.ok(deckDecision(x,z),name);
  assert.equal(fixtureAt({x,z,yaw})?.[0],label,name);
  if(i===1||i===2)close(azimuthFromYaw(yaw),i===1?0:180);
}
console.log('OK observatory meridian, optical axis, rails, equipment and seven reachable stops');

// The static publication contains projections of the same catalogue.
const file=name=>readFileSync(new URL('../../'+name,import.meta.url),'utf8');
const data=name=>JSON.parse(file(name+'.js').replace(/^[^=]*=/,'').trim().replace(/;$/,''));
const get=rows=>{
  const found=rows.filter(r=>r.id==='city-observatory-sky');
  assert.equal(found.length,1);
  return found[0];
};
const entry=get(data('content-catalog').destinations);
assert.equal(entry.name,'知識島星空望遠鏡');
assert.equal(entry.href,'knowledge-city.html?exhibit=observatory-sky&view=experiment');
assert.deepEqual(data('content-route-data').destinations[entry.href],{id:entry.id,type:'experiment'});
const listing={...entry,topic:data('content-catalog').topics[entry.topic]};
assert.deepEqual(get(data('knowledge-explore-data')),listing);
const search=get(data('unified-search-data'));
for(const [key,value] of Object.entries(listing))assert.deepEqual(search[key],value,key);
assert.ok(search.aliases.includes('臺中星空'));
for(const key of ['name','summary','caption','cover'])assert.ok(file('index.html').includes(entry[key]));
for(const f of ['index.html','articles.html','moon-phase-experiment.html','knowledge-island/landmarks.js']){
  const html=file(f).replaceAll('&amp;','&');
  assert.ok(html.includes(entry.name)&&html.includes(entry.href)&&!html.includes('臺中星空望遠鏡'),f);
}
assert.ok(file('city/taiwan-sky-view.js').includes('HYG 4.1'));
for(const f of ['city/sky-study.min.js','city/taiwan-sky-view.js','city/taiwan-sky.js','city/sky-painter.js']){
  assert.doesNotMatch(file(f),/Math\.random|geolocation|臺中星空望遠鏡/);
}
console.log('OK same experiment ID, filters, source, search, home, landmark and legacy alias');
