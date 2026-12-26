"""Cross-sections of the actual model. No changes to walking cameras."""
from structures import open_scene,server,sync_playwright,chromium,here
from pathlib import Path
import json,base64,sys,hashlib
mode,dest=sys.argv[1:3]
dest=Path(dest)
dest.mkdir(parents=True,exist_ok=True)
with server() as url,sync_playwright() as pw,chromium(pw) as b:
    p=open_scene(b,url,{'section.mjs':here/'section.mjs'})
    spec=p.evaluate("async m=>(await import('./section.mjs')).section(m)",mode)
    hashes={}
    for key in spec:
        raw=base64.b64decode(p.evaluate('k=>drawSection(k)',key))
        assert len(raw)>6000,(key,len(raw))
        (dest/(key+'.png')).write_bytes(raw)
        hashes[key]=hashlib.sha256(raw).hexdigest()
    (dest/'camera.json').write_text(json.dumps(dict(spec=spec,hashes=hashes),indent=1))
    print(dest,hashes,flush=True)
    if dest.name=='section-removed':
        def rec(name):return json.loads((dest.parent/('section-'+name)/'camera.json').read_text())
        a,b,c=map(rec,['base','grown','removed'])
        assert a['spec']==b['spec']==c['spec'] and a['hashes']==c['hashes']
        assert all(a['hashes'][k]!=b['hashes'][k] for k in spec)
        print('PASS · frozen cameras · all sections changed · withdrawal pixel-identical')
