"""First plaza, first street, independent interior, first return and peak from memory events."""
import argparse
import json
from pathlib import Path
from receipt import read, audit, COUNTS, LIMIT

def check(folder,area,width):
    proof=audit(folder,area,width)
    events=read(folder/'events.json')
    assert events[0]['phase']=='scene' and events[-1]['phase']=='scene'
    assert all(row['total']<=LIMIT for row in events)
    assert not events[0]['near'] and not events[-1]['near']
    ready=[i for i,r in enumerate(events) if r['phase']=='ready']
    def event(i):
        row=events[i]
        return [i,row['id'],row['phase'],row['total']]
    if area=='chain':
        entries=[event(i) for i in ready]
        inside=[event(i) for i,r in enumerate(events) if r['phase']=='interior-ready']
        ret=event(len(events)-1)
        assert set(COUNTS).issubset({e[1] for e in entries})
    else:
        assert len(ready)==2 and all(events[i]['id']==area for i in ready)
        stop=next(i for i,r in enumerate(events) if r['phase']=='release')
        assert ready[0]<stop<ready[1]
        entries=[event(ready[0])]
        inside=[event(i) for i,r in enumerate(events[:stop]) if r['phase']=='interior-ready']
        ret=event(next(i for i in range(stop+1,ready[1]) if events[i]['phase']=='scene'))
    top=max(range(len(events)),key=lambda i:events[i]['total'])
    assert events[top]['total']==proof['peak']
    peak=events[top]
    owner=''
    if peak['near']:
        loaded=next(row for row in reversed(events[:top+1]) if row['phase']=='ready')
        assert loaded['near']==peak['near']
        owner=loaded['id']
    return dict(width=width,firstPlaza=event(0),districts=entries,interiors=inside,
                plazaReturn=ret,peak=event(top),admissionBound=proof['maxAdmission'],
                peakNear=owner,peakAt=[peak['x'],peak['z']],
                maximum=max(proof['peak'],proof['maxAdmission']),
                gzip=proof['gzipBytes'])

if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('folder',type=Path)
    ap.add_argument('--out',type=Path,required=True)
    opt=ap.parse_args()
    rows={'fields':['eventIndex','id','phase','totalBytes'],'limit':LIMIT}
    for stage,areas in [('before',list(COUNTS)),('after',list(COUNTS)),('final',['chain'])]:
        runs=rows[stage]={}
        for area in areas:
            runs[area]=[check(opt.folder/stage/area/str(w),area,w) for w in (1280,390,320)]
            print(stage,area,[(r['width'],r['peak'][-1],r['admissionBound']) for r in runs[area]])
    opt.out.parent.mkdir(exist_ok=True,parents=True)
    opt.out.write_text(json.dumps(rows,ensure_ascii=False,indent=1)+'\n')
