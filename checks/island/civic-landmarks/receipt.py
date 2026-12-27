"""Audit raw Playwright traces and write a small public receipt without local URLs."""
import argparse
import json
from math import hypot, pi, remainder
from pathlib import Path
from urllib.parse import urlsplit

LIMIT = 24*1024**2
COUNTS = {'clinic':13, 'school':6, 'library':6, 'air':18, 'port':12}

def read(path):
    return json.loads(path.read_text())

def guided(routes):
    """All numbered stops including the exact exit. Row zero is an arrival."""
    return {stage: rows[1:] for stage,rows in routes.items()}

def compare_steps(folder, baseline, extra_clinic_stops=0):
    """Compare unrounded poses, controls and learned records, including post-action states."""
    data=read(folder/'walk.json')
    current={s['tag']:s for s in data['steps']}
    assert len(current)==len(data['steps'])
    result={}
    for area,count in COUNTS.items():
        old=read(baseline/area/folder.name/'walk.json')['steps']
        steps=[s for s in old if s['tag'].startswith(area+'-') and s['tag']!=area+'-00']
        assert sum(not s['tag'].endswith('-used') for s in steps)==count
        for before in steps:
            tag=before['tag']
            index=int(tag.split('-')[1])
            if area=='clinic' and index>=12:
                tag=f'clinic-{index+extra_clinic_stops:02}'
            after=current[tag]
            expected=before.copy()
            if area=='clinic':
                # The new private room replaces the see-through hall. A
                # street-side observation must no longer promise a view in.
                assert not before['inside']
                if 2<=index<=12:
                    expected['inside']=['clinic/inside']
                if index==13:
                    expected['cue']='兩道自動門依序關閉，從街道看不見室內的病床和衛教站。'
            if extra_clinic_stops:
                # Prefetch may retain neighbouring interiors. The rear route
                # legitimately changes only the hint after the anatomy model.
                expected['inside']=after['inside']
                if area=='clinic':
                    expected['tag']=tag
                    if index==11:
                        expected['next']=after['next']
            assert after==expected,(tag,[k for k in set(after)|set(expected)
                                          if after.get(k)!=expected.get(k)])
        result[area]=dict(stops=count,afterAction=len(steps)-count)
    assert sum(v['afterAction'] for v in result.values())==27
    return result

def street_legs(folder, data, extra_clinic_stops):
    # A continuous page, one initial map selection, all original tours, then
    # four street legs home. Hand steering never writes a map pin to storage.
    assert data['mapStops']==['hospital']
    counts=dict(COUNTS,clinic=COUNTS['clinic']+extra_clinic_stops)
    order=list(counts)
    tags=[]
    legs={}
    transfers={}
    # Streets may expose a neighbouring district for the first time on the
    # way back. Count every response and reject a refetch of a warm module.
    seen=set()
    for row in data['traffic']:
        fresh=[f for f in row['files'] if f['transfer']]
        if row['phase'].endswith('-return'):
            assert not any(f['url'] in seen for f in fresh),row['phase']
            transfers[row['phase'][:-7]]=[
                [urlsplit(f['url']).path.split('/')[-1],f['encoded']] for f in fresh]
        seen.update(f['url'] for f in fresh)
    assert len(transfers)==4
    previous=None
    for index,stage in enumerate(order+order[-2::-1]):
        if previous:
            tag=previous+'-to-'+stage
            tags.append(tag)
            trace=read(folder/tag/'path.json')
            begin,end=trace['begin'],trace['end']
            samples=trace['samples']
            assert all(p['mode']=='walk' and not p['room'] and not p['flying'] and
                       not p['elevation'] for p in (begin,end))
            assert len(samples)>6
            frames=[r for r in samples if 'photo' in r]
            assert frames and all(r['light']>4 and (folder/tag/(str(r['photo'])+'.jpg')).stat().st_size
                                  for r in frames)
            key=stage+'-00' if index<len(order) else tag+'-gate'
            arrival=next(r for r in data['steps'] if r['tag']==key)
            assert arrival['pose']==end and arrival['near']==[stage]
            assert arrival['overflow']<2 and (folder/(key+'.png')).stat().st_size
            pin=next(r for r in data['steps'] if r['tag']==f'{stage}-{counts[stage]:02}')['pose']
            miss=hypot(end['x']-pin['x'],end['z']-pin['z'])
            turn=abs(remainder(end['yaw']-pin['yaw'],2*pi))
            assert miss<.30 and turn<.022,(tag,miss,turn)
            trail=[begin,*samples,end]
            distance=sum(hypot(a['x']-b['x'],a['z']-b['z']) for a,b in zip(trail,trail[1:]))
            legs[tag]=dict(distance=round(distance,4),doorError=round(miss,5),
                           yawError=round(turn,5),samples=len(samples),images=len(frames),
                           gate=[round(end[k],5) for k in ['x','z','elevation','yaw','pitch']])
            if index>=len(order):
                legs[tag]['returnFiles']=transfers[tag]
                size=next(t['encoded'] for t in data['traffic'] if t['phase']==tag+'-return')
                assert size==sum(f[1] for f in transfers[tag])<96*1024
        if index<len(order):
            tags.extend(f'{stage}-{n:02}' for n in range(1,counts[stage]+1))
        previous=stage
    assert tags==[m['tag'] for m in data['motion']]
    # The standard campus "walk to the library" button supplies leg two.
    assert [r['start']+'-to-'+r['end'] for r in data['streets']]==[
        t for t in legs if t!='school-to-library']
    end=None
    for m in data['motion']:
        trace=read(folder/m['tag']/'path.json')
        if end is not None:
            assert trace['begin']==end,m['tag']
        assert len(trace['samples'])==m['frames']
        end=trace['end']
    assert data['steps'][-1]['tag']=='home' and not data['steps'][-1]['near']
    return dict(mapStops=data['mapStops'],streets=legs)

