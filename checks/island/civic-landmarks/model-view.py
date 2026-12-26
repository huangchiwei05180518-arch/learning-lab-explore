"""Supplement only. Render the exported building in isolation, without labels.
This page, unlike the playthrough, has an explicit, fixed inspection camera.
"""
from pathlib import Path
import argparse,base64,json,shutil,sys
ap=argparse.ArgumentParser(description=__doc__)
ap.add_argument('area')
ap.add_argument('--out',type=Path,required=True)
ap.add_argument('--tree',type=Path,default=Path(__file__).resolve().parents[3])
args=ap.parse_args()
sys.path.insert(0,str(args.tree.resolve()/'checks/island'))
from browser import server,new_page,sync_playwright

# position, focus and vertical FOV in the existing site's modelling frame
frames=dict(
 clinic=[[-7,4.15,13,0,2,-1.4,35],[9,8.8,12,0,2.1,-2.2,40],[8,5,-17,0,2,-2,32]],
 school=[[7,5,-14,0,2,2,34],[-10,10,-10,0,1.5,2.5,37],[9,6,17,0,2,3.6,33]],
 library=[[-8,5,-13,0,2,1.9,35],[9,8,-12,0,2,2,38],[8,5,16,0,2,3,34]],
 air=[[-20,9,42,-31,2,65,34],[-47,14,46,-31,2,65,38],[-21,8,90,-31,2,68,40]],
 port=[[80,6,74,93,2,58,30],[97,8,39,101,2,59,42],[126,7,82,107,2,58,38]])
VIEW="""async ([area,views])=>{
 const T=await import('three');
 const {blocks}=await import('./city/architecture/blocks.js');
 const building=await blocks.find(b=>b.id===area).load();
 const list=[];
 for(const _ of building.build(list)){}
 const scene=new T.Scene();
 scene.add(...list);
 scene.traverse(m=>{
   const d=m.userData;
   if(d.architecture==='signs'||d.architecture==='light'||d.streetSign||d.active)m.visible=false;
 });
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false});
 renderer.setSize(1152,768);
 renderer.setClearColor(0xdfe9e6);
 const shots=views.map(([x,y,z,u,v,w,angle])=>{
    const camera=new T.PerspectiveCamera(angle,1.5,.05,200);
    camera.position.set(x,y,z);
    camera.lookAt(u,v,w);
    renderer.render(scene,camera);
    return renderer.domElement.toDataURL('image/png').split(',')[1];
 });
 renderer.dispose();
 return shots;
}"""
args.out.mkdir(parents=True,exist_ok=True)
with server() as url,sync_playwright() as pw,pw.chromium.launch(executable_path=shutil.which('chromium'),
        args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']) as b:
    errors=[]
    p=new_page(b,url,1280,errors)
    shots=p.evaluate(VIEW,[args.area,frames[args.area]])
    assert not errors,errors
    for i,data in enumerate(shots):
        assert len(data)>5000
        (args.out/f'angle-{i}.png').write_bytes(base64.b64decode(data))
    (args.out/'angles.json').write_text(json.dumps(frames[args.area],indent=1))
    print(args.area,'inspection views',len(shots))
