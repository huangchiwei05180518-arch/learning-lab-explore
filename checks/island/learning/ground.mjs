// Rebuildable overlay only. Learning goals and the order of the stops contain no x/z coordinates.
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {finder,clear,length} from '../plan/network.mjs';
import {box,places} from '../plan/source.mjs';
import {exteriorLeg} from '../../../city/island-trail.js';

export const root=new URL('../../../',import.meta.url);
export function floor(){
  const html=readFileSync(new URL('island-plan.html',root),'utf8');
  const map=JSON.parse(html.match(/id="survey">(.*)<\/script>/)[1]);
  const current=places();
  assert.equal(current.length,map.entries.length);
  for(const a of current){
    const b=map.entries.find(p=>p.id===a.id);
    assert.ok(b,'Regenerate the plan for '+a.id);
    for(const key of ['name','href','floor'])assert.equal(a[key],b[key],a.id+' '+key);
    assert.ok(Math.hypot(...a.point.map((n,i)=>n-b.point[i]))<1e-4,a.id+' moved');
  }
  return map;
}

function rides({bus,track,stations,subway}){
  assert.equal(bus.length,2);
  const ix=track.findIndex(([x])=>x>=stations[0].point[0]);
  assert.ok(ix>=0);
  return new Map([
    ['shuttle-shops/shuttle-plaza',['bus',bus[1].toReversed()]],
    ['shuttle-plaza/shuttle-old',['bus',bus[0].toReversed()]],
    ['island-station/island-sports',['rail',track.slice(ix)]],
    ['metro-centre/metro-campus',['metro',subway.map(s=>s.train)]]
  ]);
}
export function overlay(map,lines){
  const entries=new Map(map.entries.map(e=>[e.id,e]));
  const buildings=map.parts.filter(p=>p.layer==='ground'&&p.type==='building').map(p=>box(p.poly));
  const outside=(x,z)=>!buildings.some(([l,r,n,s])=>x>l-.065&&x<r+.065&&z>n-.065&&z<s+.065);
  const around=finder(map.fields.pass,outside),inside=finder(map.fields.pass);
  const transit=rides(map.transit);
  const result=[];
  for(const {code,from,via}of lines){
    let start=from;
    for(const end of via){
      const pair=start+'/'+end;
      const p=entries.get(start),q=entries.get(end);
      let mode,line;
      const mall=code==='C'&&(end==='cinema'||start==='cinema');
      const official=map.links.find(r=>r.from===start&&r.to===end||r.from===end&&r.to===start);
      if(transit.has(pair)){
        [mode,line]=transit.get(pair);
      }else if(code==='A'&&start!=='plaza'){
        const leg=exteriorLeg(start,end);
        mode='trail';line=[[leg.start.x,leg.start.z],...leg.path.map(p=>p.slice(0,2))];
      }else if(official){
        mode=official.kind;line=official.from===start?official.line:official.line.toReversed();
      }else{
        mode='proposal';line=(mall?inside:around)(p.point,q.point);
      }
      assert.ok(line?.length>1,'No route '+pair);
      const walk=!transit.has(pair);
      // The museum door is inset in the facade. This aisle uses the real exterior guide.
      const permit=mall||pair==='physics/museum'?undefined:outside;
      if(walk)for(let i=1;i<line.length;i++){
        const a=line[i-1],b=line[i];
        assert.ok(clear(a,b,permit)&&clear(b,a,permit),'Inspect '+pair+' at '+a+' → '+b);
      }
      result.push({code,from:start,to:end,mode,geometry:walk?(mall?'mallFloor':'walk'):'transit',
        metres:walk?Math.round(length(line)*10)/10:null,
        points:line.map(row=>row.map(v=>Number(v.toFixed(5))))});
      start=end;
    }
  }
  return {
    landmarks:Object.fromEntries(map.entries.map(e=>[e.id,e.point])),
    legs:result,coast:map.coast,river:map.river,pond:map.pond,terrain:map.fields.terrain,
    paving:map.paving,street:map.street,paths:map.paths,
    structures:map.parts.filter(p=>p.layer==='ground'&&p.type==='building').map(p=>p.poly),
    bounds:map.extent
  };
}
