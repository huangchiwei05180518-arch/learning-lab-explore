"""Prove growth from roster edits only. Uses a disposable local site copy.
Fixed model cameras are separate from the actual public walk and its budget.
"""
import argparse
import base64
import difflib
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

root=Path(__file__).resolve().parents[3]
sys.path.insert(0,str(root/'checks/island'))
import browser
from browser import tour_order, GUIDE, STREETS, new_page, pose, settle, sync_playwright
from campus import press
from crossings import INSTRUMENT
from window_route import enter,next_stop

angles={
    'west':[-14,10.8,13.5,-.68,2.41,-2.3,36],
    'front':[-2.688,1.62,-.397,-5.94,1.43,-.817,65],
    'rear':[-2.369,1.68,-3.773,-5.614,1.53,-3.919,63]
}
# Only the inspection camera is set. The exterior, interior, door openings
# and all fixtures come from the imported shipping builders.
VIEW="""async views=>{
  const T=await import('three');
  const {blocks}=await import('./city/architecture/blocks.js');
  const block=blocks.find(b=>b.id==='clinic');
  const main=await block.load(),room=await main.interior.load();
  const scene=new T.Scene(),list=[];
  for(const part of [main,room])for(const _ of part.build(list)){}
  scene.add(...list);
  scene.traverse(m=>{
    const d=m.userData;
    if(d.architecture==='signs'||d.architecture==='light'||d.streetSign||d.active)m.visible=false;
  });
  const r=new T.WebGLRenderer({antialias:true});
  r.setSize(1152,768);
  r.setClearColor(0xdfe9e6);
  const result={};
  for(const [name,[x,y,z,u,v,w,angle]] of Object.entries(views)){
    const camera=new T.PerspectiveCamera(angle,1.5,.05,200);
    camera.position.set(x,y,z);
    camera.lookAt(u,v,w);
    r.render(scene,camera);
    result[name]=r.domElement.toDataURL('image/png').split(',')[1];
  }
  r.dispose();
  return result;
}"""

def diagram(b,url,dest):
    errors=[]
    p=new_page(b,url,1280,errors)
    frames=p.evaluate(VIEW,angles)
    for name,data in frames.items():
        assert len(data)>5000
        (dest/(name+'.png')).write_bytes(base64.b64decode(data))
    p.close()
    assert not errors, errors
    return frames

def tour(b,url,dest,width,additions,stop_count):
    errors=[]
    p=new_page(b,url,width,errors,1 if width==1280 else 2,INSTRUMENT,
               height={1280:900,390:844,320:568}[width])
    p.set_default_timeout(120000)
    press(p,'#scene-fullscreen')
    p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
    enter(p,STREETS['clinic'],'clinic')
    p.wait_for_function("!document.querySelector('#viewer[data-glide]')")
    settle(p)
    start=pose(p)
    steps=[]
    for n in tour_order('hospital',stop_count):
        label=p.locator(GUIDE).inner_text()
        next_stop(p,'hospital',n,timeout=120000)
        loc=pose(p)
        steps.append([label,loc])
        if n in (3,7) or 11<n<=11+len(additions) or n==stop_count:
            p.screenshot(path=dest/f'{width}-{n:02}.png',scale='css')
        if 11<n<=11+len(additions):
            assert label==additions[n-12][-1][0]
            assert loc['x']<start['x']-5.214
        print(width,n,label,flush=True)
    events=p.evaluate('crossings')
    assert steps[-1][1]==start
    assert sum(m['phase']=='interior-release' and m['id']=='clinic/inside' for m in events)==(2 if stop_count>13+len(additions) else 1)
    assert (peak:=max(m['total'] for m in events))<=24*1024**2
    assert not errors,errors
    p.close()
    (dest/f'{width}-events.json').write_text(json.dumps(events))
    return dict(steps=steps,width=width,physical=False,peak=peak)

