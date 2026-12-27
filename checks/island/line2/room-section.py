"""Save geometry-only views alongside full, unmodified public viewer screenshots."""
from structures import open_scene,server,sync_playwright,chromium,here
import sys,json,base64
from pathlib import Path
dest=Path(sys.argv[1])
cfg=sys.argv[2]
d=json.loads((dest/'append/delta.json').read_text())
out=dest/('section-'+cfg)
out.mkdir(exist_ok=True,parents=True)
with server() as u,sync_playwright() as pw,chromium(pw) as b:
    p=open_scene(b,u,{'section.mjs':here/'room-section.mjs'})
    r=p.evaluate("async m=>JSON.parse(JSON.stringify(await (await import('./section.mjs')).sections(m)))",dict(host=d['host'],floor=d['floor'],maximum=max(d['lengths'])))
    assert abs(r['length']-d['lengths'][['original','additional','withdrawn'].index(cfg)])<.000001
    (out/'record.json').write_text(json.dumps(r,indent=1,ensure_ascii=False))
    for name in r['views']:
        data=base64.b64decode(p.evaluate("key=>takeSection(key)",name))
        assert len(data)>6000
        (out/(name+'.png')).write_bytes(data)
    print(d['host'],cfg,r['items'],r['length'],flush=True)

if cfg=='withdrawn':
    for k in r['views']:
        key=k+'.png'
        a,b,c=[(dest/('section-'+t)/key).read_bytes() for t in ['original','additional','withdrawn']]
        assert a==c and a!=b,key
    print('PASS · each view changed and returned byte for byte.')
