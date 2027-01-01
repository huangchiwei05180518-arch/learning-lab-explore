"""Test what a single visitor can already do. A short walk touching the itinerary, overview, lights, clues and camera."""
from slit_choice import predict
from visit_receipt import test_visit
from browser import settle
from campus import press,view
from passport import OPEN


def check(v):
    p=v.page
    def tap(s):press(p,s)
    def snap(tag,s):
        p.locator(s).wait_for()
        settle(p)
        t=p.locator(s).inner_text()
        print(tag,t[:55],flush=True)
        v.data['steps'].append(dict(tag=tag,words=t))
        v.shot(tag)
        return t
    v.weight('plaza')
    tap(OPEN);tap('[data-pp-discover]')
    p.locator('.pp-clue').first.wait_for()
    assert '沿著走' in snap('clue','.pp-list')
    v.data['badges']=p.locator('.pp-clue .pp-ticket').evaluate_all('els=>els.map(e=>[e.innerText,e.clientHeight,e.scrollHeight])')
    print('badges',v.data['badges'],flush=True)
    assert all(c==h for _,c,h in v.data['badges']),v.data['badges']
    assert p.locator('.pp-clue').count()==3
    assert p.locator('.pp-clue a,.pp-clue [data-place-id]').count()==0
    tap('.pp-tabs button:first-child')
    tap('.pp-invite')
    p.locator('.pp-assignment[data-phase=free]').wait_for()
    snap('invite','.pp-assignment')
    tap('.pp-back')
    tap('.pp-close')
    v.weight('passport')
    if v.data['software']:return
    tap('#city-map-toggle')
    tap('#city-map [data-itinerary]')
    tap('.island-plan [data-pick=none]')
    if v.touch:tap('.plan-topic:has([value="physics"])')
    else:p.locator('.plan-topic input[value=physics]').press('Space')
    p.locator('#plan-range').fill('3')
    assert '1 項 · 約 3 分' in snap('three-minutes','.plan-status')
    tap('.island-plan [data-keep]')
    if p.locator('#city-map').is_visible():tap('#city-map-close')
    view(p)
    tap('#city-map-toggle')
    tap('#open-overlook')
    p.locator('.street-map[open]:not([data-moving])').wait_for()
    p.locator('.street-map input').fill('0')
    assert '電子' in snap('wide','.street-map [data-goal]')
    p.locator('.street-map input').fill('85')
    snap('near','.street-map [data-goal]')
    tap('.street-map [data-goal]')
    p.locator('.street-map').wait_for(state='detached')
    p.locator('#near-action').wait_for()
    v.weight('physics')
    tap('#near-action')
    predict(p)
    tap('#lab-fire')
    p.wait_for_function("!document.querySelector('#lab-count').innerText.startsWith('0 ')")
    tap('#lab-fire');tap('#lab-compare');tap('#lab-fill')
    assert '400' in snap('measured','#lab-count')
    tap('#lab-exit')
    tap('#city-map-toggle')
    tap('#learning-lights summary')
    assert '已點亮' in snap('lit','#learning-lights')
    tap('#learning-lights summary')
    tap('#city-map [data-field-camera]')
    p.locator('.fc-card').wait_for()
    p.bring_to_front()
    p.wait_for_function("document.querySelector('.fc-view img').complete")
    photo=p.locator('.fc-view')
    r=photo.bounding_box()
    if v.touch:photo.tap(position=dict(x=r['width']*.4,y=r['height']*.58))
    else:photo.press('ArrowLeft')
    p.locator('.fc-mark[data-stamped]').wait_for(timeout=20000)
    snap('photo','.fc-card')
    tap('.fc-return')
    tap(OPEN);tap('[data-pp-discover]')
    p.locator('.pp-clue').first.wait_for()
    assert p.locator('.pp-clue[data-earned]').count()==1
    assert '電子的落點' in snap('earned','.pp-list')
    tap('.pp-close')
    v.weight('camera')
    tap('#plaza')
    v.peak()
if __name__=='__main__':test_visit(check)
