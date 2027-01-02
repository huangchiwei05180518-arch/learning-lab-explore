"""Step through a garage, the shared mall and both sides of the sports aisle."""
from math import pi
from browser import USE,TOURS,act,exercise,pose,settle
from campus import press
from crossings import transitions
from window_route import start,enter,next_stop,capture,face
from visit_receipt import test_visit

def check(v):
    p=v.page
    v.weight('plaza')
    start(p)
    for id,block,count in [('fire-station','fire',5),('shopping-centre','mall',2),('sports','gym',5)]:
        devices={2:'gymPass',3:'gymGate',5:'netLine'} if block=='gym' else TOURS[id][2]
        enter(p,id,block)
        assert capture(v,block)['near']==[block]
        v.weight(block)
        for i in range(1,count+1):
            tag=block+str(i)
            next_stop(p,id,i)
            state=capture(v,tag)
            if i in devices:
                key=devices[i]
                if key=='shutter':
                    act(p,'e')
                    p.wait_for_function("t=>document.querySelector('#building-use').innerText!==t",arg=state['text'])
                else:
                    exercise(p,key)
                p.locator(USE+'[aria-busy=true]').wait_for(state='detached')
                used=capture(v,tag+'-used')
                assert used['control']==key
                assert used['text']!=state['text'] or key in ('studyIntake','studyDrive')
                if key=='shutter':
                    act(p,'e')
                    p.wait_for_function("t=>document.querySelector('#building-use').innerText===t",arg=state['text'])
            if i==count:
                now=pose(p)
                face(p,{'fire':pi,'mall':pi,'gym':0}[block])
                capture(v,block+'-reverse')
                face(p,now['yaw'])
                if block=='gym':
                    assert capture(v,'net-again')['text']==used['text']
        v.weight(block+'-use')
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'",timeout=10000)
    assert not capture(v,'home')['near']
    v.weight('home')
    assert p.evaluate("performance.getEntriesByType('navigation').length===1")
    transitions(p.evaluate('crossings'))
    v.peak()

if __name__=='__main__':test_visit(check)
