"""Verify all 15 anonymous camera pairs and the fresh one-image blind samples."""
import argparse
import hashlib
import json
from pathlib import Path
from receipt import read, COUNTS

ap=argparse.ArgumentParser(description=__doc__)
ap.add_argument('evidence',type=Path)
ap.add_argument('--out',required=True,type=Path)
args=ap.parse_args()
root=args.evidence
current=root/'final/anonymous'
samples=read(current/'results.json')
assert [r['area'] for r in samples]==list(COUNTS)
assert len({r['id'] for r in samples})==len(samples)

def entry(folder,area,width):
    info=read(folder/('views.json' if (folder/'views.json').exists() else 'entry.json'))[0]
    assert info['path']=='view-00.png' and info['width']==width
    assert info['hidden'] and info['signMeshes'] and info['textCalls']
    if area=='library':
        assert info['nookBoardsMasked']
    if area=='port':
        assert info['boardsRemoved'] and not info['mooringLinesRemoved']
    return info,hashlib.sha256((folder/info['path']).read_bytes()).hexdigest()

report={}
for reader in samples:
    area=reader['area']
    rows=[]
    for width in [1280,390,320]:
        w=str(width)
        pair=[root/t/area/w for t in ('before','after')]
        if area=='port':
            pair=[root/'after/port'/('bare-'+t)/area/w for t in ('before','after')]
        before,previous,final=[entry(folder,area,width) for folder in [*pair,current/area/w]]
        # Same object, lens, view height and position, separate runs.
        assert before[0]['pose']==previous[0]['pose']==final[0]['pose']
        assert previous[1]==final[1] and before[1]!=final[1]
        if reader['w']==width:
            assert reader['sha256']==final[1]
        rows.append(dict(width=width,pose=final[0]['pose'],before=before[1],final=final[1],
                         hiddenMeshes=final[0]['signMeshes'],textCalls=final[0]['textCalls']))
    assert reader['w'] in [row['width'] for row in rows]
    report[area]=dict(angles=rows,reader={k:reader[k] for k in ['w','sha256','ans']})
    print(area,'3 matched views and rechecked reader file',reader['w'])
args.out.parent.mkdir(parents=True,exist_ok=True)
args.out.write_text(json.dumps(report,indent=1,ensure_ascii=False)+'\n')
