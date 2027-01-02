"""Walk from the gym portal to the pool, hold forward, explicitly climb out."""
import json,subprocess
from math import pi,hypot
from browser import act,card,pose,settle,GUIDE
from campus import NEAR,press
from visit_receipt import test_visit
from line2.foot import walk,along,look
from field_walk import at,go
from window_route import start,capture,next_stop

# Read the site transform and bounds. All motion uses the viewer controls.
plan=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import {gym} from './city/architecture/sites.js'
import {swimLimits as pool} from './city/sports-integration.mjs'
import {barriers,tank} from './packages/sports-hall/v2/layout.mjs'
import {hallTurns,poolTurns,changing,showerTurns,rinseBay,rinsePoint,returnTurns,dryApproach} from './city/architecture/arena-kit.js'
const {heading,origin,position,scale}=gym;
console.log(JSON.stringify({heading,origin,position,scale,pool,tank,barriers,hallTurns,poolTurns,changing,showerTurns,rinseBay,rinsePoint,returnTurns,dryApproach}))
"""],text=True))
scale=plan['scale']
ox,oz=plan['origin']
cx,cz=plan['position']
assert abs(plan['heading']-pi/2)<.000001
def toX(z):return cx+(z-oz)*scale
def toZ(x):return cz-(x-ox)*scale
def local(q):return [round(ox-(q['z']-cz)/scale,4),round(oz+(q['x']-cx)/scale,4),round(q['elevation']/scale,4)]
def save(v,tag):
    p=v.page
    capture(v,tag)
    r=v.data['steps'][-1]
    near=p.locator(NEAR)
    r.update(button=near.inner_text() if near.is_visible() else '',local=local(r['pose']))
    r['guideShown']=p.locator(GUIDE).is_visible()
    message=p.locator('#city-sports-result')
    r['message']=message.inner_text() if message.is_visible() else ''
    if r['button'] or r['message']:
        assert p.evaluate("""()=>{
          const rect=id=>document.querySelector(id).getBoundingClientRect();
          const a=rect('#near-action'),b=rect('#city-sports-result');
          const inView=r=>r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight;
          return inView(a)&&inView(b)&&(!a.width||!b.width||
            a.right<=b.left||a.left>=b.right||a.top>=b.bottom||a.bottom<=b.top);
        }"""),r
    print(tag,r['local'],r['button'],flush=True)
    return r
def zleg(v,val,**kw):
    p=v.page
    along(v,'x',toX(val),pi/2 if toX(val)<pose(p)['x'] else -pi/2,**kw)
def xleg(v,val,**kw):
    p=v.page
    along(v,'z',toZ(val),0 if toZ(val)<pose(p)['z'] else pi,**kw)

turns=plan['hallTurns']
gate=plan['poolTurns']
bench=plan['changing']['locker']
show=plan['showerTurns']
rinse=plan['rinsePoint']
bayWidth=plan['rinseBay']['width']
back=plan['returnTurns']

def point(v,q,horizontal):
    if horizontal:xleg(v,q[0])
    else:zleg(v,q[1])

def switch(v,key,device,tag):
    start=pose(v.page)
    for step in ['off','on','closed']:
        a=save(v,tag+'-'+step)
        label='關上櫃門' if key=='locker' and step=='on' else device
        assert a['control']==key and label in a['text'],a
        assert ('關' if step=='on' else '開') in a['text']
        assert pose(v.page)==start
        if step!='closed':
            act(v.page,'e')
            settle(v.page)


def approach(v):
    p=v.page
    p.set_default_timeout(85000)
    v.weight('plaza')
    start(p);go(p,'sports')
    save(v,'outside')
    v.weight('gym')
    zleg(v,27.82)
    at(p)
    save(v,'inside')
    v.weight('lobby')
    # A card from the desk opens the turnstiles.
    next_stop(p,'sports',2)
    next_stop(p,'sports',3)
    card(p)
    # Through the middle turnstile, then along the apron to the changing bend.
    xleg(v,plan['dryApproach'][1][0])
    save(v,'gates')
    zleg(v,plan['dryApproach'][1][1])
    xleg(v,plan['dryApproach'][2][0])
    save(v,'turn')
    zleg(v,plan['dryApproach'][3][1])
    look(p,0)
    save(v,'locker-door')
    # The old straight walk is a hard stop at a real opaque screen.
    walk(v,'z',toZ(24.48),wall=True)
    wall=save(v,'blocked')
    assert 20.24<wall['local'][0]<20.49 and not wall['control'],wall
    assert '07' in wall['next']

def enter(v):
    p=v.page
    approach(v)
    point(v,turns[0],True)
    look(p,-pi/2)
    save(v,'elbow')
    for i,q in enumerate(turns[1:]):
        point(v,q,i==1)
    look(p,0)
    assert '07' in save(v,'locker')['next']
    # Walk the dry bench aisle and return to the protected shower aisle
    # through the other opening, avoiding the playing and changing spaces.
    xleg(v,bench[0])
    zleg(v,bench[1])
    look(p,0,-.095)
    switch(v,'locker','置物櫃','07')
    for i,q in enumerate(show[:3]):
        point(v,q,i==1)
    look(p,pi)
    save(v,'service')
    if v.w==390:
        for j in (2,0):
            xleg(v,rinse[0]+(j-1)*bayWidth)
            zleg(v,rinse[1]+.38)
            look(p,-pi/2,-.31)
            switch(v,'shower'+str(j),'淋浴','stall-'+str(j+1))
            zleg(v,show[3][1])
    xleg(v,rinse[0])
    zleg(v,rinse[1]+.38)
    look(p,-pi/2,-.31)
    switch(v,'shower','淋浴','centre')
    zleg(v,show[3][1])
    xleg(v,back[0][0])
    look(p,pi/2)
    save(v,'passage')
    zleg(v,back[1][1])
    xleg(v,gate[0][0])
    look(p,pi/2)
    save(v,'arch')
    zleg(v,17.98)
    look(p,pi/2,-.18)
    assert '感應沖身' in save(v,'automatic')['where']
    zleg(v,11.15)
    xleg(v,24.5)
    look(p,pi/2)
    save(v,'deck')
    zleg(v,plan['tank']['z2']+1.51)
    look(p,pi/2,-.33)
    s=save(v,'ready')
    assert '下水' in s['button'],s
    v.weight('pool')

def water(v,tag):
    p=v.page
    if v.touch:press(p,NEAR)
    else:
        p.locator('#world').focus()
        p.keyboard.press('e')
    settle(p)
    return save(v,tag)


def swim(v,tag,north):
    # Continue pressing into the far wall. Check each input sample rather
    # than inferring immersion from the message at the end.
    x,z,y=local(pose(v.page))
    assert y<0
    walk(v,'x',toX(-20 if north else 12),wall=True,height=y*scale)
    s=save(v,tag)
    bound=plan['pool']
    limit=bound['z1' if north else 'z2']
    samples=v.data['legs'][-1]['samples']
    assert len(samples)>=9 and len(set(row[0] for row in samples[-8:]))==1
    for u,w,*_ in samples:
        assert toX(bound['z1'])-.0001<=u<=toX(bound['z2'])+.0001
        assert abs(w-toZ(x))<.04
    assert abs(s['local'][1]-limit)<.125 and '泳道' in s['where'],s
    assert '上岸' in s['button'] and '仍在水中' in s['message'],s
    assert v.page.locator('#city-sports-result').bounding_box()['height']<39
    assert abs(z-limit)>19 or tag=='press'

def contact(v,name,heading,axis,target):
    p=v.page
    look(p,heading,-.1)
    walk(v,axis,target,wall=True)
    s=save(v,name)
    look(p,heading+.73,-.38)
    save(v,name+'-left')
    look(p,heading-.87,.16)
    save(v,name+'-right')
    return s['local']

def test(v):
    p=v.page
    enter(v)
    s=water(v,'start')
    assert s['local'][2]<0 and '已下水' in s['message']
    swim(v,'limit',True)
    look(p,pi/2,-1.015)
    save(v,'down')
    look(p,-pi/2,-.33)
    save(v,'reverse')
    look(p,pi/2,-.44)
    swim(v,'press',True)
    s=water(v,'out')
    assert s['local'][2]==0 and s['local'][1]<plan['tank']['z1'] and '已上岸' in s['message'],s
    look(p,-pi/2,-.39)
    s=save(v,'bank')
    assert '下水' in s['button']
    s=water(v,'again')
    assert s['local'][2]<0 and '已下水' in s['message']
    swim(v,'south',False)
    look(p,-pi/2,-1.015)
    save(v,'south-down')
    s=water(v,'leave')
    assert s['local'][2]==0 and s['local'][1]>plan['tank']['z2'] and '已上岸' in s['message'],s
    v.weight('swim')

    # From the same deck, approach the wet/dry partition, then the
    # intersection of two walls at 45 degrees. Look across both faces.
    zleg(v,10.71)
    xleg(v,20.28)
    look(p,-pi/2)
    save(v,'normal')
    _,z,_=contact(v,'wet',-pi/2,'x',toX(16.1))
    assert 12.9<z<=13.051
    zleg(v,11.63)
    look(p,-3*pi/4,-.19)
    walk(v,'x',toX(16),wall=True)
    x,z,_=save(v,'corner')['local']
    assert 18.959<=x<19.11 and 12.9<z<=13.051,(x,z)
    zleg(v,11.63)
    x,_,_=contact(v,'court',pi,'z',toZ(16.8))
    assert 18.959<=x<19.11
    if v.w==390:
        zleg(v,1.31)
        look(p,pi+.07,-.13)
        save(v,'long')
        xleg(v,19.5)
        zleg(v,10.42)
    xleg(v,gate[0][0])
    zleg(v,11.95)
    look(p,-pi/2)
    save(v,'back-door')
    zleg(v,15.18)
    look(p,-pi/2,-.21)
    save(v,'return-sensor')
    zleg(v,gate[0][1])
    assert '更衣' in save(v,'gate')['where']
    if v.w==390:
        xleg(v,back[1][0])
        zleg(v,back[0][1])
        xleg(v,rinse[0])
        zleg(v,rinse[1]+.54)
        assert '淋浴' in save(v,'rinse')['text']
        x,_,_=contact(v,'screen',0,'z',toZ(31.8))
        assert 29.65<x<=29.811
        xleg(v,rinse[0])
        zleg(v,show[3][1])
        xleg(v,back[0][0])
        zleg(v,back[1][1])

    for i,q in enumerate(reversed(turns)):
        point(v,q,i%2==0)
    look(p,pi)
    save(v,'rejoin')
    # Return on foot through both open doorways. No navigation shortcut.
    xleg(v,plan['dryApproach'][2][0])
    zleg(v,plan['dryApproach'][1][1])
    xleg(v,0)
    zleg(v,38.36)
    look(p,pi/2,.094)
    r=save(v,'retrace')
    assert '入口外' in r['where'] and hypot(r['local'][0],r['local'][1]-38.4)<.62
    v.weight('out')
    press(p,'#plaza')
    at(p)
    r=save(v,'home')
    assert r['where']=='中央廣場' and not r['near']
    v.weight('back')
    v.peak()

if __name__=='__main__':test_visit(test)
