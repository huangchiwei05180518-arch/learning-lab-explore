"""Walk from preserved street markers to the two former stops. User input only."""
from math import pi,atan2,hypot
from browser import pose
from campus import press
from window_route import start,enter
from line2.foot import capture
from visit_receipt import test_visit
from frame_samples import PROBE,collect
from field_walk import at
from line2.foot import look,walk

def points(v):
    p=v.page
    p.set_default_timeout(95000)
    v.weight('plaza')
    start(p)
    def shot(tag):
        at(p)
        p.evaluate("name=>window.sampleLeg=name",tag)
        snap=capture(v,tag)
        if not p.locator('#building-visit').is_visible():snap['next']=''
        q=snap['pose']
        snap['inset']=p.locator('#nearby-map').get_attribute('data-id')
        expected={'green-line':'garden','sky-lane':'market','west-return':'police-station','to-sky':'observatory'}
        if tag in expected:
            assert p.locator('#nearby-map').is_visible() and snap['inset']==expected[tag],snap
        snap['hint']=p.locator('#nearby-map').evaluate("n=>n.hidden?'':n.getAttribute('aria-label')")
        print('position',tag,round(q['x'],3),round(q['z'],3),round(q['yaw'],3),round(q['pitch'],3),snap['near'],flush=True)
        return q
    def go(x,z):
        for _ in range(3):
            q=pose(p); dx=q['x']-x; dz=q['z']-z
            if hypot(dx,dz)<.292:return q
            look(p,atan2(dx,dz),-.08)
            if abs(dx)>abs(dz):walk(v,'x',x,margin=.22)
            else:walk(v,'z',z,margin=.22)
        q=pose(p)
        assert hypot(q['x']-x,q['z']-z)<.33,(q,x,z)
        return q
    def passage(name,x,z,heading,target):
        look(p,heading,-.091)
        here=shot(name)
        assert hypot(here['x']-x,here['z']-z)<.34
        if name=='east':
            walk(v,'z',33.1,margin=.22)
            shot('sky-lane')
            assert '觀月台' in v.data['steps'][-1]['cue']
        arrive=walk(v,'z',target,margin=.23)
        assert abs(arrive['z']-target)<.36,(name,arrive)
        shot(name+'-through')
    enter(p,'fire-station','fire')
    look(p,.725,.171)
    shot('fire')
    v.weight('fire')
    p.evaluate(PROBE)
    go(-32.5,40.45)
    go(-36.47,40.45)
    look(p,0,.068)
    shot('blue')
    v.weight('civic')
    passage('west',-36.47,40.45,0,27.55)
    look(p,-pi/2,-.091)
    shot('green-line')
    assert '番茄田' in v.data['steps'][-1]['cue']
    go(-29.71,27.55)
    look(p,-pi/2,.022)
    shot('turn')
    assert v.data['steps'][-1]['where']=='番茄田'
    v.weight('garden')
    go(-36.47,27.55)
    look(p,pi,.006)
    shot('west-return')
    go(-36.47,40.45)
    look(p,0,.068)
    shot('back-at-watch')
    v.weight('civic-back')
    press(p,'#plaza')
    at(p)
    enter(p,'clothing-shop','mall')
    look(p,-.58,.117)
    shot('shop')
    v.weight('mall')
    enter(p,'observatory','sky')
    look(p,pi,.137)
    shot('sky')
    v.weight('sky')
    passage('east',11.84,27.96,pi,39.62)
    v.weight('market')
    go(14.115,39.62)
    look(p,0,.119)
    shot('market-door')
    assert v.data['steps'][-1]['where']=='鄰里市場'
    go(11.84,39.62)
    look(p,0,.005)
    shot('east-return')
    go(11.84,33.31)
    shot('to-sky')
    go(11.84,27.96)
    look(p,-pi/2,.031)
    shot('back-at-deck')
    assert v.data['steps'][-1]['where']=='觀月台'
    v.weight('sky-back')
    press(p,'#plaza')
    at(p)
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'&&!performance.getEntriesByName('island:residency').at(-1).detail.some(s=>s.lod==='near')")
    shot('home')
    v.weight('home')
    v.data['frames']=collect(p)
    v.peak()
if __name__=='__main__':test_visit(points)
