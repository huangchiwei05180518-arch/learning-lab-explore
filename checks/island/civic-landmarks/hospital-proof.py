"""Validate raw browser/expansion results and retain compact, portable PR evidence."""
import argparse,hashlib,json,shutil,subprocess
from pathlib import Path
from receipt import audit

ap=argparse.ArgumentParser(description=__doc__)
ap.add_argument('folder',type=Path,help='raw clinic evidence')
ap.add_argument('--out',type=Path,default=Path(__file__).parent/'proof')
args=ap.parse_args()
root=args.folder
read=lambda p:json.loads(p.read_text())
growth=root/'growth'
d=read(growth/'growth.json')
data=d['tests']
layouts=read(root/'layouts/layouts.json')
assert len(layouts)==9
seen=set()
d['layouts']=[]
for row in layouts:
    pair={e['bay']:e['kind'] for e in row['entries']}
    signature=tuple(pair.get(x) for x in ('front','rear'))
    seen.add(signature)
    model=row['geometry']
    assert model['stops']==13+len(pair)==13+len(model['units'])
    assert model['segments']>0
    count=model['sizes']['inside'].get('surfaceSamples',0)
    assert bool(count)==bool(pair)
    d['layouts'].append(dict(front=signature[0],rear=signature[1],stops=model['stops'],
                             samples=model['segments'],surfaceSamples=count))
assert len(seen)==9
# Compare each non-fullscreen capture against the matching build of the old
# island. This is distinct from the stock before-close vs after-open test.
d['nonFullscreen320']={}
for mode in ('study','study-touch'):
    hashes={}
    for phase in ('circulation','reopen'):
        name='320-hospital-'+phase+'.png'
        original=(root/('base-'+mode)/name).read_bytes()
        assert (root/mode/name).read_bytes()==original
        hashes[phase]=hashlib.sha256(original).hexdigest()
    d['nonFullscreen320'][mode]=hashes
assert data['zero']==data['removed']
for angle in d['angles']:
    assert (growth/'zero'/(angle+'.png')).read_bytes()==(growth/'removed'/(angle+'.png')).read_bytes()
for name,n in [('zero',0),('ward',1),('theatre',1),('both',2),('removed',0)]:
    row=data[name]
    assert row['stops']==13+n and len(row['units'])==n
    assert len([s for s in (growth/name/'roster.diff').read_text().splitlines()
                if s.startswith('+ ')])==n
    if not n:continue
    assert sorted(r['width'] for r in row['visits'])==[320,390,1280]
    for visit in row['visits']:
        w=visit['width']
        marks=read(growth/name/f'{w}-events.json')
        assert not visit['physical'] and visit['peak']==max(m['total'] for m in marks)<=24*1024**2
        assert len(visit['steps'])==row['stops']
        orig=[s for s in read(root/str(w)/'walk.json')['steps'] if s['tag'].startswith('clinic-')
              and s['tag'][-2:].isdigit() and s['tag']!='clinic-00']
        base=[[s['step'],s['pose']] for s in orig]
        assert len(base)==13 and base==visit['steps'][:11]+visit['steps'][-2:]
        visit['added']=visit.pop('steps')[11:-2]

