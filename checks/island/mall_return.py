"""Fly over the transit stop, land at the shop and walk back to the same rack.
Use the public map, flight button, lateral A/D controls and real touch or E/F.
Every camera/position read uses the existing save function, no pose injection.
"""
from browser import pose,settle,act,GUIDE
from campus import press
from crossings import stride
from field_walk import forward,at
from frame_samples import PROBE,collect
from line2.foot import look,done
from visit_receipt import test_visit
from window_route import capture,enter

def visit(v):
    p=v.page
    v.shot=lambda tag:p.screenshot(path=v.dest/(tag+'.jpg'),quality=83,scale='css')
    warnings=v.data['districtWarnings']=[]
    p.on('console',lambda m:warnings.append(m.text) if 'District unavailable' in m.text else None)
    landing='#city-flight-toggle'
    def mark(tag):
        settle(p)
        data=p.evaluate("""()=>{
           const st=document.querySelector('#street-load');
           return {where:document.getElementById('location').innerText,load:st.hidden?'':st.innerText,
             sizes:performance.getEntriesByName('island:residency').at(-1).detail,
             overlap:!!assets.overlap}
        }""")
        data.update(tag=tag,pose=pose(p))
        v.data['steps'].append(data)
        v.shot(tag)
        print(tag,data['where'],data['pose']['x'],data['pose']['z'],data['load'],warnings,flush=True)
        return data

    cold=v.weight('plaza')
    assert not any('/mall.min.js' in i['url'] for i in cold)
    press(p,'#scene-fullscreen')
    p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
    enter(p,'clothing-shop','mall')
    assert '進店' in capture(v,'entry')['next']
    batch=v.weight('shop')
    assert sum(r['decoded'] for r in batch if r['transfer'])<=320*1024
    p.evaluate(PROBE)
    press(p,landing)
    p.locator(landing+'[aria-pressed=true]').wait_for()
    look(p,0,-.46)
    mark('lift')
    p.evaluate("sampleLeg='out'")
    stride(p,'d',17)
    p.wait_for_function("crossings.some(m=>m.phase==='ready'&&m.id==='metro')",timeout=65000)
    mark('metro')
    v.weight('metro')
    p.evaluate("sampleLeg='back'")
    # 12.5 m/s with a 250 ms frame cap. Release inside the entrance's
    # right margin so even one whole final frame stays within the lane.
    stride(p,'a',9.66)
    # Observe a rejection too. In the old build it never mounted the model.
    p.wait_for_function("""()=>crossings.filter(t=>t.id==='mall'&&
      ['ready','failed'].includes(t.phase)).length>1||
      crossings.filter(t=>t.id==='mall'&&t.phase==='admit').length>1""",timeout=55000)
    air=mark('back')
    assert 6.48<air['pose']['x']<9.74 and air['pose']['flying']
    p.evaluate("sampleLeg='landing'")
    press(p,landing)
    p.locator(landing+'[aria-pressed=false]').wait_for()
    p.wait_for_function("!document.querySelector('#street-load.pending:not([hidden])')")
    street=mark('land')
    v.weight('return-flight')
    v.peak()
    assert not street['pose']['flying'] and street['pose']['lift']==0
    assert street['pose']['x']==air['pose']['x'] and street['pose']['z']==air['pose']['z']
    assert not street['load'] and not warnings and '服飾店' in street['where']
    assert [r['id']for r in street['sizes']if r['lod']=='near']==['mall']
    assert '進店' in p.locator(GUIDE).inner_text()
    p.evaluate("sampleLeg='rack'")
    hanger=forward(v,'hanger')
    assert hanger['control']=='studyShelf' and '襯衫' in hanger['text']
    machine=forward(v,'machine')
    assert machine['control']=='stitch' and machine['text']=='車縫布料'
    act(p,'e')
    p.wait_for_function("document.getElementById('building-use').innerText==='換一塊布'")
    assert capture(v,'worked')['text']=='換一塊布'
    press(p,'#return-to-entry')
    p.wait_for_function("document.querySelector('#building-visit').innerText==='進店看衣架'")
    at(p)
    assert '服飾店' in capture(v,'front')['where']
    v.data['frames']=collect(p)
    done(v)
    changes=p.evaluate('crossings')
    assert [t['id']for t in changes if t['phase']=='ready']==['mall','metro','mall']
    assert not warnings and not street['overlap']
    # Include any old CPU buffers awaiting collection, even though the GL
    # buffers have already been dropped before admission of the next mesh.
    swaps=v.data['swaps']=[]
    for a,b,c in zip(changes,changes[1:],changes[2:]):
        if a['phase']!='preflight' or a['id']!='mall':continue
        assert b['phase']=='admit' and c['phase']=='ready'
        assert a['far']-b['far']>b['build']>0 and b['glBuffer']<=a['glBuffer']
        assert b['total']+c['near']<=24*1024**2
        swaps.append(dict(before=a,after=b,installed=c,upper=b['total']+c['near']))
    assert len(swaps)==2
    assert len([i for i in batch if i['transfer'] and '/mall.min.js' in i['url']])==1

if __name__=='__main__':
    test_visit(visit)
