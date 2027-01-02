/** Offline cross-checks for the island model, the scale switch and the
 *  actual walkable instrument. Refresh orrery-jpl.json as in orrery.md. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as full from '../../vendor/astronomy-engine-2.1.19.js';
import {AU,DAY,RAD,FIRST,LAST,parseTime,timeValue,ephemeris,worlds,dimensions,
  onOrbit,cross,unit,dot,mul} from '../../city/orrery/orbits.js';
import {ellipse,frame,projection,ruler} from '../../city/orrery/projection.js';
import {orrery,deckDecision,meter} from '../../city/architecture/sky-plan.js';
import {fixtureAt,dial} from '../../city/architecture/sky-studio.js';
import {skyDeck as site} from '../../city/architecture/sites.js';

const close=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<t,[a,b,t].join(' '));
const vector=(u,v,t)=>u.forEach((a,i)=>close(a,v[i],t));
const table=JSON.parse(readFileSync(new URL('orrery-jpl.json',import.meta.url)));
assert.equal(AU,149597870.7);
assert.equal(worlds.length,9);
assert.deepEqual(worlds.map(p=>p.key),['Sun','Mercury','Venus','Earth','Mars','Jupiter','Saturn','Uranus','Neptune']);
assert.equal(parseTime(timeValue(FIRST)),FIRST);
assert.equal(parseTime(timeValue(LAST)),LAST);
assert.equal(parseTime('2024-02-29T04:05'),Date.UTC(2024,1,29,4,5));
for(const bad of ['','2023-02-29T21:00','2024-01-23T24:00','2100-01-01T00:00','1999-12-31T23:59','2026-01-01','2026-01-01T20:25Z'])assert.equal(parseTime(bad),null);
for(const t of [NaN,LAST+1,FIRST-1])assert.throws(()=>ephemeris(t),RangeError);
let worst=0,range=0,diff=0;
const results=[];
for(const {utc,km} of table.samples){
  const actual=ephemeris(parseTime(utc));
  for(let i=0;i<8;i++){
    const p=actual[i+1],target=km[i];
    const a=unit(target),b=unit(p.pos);
    assert.ok(dot(a,b)>.9999);
    const arcsec=Math.asin(Math.hypot(...cross(a,b)))*3600/RAD;
    const deltaKm=AU*p.distance-Math.hypot(...target);
    const ppm=1e6*Math.abs(deltaKm)/Math.hypot(...target);
    results.push({utc,name:p.name,arcsec,deltaKm,ppm});
    worst=Math.max(worst,arcsec);range=Math.max(range,ppm);diff=Math.max(diff,Math.abs(deltaKm));
    assert.ok(arcsec<30&&ppm<55,p.name+' '+utc+' '+arcsec+' '+ppm);
  }
}
assert.equal(results.length,40);
console.log('JPL Horizons • 40 heliocentric vectors. Max errors in arcseconds, ppm, km',worst,range,diff);
if(process.argv.includes('--json'))console.log(JSON.stringify(results));

const box={x:11,y:75,w:351,h:506};
const base={angle:0,height:Math.PI/2,detailHeight:0,detailAngle:0,inner:false};
for(let i=0;i<=100;i++){
  const t=FIRST+(LAST-FIRST)*i/100;
  const now=new Date(t);
  const positions=ephemeris(t);
  const whole=projection(positions,{...base,trueScale:true,index:3},box,0);
  const large=projection(positions,{...base,trueScale:false,index:3},box,0);
  assert.equal(whole.bodies.length,9);
  assert.equal(large.bodies.length,9);
  for(const [index,p] of positions.entries()){
    const equator=full.HelioVector(p.key,now);
    const ecl=full.RotateVector(full.Rotation_EQJ_ECL(),equator);
    vector(p.pos,[ecl.x,ecl.y,ecl.z],1e-10);
    const [x,y,z]=p.basis;
    for(const v of [x,y,z,p.normal,p.pole])close(Math.hypot(...v),1);
    close(dot(x,y),0);vector(cross(x,y),z);
    vector(p.pole,mul(y,p.retrograde?-1:1));
    const v=frame(p,0,0);
    // True obliquity can be read off the canvas in measurement mode.
    vector(v.project(p.normal),[0,1,0]);
    vector(v.project(p.pole),[Math.sin(p.tilt*RAD),Math.cos(p.tilt*RAD),0]);
    if(p.orbit){
      const {orbit}=p;
      assert.ok(orbit.semi>0);
      vector(onOrbit(orbit,1,0),p.pos);
      for(let j=0;j<=20;j++){
        const a=j*.1*Math.PI,point=onOrbit(orbit,Math.cos(a),Math.sin(a));
        close(dot(point,p.normal),0);
        assert.ok(Math.hypot(...point)>0);
      }
    }
    if(p.orbit){
      const oblique=projection(positions,{...base,trueScale:false,index,angle:1.83,height:.275},box,0);
      for(const v of [whole,large,oblique]){
        const body=v.bodies.find(entry=>entry.i===index);
        const [cx,cy,rx,ry,rot]=ellipse(body,v);
        for(let j=0;j<24;j++){
          const a=j*Math.PI/12;
          const [px,py]=v.point(onOrbit(p.orbit,Math.cos(a),Math.sin(a)),body.scale);
          const x=px-cx,y=py-cy,c=Math.cos(rot),s=Math.sin(rot);
          close(Math.hypot((c*x+s*y)/rx,(c*y-s*x)/ry),1,1e-7);
        }
      }
    }
    const d=dimensions(p,true);
    const s=whole.bodies[index],l=large.bodies[index];
    assert.equal(d.scale,1);
    close(s.radius*AU/whole.ppu,p.km,1e-8);
    close(s.x-whole.bodies[0].x,p.pos[0]*whole.ppu);
    close(s.y-whole.bodies[0].y,-p.pos[1]*whole.ppu);
    close((l.x-large.bodies[0].x)/l.scale,p.pos[0]*large.ppu);
    close((l.y-large.bodies[0].y)/l.scale,-p.pos[1]*large.ppu);
    assert.ok(s.radius<1&&l.radius>2);
    for(const f of [0,.13,.33,.69,.95,1]){
      const pose=projection(positions,{...base,trueScale:true,index},box,f);
      const {pixels,km}=ruler(pose.ppu);
      assert.ok(pixels>20&&pixels<=88.001);
      close(km/pixels,2*p.km/(2*pose.selected.radius),1e-6);
      const [a,b,c]=pose.selected.basis;
      vector(cross(a,b),c);
      if(f===1){
        assert.equal(pose.bodies.length,1);
        close(pose.selected.x,box.x+box.w/2);close(pose.selected.y,box.y+box.h/2);
      }
    }
  }
}
console.log('OK 101 epochs, 909 body attitudes, orbital planes and 5454 same-scale projections');

const testTime=parseTime('2026-12-16T21:00');
const next=ephemeris(testTime+DAY/24);
for(const [i,p] of ephemeris(testTime).entries()){
  close(p.tilt,[7.25,.026,177.36,23.44,25.2,3.12,26.74,97.77,28.36][i],.08);
  const delta=(next[i].spin-p.spin+Math.PI*5)%(2*Math.PI)-Math.PI;
  assert.equal(Math.sign(delta),p.retrograde?-1:1);
  assert.ok(dot(cross(p.basis[0],next[i].basis[0]),p.pole)>0);
}
const reference=ephemeris(parseTime('2000-01-01T12:00'));
for(const [i,[x,z]] of dial.entries()){
  const p=reference[i+1];
  close(p.pos[0]*p.scale*.763,x,.00051);
  close(-p.pos[1]*p.scale*.763,z,.00051);
}
const [x,z,yaw]=site.pose(orrery.views[0]);
assert.equal(fixtureAt({x,z,yaw})[0],orrery.id);
assert.equal(deckDecision(x,z),true);
assert.equal(deckDecision(...site.world(...orrery.position)),false);
const [left,right,south,north]=site.lane;
// Since the twinkle plate was mounted on the west post, the edge
// underneath its face is solid. Check the full approach past it, including
// the original outer edge everywhere beyond its collision envelope.
const edge=south+.02;
const beside=Math.max(edge,meter.z+meter.width/2+.17);
assert.ok(north-.02-beside>=1.80,'keep 1.80 m of uninterrupted passage');
for(let u=left+.05;u<right;u+=.05){
  for(const v of [beside,0,north-.02])
    assert.equal(deckDecision(...site.world(u,v)),true,'approach '+[u,v]);
  const under=Math.abs(u-meter.x)<meter.depth/2+.195 && Math.abs(edge-meter.z)<meter.width/2+.151;
  assert.equal(deckDecision(...site.world(u,edge)),!under,'edge '+u);
}
assert.equal(deckDecision(...site.world(meter.x,meter.z)),false);
console.log('OK direct/retrograde spins, real desk epoch, eight mounting pins, reach and clear lane');
