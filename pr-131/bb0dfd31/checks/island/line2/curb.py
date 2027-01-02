"""Use the street map, walk to all seven devices, then ride to the arcade."""
from foot import *
from browser import USE,check_arrival,exercise
from metro import button,ACTION
from shuttle import wait_area,wait_stop,viewpoint,CAMERA
from math import atan2
from visit_receipt import test_visit
import json,subprocess

def layout():
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
      import {canopies,stops} from './city/architecture/shuttle-plan.js';
      import {busLine} from './city/architecture/sites.js';
      console.log(JSON.stringify(stops.map(({id,name,u,v,i,map,pole,car})=>({
        id,name,entry:busLine.world(u,v),pole:pole.mount(),map:map.mount(),car,
        roof:canopies[i],center:busLine.world(canopies[i][0],canopies[i][2])
      }))));
    """]))

def check(v):
    p=v.page
    v.weight('plaza')
    start(p)
    p.wait_for_function("crossings.some(e=>e.phase==='scene'&&e.base>0)")
    settle(p);v.weight('street')
    press(p,'#city-map-toggle')
    press(p,'#city-map-content [data-place-id="shuttle-old"]')
    wait_area(p,'shuttle')
    wait_stop(p,'車站前')
    old=capture(v,'01-gate')['pose']
    v.weight('arrival')
    data=v.data['layout']=layout()
    def near(tag,r,i):
        a=r['pose']
        assert r['near']==['shuttle'] and a['mode']=='walk' and not a['flying'] and not a['room'],(tag,r)
        x,z=data[i]['entry']
        assert hypot(a['x']-x,a['z']-z)<.003,(tag,a,x,z)
    def walkto(tag):
        r=guide(v,tag)
        check_arrival(p,'shuttle',tag)
        return r
    def use(tag,key):
        r=walkto(tag)
        assert r['control']==key and r['near']==['shuttle'],r
        # Read the panel with the normal street labels enabled. Keep
        # the map usable at the same eye position on narrow screens.
        assert p.locator('.sky-tags .sky-tag:visible').count()==0,tag
        inset=p.locator('#nearby-map')
        if tag=='old-plan' and v.touch:
            assert inset.is_visible() and inset.get_attribute('data-counter') is not None
            assert 44<=inset.bounding_box()['width']<=48
            press(p,'#nearby-map')
            p.locator('#nearby-map[aria-expanded=true]').wait_for()
            assert inset.bounding_box()['width']>140
            press(p,'#nearby-map')
            p.locator('#nearby-map[data-counter][aria-expanded=false]').wait_for()
            assert pose(p)==r['pose']
        exercise(p,key)
        b=capture(v,tag+'-on')
        assert b['control']==key and b['text']!=r['text'] and b['pose']==r['pose']
    def aim(i,tag,pitch,abscissa=None):
        a=pose(p)
        x,z=data[i]['center']
        look(p,atan2(a['x']-(x if abscissa is None else abscissa),a['z']-z),pitch)
        return capture(v,tag)
    def shelter(i):
        name=data[i]['id']
        b=pose(p)
        aim(i,name+'-roof',.581)
        look(p,b['yaw'],b['pitch'])
        if i==0:
            walkto('rest')
            wait_stop(p,'站前休息區')
            aim(i,'old-far',.117)
            use('desk','shuttleOffice')
        use(name+'-plan',name+'BusPlan')
        use(name+'-light',name+'BusCall')
        aim(i,name+'-rim',.628,data[i]['map'][0])
        if i<2:
            r=walkto(name+'-board')
            near(name,r,i)
            assert p.locator('.sky-tags').get_attribute('hidden') is None
            assert p.locator(ACTION).inner_text()=='搭接駁車'
        else:
            assert p.locator(ACTION).is_hidden()
    def camera(tag):
        settle(p);visible_controls(p)
        assert p.locator(CAMERA).is_visible() and p.locator(GUIDE).is_hidden()
        assert p.locator('#city-map-toggle').is_hidden() and p.locator('#plaza').is_hidden()
        v.shot(tag)
        v.data.setdefault('rides',[]).append({'tag':tag,'label':p.locator(CAMERA).inner_text(),
          'location':p.locator('#location').inner_text(),'action':p.locator(ACTION).inner_text()})
    shelter(0)
    v.weight('controls')
    for i in [1,2]:
        name,to=data[i]['id'],data[i]['name']
        button(p,'搭接駁車')
        wait_stop(p,to)
        camera(name+'-outside')
        viewpoint(p)
        assert p.locator(CAMERA).inner_text()=='看車外'
        camera(name+'-inside')
        viewpoint(p)
        assert p.locator(CAMERA).inner_text()=='到車內'
        button(p,'下車')
        wait_area(p,'shuttle')
        wait_stop(p,to)
        assert p.locator(CAMERA).is_hidden() and p.locator('#plaza').is_visible()
        r=capture(v,name+'-alight')
        near(name,r,i)
        if i==2:assert p.locator(ACTION).get_attribute('data-to')=='往中央廣場'
        shelter(i)
        v.weight('leg'+str(i))
    assert p.evaluate("crossings.filter(r=>r.id==='shuttle'&&r.phase==='request').length")==1
    r=guide(v,'mall')
    wait_area(p,'mall')
    assert '中庭' in r['next']
    v.weight('mall')
    a=guide(v,'court');check_arrival(p,'shopping-centre',1)
    assert abs(a['pose']['z']-37.441)<.02 and '天窗' in p.locator('#campus-wayfinding').inner_text()
    b=guide(v,'books');check_arrival(p,'shopping-centre',2)
    assert b['pose']['z']<37.1 and b['control']=='studyShelf'
    assert p.evaluate("crossings.filter(r=>r.id==='shuttle'&&r.phase==='release').length")==1
    done(v)

if __name__=='__main__':test_visit(check)