def test(dest):
    cases={'zero':[], 'ward':['recovery'], 'theatre':['surgery'],
           'both':['recovery','surgery'],'removed':[]}
    report={'angles':angles,'tests':{}}
    first={}
    with tempfile.TemporaryDirectory() as temp:
        copy=Path(temp)/'site'
        shutil.copytree(root,copy,ignore=shutil.ignore_patterns('.git','node_modules','__pycache__','proof'))
        browser.ROOT=copy
        target=copy/'city/architecture/civic-landmarks/hospital-areas.js'
        source=target.read_text()
        with browser.server() as url,sync_playwright() as pw,pw.chromium.launch(
                executable_path=shutil.which('chromium'),args=['--use-angle=swiftshader',
                '--enable-unsafe-swiftshader','--disable-dev-shm-usage']) as b:
            for name,keys in cases.items():
                d=dest/name
                d.mkdir(parents=True,exist_ok=True)
                content=source
                for key in keys:
                    comment="// {id:'"+key+"'"
                    assert content.count(comment)==1
                    content=content.replace(comment,comment[3:])
                assert len(keys)==sum(a!=b for a,b in zip(content.splitlines(),source.splitlines()))
                target.write_text(content)
                (d/'roster.diff').write_text(''.join(difflib.unified_diff(
                    source.splitlines(True),content.splitlines(True),fromfile='original',tofile=name)))
                data=subprocess.check_output(['node','checks/island/civic-landmarks/hospital-growth.mjs',
                    str(len(keys))],cwd=copy,text=True)
                (d/'geometry.log').write_text(data)
                print(name,data.splitlines()[0],flush=True)
                row=json.loads(data.splitlines()[-1])
                report['tests'][name]=row
                frames=diagram(b,url,d)
                if name=='zero':
                    first=frames
                elif name=='removed':
                    assert frames==first and row==report['tests']['zero'],'unequal after removal'
                else:
                    for key in ['west',*['front' if k=='recovery' else 'rear' for k in keys]]:
                        assert frames[key]!=first[key],(name,key)
                    row['visits']=[tour(b,url,d,w,row['units'],row['stops']) for w in args.width]
                (dest/'growth.json').write_text(json.dumps(report,ensure_ascii=False,indent=1)+'\n')
    print('PASS roster and restoration',list(cases))

def layouts(dest):
    """Exercise both bay positions for both kinds, including like pairs.
    This is a geometry/path check, not a substitute for the browser tours.
    """
    import itertools
    report=[]
    kinds=[None,'ward','theatre']
    with tempfile.TemporaryDirectory() as temp:
        copy=Path(temp)/'site'
        shutil.copytree(root,copy,ignore=shutil.ignore_patterns('.git','node_modules','__pycache__','proof'))
        target=copy/'city/architecture/civic-landmarks/hospital-areas.js'
        source=target.read_text()
        marker='  // {id:'
        cut=source.index(marker)
        for pair in itertools.product(kinds,repeat=2):
            entries=[dict(id=bay+'-unit',kind=k,bay=bay)
                     for k,bay in zip(pair,['front','rear']) if k]
            insert=''.join('  '+json.dumps(r)+',\n' for r in entries)
            target.write_text(source[:cut]+insert+source[cut:])
            result=subprocess.check_output(['node','checks/island/civic-landmarks/hospital-growth.mjs',
                                            str(len(entries))],cwd=copy,text=True)
            row=json.loads(result.splitlines()[-1])
            assert [[u[0],u[1]] for u in row['units']]==[[r['id'],r['kind']] for r in entries]
            report.append(dict(entries=entries,geometry=row))
            print('PASS',*pair,row['stops'],row['segments'],flush=True)
    dest.mkdir(parents=True,exist_ok=True)
    (dest/'layouts.json').write_text(json.dumps(report,ensure_ascii=False,indent=1)+'\n')

def stress(dest):
    """Re-run all the normal controls with the two largest bays installed."""
    with tempfile.TemporaryDirectory() as temp:
        copy=Path(temp)/'site'
        shutil.copytree(root,copy,ignore=shutil.ignore_patterns('.git','node_modules','__pycache__','proof'))
        target=copy/'city/architecture/civic-landmarks/hospital-areas.js'
        source=target.read_text()
        assert source.count("// {id:'")==2
        target.write_text(source.replace("// {id:'","{id:'"))
        subprocess.run([sys.executable, str(Path(__file__).with_name('walk.py').resolve()),
                        '--tree',str(copy),'--areas','clinic','--extra-clinic-stops','11',
                        '--width',*map(str,args.width),'--out',str(dest.resolve())],check=True)

ap=argparse.ArgumentParser(description=__doc__)
ap.add_argument('--out',type=Path,required=True)
ap.add_argument('--width',type=int,nargs='*',default=[390])
mode=ap.add_mutually_exclusive_group()
mode.add_argument('--layouts-only',action='store_true',help='Only check all nine bay layouts in Node')
mode.add_argument('--both-with-study',action='store_true',help='Two extra bays plus original equipment and anatomy study')
args=ap.parse_args()
if args.layouts_only:layouts(args.out)
elif args.both_with_study:stress(args.out)
else:test(args.out)
