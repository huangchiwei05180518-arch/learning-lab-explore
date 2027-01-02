"""Export, reload and validate one near model. Use three 0.180.0 and gltf-validator."""
from structures import open_scene,server,sync_playwright,chromium,here
import sys,os,json,base64,subprocess
from pathlib import Path
f=Path(sys.argv[1]);mode=sys.argv[2]
tools=Path(os.environ.get('GLB_TOOLS','/tmp/line2-world/glb-tools')).resolve()
root=tools/'node_modules/three/examples/jsm'
out=f.resolve()/'handoff';out.mkdir(parents=True,exist_ok=True)
with server() as u,sync_playwright() as pw,chromium(pw) as b:
    p=open_scene(b,u,{'handoff.mjs':here/'handoff.mjs','GLTFExporter.js':root/'exporters/GLTFExporter.js'})
    result=p.evaluate("async m=>JSON.parse(JSON.stringify(await (await import('./handoff.mjs')).handoff(m)))",mode)
    dest=out/(mode+'.glb')
    dest.write_bytes(base64.b64decode(result.pop('data')))
    a,c=result['source'],result['copy']
    print('source and GLTFLoader',a,c,dest.stat().st_size)
    assert a['meshes']==c['meshes']>0 and a['triangles']==c['triangles']>0
    assert max(abs(i-j) for r,s in zip(a['bounds'],c['bounds']) for i,j in zip(r,s))<1e-4
    if (f/'commit.txt').exists():result['commit']=(f/'commit.txt').read_text().strip()
    (out/'scene.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
raw=subprocess.check_output(['node','-e',"require('gltf-validator').validateBytes(new Uint8Array(require('fs').readFileSync(process.argv[1])),{maxIssues:60}).then(r=>console.log(JSON.stringify(r)))",str(dest)],cwd=tools)
data=json.loads(raw)
(out/'validation.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
issues=data['issues']
print('Khronos',{k:i for k,i in issues.items() if k.startswith('num')})
assert issues['numErrors']==0 and issues['numWarnings']==0,issues['messages'][:6]
