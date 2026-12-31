"""Find the same first stop without a prepared link, prior stamp or URL change by the test."""
from browser import pose,settle
from campus import press
from field_walk import at,stamps
from handset_walk import measure
from visit_receipt import test_visit

def check(v):
    p=v.page
    g=p.locator
    p.set_default_timeout(65000)
    v.weight('plaza')
    assert '?' not in p.url and '#' not in p.url
    for tag,opener,selector in (
        ('map','#city-map-toggle','#city-map [data-maze]'),
        ('plans','.island-intro [data-itinerary]','.island-plan [data-maze]'),
        ('pass','.island-heading [data-passport]','.island-passport [data-maze]'),
        ('physics','.first-route a:first-of-type','#recall-launch')
    ):
        press(p,opener)
        g(selector).wait_for()
        at(p)
        if tag=='map':
            v.data['mapCount']=g('#city-map [data-place-id]').count()
        box=measure(p,selector)
        row=dict(tag=tag,box=box)
        v.data['steps'].append(row)
        print(tag,box,flush=True)
        v.shot(tag)
        assert box['visible'] and box['ok'] and box['extra']<=1 and box['h']>=40
        assert '記憶迷宮' in box['text'] or (tag=='physics' and '繼續路線' in box['text'])
        press(p,selector)
        g('#recall-panel[data-station="labPlate"][data-arrived]').wait_for(timeout=125000)
        settle(p)
        row.update(pose=pose(p),prompt=g('#recall-panel').inner_text())
        assert row['pose']['room']=='physics' and '狹縫準備室' in row['prompt']
        assert '記憶迷宮' in g('#recall-panel').get_attribute('aria-label')
        assert not g('dialog[open]').count() and g('#city-map').is_hidden()
        assert g('.rm-choices button:visible').count()==2 and 'physics-recall' not in stamps(p)
        assert all(measure(p,'.rm-choices button:nth-child('+n+')')['ok'] for n in ('1','2'))
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        v.shot(tag+'-entry')
        v.weight(tag)
        press(p,'#recall-launch')
        g('#recall-panel').wait_for(state='hidden')
        press(p,'#plaza')
        at(p)
        assert not pose(p)['room']
    assert p.evaluate("performance.getEntriesByType('navigation').length===1")
    v.peak()

if __name__=='__main__':
    test_visit(check,phones={844:390,1024:768})
