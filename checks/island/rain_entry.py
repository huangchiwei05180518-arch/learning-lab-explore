"""Enter the public west bay on foot and by tapping. Use the real rain equipment."""
from math import pi, hypot
from browser import pose
from campus import press
from field_walk import at, stamps
from line2.foot import along, look
from rain_shift import run_trial
from visit_receipt import test_visit
from window_route import capture


def sign(v, tag):
    p = v.page
    at(p)
    row = capture(v, tag)
    inset = p.locator('#nearby-map')
    row['inset'] = inset.inner_text()
    assert '綠坡展廊' in row['inset'] and inset.is_visible(),row
    assert row['where'] == '綠坡展廊・西門外' and row['next'] == '進綠坡展廊',row
    assert row['near'] == ['grid'] and not row['control'],row
    return pose(p)


def inspect(v, shortcut='#green-roof-shortcut'):
    p = v.page
    v.weight('plaza')
    signed = stamps(p)
    press(p,shortcut)
    assert 'place=green-roof' in p.url,p.url
    outside = sign(v,'west')
    v.weight('gallery')
    press(p,'#scene-fullscreen')
    p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
    sign(v,'open')
    east = -pi/2
    assert abs(outside['yaw']-east) < .01
    # Manual approach. No F, E, door taps or route changes until well inside.
    along(v,'x',11.86,east)
    capture(v,'threshold')
    along(v,'x',13.06,east)
    interior = capture(v,'inside')
    assert '綠坡展廊' in interior['where'] and interior['control']=='startRain',interior
    assert interior['text']=='上屋頂試雨' and interior['near']==['grid']
    run_trial(v)
    assert stamps(p)==signed
    look(p,-east,.115)
    capture(v,'toward-exit')
    along(v,'x',outside['x'],-east)
    back = capture(v,'outside')
    q = pose(p)
    assert '西門外' in back['where'] and hypot(q['x']-outside['x'],q['z']-outside['z'])<.43
    # A tap on the open bay reaches the first case. It must not jump through glass.
    look(p,east,.12)
    sign(v,'reentry')
    box = p.locator('#world').bounding_box()
    xy = (box['x']+box['width']*.5,box['y']+box['height']*.5)
    assert p.evaluate("([x,y])=>document.elementFromPoint(x,y).id",xy)=='world'
    if v.touch:p.touchscreen.tap(*xy)
    else:p.mouse.click(*xy)
    p.locator('#building-use[data-equipment=startRain]').wait_for(timeout=45000)
    at(p)
    row = capture(v,'case')
    assert row['control']=='startRain' and row['text']=='再試一場雨',row
    assert abs(pose(p)['z']-56.16)<.14
    press(p,'#return-to-entry')
    assert sign(v,'again') == outside
    v.weight('again')
    press(p,'#plaza')
    at(p)
    assert capture(v,'home')['where']=='中央廣場'
    v.weight('back')
    v.peak()


if __name__=='__main__':
    test_visit(inspect)
