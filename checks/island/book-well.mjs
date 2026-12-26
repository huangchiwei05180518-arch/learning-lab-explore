// Protect the exact vertical view under the west balcony edge.
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from '../../vendor/three.module.js';
import {mall} from '../../city/architecture/sites.js';
import {mall as build} from '../../city/architecture/mall.js';
const {x,z,tip}=mall.well,list=[];
let count=0;
for(const _ of build(list)){for(const m of list)if(m.groupid==null)m.groupid=count;count++;}
const meshes=list.filter(o=>o.isMesh&&!o.userData.active&&o.userData.architecture!=='light');
for(const m of meshes)m.updateMatrixWorld(true);
for(const [a,b] of [[.86,.43],[.7,-.35],[-1.15,-.41],[1.22,-.96]]){
 const r=new Raycaster(new Vector3(x+a,1.76,z+b),new Vector3(0,1,0),.001,tip);
 const hits=r.intersectObjects(meshes,false);
 const visible=hits[0];
 assert.equal(visible?.object.userData.architecture,a===1.22?'shell':'glass');
 assert.ok(hits.some(t=>t.object.userData.architecture==='glass'&&t.point.y>12));
 console.log([a,b],hits.map(t=>[t.object.groupid,t.object.userData.architecture,+t.point.y.toFixed(4),t.faceIndex]));
}
