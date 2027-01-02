// node checks/island/learning/build.mjs OUT
import {strict as assert} from 'node:assert';
import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {render} from './render.mjs';
import {assemble,verify} from './course.mjs';
import {floor,overlay} from './ground.mjs';
const out=process.argv[2];
assert.ok(out&&resolve(out)!==process.cwd(),'Give a separate output folder');
mkdirSync(out,{recursive:true});
const full=p=>join(out,p);
const save=(p,v)=>writeFileSync(full(p),v);
const csv=(file,rows)=>{
  const n=rows[0].length;
  const quote=s=>'"'+String(s??'').replaceAll('"','""')+'"';
  assert.ok(rows.every(r=>r.length===n));
  save(file,'\ufeff'+rows.map(r=>r.map(quote).join(',')).join('\r\n')+'\r\n');
};
const map=floor();
const plan=assemble(map);
const kinds=verify(plan);
const layout={source:plan.source,...overlay(map,plan.lines)};
const {places,materials,lines,goals}=plan;
const entries=Object.values(places);
const link=s=>new URL(s,plan.base).href;
assert.equal(layout.legs.length,48);
assert.equal(layout.legs.filter(q=>q.geometry==='transit').length,4);
assert.equal(layout.legs.filter(q=>q.geometry==='mallFloor').length,2);
const segment=new Map(layout.legs.map(a=>[a.to,a]));
const mode={sample:'總圖取樣',guide:'導覽段',proposal:'候選段',trail:'初訪引導',bus:'接駁',rail:'地面火車',metro:'地下捷運'};
const proof={walk:'平面雙向取樣，未逐段實走',transit:'轉乘示意，須驗乘車與出站',mallFloor:'只查水平通道，影城另驗樓梯與電梯'};
const rows=[['線別','站序','地點 ID','島上名','前站 ID','可轉支線','類型','記憶線索','學習目標草案','現場動作草案','出口回想草案','核對依據','待補或持續檢查','地點入口','轉場方式','取樣範圍','素材參照','既有目標 ID']];
const refs=[['地點 ID','島上名','類別','共用 ID','共用名稱','現地標示','正式入口','用途']];
for(const p of entries){
  const a=segment.get(p.id);
  assert.equal(a?.from??null,p.prior);
  rows.push([p.code,p.index,p.id,p.name,p.prior,p.transfer.join(' '),p.mode,p.cue,p.goal,p.action,p.prompt,p.evidence,p.nextWork,link(p.href),a?mode[a.mode]:'起點',a?proof[a.geometry]:'起點',p.materials.join(' '),p.goals.join(' ')]);
  for(const key of p.materials){
    const {id,type,name,href}=materials[key];
    const local=p.observations.find(t=>t.card===key);
    refs.push([p.id,p.name,type,id,name,local?.localLabel,link(href),local?'觀察點 '+local.id:'延伸索引']);
  }
  for(const id of p.goals){
    const g=goals[id];refs.push([p.id,p.name,'goal',id,g.name,g.source,link(g.href),g.zone]);
  }
}
csv('stations.csv',rows);csv('crosswalk.csv',refs);
save('course.json',JSON.stringify(plan,null,2)+'\n');
save('ground.json',JSON.stringify(layout)+'\n');
render(out);
const receipt={source:plan.source,lines:lines.length,places:entries.length,edges:layout.legs.length,goals:Object.keys(goals).length,related:kinds,referenceRows:refs.length-1,lookupLabels:plan.nameReview};
save('audit.json',JSON.stringify(receipt,null,2)+'\n');
console.log(JSON.stringify(receipt));
