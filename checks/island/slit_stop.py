"""Stopping on the way to the bench must cancel the automatic camera change."""
from browser import GUIDE, USE, settle, pose
from campus import press, view
from marker_walk import data
from visit_receipt import test_visit

def check(v):
    p=v.page
    v.weight('plaza')
    press(p,'#markers [data-go=physics]')
    p.locator('#near-action').wait_for()
    p.locator('#street-load').wait_for(state='hidden')
    view(p)
    press(p,GUIDE)
    p.locator('#plate-choices').wait_for()
    view(p)
    v.weight('prep')
    def at(tag):
        print(tag,pose(p),p.locator(GUIDE).inner_text(),flush=True)
        v.data['steps'].append(dict(tag=tag,pose=pose(p),button=p.locator(GUIDE).inner_text()))
        v.shot(tag)
    at('rack')
    press(p,'[data-rack-mode=marked]')
    p.wait_for_function("document.querySelector('#building-visit').innerText==='停下來'")
    # Tap the same guide again before reaching the doorway.
    press(p,GUIDE)
    p.wait_for_function("document.querySelector('#building-visit').innerText!=='停下來'")
    settle(p)
    at('stopped')
    resting=pose(p)
    assert resting['x']< -10 and p.locator('#city-lab').is_hidden()
    assert not any(data(p).values())
    press(p,GUIDE)
    p.locator('#near-action').wait_for()
    p.wait_for_function("document.querySelector('#building-visit').innerText!=='停下來'")
    settle(p)
    at('manual')
    assert p.locator(USE+'[data-equipment=labPlate]').is_hidden()
    assert p.locator('#city-lab').is_hidden()
    press(p,'#near-action')
    p.locator('#lab-forecast').wait_for()
    assert p.locator('#lab-fire').is_disabled()
    at('ready')
    assert p.locator('[data-slit-mode=marked]').get_attribute('aria-pressed')=='true'
    assert not any(data(p).values())
    press(p,'#lab-exit')
    view(p)
    press(p,'#return-to-entry')
    p.wait_for_function("document.querySelector('#location').innerText.includes('門口外')")
    v.weight('back')
    v.peak()

if __name__=='__main__':
    test_visit(check,phones={390:844})
