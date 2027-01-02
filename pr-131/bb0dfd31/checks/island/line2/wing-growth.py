"""Test a real catalogue edit and its removal in separate, byte-verified checkouts."""
from pathlib import Path as P
import hashlib,json,shutil,subprocess,sys
src=P.cwd()
mode=sys.argv[1]
assert mode in ('power','wafer','health','fire','air','space')
f,grown,restored=map(lambda s:P(s).resolve(),sys.argv[2:5])
if any(p==src or src in p.parents for p in (f,grown,restored)):
    raise ValueError('Use three fresh directories outside the source tree')
config=P('city/architecture')/(mode+'-collection.js')
def digest(root):
    return {str(p.relative_to(root)):hashlib.sha256(p.read_bytes()).hexdigest()
        for p in sorted(root.rglob('*')) if p.is_file() and not set(('.git','__pycache__')).intersection(p.parts)}
def layout(root):
    js="""
    import {gridHall,waferLab,clinic} from './city/architecture/sites.js';
    const mode=process.argv[1],health=mode==='health',site=health?clinic:mode==='power'?gridHall:waferLab;
    const {walks:[{stops,lessonStops,via}]}=await import('./city/architecture/'+(health?'clinic':mode+'-studio')+'.js');
    const {entrances,door,openings}=site;
    const footprint=health?site.base:site.footprint,extension=health?site.gallery:site.extension;
    const layout={entrances,footprint,extension,door,openings,stops,lessonStops,via};
    if(health)layout.teaching=(await import('./city/hospital-lobby.js')).clinicPoints.map(t=>[t.id,t.position,t.views]);
    console.log(JSON.stringify(layout));"""
    if mode=='fire':
        js="""
        import {fire as site} from './city/architecture/sites.js';
        import {walks} from './city/architecture/visits.js';
        import {trainingDesk} from './city/architecture/fire-collection.js';
        const {entrances,footprint,openings,gallery:extension}=site;
        const {stops,via}=walks.find(w=>w.id==='fire-station');
        console.log(JSON.stringify({entrances,footprint,openings,extension,stops,via,teaching:trainingDesk}));
        """
    if mode=='air':
        js="""
        import {airfield as site} from './city/architecture/sites.js';
        import {walks} from './city/architecture/terminal.js';
        const [original,extra]=walks;
        import {airPlan} from './city/architecture/air-zones.js';
        const {entrances,footprint,door,gallery:extension}=site;
        const {stops,via}=extra;
        const teaching={stops:original.stops,via:original.via,fittings:airPlan.ports};
        console.log(JSON.stringify({entrances,footprint,door,extension,stops,via,teaching}));
        """
    if mode=='space':
        js="""
        import {spaceCentre as site} from './city/architecture/sites.js';
        import {walks,duty} from './city/architecture/port-plan.js';
        const [original,extra]=walks;
        const {entrances,footprint,hall:door,gallery:extension}=site;
        const {stops,via}=extra;
        const teaching={stops:original.stops,via:original.via,lessons:original.lessonStops,duty};
        console.log(JSON.stringify({entrances,footprint,door,extension,stops,via,teaching}));
        """
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',js,mode],cwd=root))
def copy(source,dest):
    shutil.copytree(source,dest,ignore=shutil.ignore_patterns('.git','__pycache__'))
