"""Enter by F, use the secondary counter, suspend or cancel and continue the original tour."""
from browser import exercise,pose
from campus import press
from cinema_visit import card,choose,desk
from clinic_shift import action
from window_route import capture,enter,start
from visit_receipt import test_visit
from window_route import next_stop

def flow(v):
    p=v.page
    v.weight('plaza')
    start(p)
    for entry,name,device,stage in [('shopping-centre','book','book','scan'),('cinema','movie','ticket','choose')]:
        enter(p,entry)
        v.weight(name)
        for n in range(1,3 if name=='book' else 2):
            next_stop(p,entry,n,144000)
        original=capture(v,name+'-primary')
        assert original['control']==device
        anchor=pose(p)
        def chip():
            el=p.locator('#mall-order')
            el.wait_for(timeout=3500)
            assert el.evaluate('''e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&
                r.top>=0&&r.bottom<=innerHeight+1&&e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))}''')
            press(p,'#mall-order')
        chip()
        card(v,name+'-desk',stage)
        v.weight(name+'-panel')
        choose(v,'scan' if stage=='scan' else 'film',1)
        current='change' if stage=='scan' else 'chairs'
        first=card(v,name+'-start',current)
        press(p,desk+' header button')
        p.locator(desk).wait_for(state='detached')
        assert capture(v,name+'-pause')['control']=='studySale'
        assert pose(p)==anchor
        action(v)
        again=card(v,name+'-resume',current)
        assert first['copy']==again['copy'] and pose(p)==anchor
        if current=='chairs':choose(v,'again')
        choose(v,'cancel')
        p.locator(desk).wait_for(state='detached')
        back=capture(v,name+'-cancel')
        assert back['control']==device and back['next']==original['next'],(original,back)
        assert pose(p)==anchor
        exercise(p,device)
        capture(v,name+'-original')
        v.weight(name+'-resume')
        press(p,'#plaza')
        p.wait_for_function("document.querySelector('#location').innerText==='中央廣場' && !document.querySelector('#viewer[data-glide]')",timeout=85000)
        assert not capture(v,name+'-home')['near']
    v.peak()
if __name__=='__main__':test_visit(flow,phones={390:844,320:568})
