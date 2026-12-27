"""Audit raw Playwright traces and write a small public receipt without local URLs."""
import argparse
import json
from pathlib import Path

LIMIT = 24*1024**2
COUNTS = {'clinic':13, 'school':6, 'library':6, 'air':18, 'port':12}

def read(path):
    return json.loads(path.read_text())

def audit(folder, area, width, extra_clinic_stops=0):
    data = read(folder/'walk.json')
    marks = read(folder/'events.json')
    assert data['passed'] and not data['errors'] and data['width'] == width
    assert data['touch'] == (width < 600) and not data['physical']
    assert data['dpr'] == (2 if width<600 else 1)
    assert not data['allocations'].get('overlap') and not data['allocations']['maps']
    assert all(m['total']==sum(m[k] for k in ['base','near','far','local','build']) for m in marks)
    peak = max(m['total'] for m in marks)
    assert peak == data['peak']['total'] <= LIMIT
    assert all(not m['glAtlas'] for m in marks if m['phase'] in ('release','request'))
    admissions = []
    for a,b in zip(marks,marks[1:]):
        if a['phase'] not in ('admit','interior-admit'):
            continue
        part = 'local' if a['phase']=='interior-admit' else 'near'
        assert a['id'] == b['id'] and b['phase'] == a['phase'].replace('admit','ready')
        assert not a[part] and b[part]>0
        upper = a['total']+b[part]
        assert upper<=LIMIT,(area, upper)
        admissions.append([a['id'], a['total'], b[part], upper])
    assert admissions
    groups = {row['phase']:row for row in data['traffic']}
    for phase, entry in groups.items():
        assert entry['encoded']==sum(f['encoded'] for f in entry['files'] if f['transfer']),phase
    assert groups['plaza']['encoded'] <= 896*1024
    assert groups['return']['encoded']==0
    assert groups.get('revisit-and-back',{'encoded':0})['encoded']==0
    stages = list(COUNTS) if area=='chain' else [area]
    steps = data['steps']
    routes = {}
    for stage in stages:
        district = [groups[stage+'-street'], groups[stage+'-inside']]
        for metric,limit in (('encoded',96),('decoded',320)):
            assert sum(t[metric] for t in district) <= limit*1024
        path = []
        count=COUNTS[stage]+(extra_clinic_stops if stage=='clinic' else 0)
        for n in range(count+1):
            tag = f'{stage}-{n:02}'
            s = next(row for row in steps if row['tag']==tag)
            assert s['near']==[stage] and s['overflow']<2 and not s['pose']['flying']
            assert (folder/(tag+'.png')).stat().st_size > 0
            path.append([s['step'] or s['where'],*[round(s['pose'][k],4) for k in ['x','z','elevation','yaw','pitch']]])
            if n:
                trace = read(folder/tag/'path.json')
                assert trace['samples'] and trace['end']==s['pose']
                for sample in trace['samples']:
                    if 'photo' in sample:
                        assert sample['light']>4 and (folder/tag/(str(sample['photo'])+'.jpg')).stat().st_size>0
        assert path[0][1:]==path[-1][1:]
        routes[stage] = path
    samples = data['motion']
    warnings = [m['tag'] for m in samples if m['gap']>.56 or m['spin']>=.53]
    assert warnings==[m[0] for m in data.get('smoothnessWarnings',[])]
    return dict(width=width, touch=data['touch'], dpr=data['dpr'], browser=data['browser'],
                software=data['software'], physical=data['physical'],
                gzipBytes={phase:r['encoded'] for phase,r in groups.items()},
                peak=peak, peakPhase=data['peak']['phase'], limit=LIMIT,
                maxAdmission=max(a[-1] for a in admissions), admissions=admissions,
                events=len(marks), releases=[m['id'] for m in marks if m['phase']=='release'],
                frames=sum(m['frames'] for m in samples), canvasSamples=sum(m['images'] for m in samples),
                minMean=round(min(m['lowestMean'] for m in samples),2),
                largestStep=round(max(m['gap'] for m in samples),4),
                largestTurn=round(max(m['spin'] for m in samples),4),
                smoothnessWarnings=warnings,
                controls=[s['step'] for s in steps if s['tag'].endswith('-used')],
                routes=routes)

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('folder', type=Path)
    ap.add_argument('--areas', nargs='+', default=list(COUNTS))
    ap.add_argument('--compare', type=Path)
    ap.add_argument('--out', type=Path, required=True)
    args = ap.parse_args()
    report={'columns':['stop','x','z','elevation','yaw','pitch'],
            'install':['id','before','added','upper'],'runs':{}}
    for area in args.areas:
        runs = report['runs'][area]=[]
        for width in [1280,320,390]:
            r = audit(args.folder/area/str(width),area,width)
            if args.compare:
                for stage,path in r['routes'].items():
                    before = audit(args.compare/stage/str(width),stage,width)
                    assert path == before['routes'][stage],(stage,width,'stop changed')
                if area != 'chain':
                    assert r['controls']==before['controls']
            runs.append(r)
            print(area,width,list(r['gzipBytes'].values()),r['peak'],r['maxAdmission'],
                  r['canvasSamples'],len(r['smoothnessWarnings']))
        for r in runs[1:]:
            assert r['routes']==runs[0]['routes'] and r['controls']==runs[0]['controls']
    args.out.parent.mkdir(exist_ok=True,parents=True)
    args.out.write_text(json.dumps(report,ensure_ascii=False,indent=1)+'\n')

if __name__=='__main__':
    main()