def install():
    if mode=='space':
        return dict(id='sail',name='太陽帆',size=[1.923,.767,1.487],
          note='四片薄帆從中央展開，留意支架的方向。',parts=[
            [0x274561,0,.036,0,.57,.072,.731],
            [0xcf712a,0,.271,0,.052,.491,.133],
            [0x29425d,0,.516,0,.139,.219,.354],
            *[[0xe5af50 if a==b else 0xe2e3d5,a*.223,.533+b*.22,.112,.436,.426,.072]
              for a in [-1,1] for b in [-1,1]],
            *[[0x254858,0,.533,.17,1.19,.021,.043,a*.654] for a in [-1,1]],
            [0x328e92,0,.533,.267,.097,.142,.112]])
    if mode=='air':
        # A separate model entirely described by its normalized components.
        return dict(id='wind',name='風向袋',note='風從開口吹入，袋尾指向下風處。',
          size=[2.517,1.218,1.327],parts=[
            [0x416741,0,.047,0,.994,.094,.971],
            [0x62747b,0,.107,.269,.963,.041,.326],
            *[[0xfff6e9,x*.136,.132,.275,.086,.014,.031] for x in range(-3,4)],
            [0xffb63c,-.302,.16,-.139,.121,.135,.263],
            [0x405475,-.302,.528,-.139,.026,.84,.05],
            [0xd96032,-.276,.882,-.141,.075,.024,.038],
            *[[0xf15c23 if j%2==0 else 0xfff9d9,-.185+j*.119,.858-j*.064,-.142,
                .144,.262-j*.033,.291-j*.039,-.274] for j in range(5)],
            [0x863b24,-.256,.87,-.141,.018,.187,.211,-.26]])
    if mode=='fire':
        return dict(id='doors',name='防火門剖面',note='關上的門把兩邊隔開，減緩濃煙擴散。',
          size=[2.116,1.116,1.541],parts=[
            [0x174054,0,.046,0,.998,.089,.984],
            *[[0xe3d6c5,u*.316,.502,-.061,.328,.82,.174] for u in [-1,1]],
            [0xbd4332,0,.478,-.009,.295,.763,.093],
            [0x173846,0,.647,.047,.176,.189,.024],
            [0xa4eaea,0,.649,.069,.14,.151,.015],
            [0xefbd42,.074,.461,.068,.114,.029,.051],
            [0x216252,0,.929,-.06,.953,.096,.23],
            [0x284965,0,.784,.071,.081,.045,.036],
            [0xfef6c1,-.062,.792,.102,.146,.023,.019,.095],
            *[[0x6a7079,-.419+i*.067,.604+j*.091,.165,.078,.095,.077] for j in range(3) for i in range(3)]])
    if mode=='power':
        return dict(id='solar-canopy',name='光電車棚',note='深藍色板面遮住陽光，也把部分光能轉成電能。',
          size=[2.732,1.28,1.37],parts=[
            [0x236755,0,.048,0,.996,.09,.977],
            *[[0xb07939,x*.392,.419,z*.303,.043,.713,.077] for x in [-1,1] for z in [-1,1]],
            [0xd6bb87,0,.801,0,1,.061,.964],
            *[[0x2b566f,i*.236,.851,j*.215,.219,.043,.188] for i in [-1.5,-.5,.5,1.5] for j in [-1.5,-.5,.5,1.5]],
            *[[0x1e4153,u*.176+a*.083,.184,.156,.06,.19,.144] for u in [-1,1] for a in [-1,1]],
            [0xe16631,-.176,.283,.128,.28,.145,.434],[0x55afd3,.176,.283,.128,.28,.145,.434],
            *[[0xe2d7bc,u*.176,.391,.051,.175,.115,.262] for u in [-1,1]]])
    if mode=='health':
        # All parts for the new exhibit live here. No new JS renderer.
        return dict(id='hand',name='手指關節',note='指節一段接著一段，彎起來就能握住東西。',
          size=[1.909,1.097,1.535],parts=[
            [0x24586a,0,.043,0,.965,.086,.944],
            [0x237e78,0,.489,-.217,.766,.887,.105],
            [0x499999,0,.502,-.154,.698,.821,.045],
            *[[0xf7e5bb,t*.093,.196,.005,.073,.226,.106] for t in [-.5,.5]],
            *[[0xffedc4,t*.093,.422,.005,.063,.213,.087,t*.019] for t in [-1.5,-.5,.5,1.5]],
            *[[0xe7784e,t*.093,.553+j*delta,.01,.062,.037,.103] for t,delta in [(-1.5,.079),(-.5,.107),(.5,.106),(1.5,.09)] for j in range(3)],
            *[[0xffedc4,t*.093,.553+(j+.5)*delta,.01,.055,delta-.025,.09] for t,delta in [(-1.5,.079),(-.5,.107),(.5,.106),(1.5,.09)] for j in range(3)],
            [0xffeabe,-.216,.441,0,.057,.207,.135,.624],[0xe7784e,-.261,.529,.011,.067,.033,.123],
            [0xffeabe,-.279,.592,0,.053,.116,.106,.32]])
    return dict(id='cart',name='密封運送車',note='工件放入封閉載具再移動，可以減少表面落塵。',
      size=[1.859,1.05,1.262],parts=[
        [0x274656,0,.222,0,.988,.14,.954],
        *[[0x354853,x*.336,.092,z*.306,.118,.179,.195] for x in [-1,1] for z in [-1,1]],
        [0xefa74c,-.127,.534,0,.558,.523,.665],[0x228697,-.127,.836,0,.593,.081,.731],
        [0x2f737d,.353,.578,0,.086,.673,.659],[0x265264,.36,.927,0,.19,.067,.874],
        *[[0x1b4954,-.127,.359+i*.077,.36,.395,.029,.032] for i in range(5)]])
