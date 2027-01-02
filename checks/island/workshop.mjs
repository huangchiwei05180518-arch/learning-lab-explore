// The building workshop reads the surveyed plan. Confirm that the survey it
// reads still matches the game, and that a bad move cannot look clean.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {source,openings,polygon} from './plan/source.mjs';
import {survey} from './plan/survey.mjs';
import {routes} from './plan/network.mjs';
import {overlaps} from './plan/audit.mjs';
import {stops} from '../../city/first-route.js';
import {shuttleEnvelope} from '../../city/shuttle.js?v=city-shuttle-1';
import {stationSite as rail,busLine,gym,civic} from '../../city/architecture/sites.js';
import {lots} from '../../city/architecture/reserves.js';
import {sizes,readSurvey,createWorld,inspect,proposal,describe,gap,area,spin} from '../../city/workshop/rules.js';

const read=file=>readFileSync(new URL('../../'+file,import.meta.url),'utf8');
const {data}=readSurvey(read('island-plan.html')),world=createWorld(data);
const close=(a,b,e=1e-4)=>assert.ok(Math.abs(a-b)<e,a+' / '+b);

// 1. Every survey field used here equals the live source, to its 5 decimals.
const live=routes(survey(await openings(source()))),text5=v=>JSON.stringify(v,(k,n)=>typeof n==='number'?Math.round(n*1e5)/1e5:n);
for(const key of ['entries','parts','zones','extent','transit','z01','doors','street','paving','paths','coast','links','river','pond'])
  assert.ok(text5(data[key])===text5(live[key]),key+' is out of date. Rebuild with node checks/island/plan/build.mjs');
assert.ok(text5(data.fields.terrain)===text5(live.fields.terrain),'terrain is out of date');
assert.deepEqual(data.z01.anchors,['plaza',...stops.map(s=>s[0])]);
assert.deepEqual(sizes.bus,[shuttleEnvelope.halfLength,shuttleEnvelope.halfWidth].map(n=>n*busLine.scale));
assert.equal(rail.scale,1);
assert.ok(read('checks/island/coach-clearance.mjs').includes(`box.max.x<=${sizes.train[0]}&&box.min.z>=-${sizes.train[1]}`));

// 2. Fifty destinations plus the branch, each once, all with a place to stand.
assert.equal(world.count,50);
assert.equal(new Set(world.entries.map(e=>e.id)).size,world.entries.length);
const post=world.entries.find(e=>e.id==='post-office'),[l,n,r,s]=lots.D;
if(!data.z01.postOffice)assert.equal(post.status,'施工中・PR #93');
close(world.units.get('post-office').area,(r-l)*(s-n));
for(const id of ['physics','museum','power-hall'])assert.ok(world.units.get(id).anchor,id);
for(const e of world.entries)if(!e.unit)assert.ok(e.eco||e.id==='plaza',e.id+' has no building');
close(world.units.get('sports').area,(gym.footprint[1]-gym.footprint[0])*(gym.footprint[3]-gym.footprint[2])*gym.scale**2,.01);

// 3. Geometry. Agree with the separate test that guards the plan itself.
const box=polygon([0,2,0,1]);
close(gap(box,polygon([5,6,0,1])),3);close(gap(box,polygon([5,6,5,6])),5);close(gap(box,polygon([1.5,4,0,1])),-.5);
close(gap(box,[[3,-1],[3,4]]),1);close(gap(box,[[1,3]]),2);
close(area([box,polygon([1,3,0,1]),polygon([.5,.7,.2,.4])]),3);
spin([1,0],90).forEach((v,i)=>close(v,[0,1][i]));
const solid=data.parts.filter(p=>p.layer==='ground'&&p.type!=='cover');
for(const a of solid)for(const b of solid)if(a.id<b.id)assert.equal(gap(a.poly,b.poly)<-1e-6,overlaps(a.poly,b.poly),a.id+' '+b.id);

// 4. Nothing moved, nothing new. The known rail cut is reported as existing.
for(const id of world.units.keys())assert.deepEqual(inspect(world,id,new Map()).filter(i=>!i.existing),[],id);
const cut=inspect(world,'police-station',new Map()).find(i=>i.code==='rail');
assert.ok(cut.existing&&cut.level==='error');close(cut.gap,-1.1,.02);