def audit(folder, area, width, extra_clinic_stops=0, *, reference=False):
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
    carry = []
    for pos,(a,b) in enumerate(zip(marks,marks[1:])):
        if a['phase'] not in ('admit','interior-admit'):
            continue
        part = 'local' if a['phase']=='interior-admit' else 'near'
        assert a['id'] == b['id'] and b['phase'] == a['phase'].replace('admit','ready')
        added = b[part]-a[part]
        assert added>0
        if a[part]:
            # Newer hosts also charge outdoor district groups to "local".
            # Prove the residual belongs to a far group, persists across
            # release, and fits even if counted twice. Never allow two near
            # buildings, or discount a previous interior.
            assert part=='local' and a['id'].endswith('/inside')
            owner=a['id'].split('/')[0]
            visible=[s['inside'] for s in data['steps'] if s['near']==[owner]]
            backgrounds={key for group in visible for key in group if key.endswith('/far')}
            assert backgrounds and all(key==a['id'] or key in backgrounds
                                       for group in visible for key in group)
            assert any(a['id'] in g for g in visible)
            previous=next(e for e in reversed(marks[:pos]) if e['phase']=='interior-request')
            release=next(e for e in marks[pos+2:] if e['phase']=='interior-release')
            assert previous['id']==a['id']==release['id']
            assert previous[part]==a[part]==release[part]
            assert a['total']+b[part]<=LIMIT
            carry.append(dict(event=pos,id=a['id'],background=sorted(backgrounds),
                              retained=a[part],doubleCountBound=a['total']+b[part]))
        upper = a['total']+added
        assert upper<=LIMIT,(area, upper)
        admissions.append([a['id'], a['total'], added, upper])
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
        if area!='chain' or stage=='clinic':
            assert path[0][1:]==path[-1][1:]
        routes[stage] = path
    samples = data['motion']
    warnings = [m['tag'] for m in samples if m['gap']>.56 or m['spin']>=.53]
    assert warnings==[m[0] for m in data.get('smoothnessWarnings',[])]
    if area=='chain' and not reference:
        assert not warnings,(width,'camera discontinuity',warnings)
    return dict(width=width, touch=data['touch'], dpr=data['dpr'], browser=data['browser'],
                software=data['software'], physical=data['physical'],
                gzipBytes={phase:r['encoded'] for phase,r in groups.items()},
                peak=peak, peakPhase=data['peak']['phase'], limit=LIMIT,
                maxAdmission=max(a[-1] for a in admissions), admissions=admissions,
                retainedDistricts=carry,
                events=len(marks), releases=[m['id'] for m in marks if m['phase']=='release'],
                frames=sum(m['frames'] for m in samples), canvasSamples=sum(m['images'] for m in samples),
                minMean=round(min(m['lowestMean'] for m in samples),2),
                largestStep=round(max(m['gap'] for m in samples),4),
                largestTurn=round(max(m['spin'] for m in samples),4),
                smoothnessWarnings=warnings,
                controls=[s['step'] for s in steps if s['tag'].endswith('-used')],
                routes=routes,**(street_legs(folder,data,extra_clinic_stops) if area=='chain' else {}))

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('folder', type=Path)
    ap.add_argument('--areas', nargs='+', default=list(COUNTS))
    ap.add_argument('--compare', type=Path)
    ap.add_argument('--extra-clinic-stops', type=int, default=9, choices=(0,1,2,9,10,11),
                    help='Use 0 for the original 55-stop run, 9 for the garden, plus one per extra room.')
    ap.add_argument('--out', type=Path, required=True)
    args = ap.parse_args()
    report={'columns':['stop','x','z','elevation','yaw','pitch'],
            'install':['id','before','added','upper'],'runs':{}}
    for area in args.areas:
        runs = report['runs'][area]=[]
        for width in [1280,320,390]:
            r = audit(args.folder/area/str(width),area,width,args.extra_clinic_stops)
            if args.compare:
                expected=[]
                for stage,path in r['routes'].items():
                    before = audit(args.compare/stage/str(width),stage,width)
                    start=1 if area=='chain' and stage!='clinic' else 0
                    original=path[:12]+path[12+args.extra_clinic_stops:] if stage=='clinic' else path
                    assert original[start:]==before['routes'][stage][start:],(stage,width,'stop changed')
                    expected.extend(before['controls'])
                assert r['controls']==expected
                if area=='chain':
                    r['matchedSteps']=compare_steps(args.folder/area/str(width),args.compare,args.extra_clinic_stops)
            runs.append(r)
            print(area,width,list(r['gzipBytes'].values()),r['peak'],r['maxAdmission'],
                  r['canvasSamples'],len(r['smoothnessWarnings']))
        for r in runs[1:]:
            assert r['controls']==runs[0]['controls']
            if area=='chain':
                assert guided(r['routes'])==guided(runs[0]['routes'])
            else:
                assert r['routes']==runs[0]['routes']
    args.out.parent.mkdir(exist_ok=True,parents=True)
    args.out.write_text(json.dumps(report,ensure_ascii=False,indent=1)+'\n')

if __name__=='__main__':
    main()