f.mkdir(parents=True,exist_ok=True)
copy(src,grown)
added=install()
text=(grown/config).read_text()
idx=text.rindex('];')
extra=',\n  '+json.dumps(added,ensure_ascii=False,separators=(',',':'))
insert=len(text[:idx].rstrip())
(grown/config).write_text(text[:insert]+extra+text[insert:])
copy(grown,restored)
file=restored/config
assert file.read_text().count(extra)==1
file.write_text(file.read_text().replace(extra,''))
a,b,c=map(digest,[src,grown,restored])
delta=sorted(k for k in set(a)|set(b) if a.get(k)!=b.get(k))
assert delta==[str(config)] and a==c
q,r,s=map(layout,[src,grown,restored])
assert q==s
for key in ('footprint','entrances','door','openings','lessonStops','teaching'):assert q.get(key)==r.get(key),key
x,y=q['extension'],r['extension']
keys=('front','gap','x','gate','link','height','landing') if mode=='fire' else ('front','door','gap','x','gate','aisle','terrace','furniture')
if mode=='space':keys=('front','x','gate','link','gap','north','flags','side')
if mode=='air':keys=('front','x','gate','link','cheeks','a','b','flags','side')
if mode=='health':keys=('room','rear','gap','aisle','terrace','back','beds','posts','orchard','mid')
for key in keys:assert x[key]==y[key],key
assert y['items'][:-1]==x['items']
if mode=='health':
    # The first spare station is already under the hospital roof. It
    # inserts one table and one stop, never displacing the north crossing.
    end=next(i for i,stop in enumerate(q['stops']) if stop[0]=='走到醫院北門')
    assert q['stops'][:end]==r['stops'][:end] and q['stops'][end:]==r['stops'][end+1:]
    assert r['stops'][end][0]=='看'+added['name']
    ins=len(x['items'])
    assert y['furniture'][ins]==y['items'][-1]['bounds']
    assert y['furniture'][:ins]+y['furniture'][ins+1:]==x['furniture']
    length=[round(t['room']['bounds'][3]-t['room']['bounds'][2],4) for t in (x,y,x)]
else:
    assert x['end']==y['items'][-1]['at'] and y['items'][-1]['end']==y['end']
    assert x['back']<y['back']
    end=next(i for i,stop in enumerate(q['stops']) if stop[0]==x['finalLabel'])
    assert q['stops'][:end]==r['stops'][:end] and q['stops'][end+1:]==r['stops'][end+2:]
    length=[round(t['back']-t['front'],4) for t in [x,y,x]]
evidence=dict(added=added,changed=delta,restoredFiles=len(a),entrancesSame=True,existingItemsSame=True,unchangedStops=end,
    length=length,rear=[round(t['back'],5) for t in [x,y,x]],sha256=[d[str(config)] for d in [a,b,c]])
for key,record in [('growth',evidence),('base',q),('grown',r),('restored',s)]:
    (f/(key+'.json')).write_text(json.dumps(record,indent=2,ensure_ascii=False))
(f/'files.sha256').write_text(''.join(v+'  '+k+'\n' for k,v in a.items()))
(f/'original.js').write_bytes((src/config).read_bytes())
(f/'with-extra.js').write_bytes((grown/config).read_bytes())
print(delta,len(a),evidence['length'],evidence['rear'])
