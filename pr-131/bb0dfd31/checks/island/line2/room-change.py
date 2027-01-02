"""Create byte-checked catalogue variants in a fresh directory outside the project.
Usage: python checks/island/line2/room-change.py museum 2 /tmp/report /tmp/stages
"""
from pathlib import Path
import hashlib, json, shutil, subprocess, sys
root=Path.cwd()
host=sys.argv[1];floor=int(sys.argv[2])
out,versions=(Path(p).resolve() for p in sys.argv[3:5])
assert host in ('museum','art-gallery','physics') and 1<=floor<=(1 if host=='art-gallery' else 3)
for dest in (out,versions):
    if dest==root or root in dest.parents:raise ValueError('Write outside the project')
versions.mkdir(parents=True,exist_ok=False)
orig=versions/'original'
orig.mkdir()
for name in ['city','vendor','checks/island','packages/sports-hall/v2']:
    shutil.copytree(name,orig/name,ignore=shutil.ignore_patterns('.git','proof','__pycache__','node_modules'))
for glob in ['knowledge-city.html','*.js','*.css','*.mjs']:
    for p in root.glob(glob):
        if p.is_file():shutil.copyfile(p,orig/p.name)
data='city/architecture/exhibition-data.js'
first={
 'museum':"""  {host:'museum',floor:1,id:'neck-vessel',title:'細頸陶壺',
    note:'壺頸和腹部交接的位置在哪裡？',
    size:[2.693,2.617,2.71],form:'vessel',glaze:0x365560,trim:0xe0ac4a,
    profile:[[0,.61],[.19,.758],[.37,1],[.485,.817],[.611,.294],[.928,.281],[1,.384]],
    handles:false}""",
 'art-gallery':"""  {host:'art-gallery',floor:1,id:'crystalline',title:'折面之間',
    note:'走到側面看，晶體的尖端朝向哪一邊？',
    size:[3.516,2.412,2.719],form:'crystal',
    colours:[0x84b8b2,0x245674,0xcb733b,0xe4c269,0x397a71]}""",
 'physics':"""  {host:'physics',floor:1,id:'wave-shift',title:'反相與抵銷',
    note:'兩條曲線的波峰和波谷同時出現，白線有何改變？',
    size:[3.829,1.941,2.116],form:'waves',phase:Math.PI}"""
}

extra={
 ('museum',2):"""  {host:'museum',floor:2,id:'storage',title:'陶製貯藏罐',
    note:'往下看，寬大的罐腹在哪裡收窄？',
    size:[2.833,2.693,2.749],form:'vessel',glaze:0x85452d,trim:0xf5c85a,
    profile:[[0,.598],[.08,.72],[.19,.875],[.671,1],[.781,.901],[.913,.555],[1,.61]],
    handles:true}""",
 ('museum',3):"""  {host:'museum',floor:3,id:'prisms',title:'晶簇',
    note:'側面平整的幾個晶柱各自朝向哪裡？',
    size:[3.571,2.48,2.687],form:'crystal',colours:[0x76619e,0x368e95,0x386ca1,0xae80a8,0x495265]}""",
 ('physics',2):"""  {host:'physics',floor:2,id:'layers',title:'分層探測',
    note:'沿側邊看，各層感測面彼此相隔多遠？',
    size:[3.694,1.821,2.468],form:'screen',colours:[0x068689,0xc54d41,0xe8af40,0x1b6077,0x862461]}""",
 ('physics',3):"""  {host:'physics',floor:3,id:'current',title:'同相交流',
    note:'兩條波形的峰值出現在同一位置時，合成波有多高？',
    size:[3.847,1.451,2.126],form:'waves',phase:0}"""
}
def digest(folder):
    return {str(p.relative_to(folder)):hashlib.sha256(p.read_bytes()).hexdigest()
        for p in sorted(folder.rglob('*')) if p.is_file() and '__pycache__' not in p.parts}
def inspect(folder):
    js="""
    const [host,str]=process.argv.slice(1),floor=+str;
    const key=host==='museum'?'museum':host==='art-gallery'?'art':'quantum';
    const d=await import('./city/architecture/'+key+'-layout.js');
    const {room}=await import('./city/architecture/campus-room.js');
    const {walks}=await room(host);
    const [site,runs]=host==='museum'?[d.museumFloor,d.museumRuns]:key==='art'?[d.artFloor,[d.artRun]]:[d.labFloor,d.labRuns];
    const g=runs[floor-1];
    const [cx,front]=site.world(g.x,g.front);
    const route=walks.find(w=>w.id===host+'-collection-'+floor);
    if(!!route!==g.active)throw Error('route availability');
    console.log(JSON.stringify({host,floor,cx,front,y:g.y,base:walks.find(w=>w.id===host).stops,
      other:runs.filter(r=>r!==g).map(r=>[r.front,r.back,r.items,r.stops]),
      back:g.back,lane:g.half-.788,via:g.via,items:g.items,stops:route?.stops||[]}));
    """
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',js,host,str(floor)],cwd=folder))

check=out/'append'
check.mkdir(parents=True,exist_ok=False)
source=(orig/data).read_text()
a=source.rindex('\n];')
added=first[host] if floor==1 else extra[(host,floor)]
addition=('' if source[:a].rstrip().endswith((',', '[')) else ',')+'\n'+added
more=versions/'additional';undo=versions/'withdrawn'
shutil.copytree(orig,more)
(more/data).write_text(source[:a]+addition+source[a:])
shutil.copytree(more,undo)
(undo/data).write_text((undo/data).read_text().replace(addition,'',1))
stages=[orig,more,undo]
deltas=list(map(digest,stages))
original,grown,restored=deltas
assert set(original)==set(grown) and [k for k in original if original[k]!=grown[k]]==[data]
assert original==restored
base,larger,withdrawn=plans=list(map(inspect,stages))
assert base==withdrawn
for k in ('cx','front','other','y','base','host','floor'):assert base[k]==larger[k],k
assert base['items']==larger['items'][:-1] and larger['items'][-1]['near']==base['back']
assert larger['items'][-1]['back']==larger['back']<base['back']
if base['items']:
    assert base['stops'][:-1]==larger['stops'][:-2] and base['stops'][-1]==larger['stops'][-1]
else:
    assert not base['stops'] and base['back']==base['front']
assert len(larger['stops'])==len(larger['items'])+1
for folder,plan in zip(stages,plans):
    (check/(folder.name+'.js')).write_bytes((folder/data).read_bytes())
    (check/(folder.name+'.json')).write_text(json.dumps(plan,indent=1,ensure_ascii=False))
delta=dict(host=host,floor=floor,files=len(original),changed=[data],restored=restored==original,
    hashes=[p[data] for p in deltas],counts=[len(x['items']) for x in plans],
    lengths=[round(x['front']-x['back'],6) for x in plans])
(check/'delta.json').write_text(json.dumps(delta,indent=2,ensure_ascii=False))
(check/'files.sha256').write_text(''.join(h+'  '+k+'\n' for k,h in original.items()))
print(host,floor,delta['counts'],delta['lengths'],len(original),'files')
