"""Run nine hospital rosters against three gallery catalogues. Uses a temporary copy of the unexpanded city."""
from pathlib import Path
import hashlib
import itertools
import json
import re
import shutil
import subprocess
import sys
import tempfile

src = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[3]
roster = 'city/architecture/civic-landmarks/hospital-areas.js'
growth = 'checks/island/clinic-growth.mjs'
records = []
with tempfile.TemporaryDirectory(prefix='line3-wards-') as temp:
    tree = Path(temp)/'island'
    shutil.copytree(src, tree, ignore=shutil.ignore_patterns('.git','__pycache__','node_modules','proof','upstream.tar'))
    initial = (tree/roster).read_text()
    test = (tree/growth).read_text()
    before = 'for(const bench of clinicPoints)'
    assert test.count(before) == 1
    test = test.replace(before,"""const {hospitalPlan:layout}=await import('../../city/architecture/civic-landmarks/hospital-plan.js');
for(const z of [-9.385,-8.35,-7.315]){
  for(let i=-34600;i<=-30600;i++)step(i/1000,z);
}
assert.equal(tour.stops.length,13+layout.rooms.length+(e?6+healthWorks.length:0));
console.log('plan',JSON.stringify({units:layout.rooms.map(r=>[r.kind,r.bay]),width:site.footprint[1]-site.footprint[0],
  stops:tour.stops.length,rear:site.footprint[2],bridge:layout.paths,facade:layout.panels.length,roofs:site.roofs}));
"""+before)
    (tree/growth).write_text(test)
    for combo in itertools.product(['','ward','theatre'],repeat=2):
        content = initial
        expected = []
        for kind,bay,unit,first in zip(combo,['front','rear'],['recovery','surgery'],['ward','theatre']):
            if not kind:
                continue
            old = "  // {id:'"+unit+"',kind:'"+first+"',bay:'"+bay+"'},"
            assert content.count(old)==1
            content = content.replace(old,old.replace('// ','').replace(first,kind))
            expected.append([kind,bay])
        (tree/roster).write_text(content)
        for catalog in ('empty','normal','deep'):
            cmd = ['node','--no-warnings',growth]
            if catalog!='normal':
                cmd.append('--'+catalog)
            out = subprocess.check_output(cmd,cwd=tree,text=True)
            row = json.loads(next(s[5:] for s in out.splitlines() if s.startswith('plan ')))
            assert row['units']==expected and len(row['roofs'])==1+len(expected)
            hits,points,stops = map(int,re.search(r'PASS clinic (\d+) rays (\d+) walk positions (\d+) stops',out).groups())
            assert row['stops']==stops=={'empty':13,'normal':22,'deep':37}[catalog]+len(expected)
            margins = {label:float(value)for label,value in re.findall(r'ceiling (full|distant) \d+ margin (\S+)',out)}
            assert len(margins)==2 and min(margins.values())>0
            assert (catalog!='empty')==('both sign faces and 54 sightlines' in out)
            row.update(catalog=catalog,sha256=hashlib.sha256(content.encode()).hexdigest(),
                       rays=hits,steps=points,ceilingMargin=margins,extraSeamSamples=12003)
            records.append(row)
            print(combo,catalog,stops,'stops',points,'positions',file=sys.stderr,flush=True)
assert len(records)==27
print(json.dumps(records,ensure_ascii=False,indent=1))
