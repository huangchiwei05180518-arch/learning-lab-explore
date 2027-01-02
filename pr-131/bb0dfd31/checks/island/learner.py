"""Sample the existing slit controls and the next stop with default display settings."""
from slit_choice import predict
from browser import pose,settle,act
from campus import press,view
from visit_receipt import test_visit

def check(v):
    p=v.page
    def snap(label):
        settle(p)
        record=p.evaluate("""()=>{const visible=s=>[...document.querySelectorAll(s)].filter(b=>b.getClientRects().length);
        return {px:innerWidth,overflow:document.documentElement.scrollWidth-innerWidth,
            extra:visible('#island-fps,#walk-percent').length,
            prompt:visible('#walking-cue,#lab-caption,#lab-feedback').map(el=>el.innerText),
            next:visible('#city-lab [data-primary]').map(el=>el.id),
            count:document.querySelector('#lab-count').innerText};}""")
        v.shot(label)
        print(v.w,label,record['next'],record['count'],flush=True)
        assert record['px']==v.w and record['overflow']<=1 and not record['extra'],record
        v.data['steps'].append(dict(tag=label,**record))
        return record
    v.weight('plaza')
    if v.w==390:
        press(p,'.island-tools [data-display]')
        prefs=p.locator('.island-display')
        simple=prefs.locator('[name=simple]')
        assert simple.is_checked()
        prefs.locator('[name=fps]').tap()
        assert not simple.is_checked()
        simple.tap()
        assert not prefs.locator('[name=fps]').is_checked()
        press(p,'.island-display header button')
        v.weight('settings')
    view(p)
    press(p,'#markers [data-go=physics]')
    p.locator('#near-action').wait_for()
    p.locator('#street-load').wait_for(state='hidden')
    view(p)
    start=pose(p)
    assert any('雙縫' in q for q in snap('entry')['prompt'])
    v.weight('physics')
    press(p,'#near-action')
    assert snap('prediction')['next']==[]
    predict(p)
    assert snap('bench')['next']==['lab-fire']
    press(p,'#lab-fire')
    p.wait_for_function("!document.querySelector('#lab-count').innerText.startsWith('0 ')")
    press(p,'#lab-fire')
    assert snap('stop')['next']==['lab-compare']
    press(p,'#lab-compare')
    assert snap('equal')['next']==['lab-fill']
    press(p,'#lab-fill')
    outcome=snap('filled')
    assert outcome['next']==['lab-exit'] and '400' in outcome['count']
    v.weight('measure')
    if v.w==390:
        press(p,'[data-city-reader]')
        p.frame_locator('.city-diagram-frame').locator('main#diagram .slits-board').wait_for()
        v.shot('diagram')
        press(p,'#close-exhibit')
        p.locator('#exhibit').wait_for(state='hidden')
        assert snap('restore')['count']==outcome['count']
    press(p,'#lab-exit')
    assert start==pose(p)
    act(p,'f')
    p.wait_for_function("document.querySelector('#walk-progress').value>0")
    snap('moving')
    p.locator('#building-use[data-equipment="labPlate"]').wait_for()
    snap('plates')
    press(p,'#return-to-entry')
    p.wait_for_function("document.querySelector('#location').innerText.includes('門口外')")
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
    snap('plaza')
    v.peak()

if __name__=='__main__':test_visit(check)