d['bothWithStudy']=[]
d['door']={}
middle=float(subprocess.check_output(['node','--input-type=module','-e',"""
    import {clinic} from './city/architecture/sites.js';
    import {hospitalPlan} from './city/architecture/civic-landmarks/hospital-plan.js';
    console.log(clinic.world(0,hospitalPlan.mid)[1]);
"""],cwd=Path(__file__).resolve().parents[3],text=True))
for w in [1280,390,320]:
    walk=read(root/str(w)/'walk.json')
    assert walk['passed'] and not walk.get('smoothnessWarnings')
    original=audit(root/str(w),'clinic',w)
    expanded=audit(root/'stress'/'clinic'/str(w),'clinic',w,extra_clinic_stops=2)
    path=expanded['routes']['clinic']
    assert not expanded['smoothnessWarnings']
    assert original['routes']['clinic']==path[:12]+path[-2:]
    assert [item[0] for item in path[12:14]]==[u[-1][0] for u in data['both']['units']]
    assert expanded['controls']==original['controls'] and len(expanded['controls'])==6
    assert expanded['gzipBytes']['clinic-activities']==original['gzipBytes']['clinic-activities']>0
    d['bothWithStudy'].append(expanded)
    ops=read(root/'slow'/str(w)/'steps.json')
    gates={r['name']:r for r in ops['rows']}
    assert not ops['physical'] and all(r['page']==1 and r['live'] and not r['mask'] for r in gates.values())
    assert gates['waiting']['busy'] and not gates['back-out']['busy']
    assert gates['inside']['active']==['clinic','clinic/inside']
    assert gates['street-again']['active']==['clinic']
    assert set(ops['passages'])=={'cancel','in','out'}
    for key,passage in ops['passages'].items():
        folder=root/'slow'/str(w)/key
        samples=read(folder/'path.json')['samples']
        pics=[s for s in samples if 'photo' in s]
        assert len(pics)==passage['count']>5 and min(s['light'] for s in pics)==passage['minLight']>4
        assert max(s['delta'] for s in samples)==passage['largestStep']<.56
        assert all((folder/(str(s['photo'])+'.jpg')).stat().st_size for s in pics)
        if key in ('in','out'):
            center=[s for s in pics if abs(s['z']-middle)<.19]
            assert len(center)>=6
            differences=[b['z']-a['z'] for a,b in zip(center,center[1:])]
            assert all((dz<0 if key=='in' else dz>0) for dz in differences)
            gap=max(map(abs,differences))
            assert gap<(.04 if key=='in' else .084)
            passage['middle']=dict(z=round(middle,4),maxStep=round(gap,5),
                                   frames=[[s['photo'],round(s['z'],5)] for s in center])
            if key=='in' and w==320:
                sequence=[min(center,key=lambda s:abs(s['z']-middle-shift))
                          for shift in [0,-.033,-.068,-.103,-.138,-.174]]
                assert len({s['photo'] for s in sequence})==6
                passage['sequence']=[s['photo'] for s in sequence]
                for num,s in enumerate(sequence):
                    shutil.copyfile(folder/(str(s['photo'])+'.jpg'),
                                    args.out/f'clinic-opening-{num}.jpg')
    if w==320:assert gates['retry']['pose']==gates['recovered']['pose']==gates['guided']['pose']
    marks=read(root/str(w)/'events.json')
    phases=[m for m in marks if m['id']=='clinic/inside']
    assert [m['phase'] for m in phases if m['phase']!='interior-build']==[
        'interior-request','interior-admit','interior-ready','interior-release']
    steps={s['tag']:s for s in walk['steps']}
    for i in range(14):
        assert steps[f'clinic-{i:02}']['inside']==(['clinic/inside'] if 2<=i<=12 else [])
    assert steps['clinic-00']['pose']==steps['clinic-13']['pose']
    assert all(s['earned']==steps['clinic-00']['earned'] for s in steps.values())
    load={r['phase']:r for r in walk['traffic']}
    assert any('hospital-inside.js' in f['url'] for f in load['clinic-inside']['files'])
    assert not any('hospital-inside.js' in f['url'] for k in ('plaza','clinic-street') for f in load[k]['files'])
    health=read(root/'study-full'/f'{w}.log')
    assert health['buffers']['created']==health['buffers']['deleted'] and not health['buffers']['bytes']
    assert health['releases']==3 and max(health['cameraMeanDelta'])<1.4
    d['door'][w]=dict(physical=False,passages=ops['passages'],door={k:round(v['pose']['z'],5) for k,v in gates.items()},
                     events=[[m['phase'],m['total'],round(m['z'],3)] for m in phases if m['phase']!='interior-build'],
                     releaseCount=sum(m['phase']=='interior-release' for m in phases),
                     coldScene=marks[0]['total'],street=next(m['total'] for m in marks if m['phase']=='ready'),
                     home=marks[-1]['total'],fullStudy=health)

for src,dest in [('zero/west','original'),('ward/west','ward'),('theatre/west','theatre'),('both/west','both'),
                 ('zero/front','original-front'),('ward/front','ward-front'),('zero/rear','original-rear'),('theatre/rear','theatre-rear'),
                 ('both/390-12','ward-visit'),('both/390-13','theatre-visit')]:
    shutil.copyfile(growth/(src+'.png'),args.out/('clinic-'+dest+'.png'))
for tag in ['waiting','back-out','retry','inside']:
    shutil.copyfile(root/'slow/320'/(tag+'.png'),args.out/('clinic-door-'+tag+'.png'))
assert read(root/'hidden/angles.json')==read(root/'model-after/angles.json')
assert (root/'hidden/angle-0.png').read_bytes()!=(root/'model-after/angle-0.png').read_bytes()
shutil.copyfile(root/'hidden/angle-0.png',args.out/'clinic-hidden.png')
(args.out/'clinic-growth.json').write_text(json.dumps(d,ensure_ascii=False,indent=1)+'\n')
print('PASS',[(name,len(r.get('visits',[])))for name,r in data.items()],list(d['door']))
