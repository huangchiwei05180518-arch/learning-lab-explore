"""First-person checks of the signed routes, using the actual pad or W/S.
Reads only the public resume snapshot. No replay of saved positions.
"""
from math import pi
import os
from browser import act,pose,settle,GUIDE,USE
from campus import press
from crossings import transitions
from moving_camera import motion
from visit_receipt import test_visit
from window_route import start,enter,capture,face

# Stop at the physical landmark. Two frames of slack allow a real pointer
# release to reach the page without putting the next turn beyond the jamb.
def travel(v,name,axis,target,heading,back=False,blocked=False):
    p=v.page
    face(p,heading)
    origin=pose(p)[axis]
    sign=1 if target>=origin else -1
    limit=target-sign*(.84 if v.touch and not v.data['software'] else .49)
    def hold():
        key='s' if back else 'w'
        if v.touch:
            pad=p.locator('.pad [data-key="'+('down' if back else 'up')+'"]')
            box=pad.bounding_box()
            session=p.context.new_cdp_session(p)
            session.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[
              dict(x=box['x']+box['width']/2,y=box['y']+box['height']/2,id=1)]))
        else:
            p.locator('#world').focus()
            p.keyboard.down(key)
        try:
            p.evaluate("""({axis,sign,limit})=>new Promise(done=>{
                let last=null,same=0;
                const start=performance.now();
                function step(){
                  dispatchEvent(new PageTransitionEvent('pagehide'));
                  const v=JSON.parse(sessionStorage.getItem('knowledge-city-place-v1'))[axis];
                  same=last===v?same+1:0;last=v;
                  if((v-limit)*sign>=0||same>18||performance.now()-start>48000)return done();
                  requestAnimationFrame(step);
                }
                step();
            })""",dict(axis=axis,sign=sign,limit=limit))
        finally:
            if v.touch:
                session.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
                session.detach()
            else:
                p.keyboard.up(key)
    trace=motion(v,name,hold)
    end=trace['end']
    print('landmark',name,round(end['x'],3),round(end['z'],3),flush=True)
    if blocked:assert abs(end[axis]-target)>2
    else:
        # Browser dispatch can add a frame or two after release. Step back
        # on the same visible pad, retaining the full trace and room checks.
        if v.touch and .65<abs(end[axis]-target)<1.8:
            reverse=(end[axis]-target)*sign>0
            arrow='down' if back!=reverse else 'up'
            def correct():
                press(p,'.pad [data-key="'+arrow+'"]')
                settle(p)
            end=motion(v,name+'-step',correct)['end']
        assert abs(end[axis]-target)<1.08,(name,end,target)
    return end

def use(v,key,label):
    p=v.page
    p.locator(USE).wait_for()
    before=capture(v,label)
    assert before['control']==key,(key,before)
    act(p,'e')
    after=capture(v,label+'-used')
    assert after['text']!=before['text'] or after['cue']!=before['cue'],after

def check(v):
    p=v.page
    v.weight('plaza')
    start(p)
    p.evaluate('islandMotion.watch()')
    routes=os.getenv('ISLAND_WALKS','museum mall gym').split()
    if 'museum' in routes:
        enter(p,'museum','museum')
        capture(v,'museum')
        src=os.environ.get('CHECK_OLD_MILL')=='1'
        face(p,pi/2)
        capture(v,'west')
        end=travel(v,'mill-door','x',-2.46,pi/2,blocked=src)
        assert end['room']=='museum'
        capture(v,'west-end')
        if not src:
            face(p,0)
            # This wing leads to ceramics on 1F. gallery_tour.py
            # follows the ramp and still runs the sugar press on 2F.
            pottery=capture(v,'pottery')
            assert '1F · 陶藝區' in pottery['where'] and not pottery['pose']['elevation']
            assert pottery['control']!='qiaotou-sugar-press'
            travel(v,'mill-back','x',8,pi/2,True)
            face(p,0)
            assert '1F · 雕塑區' in capture(v,'sculpture')['where']
        v.weight('museum')
        press(p,'#return-to-entry')
        p.wait_for_function("document.querySelector('#location').innerText.includes('門口外')")
    if 'mall' in routes:
        enter(p,'shopping-centre','mall')
        capture(v,'market-door')
        travel(v,'promenade','z',36.985,0)
        capture(v,'arcade')
        travel(v,'counter-turn','z',31.268,0)
        face(p,-pi/2)
        capture(v,'east')
        travel(v,'coffee-aisle','x',2.42,-pi/2)
        face(p,pi)
        capture(v,'cafe-door')
        travel(v,'cafe','z',35.06,pi)
        face(p,-pi/2)
        use(v,'brew','coffee')
        v.weight('mall')
    if 'gym' in routes:
        enter(p,'sports','gym')
        capture(v,'porch')
        travel(v,'concourse','x',-53.63,pi/2)
        face(p,0)
        capture(v,'hall')
        travel(v,'blue','z',-25.2,0)
        travel(v,'locker-turn','x',-60.7,pi/2)
        face(p,0)
        capture(v,'change')
        travel(v,'open-locker','z',-34.12,0)
        travel(v,'dry','x',-64.48,pi/2)
        travel(v,'bench','z',-36.99,0)
        use(v,'locker','locker')
        travel(v,'wet','z',-34.1,0,True)
        face(p,pi/2)
        capture(v,'water')
        travel(v,'waterside','x',-74.11,pi/2)
        assert '游泳池' in capture(v,'pool')['where']
        face(p,-pi/2)
        capture(v,'return')
        travel(v,'wet-back','x',-64.46,-pi/2)
        assert '更衣' in capture(v,'back')['where']
        v.weight('gym')
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
    assert not capture(v,'home')['near']
    v.weight('home')
    transitions(p.evaluate('crossings'))
    v.peak()

if __name__=='__main__':test_visit(check)
