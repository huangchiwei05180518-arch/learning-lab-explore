"""Enter by F, use the secondary counter, suspend or cancel and continue the original tour."""
from browser import pose
from campus import press
from cinema_visit import card,choose,desk
from clinic_shift import action
from field_walk import forward
from window_route import capture,enter,start
from visit_receipt import test_visit
from window_route import next_stop

def flow(v):
    p=v.page
    v.weight('plaza')
    start(p)
    for entry,name,stage in [('shopping-centre','book','scan'),('cinema','movie','choose')]:
        enter(p,entry)
        v.weight(name)
        for n in range(1,3 if name=='book' else 2):
            next_stop(p,entry,n,144000)
        original=capture(v,name+'-primary')
        assert original['control']==('studyShelf' if name=='book' else 'startSale')
        if name=='book':
            action(v)
            card(v,'book-pick','shelf','海岸手帳')
            choose(v,'toggle')
            p.locator(desk).wait_for(state='detached')
            assert forward(v,'book-till')['control']=='studySale'
        anchor=pose(p)
        action(v)
        card(v,name+'-desk',stage)
        v.weight(name+'-panel')
        choose(v,'scan' if stage=='scan' else 'film',None if stage=='scan' else 1)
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
        assert pose(p)==anchor
        if name=='book':
            # Cancelling empties the bag, so the till asks for goods again.
            assert back['text']=='結帳' and '提袋是空的' in back['cue'],back
        else:
            assert back['control']==original['control'] and back['next']==original['next'],(original,back)
        v.weight(name+'-resume')
        press(p,'#plaza')
        p.wait_for_function("document.querySelector('#location').innerText==='中央廣場' && !document.querySelector('#viewer[data-glide]')",timeout=85000)
        assert not capture(v,name+'-home')['near']
    v.peak()
if __name__=='__main__':test_visit(flow,phones={390:844,320:568})
