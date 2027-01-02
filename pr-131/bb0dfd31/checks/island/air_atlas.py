"""Compare actual browser rasterization with and without terminal tile placement.
Use the site's import map in a local blank page. No remote fixture, GPU or pose writes.
"""
import argparse
import json
from pathlib import Path
import re
import shutil
from urllib.parse import urljoin
from browser import ROOT, server, sync_playwright

SAMPLE = """async()=>{
 const terminal=await import('./city/architecture/terminal.js');
 const {sceneBytes,duringBuild}=await import('./city/architecture/resources.js');
 const fingerprint=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)))
   .map(n=>n.toString(16).padStart(2,'0')).join('');
 const results=[];
 for(const program of [terminal,await terminal.interior.load()]){
   const parts=[],meshes=[],sheets=[],ids=new Map(),jobs=[],images=[],meter={bytes:0,peak:0};
   const iterator=program.build(parts);
   while(!duringBuild(meter,()=>iterator.next()).done)jobs.push(parts.length);
   for(const root of parts)root.traverse(m=>{if(m.isMesh)meshes.push(m);});
   for(const m of meshes){
     const {geometry:g,material:mat}=m;
     if(!mat.map)continue;
     const image=mat.map.image,{width,height,data}=image;
     if(!ids.has(image)){
       ids.set(image,sheets.length);
       sheets.push({width,height,regions:[]});
     }
     const index=ids.get(image),sheet=sheets[index],uv=g.attributes.uv;
     if(uv.count%4||!(data instanceof Uint16Array))throw Error('Unknown terminal sheet');
     for(let i=0;i<uv.count;i+=4){
       const px=[0,1,2,3].map(n=>Math.round(uv.getX(i+n)*width));
       const py=[0,1,2,3].map(n=>Math.round(uv.getY(i+n)*height));
       const x=Math.min(...px)-3,y=Math.min(...py)-3;
       const w=Math.max(...px)+3-x,h=Math.max(...py)+3-y;
       if(x<0||y<0||x+w>width||y+h>height)throw Error('Clipped gutter');
       const rect=[x,y,w,h];
       if(!sheet.regions.some(r=>r.every((v,k)=>v===rect[k]))){
         for(const [a,b,c,d] of sheet.regions){
           if(x<a+c&&a<x+w&&y<b+d&&b<y+h)throw Error('Overlapping gutters');
         }
         sheet.regions.push(rect);
       }
       const pixels=new Uint16Array(w*h);
       for(let r=0;r<h;r++){
         const k=(y+r)*width+x;
         pixels.set(data.subarray(k,k+w),r*w);
       }
       // Compare every placement, including signs shared by alternate states.
       images.push({index,w,h,x:px.map(v=>v-x),y:py.map(v=>v-y),side:mat.side,
         triangles:Array.from(g.index.array.subarray(i/4*6,i/4*6+6)),
         pixels:await fingerprint(pixels)});
     }
   }
   results.push({jobs,meter,sheets,images,stats:sceneBytes(parts),software:sceneBytes(parts,true)});
 }
 return results;
}"""


def run(browser, url, packed):
    imports = re.search(r'<script type="importmap">(.+?)</script>',
                        (ROOT/'knowledge-city.html').read_text(), re.S)[1]
    table = json.loads(imports)['imports']
    page = browser.new_page(locale='zh-TW')
    try:
        page.route(url, lambda r: r.fulfill(content_type='text/html',
                   body='<script type="importmap">'+imports+'</script>'))
        if not packed:
            path = table['./city/architecture/terminal-batches.js']
            # Bypass placement, preserving the production geometry compactor.
            page.route(urljoin(url, path),
                lambda r: r.fulfill(content_type='text/javascript',
                  body="export {terminalBatches} from './terminal-batches.js?test=original';"
                       "export function terminalSheet(){}"))
        page.goto(url)
        return page.evaluate(SAMPLE)
    finally:
        page.context.close()


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--out', type=Path)
    args = ap.parse_args()
    with server() as url, sync_playwright() as pw, pw.chromium.launch(
            executable_path=shutil.which('chromium')) as browser:
        a, b = [run(browser, url, packed) for packed in (False, True)]
        if args.out:
            args.out.mkdir(exist_ok=True, parents=True)
            (args.out/'sheets.json').write_text(json.dumps(dict(
                browser=browser.version, original=a, packed=b), indent=1))
    for name, old, new in zip(('air','air/inside'), a, b, strict=True):
        assert old['jobs'] == new['jobs']
        assert old['images'] and old['images'] == new['images'], name
        assert old['meter'] == new['meter'] and new['meter']['bytes'] == 0
        for x, y in zip(old['sheets'], new['sheets'], strict=True):
            assert len(x['regions']) == len(y['regions'])
            assert x['width']*x['height'] >= y['width']*y['height']
        for mode in ('stats','software'):
            p, q = old[mode], new[mode]
            assert p['total'] > q['total']
            for key in ('geometry','triangles','materials','scratch'):
                assert p[key] == q[key], (name, mode, key)
        print(name,len(new['sheets']),'sheets,',len(new['images']),'placements, unchanged pixels and UV order,',
              old['stats']['total']-new['stats']['total'],'B saved')
