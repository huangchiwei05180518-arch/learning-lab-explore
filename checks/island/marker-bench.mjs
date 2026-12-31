// Numerical and geometry checks use the same two endpoint distributions as
// the published lesson. The exercise compares ensembles, not trajectories.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {windows,prepare,observe,reading} from '../../city/marker-bench.js';
import {buildSlitParts,detector} from '../../city/slit-apparatus.js';
import {sceneBytes,disposeBlock} from '../../city/architecture/resources.js';

const environment={window:{},document:{querySelector:()=>null}};
runInNewContext(readFileSync(new URL('../../quantum.js',import.meta.url),'utf8'),environment);
const {screenWeight,createSession}=environment.window.quantumDoubleSlitLab;
const session=createSession();
session.fillAllTo(400);
const original=JSON.stringify(session.experiments);
const first=prepare(session);
for(const [a,b] of windows){
  // Normalized detector coordinate x maps to [-1,1].
  assert(screenWeight(a+b-1,true)<.001);
  assert(screenWeight(a+b-1,false)>.9);
}
const view=observe(first,400,100);
assert.equal(JSON.stringify(view.rows[0]),JSON.stringify(session.experiments.double.hits));
assert.equal(JSON.stringify(view.rows[1]),JSON.stringify(session.experiments.marked.hits));
assert(reading(view).includes('400'));
assert.throws(()=>observe(first,200,0),RangeError);
assert.throws(()=>observe(first,400,10),RangeError);

const fresh=prepare(session,true);
assert.notEqual(first.reference[0],fresh.reference[0]);
assert.notEqual(first.recorded[0],fresh.recorded[0]);
for(const [n,percent] of [[100,0],[400,25],[100,50],[800,75],[800,100]]){
  const {rows}=observe(first,n,percent);
  assert.equal(rows[1].filter((sample,i)=>sample===first.recorded[i]).length,n*percent/100);
  assert.equal(rows[1].filter((sample,i)=>sample===first.plain[i]).length,n*(1-percent/100));
  assert(rows[0].every((sample,i)=>sample===first.reference[i]));
}
assert.deepEqual(observe(first,400,100),view);
assert.equal(JSON.stringify(session.experiments),original);
const boundary=[[.42,.5],[.46,.5],[.54,.5],[.58,.5]];
const exact=observe({...first,reference:[...boundary,...Array(96).fill([.5,.5])]},100,50);
assert.equal(exact.upper,2,'include left edge, exclude right edge');

const apparatus=buildSlitParts('double',[],null,view);
for(const [i,row] of view.rows.entries()){
  const vertices=apparatus.children.at(-2+i).geometry.attributes.position;
  assert.equal(vertices.count,12*row.length);
  for(const j of [0,199,399]){
    const index=j*12;
    const sy=.5-(vertices.getY(index)-detector.y)/detector.height;
    const sx=.5-(vertices.getZ(index)-detector.z)/detector.width;
    assert(Math.abs(sx-row[j][0])<1e-5);
    assert(Math.abs(2*sy-row[j][1]-i)<1e-5);
    assert(Math.abs(vertices.getX(index)-detector.x)<.015);
  }
}
disposeBlock(apparatus);
const large=buildSlitParts('double',[],null,observe(first,800,50));
const cost=sceneBytes(large);
assert(cost.total<1.2*1024**2);
disposeBlock(large);
console.log('PASS endpoint reuse, proportion and sample boundaries, fixed detector windows, two rows. Max instrument B',cost.total);
