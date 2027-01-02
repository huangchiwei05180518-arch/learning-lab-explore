"""Confirm that the two plays and anonymous captures used the same camera."""
import argparse
import json
import shutil
from pathlib import Path
from receipt import read,LIMIT,COUNTS

ap=argparse.ArgumentParser(description=__doc__)
ap.add_argument('area',choices=list(COUNTS))
ap.add_argument('evidence',type=Path)
ap.add_argument('--out',type=Path,required=True)
args=ap.parse_args()
a=args.area
selected={'clinic':[2,6],'school':[1,2],'library':[1,2],'air':[3,4],'port':[2,1]}
out=args.out
out.mkdir(exist_ok=True,parents=True)
report=[]
for width in (1280,320,390):
    visible=[]
    for label in ('before','after'):
        folder=args.evidence/label/a/str(width)
        views=read(folder/('views.json' if width==1280 else 'entry.json'))
        visit=read(folder/'walk.json')
        for v in views:
            n=v['path'][5:7]
            step=next(s for s in visit['steps'] if s['tag']==a+'-'+n)
            assert v['pose']==step['pose'] and v['hidden'] and v['textCalls']>0 and v['signMeshes']>0
            assert v['width']==width and (folder/v['path']).is_file()
            if a=='air' and int(n)>=3:
                assert v['airPanelsFiltered'] and not v['noAircraftDisplays']
                if int(n)==10:
                    shutil.copyfile(folder/v['path'],out/('air-window-'+label+'.png'))
            if width==1280:
                for num,part in zip([0,*selected[a]],['','interior-','detail-']):
                    if int(n)==num:
                        dest=out/(a+'-'+part+label+'.png')
                        if a=='library':
                            assert v['nookBoardsMasked']
                        if a=='library' and label=='before' and num==0:
                            # Preserve the earlier baseline without rewriting its evidence.
                            shutil.copyfile(folder/v['path'],out/'library-before-masked.png')
                        elif label=='before' and num==0:
                            assert dest.read_bytes()==(folder/v['path']).read_bytes()
                        else:
                            shutil.copyfile(folder/v['path'],dest)
            elif label=='after':
                shutil.copyfile(folder/v['path'],out/(a+'-'+str(width)+'.png'))
        visible.append([{k:v[k] for k in ('path','pose')} for v in views])
    assert visible[0]==visible[1]
    if a=='air':
        extra=args.evidence/'after/air/separate/air'/str(width)
        [entry]=read(extra/'entry.json')
        assert entry['hidden'] and entry['noAircraftDisplays'] and entry['signMeshes'] and entry['textCalls']
        assert entry['pose']==visible[1][0]['pose'] and entry['path']=='view-00.png'
        shutil.copyfile(extra/entry['path'],out/('air-apron-'+str(width)+'.png'))
    if a=='port':
        # The baseline pictures retain a blank housing. Also compare the
        # port with the entire hanging board and its hangers stripped out.
        for slot in ('bare-before','bare-after','separate'):
            extra=args.evidence/'after/port'/slot/'port'/str(width)
            [entry]=read(extra/'entry.json')
            assert entry['path']=='view-00.png' and entry['pose']==visible[1][0]['pose']
            assert entry['hidden'] and entry['textCalls'] and entry['signMeshes'] and entry['boardsRemoved']
            assert entry.get('ferryRemoved',False)==entry['mooringLinesRemoved']==(slot=='separate')
            if width==1280 or slot!='bare-before':
                shutil.copyfile(extra/entry['path'],out/(f'port-{slot}-{width}.png'))
    road=args.evidence/'after'/a/'road'/str(width)
    r=read(road/'walk.json')
    marks=read(road/'events.json')
    assert r['passed'] and not r['errors'] and not r['physical'] and r['width']==width
    assert r['peak']['total']==max(m['total'] for m in marks)<=LIMIT
    assert all(not m['glAtlas'] for m in marks if m['phase'] in ('release','request'))
    assert len(r['steps'])==4 and r['steps'][0]['near']==r['steps'][2]['near']==[a]
    assert r['steps'][1]['near'] and r['steps'][1]['near']!=[a] and not r['steps'][-1]['near']
    assert not r['traffic'][-1]['encoded']
    assert len(r['motion'])==2
    for leg in r['motion']:
        trace=road/leg['tag']
        steps=read(trace/'path.json')['samples']
        frames=[u for u in steps if 'photo' in u]
        assert len(steps)==leg['frames'] and len(frames)==leg['images']>0
        assert max(u['delta'] for u in steps)==leg['gap']<=.56
        assert max(u['turn'] for u in steps)==leg['spin']<.53
        assert min(u['light'] for u in frames)==leg['lowestMean']>4
        assert all((trace/(str(u['photo'])+'.jpg')).stat().st_size for u in frames)
    legs=[dict(leg=row['phase'],gzipBytes=row['encoded']) for row in r['traffic']]
    positions=[dict(near=s['near'],place=s['where'],x=round(s['pose']['x'],4),z=round(s['pose']['z'],4)) for s in r['steps'][:3]]
    report.append(dict(width=width,matchedAngles=[v['path'] for v in visible[0]],crossing=positions,
        traffic=legs,crossingPeak=r['peak']['total'],motion=r['motion'],
        releases=[m['id'] for m in marks if m['phase']=='release']))
for label in ('before','after'):
    path=args.evidence/'after'/a/('model-'+label)
    assert read(path/'angles.json')==read(path.with_name('model-before')/'angles.json')
    angle='angle-1.png' if a=='air' else 'angle-0.png'
    shutil.copyfile(path/angle,out/(a+'-model-'+label+'.png'))
(out/(a+'-links.json')).write_text(json.dumps(report,ensure_ascii=False,indent=1)+'\n')
print('Paired all three widths and audited round trips',a,[r['crossingPeak'] for r in report])
