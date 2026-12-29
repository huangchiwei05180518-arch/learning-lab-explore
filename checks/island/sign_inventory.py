"""Inspect both directions in the built island models without changing the user's scene."""

import argparse
from contextlib import nullcontext
import json
from pathlib import Path
import shutil

from browser import server, sync_playwright


SCAN = r"""async () => {
  // Build exactly the modules resolved by the current page's import map. Keep
  // these off-stage probes separate from both walking and traffic samples.
  const base = new URL('city/',location.href);
  const get = path => import(new URL(path,base).href);
  const {blocks} = await get('architecture/blocks.js');
  const {addWaymarks} = await get('architecture/waymarks.js');
  const {batchMeshes} = await get('world.js?v=island-streets-1');
  const {builder,streetMeshes,trailMeshes} = await get('district-world.js?v=island-streets-1');
  const {FrontSide} = await get('../vendor/three.module.js');
  const rows=[], failures=[];
  const proto=CanvasRenderingContext2D.prototype,paint=proto.fillText;
  let current;
  proto.fillText=function(text,...extra){
    if(current){
      const m=this.getTransform();
      if(m.a*m.d-m.b*m.c < 0)failures.push([current.name,'mirrored canvas',text]);
      current.labels.push(String(text));
    }
    return paint.call(this,text,...extra);
  };
  function scan(group,name){
    group.updateMatrixWorld(true);
    group.traverse(mesh=>{
      if(!mesh.isMesh)return;
      const {geometry:g,material:m,userData:d}=mesh;
      if(m.userData.inscription){
        current.ink+=(g.index||g.attributes.position).count/3;
        if(m.side!==FrontSide)failures.push([name,'two-sided ink']);
      }
      if(d.architecture!=='signs')return;
      if(m.side!==FrontSide||mesh.matrixWorld.determinant()<=0||!m.map||m.map.flipY)
        failures.push([name,'mirrored label material or matrix']);
      const uv=g.attributes.uv,index=g.index;
      current.meshes++;
      for(let i=0;i<(index||uv).count;i+=3){
        const [a,b,c]=[i,i+1,i+2].map(j=>index?index.getX(j):j);
        const area=(uv.getX(b)-uv.getX(a))*(uv.getY(c)-uv.getY(a))-
          (uv.getY(b)-uv.getY(a))*(uv.getX(c)-uv.getX(a));
        // Enamel returns share the same buffers, without ink.
        if(area===0)continue;
        if(!(area>0)) failures.push([name,'reversed UV',i]);
        current.triangles++;
      }
    });
  }
  function make(name,run){
    current={name,labels:[],triangles:0,meshes:0,ink:0};
    rows.push(current);
    try{scan(run(),name);}finally{current=null;}
  }
  function plates(block,mode,list,local){
    if(block.site && mode!=='inside') addWaymarks(list,block.id,mode);
    const model=local||batchMeshes(list,block.tile);
    if(local)for(const item of list)if(!item.parent)model.add(item);
    if(block.site)block.site.place(model);
    return model;
  }
  try{
    make('plaza',()=>{const list=[];addWaymarks(list,'plaza');return batchMeshes(list);});
    make('street',()=>batchMeshes(streetMeshes(),24));
    make('walk',()=>batchMeshes(trailMeshes(),24));
    for(const block of blocks) {
      if(block.preview)make(block.id+'/far',()=>{
        const list=[];block.preview(builder(list));
        return plates(block,'far',list);
      });
      const outdoor=await block.load();
      for(const mode of outdoor.interior?['near','inside']:['near']){
        const m=mode==='near'?outdoor:await outdoor.interior.load();
        make(block.id+'/'+mode,()=>{
          const list=[],result=(m.build||m)(list);
          if(!result.isGroup)while(!result.next().done){ /* finish one streamed model */ }
          return plates(block,mode,list,result.isGroup?result:null);
        });
      }
    }
  }finally{proto.fillText=paint;}
  return {blocks:blocks.map(b=>b.id),rows,failures};
}"""


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--url")
    cli.add_argument("--out", type=Path, required=True)
    cli.add_argument("--source", required=True)
    args = cli.parse_args()
    with (
        nullcontext(args.url) if args.url else server() as site,
        sync_playwright() as pw,
    ):
        browser = pw.chromium.launch(
            executable_path=shutil.which("chromium"),
            args=["--disable-dev-shm-usage", "--disable-webgl"],
        )
        page = browser.new_page()
        page.goto(site)
        footer = page.locator("#island-version").get_attribute("href")
        assert footer.endswith(args.source)
        report = page.evaluate(SCAN)
        report.update(url=page.url, source=footer)
        browser.close()
    rows = report["rows"]
    args.out.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n")
    for r in rows:
        print(r["name"], r["meshes"], r["triangles"], r["ink"], len(r["labels"]))
    assert not report["failures"], report["failures"][:8]
    assert {"library/near", "library/inside", "port/near"} <= {
        r["name"] for r in rows if r["triangles"]
    }
    assert sum(r["triangles"] for r in rows) > 500
    assert {r["name"] for r in rows if r["ink"]} >= {"walk", "street"}
    print(
        "PASS",
        len(report["blocks"]),
        "blocks",
        len(rows),
        "groups",
        sum(r["triangles"] for r in rows),
        "atlas triangles",
        sum(r["ink"] for r in rows),
        "ink triangles",
    )


if __name__ == "__main__":
    main()
