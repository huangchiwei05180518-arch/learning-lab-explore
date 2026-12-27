"""Create data-only installation and withdrawal snapshots. The source tree is immutable."""
from pathlib import Path as P
import hashlib,json,shutil,sys,subprocess
src=P.cwd();f=P(sys.argv[1]).resolve();appended=P(sys.argv[2]).resolve();removed=P(sys.argv[3]).resolve()
if any(p==src or src in p.parents for p in (f,appended,removed)):
    raise SystemExit("Choose three destinations outside the source checkout.")
config=P('city/architecture/camp-collection.js')
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def digest(folder):
    return {str(p.relative_to(folder)):sha(p) for p in sorted(folder.rglob('*')) if p.is_file() and not any(part in ('.git','__pycache__') for part in p.parts)}
def snap(a,b):shutil.copytree(a,b,ignore=shutil.ignore_patterns('.git','__pycache__'))
def delta(a,b):return sorted(path for path in set(a)|set(b) if a.get(path)!=b.get(path))
def model(folder):
    script="""import {campRooms,campEntry} from './city/camp-exhibition.js';console.log(JSON.stringify({campRooms,campEntry}))"""
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',script],cwd=folder))

# Extra pieces use only catalogue entries, including a new miniature drawn from
# coloured blocks. Nothing in the hall renderer knows these two works' names.
added=[
 dict(room='camp-history',id='bridge',title='架空連橋',note='橋面兩端由立柱承接，地面的通道仍然暢通。',size=[2.66,1.32,1.44],parts=[
    [0xc58956,0,.071,0,.994,.121,.935],[0x176565,-.403,.339,0,.107,.59,.572],[0x176565,.403,.339,0,.107,.59,.572],
    [0x204653,0,.667,0,1,.114,.765],[0xe2b264,0,.751,0,.997,.072,.741],
    *[[0xad4937,x*.127,.848,z*.354,.022,.191,.074] for x in range(-3,4) for z in [-1,1]],
    *[[0x9a3c2e,0,.957,z*.354,.971,.061,.061] for z in [-1,1]]]),
 dict(room='camp-public',id='kiosk',title='流動書車',note='把書車靠牆停放，中央的步行路線仍能通往後窗。',size=[1.96,1.284,1.375],parts=[
    [0x284a48,-.373,.091,0,.112,.182,.61],[0x284a48,.373,.091,0,.112,.182,.61],
    [0xa4422d,-.459,.557,0,.071,.817,.911],[0xa4422d,.459,.557,0,.071,.817,.911],
    *[[0xe1b16b,0,y,0,.943,.064,.89] for y in [.212,.568,.925]],
    *[[[0x88422b,0x338774,0xffc671,0x466179][(j+i)%4],j*.143,y,0,.111,.213+(j%3)*.023,.596] for i,y in enumerate([.364,.722]) for j in range(-2,3)]])
]
f.mkdir(exist_ok=True,parents=True)
base=digest(src);a=model(src)
snap(src,appended)
path=appended/config
raw=path.read_text();tail=raw.rindex('];')
path.write_text(raw[:tail].rstrip()+',\n  '+',\n  '.join(json.dumps(k,ensure_ascii=False,separators=(',',':')) for k in added)+'\n'+raw[tail:])
b=model(appended);grown=digest(appended)
changed=delta(base,grown)
assert changed==[str(config)],changed
snap(appended,removed)
# Remove the two appended entries, leaving every original byte untouched.
target=removed/config
changed_text=target.read_text()
prefix,rest=changed_text.split(',\n  {"room":"camp-history","id":"bridge"',1)
target.write_text(prefix+'\n'+changed_text[changed_text.rindex('];'):])
c=model(removed);back=digest(removed)
assert a==c and base==back
assert a['campEntry']==b['campEntry']
lengths=[]
for x,y in zip(a['campRooms'],b['campRooms'],strict=True):
    assert x['entrance']==y['entrance'] and x['items']==y['items'][:-1]
    assert x['end']==y['items'][-1]['at'] and y['end']==y['items'][-1]['end']
    assert y['back']>x['back'] and len(y['items'])==len(x['items'])+1
    lengths.append(dict(id=x['id'],length=[round(t['back']-t['front'],5) for t in [x,y,x]],rear=[round(t['back']+67,5) for t in [x,y,x]]))
evidence=dict(entries=added,lengths=lengths,changed=changed,restoredFiles=len(base),configSha256=[m[str(config)] for m in [base,grown,back]],unchangedItems=True,entrySame=True)
for k,m in [('base',a),('grown',b),('restored',c)]:
    (f/(k+'.json')).write_text(json.dumps(m,ensure_ascii=False,indent=1))
(f/'files.sha256').write_text(''.join(h+'  '+n+'\n' for n,h in base.items()))
(f/'growth.json').write_text(json.dumps(evidence,indent=2,ensure_ascii=False))
(f/'with-extra.js').write_bytes(path.read_bytes());(f/'original.js').write_bytes((src/config).read_bytes())
print(changed,len(base),lengths)
