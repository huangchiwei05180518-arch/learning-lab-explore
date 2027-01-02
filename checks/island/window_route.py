"""Visible door, equipment and sightline checks. No pose restoration."""
from math import remainder,pi
from browser import GUIDE,USE,TOURS,act,card,check_arrival,exercise,pose,settle,visible_controls
from campus import press,view
from career import turn_in_aisle,check_taps
from crossings import transitions
from visit_receipt import test_visit

def next_stop(p,id,i,timeout=85000):
    card(p)
    previous=p.locator(GUIDE).inner_text()
    act(p,'f')
    p.wait_for_function("""prev=>{
      const b=document.querySelector('#building-visit');
      return !b.hidden&&![prev,'停下來'].includes(b.innerText)||
        b.hidden&&document.querySelector('#building-use:not([hidden])[data-equipment=gymGate]')!==null;
    }""",arg=previous,timeout=timeout)
    assert p.locator(GUIDE).inner_text()!='靠近走道再試'
    settle(p)
    check_arrival(p,id,i)

def face(p,heading):
    before=pose(p)
    delta=remainder(before['yaw']-heading,2*pi)
    if abs(delta)>.03:turn_in_aisle(p,delta/.0065)
    after=pose(p)
    assert before['x']==after['x'] and before['z']==after['z']
    assert abs(remainder(after['yaw']-heading,2*pi))<.045,(heading,after)

def enter(p,id,block=None):
    if block is None:block=TOURS[id][0]
    press(p,'#city-map-toggle')
    p.locator('#city-map').wait_for(timeout=4500)
    press(p,'#city-map-content [data-place-id="'+id+'"]')
    p.wait_for_function("""id=>performance.getEntriesByName('island:residency').at(-1).detail
        .some(r=>r.id===id&&r.lod==='near')""",arg=block)
    p.locator(GUIDE).wait_for()
    p.wait_for_function("document.querySelector('#street-load').hidden")
    settle(p)

def start(p):
    press(p,'#walk')
    view(p)
    press(p,'#scene-fullscreen')
    p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()

def capture(v,tag):
    p=v.page
    p.wait_for_function("document.querySelector('#street-load').hidden")
    settle(p)
    visible_controls(p)
    record=p.evaluate("""()=>{
      const q=s=>document.querySelector(s),use=q('#building-use');
      const r=performance.getEntriesByName('island:residency').at(-1).detail;
      return {where:q('#location').innerText,cue:q('#walking-cue').innerText,
        control:use.hidden?'':use.dataset.equipment,text:use.hidden?'':use.innerText,
        next:q('#building-visit').innerText,near:r.filter(d=>d.lod==='near').map(d=>d.id),
        interior:r.some(d=>d.id==='air/inside'&&d.lod==='local'),
        overflow:document.documentElement.scrollWidth-innerWidth};
    }""")
    assert record['overflow']<2 and len(record['near'])<=1
    v.data['steps'].append(dict(tag=tag,pose=pose(p),**record))
    v.shot(tag)
    print(v.w,tag,record['where'],record['text'],record['next'],flush=True)
    return record

def check(v):
    p=v.page
    v.weight('plaza')
    start(p)
    full=v.w==390 and not v.data['software']
    for id,count in [('shopping-centre',2),('police-station',1),('aviation-terminal',11 if full else 3)]:
        block,_,devices=TOURS[id]
        enter(p,id)
        caption=capture(v,block)
        assert caption['near']==[block] and not caption['interior']
        initial=v.weight(block)
        if block=='air':
            assert not any('/air-interior.js' in f['url'] for f in initial)
        for i in range(1,count+1):
            tag=block+str(i)
            next_stop(p,id,i)
            state=capture(v,tag)
            if block=='air':
                assert state['interior']==(3<=i<=10),tag
                if i==3:
                    zone=v.weight('terminal')
                    assert any('/air-interior.js' in f['url'] for f in zone)
            if i in devices:
                exercise(p,devices[i])
                p.locator(USE+'[aria-busy=true]').wait_for(state='detached')
                used=capture(v,tag+'-used')
                assert used['control']==devices[i] and used['text']!=state['text']
            if (i==count and block!='air') or (block=='air' and i==3):
                yaw=pose(p)['yaw']
                face(p,{'mall':2.68,'civic':-2.88,'air':.15}[block])
                capture(v,block+'-view')
                face(p,yaw)
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'",timeout=8000)
    home=capture(v,'home')
    assert not home['near'] and not home['interior']
    if v.touch:
        press(p,'#walk')
        view(p)
        v.data['tapProof']={}
        for selector in ['#city-map-toggle','#plaza']:
            v.data['tapProof'][selector]=check_taps(p,selector)
            if selector.endswith('toggle'):
                p.locator('#city-map').wait_for()
                press(p,'#city-map-close')
                p.locator('#city-map').wait_for(state='hidden')
        assert p.locator('#location').inner_text()=='中央廣場'
    v.weight('home')
    assert p.evaluate("performance.getEntriesByType('navigation').length===1")
    transitions(p.evaluate('crossings'))
    v.peak()

if __name__=='__main__':test_visit(check)
