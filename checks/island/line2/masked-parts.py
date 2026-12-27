"""Unlettered renders of named comparison models. This is NOT a street walk.

Arguments: output-directory, space-separated camera names, then one or more model
names. Each image filename is derived from its bytes, not its target category.
"""
from structures import open_scene,server,sync_playwright,chromium
from pathlib import Path
from hashlib import sha256
import sys,json,base64

def capture(dest,views,modes):
    dest.mkdir(exist_ok=True,parents=True)
    book={}
    with server() as u,sync_playwright() as pw,chromium(pw) as b:
        for name in modes:
            p=open_scene(b,u)
            p.evaluate("""async()=>{
              const {Mesh}=await import('three');
              const base=Mesh.prototype.updateMatrixWorld;
              window.filterStats={labels:0,skipped:0};
              const seen=new WeakSet();
              Mesh.prototype.updateMatrixWorld=function(...args){
                if(this.userData.streetSign||this.userData.architecture==='signs'){
                  this.layers.set(30);
                  if(!seen.has(this)){filterStats.labels++;seen.add(this)}
                }
                return base.apply(this,args);
              };
              for(const fn of ['fillText','strokeText'])
                CanvasRenderingContext2D.prototype[fn]=()=>{filterStats.skipped++};
            }""")
            specs=p.evaluate("async n=>(await (await import('./structures.mjs')).shoot(n)).cameras",name)
            book[name]={}
            for tag in views:
                raw=base64.b64decode(p.evaluate("v=>drawFrame(v)",tag))
                digest=sha256(raw).hexdigest()
                file=digest[:16]+'.png'
                assert len(raw)>6000
                (dest/file).write_bytes(raw)
                book[name][tag]=dict(path=file,sha256=digest,camera=specs[tag],
                                     filtered=p.evaluate("filterStats"))
            p.close()
    (dest/'index.json').write_text(json.dumps(book,indent=1))
    print(len(modes)*len(views),'frames',len(set(row['sha256'] for m in book.values() for row in m.values())),'distinct')
if __name__=='__main__':
    capture(Path(sys.argv[1]),sys.argv[2].split(),sys.argv[3:])
