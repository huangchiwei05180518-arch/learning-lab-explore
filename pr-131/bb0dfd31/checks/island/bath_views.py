"""Public sports views. Use buttons, mouse/touch drags and guided walking only."""
import json,subprocess
from math import atan2,hypot
from moving_camera import motion
from browser import pose,settle,GUIDE
from campus import press
from window_route import next_stop,start,capture
from field_walk import go,at
from pool_walls import local,toX,toZ,scale,save,xleg,zleg
from line2.foot import look
from visit_receipt import test_visit

def above(v):
    p=v.page
    initial=pose(p)
    press(p,'#city-place-toggle')
    press(p,'#building-view')
    settle(p)
    assert p.locator('#building-roof').inner_text()=='揭開屋頂'
    capture(v,'02-shell')
    press(p,'#building-roof')
    settle(p)
    assert p.locator('#building-roof').inner_text()=='蓋回屋頂'
    capture(v,'03-cut')
    for n in range(3):
        press(p,'#building-orbit-right')
        settle(p)
        if n in [0,2]: capture(v,'03-cut-turn'+str(n+1))
    press(p,'#building-resume')
    settle(p)
    assert pose(p)==initial
    assert p.locator(GUIDE).is_visible()

def point(v,x,z,h,tag):
    p=v.page
    a=pose(p)
    dx,dz=toX(z)-a['x'],toZ(x)-a['z']
    look(p,atan2(-dx,-dz),atan2(scale*h-a['elevation']-1.76,hypot(dx,dz)))
    return save(v,tag)

areas=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import {sportsPlan} from './city/architecture/arena-zones.js'
console.log(JSON.stringify(sportsPlan.mounted.map(({frame,spec})=>
  [spec.caption,frame.bounds(spec.reach)])))
"""],text=True))

def follow(v,i):
    if i not in (8,11):
        next_stop(v.page,'sports',i,165000)
        return
    trace=motion(v,'to-locker' if i==8 else 'to-fence',lambda:next_stop(v.page,'sports',i,165000))
    # On the way back F may enter the next lesson's own operating area.
    for row in trace['samples']:
        if row['y']>1.85:continue
        x,z,_=local(dict(x=row['x'],z=row['z'],elevation=0))
        for label,(left,right,front,back) in areas:
            if label=='看擊劍步法' and i==11:continue
            assert not (left<x<right and front<z<back),(i,label,x,z)

def visit(v,edge=False):
    p=v.page
    p.set_default_timeout(115000)
    v.weight('plaza')
    start(p)
    go(p,'sports')
    save(v,'01-entry')
    v.weight('arena')
    if not edge:
        p.evaluate('islandMotion.watch()')
        above(v)
    for i in range(1,8):
        next_stop(p,'sports',i,165000)
        if i==1: v.weight('hall')
        if i in (1,5,6,7): save(v,'04-f'+str(i))
    assert local(pose(p))[2]>4
    point(v,29.08,27.3,.94,'05-upper')
    point(v,30.1,17.65,1.3,'06-side')
    if edge:
        height=pose(p)['elevation']
        zleg(v,12.1,height=height)
        xleg(v,15.36,height=height)
        point(v,29.08,26.26,1.1,'07a-railing')
        zleg(v,8.5,height=height)
        point(v,29.08,26.26,1.1,'07b-railing')
    v.weight('upper')
    if not edge:
        for i in range(8,11):
            follow(v,i)
            a=save(v,'07-f'+str(i))
            if i==8:assert '置物櫃' in a['text'],a
        point(v,29.08,27.3,1.4,'08-gate')
        v.weight('deck')
        for i in range(11,14):
            follow(v,i)
            a=save(v,'09-f'+str(i))
        assert '入口外' in a['where'],a
        v.weight('out')
    press(p,'#plaza')
    at(p)
    s=save(v,'10-home')
    assert s['where']=='中央廣場' and not s['near']
    v.weight('back')
    v.peak()

if __name__=='__main__':test_visit(visit)
