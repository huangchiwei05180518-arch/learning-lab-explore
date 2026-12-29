// The old atlas test covers culling. Check the geometry-only shelf glyphs
// separately, and confirm which way each of the three harbour boards reads.
import assert from 'node:assert/strict';
import {buildCampusReading} from '../../city/campus-reading.js';
import {studio} from '../../city/architecture/studio.js';
import {portico,pierDeck} from '../../city/architecture/pier-deck.js';
import {pierPlane} from '../../city/passenger-pier.js';

const meshes=[];
buildCampusReading({box(){}},(vertices,colour)=>meshes.push({vertices,colour}));
const triangles=meshes.reduce((n,m)=>n+m.vertices.length/9,0);
assert.ok(triangles<1500,triangles);

// Every strip consists of two triangles. Compare the actual ink extents
// from both eyes after normalising for scale, inset and viewing direction.
function runs(vertices,side,z){
  const edges=[];
  for(let i=0;i<vertices.length;i+=18){
    const [x,y,d,,v,,u,,e]=vertices.slice(i,i+9);
    if(Math.sign(d-z)!==side)continue;
    assert.ok(d===e&&y>v&&side*(u-x)>0);
    edges.push([side*x,y,side*u,v]);
  }
  assert.ok(edges.length>60);
  const l=Math.min(...edges.map(e=>e[0])),t=Math.max(...edges.map(e=>e[1]));
  const height=t-Math.min(...edges.map(e=>e[3]));
  return edges.map(row=>row.map((n,k)=>Math.round((k%2?t-n:n-l)/height*1e5)));
}
const words=meshes.filter(m=>m.colour===0xffefc1);
assert.equal(words.length,4);
const forms=[];
for(const [i,{vertices}] of words.slice(0,2).entries()){
  const board=meshes[meshes.indexOf(words[i])-1];
  const z=board.vertices[2];
  const front=runs(vertices,-1,z),back=runs(vertices,1,z);
  assert.deepEqual(front,back);
  forms.push(front);
}
assert.notDeepEqual(forms[0],forms[1]);

const plates=[],boxes=[];
for(const draw of [portico,pierDeck]){
  const s=studio([]);
  draw({...s,sign:(name,x,y,z,w,h,yaw)=>plates.push({name,x,y,z,side:Math.sign(Math.sin(yaw))}),
    box:(colour,x,y,z,w,h,d)=>boxes.push({x,y,z,w,h,d})});
  s.finish();
}
for(const [name,reverse] of [['客運棧橋','沿港灣步道回岸'],['往棧橋','候船棚'],['觀海','客運棧橋']]){
  const a=plates.find(p=>p.name===name&&p.side===-1);
  const b=plates.find(p=>p.name===reverse&&p.side===1);
  assert.ok(a&&b&&a.x<b.x&&b.x-a.x<.2&&a.y===b.y&&a.z===b.z,name);
  assert.ok(boxes.some(r=>r.x-r.w/2>a.x&&r.x+r.w/2<b.x&&Math.abs(r.y-a.y)<.002&&
    r.z===a.z&&r.h>.2&&r.d>.7),name);
  if(name==='觀海')assert.ok(a.x<pierPlane.end&&b.x>pierPlane.end);
}
console.log('PASS two shelf pairs, three backed harbour signs,',triangles,'outdoor glyph and backing triangles');
