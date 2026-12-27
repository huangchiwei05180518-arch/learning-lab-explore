// Compare the view target with the model that was actually resident after
// each walk. Distance to the selected feature is not a level of detail.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {blocks} from '../../../city/architecture/blocks.js';

const views=new Map();
for(const b of blocks)for(const name of b.places)views.set(name,b.room?'island':b.id);
views.set('rocket',views.get('spaceport'));
views.set('camp-visitor','camp-visitor');
const paths=process.argv.slice(2);
assert(paths.length,'Pass one or more directories containing width/walk.json');
console.log('visit,width,target,position,metres,resource,level,nearby,x,z,height');
for(const folder of paths)for(const width of [320,390,1280]){
  const data=JSON.parse(readFileSync(join(folder,String(width),'walk.json')));
  assert(data.passed&&!data.errors.length&&data.width===width&&data.touch===(width!==1280));
  for(const [name,[x,z]] of data.plan)for(const position of ['approach','side']){
    const step=data.steps.find(row=>row.tag===name+'-'+position);
    assert(step?.residency?.length,name+' '+position);
    const target=views.get(name);
    assert(target,name);
    const {pose:p}=step;
    const metres=Math.hypot(p.x-x,p.z-z);
    assert(p.mode==='walk'&&!p.flying&&Math.abs(metres-step.metres)<.00051);
    const list=step.residency;
    const item=list.find(([key])=>key===target||key.startsWith(target+'/'));
    assert(item,[folder,width,name,position,'target model absent']);
    const [resource,level]=item;
    assert(['base','far','near','local'].includes(level));
    if(name==='cinema')assert(level==='near'&&Math.abs(p.elevation-2.55)<.001);
    const nearby=list.filter(([,v])=>v==='near').map(([key])=>key).join(' ');
    const label=folder.split('/').filter(Boolean).at(-1);
    console.log([label,width,name,position,metres.toFixed(3),resource,level,nearby,p.x.toFixed(3),p.z.toFixed(3),p.elevation].join(','));
  }
}
