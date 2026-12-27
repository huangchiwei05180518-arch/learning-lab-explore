"""Verify a single floor's append, walk, cutaway and withdrawal receipts."""
from hashlib import sha256
from pathlib import Path
import json,sys

def read(p):
    return json.loads(p.read_text())

def digest(p):
    data=p.read_bytes()
    assert data
    return sha256(data).hexdigest()

def verify(p):
    folder=p/'append'
    delta=read(folder/'delta.json')
    assert delta['changed']==['city/architecture/exhibition-data.js'] and delta['restored']
    assert delta['files']==len((folder/'files.sha256').read_text().splitlines())
    versions=['original','additional','withdrawn']
    assert [digest(folder/(v+'.js')) for v in versions]==delta['hashes']
    assert delta['hashes'][0]==delta['hashes'][2]!=delta['hashes'][1]
    plans=[read(folder/(v+'.json')) for v in versions]
    original,added,undo=plans
    assert original==undo
    assert [len(t['items']) for t in plans]==delta['counts']
    assert original['items']==added['items'][:-1]
    assert all(original[k]==added[k] for k in ['cx','front','other','y','base','host','floor'])
    previous=original['back']
    assert previous==added['items'][-1]['near']
    assert added['items'][-1]['back']==added['back']<previous
    sections=[p/('section-'+v) for v in versions]
    base,new,restored=[read(d/'record.json') for d in sections]
    assert base['views']==new['views']==restored['views']
    for name in ['plan','side','cover','light']:
        first,grown,last=[digest(d/(name+'.png')) for d in sections]
        assert first==last!=grown,name
    result=[]
    for version,plan,section in zip(versions,plans,[base,new,restored],strict=True):
        items=plan['items']
        height=plan['y']
        length=plan['front']-plan['back']
        assert abs(length-section['length'])<1e-6
        if not items:
            assert not plan['stops'] and length==0
        else:
            edge=plan['front']
            for t in items:
                assert t['near']==edge and t['lights']>0 and t['back']<edge
                edge=t['back']
            assert edge==plan['back'] and len(plan['stops'])==len(items)+1
        rows=[]
        for width in (320,390,1280):
            folder=p/version/str(width)
            walk=read(folder/'walk.json')
            assert walk['layout']==plan and walk['width']==width and walk['passed']
            assert not walk['errors'] and not walk['software'] and walk['touch']==(width<600)
            steps={r['tag']:r for r in walk['steps']}
            assert all((folder/(k+'.png')).stat().st_size>0 for k in steps)
            assert steps['entry']['pose']['room']==plan['host']
            assert not steps['outside']['pose']['room']
            assert abs(steps['portal']['pose']['elevation']-height)<.001
            rear=steps['wall']['pose']
            assert abs(rear['elevation']-height)<.001 and rear['room']==plan['host']
            assert .386<=rear['z']-plan['back']<.558, (width,version,rear['z'],plan['back'])
            assert any(l['wall'] for l in walk['legs'])
            assert all(not sample[5] and sample[4]=='walk' for seg in walk['legs'] for sample in seg['samples'])
            if items:
                for i,item in enumerate(items,1):
                    step=steps['work-'+str(i)]
                    assert step['cue']==item['record']['note']
                    assert item['record']['title'] in step['where']
                    assert abs(step['pose']['z']-item['view'])<.001
                assert 'aisle' in steps and 'across' in steps
            else:
                assert 'threshold' not in steps and 'work-1' not in steps
            load={t['phase']:t['encoded'] for t in walk['traffic']}
            assert all(load[k]==0 for k in ['approach','indoor','walk','return'])
            rows.append(dict(width=width,wallZ=rear['z'],peak=walk['peak']['total'],load=load))
        result.append(dict(version=version,metres=round(length,6),works=len(items),
            lights=sum(i['lights'] for i in items),stops=len(plan['stops']),walks=rows))
    return dict(host=added['host'],floor=added['floor'],files=delta['files'],results=result)

if __name__=='__main__':
    for arg in sys.argv[1:]:
        print(json.dumps(verify(Path(arg)),ensure_ascii=False))
