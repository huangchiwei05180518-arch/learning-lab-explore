"""In Chromium, hash each drawing layer in triangle order including sign pixels."""
from browser import server,sync_playwright
from pathlib import Path
import json,shutil,sys
READ = """async()=>{
  const {mall}=await import('./city/architecture/mall.js');
  const {sceneBytes,duringBuild}=await import('./city/architecture/resources.js');
  const {batchMeshes}=await import('./city/world.js');
  const {addWaymarks}=await import('./city/architecture/waymarks.js');
  const list=[],meter={bytes:0,peak:0},generation=mall(list);
  while(!duringBuild(meter,()=>generation.next()).done){}
  if(meter.bytes)throw Error('scratch remains live');
  const model=batchMeshes(list);
  const signs=[];
  addWaymarks(signs,'mall','near');model.add(...signs);
  async function digest(data){
    const bytes=await crypto.subtle.digest('SHA-256',data);
    return [...new Uint8Array(bytes)].map(c=>c.toString(16).padStart(2,'0')).join('');
  }
  const entries=[];
  for(const m of model.children){
    const g=m.geometry, row={
      layer:m.userData.architecture,shop:m.userData.shop,channel:m.userData.channel,
      active:m.userData.active,triangles:(g.index||g.attributes.position).count/3
    };
    for(const [name,attr] of Object.entries(g.attributes)){
      let source=attr.array;
      if(g.index){
        const n=attr.itemSize;
        source=new attr.array.constructor(g.index.count*n);
        for(let j=0;j<g.index.count;j++){
          const a=g.index.getX(j)*n;
          for(let k=0;k<n;k++)source[n*j+k]=attr.array[a+k];
        }
      }
      row[name]=[source.constructor.name,attr.itemSize,attr.normalized,await digest(source)];
    }
    const image=m.material?.map?.image;
    if(image?.data)row.texture=[image.width,image.height,await digest(image.data)];
    entries.push(row);
  }
  return {size:sceneBytes(model),peakScratch:meter.peak,entries};
}"""
if __name__=='__main__':
    with server() as url,sync_playwright() as pw,pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']) as b:
        page=b.new_page()
        page.goto(url,wait_until="domcontentloaded")
        data=page.evaluate(READ)
        Path(sys.argv[1]).write_text(json.dumps(data,indent=1))
        print(data['size'],data['peakScratch'])
        if len(sys.argv)>2:
            prior=json.loads(Path(sys.argv[2]).read_text())
            assert prior['entries']==data['entries']
            saved=prior['size']['total']-data['size']['total']
            assert saved>0 and data['peakScratch']<=prior['peakScratch']
            print('PASS',len(data['entries']),'layers',data['size']['triangles'],'triangles',saved,'bytes saved')