// 5. Deliberate mistakes, one for each kind of warning.
const at=(id,x,z,turn=0)=>{
  const u=world.units.get(id);
  return new Map([[id,{x:x-u.pivot[0],z:z-u.pivot[1],turn}]]);
};
const pivot=id=>world.units.get(id).pivot;
let caught=0;
function expect(id,poses,code,level,who){
  const hit=inspect(world,id,poses).find(i=>i.code===code&&!i.existing&&(!who||i.with.includes(who)));
  assert.ok(hit&&hit.level===level,`${id} should report ${code}: `+JSON.stringify(inspect(world,id,poses)));
  caught++;
}
expect('library',at('library',...pivot('school')),'overlap','error','school');
expect('library',at('library',pivot('school')[0],pivot('school')[1]-6),'door','error','school');
expect('library',at('library',pivot('library')[0],pivot('library')[1]+1),'narrow','warn','shopping-centre');
expect('market',at('market',...pivot('post-office')),'overlap','error','post-office');
const road=data.street[0];
expect('market',at('market',(road[0][0]+road[1][0])/2,(road[0][1]+road[2][1])/2),'road','error');
expect('market',at('market',...data.transit.track[48]),'rail','error');
expect('shuttle-shops',at('shuttle-shops',...data.transit.bus[0][30]),'bus','error');
expect('market',at('market',...data.z01.red[40].slice(0,2)),'rescue','error');
expect('market',at('market',(lots.Q[0]+lots.Q[2])/2,(lots.Q[1]+lots.Q[3])/2),'lot','warn');
expect('market',at('market',...data.river[20]),'water','error');
expect('market',at('market',150,0),'water','error');
expect('market',at('market',...data.paths.at(-1)[2]),'path','error');
const link=data.links.find(k=>k.from==='school'&&k.to==='library').line;
expect('market',at('market',(link[1][0]+link[2][0])/2,link[1][1]),'link','error','school');
expect('wafer-hall',at('wafer-hall',pivot('wafer-hall')[0],pivot('wafer-hall')[1]-.15),'narrow','warn','shuttle-shops');
expect('physics',at('physics',-9,-2),'anchor','approval');
expect('observatory',at('observatory',21,28),'nested','note','spaceport');
expect('shopping-centre',at('shopping-centre',-2.5,31.4),'together','note','cinema');
// A right angle swings the long library into its neighbour. Turning back clears it.
assert.ok(inspect(world,'library',at('library',...pivot('library'),90)).some(i=>i.code==='overlap'&&!i.existing));
// Moving out of an old conflict never raises it again as a new one.
assert.ok(inspect(world,'police-station',at('police-station',pivot('police-station')[0]+.5,pivot('police-station')[1])).find(i=>i.code==='rail').existing);

// 6. The proposal carries old and new positions and the same findings.
const poses=new Map([['library',{x:-8,z:0,turn:15}],['school',{x:0,z:0,turn:0}]]);
const plan=proposal(world,poses,{sha256:'0'.repeat(64),created:'2027-01-03T00:00:00.000Z'}),[c]=plan.changes;
assert.equal(plan.changes.length,1);
assert.deepEqual([c.id,c.from.x,c.from.z,c.to.x,c.to.z,c.from.azimuth,c.to.azimuth],['library',8,19.56,0,19.56,0,15]);
assert.deepEqual(c.delta,{x:-8,z:0,clockwise:15});
assert.ok(c.warnings.some(w=>w.code==='overlap'&&w.with[0]==='school'));
assert.deepEqual(JSON.parse(JSON.stringify(plan)),plan);
const text=describe(plan);
for(const part of ['圖書館（library）','舊座標：X 8、Z 19.56','新座標：X 0、Z 19.56（往西 8 m）','0° → 15°','[衝突] 與學校重疊','不會改動正式站'])
  assert.ok(text.includes(part),part);

// 7. The workshop stays out of the game page, and the game out of it.
for(const page of ['knowledge-city.html','index.html'])assert.ok(!read(page).includes('island-workshop'),page);
for(const file of ['rules.js','app.js'])for(const m of read('city/workshop/'+file).matchAll(/from '([^']+)'/g))assert.equal(m[1],'./rules.js');
console.log('OK',world.count,'destinations,',world.units.size,'movable units,',data.links.length,'walks,',caught,'deliberate mistakes caught');
