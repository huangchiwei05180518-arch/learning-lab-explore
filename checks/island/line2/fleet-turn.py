"""Use the public controls to visit the parking bays before entering the terminal."""
from foot import *
from browser import check_arrival,USE,TOURS
from moving_camera import motion
from visit_receipt import test_visit
from importlib import import_module
from math import atan2
terminal=import_module('air-turn')
display=import_module('air-display')

def blocked_by_vehicle(distance):
    # The parkedAt margin is .113. A slow walking frame advances in
    # substeps up to 45 ms at 3.9 m/s and rejects a whole blocked substep.
    # The current position must be outside that margin, but advancing one
    # more substep must put it inside. This checks both sides of the edge.
    gap=distance-.113
    assert -1e-6<=gap<=.045*3.9+1e-6,distance

def check(v):
    p=v.page;site='aviation-terminal'
    origin=gate(v,site)
    row=v.data['layout']=terminal.layout()
    vehicles=row['vehicles']
    extra=display.layout()
    assert extra['stops']==row['stops'] and extra['via']==row['via']
    assert extra.get('extension') and len(extra['passage'])==len(extra['extension']['items'])+2
    row.update(extra)
    block,count,devices=TOURS[site]
    assert len(row['stops'])==count
    p.evaluate('islandMotion.watch()')
    def aim(tag,x,z,tilt):
        q=pose(p);look(p,atan2(q['x']-x,q['z']-z),tilt)
        return capture(v,tag)
    def go(x):
        along(v,'x',x,pi/2,1 if pose(p)['x']>x else -1,tol=.31)
    go(-36.037)
    lot=[(vehicles['car'][k]+vehicles['scooter'][k])/2 for k in ('x','z')]
    aim('kerb',*lot,-.178)
    for key in ['car','scooter']:
        a=vehicles[key]
        go(a['x'])
        aim('front-'+key,a['x'],a['z'],-.339)
        look(p,pi,-.49)
        pos=walk(v,'z',a['z'],wall=True)
        assert abs(pos['x']-a['x'])<a['width']*.5,pos
        blocked_by_vehicle(a['z']-a['length']*.5-pos['z'])
        capture(v,'test-'+key)
        look(p,0,0)
        q=walk(v,'z',55.751,margin=.25)
        assert 55.497<q['z']<56.012,q
    go(-37.186)
    aim('lot',*lot,-.167)
    go(origin['x'])
    v.weight('park')
    for i,stop in enumerate(row['stops'],1):
        assert p.locator(GUIDE).inner_text()==stop[0],(i,stop,pose(p),p.locator(GUIDE).inner_text())
        name='stop-%02d'%i
        # Sample actual entrance, gallery and return transitions while on foot.
        if i in (3,9,10,11):
            motion(v,'air-%02d'%i,lambda:guide(v,name))
            r=v.data['steps'][-1]
        else:
            r=guide(v,name)
        check_arrival(p,site,i)
        q=r['pose']
        assert q['mode']=='walk' and not q['room'] and not q['flying'] and q['elevation']==0
        assert hypot(q['x']-stop[1],q['z']-stop[2])<.001
        if i==3:v.weight('entry')
        if i==11:v.weight('indoor')
        assert block in r['near']
        if i in devices and i!=16:
            key=devices[i]
            assert r['control']==key,r
            assert terminal.toggle(v,key+'-on')['control']==key
            assert terminal.toggle(v,key+'-off')['text']==r['text']
        if i==9:
            v.weight('arrival-belt')
            display.explore(v,row,monitor=motion)
            v.weight('gallery')
        if i==12:
            aim('rear',-39.442,58.998,-.218)
            aim('scooter',-41.354,59.181,-.247)
        if i==16:
            assert r['control']=='tug' and r['text']=='確認拖車連接'
            a=vehicles['tug'];d=vehicles['dolly']
            aim('tractor',a['x'],a['z'],-.277)
            aim('trailer',d['x'],d['z'],-.416)
            aim('open',a['x']-1.386,a['z'],-.497)
            assert terminal.toggle(v,'tug-on')['text']=='放開連接'
            aim('linked',a['x'],a['z'],-.194)
            assert terminal.toggle(v,'tug-off')['text']==r['text']
            look(p,0,-.487)
            q=walk(v,'z',a['z'],wall=True)
            assert abs(q['x']-a['x'])<a['length']*.5,q
            blocked_by_vehicle(q['z']-a['z']-a['width']/2)
            aim('driver',a['x']-.281,a['z'],-.375)
            look(p,pi)
            q=walk(v,'z',stop[2],margin=.251)
            assert abs(q['z']-stop[2])<.28,q
        if i in (12,16):look(p,stop[3],stop[4])
    assert hypot(q['x']-origin['x'],q['z']-origin['z'])<.001
    phases=p.evaluate("""crossings.filter(e=>e.id==='air/inside'&&
        ['interior-request','interior-ready','interior-release'].includes(e.phase))""")
    v.data['doorHistory']=phases
    assert [e['phase'] for e in phases]==['interior-request','interior-ready','interior-release']
    done(v)
if __name__=='__main__':test_visit(check)
