"""Cold map transfers, a real shop action and warm return. No request routing."""
from browser import GUIDE, USE, act
from campus import press
from field_walk import at, forward
from frame_samples import PROBE, collect
from visit_receipt import test_visit
from window_route import capture, enter


def exercise(v):
    p = v.page
    first = v.weight('plaza')
    assert not any('/farm.js' in r['url'] or '/mall.min.js' in r['url'] for r in first)
    origin = p.evaluate("performance.timeOrigin")
    press(p, '#scene-fullscreen')
    p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
    p.evaluate(PROBE)

    def arrive(stop, district, label):
        p.evaluate("label=>sampleLeg=label", label)
        enter(p, stop, district)
        at(p)
        record = capture(v, label)
        assert record['near'] == [district] and record['next']
        v.weight(label)
        assert not p.locator('#street-load').is_visible()
        assert p.locator('#world').get_attribute('aria-busy') == 'false'
        assert not p.evaluate('assets.overlap')
        return record

    garden = arrive('garden', 'farm', 'farm')
    assert '番茄' in garden['next']
    assert '消防局' in arrive('fire-station', 'fire', 'fire')['where']
    assert '進店' in arrive('clothing-shop', 'mall', 'shop')['next']
    p.evaluate("sampleLeg='inside'")
    assert forward(v, 'rack')['control'] == 'studyShelf'
    assert forward(v, 'machine')['control'] == 'stitch'
    act(p, 'e')
    p.locator(USE).filter(has_text='換一塊布').wait_for()
    assert capture(v, 'worked')['text'] == '換一塊布'
    press(p, '#return-to-entry')
    p.locator(GUIDE).filter(has_text='進店看衣架').wait_for()
    at(p)
    assert '服飾店' in capture(v, 'front')['where']
    v.weight('inside')
    assert arrive('fire-station', 'fire', 'fire-again')['near'] == ['fire']
    assert arrive('garden', 'farm', 'farm-again')['next'] == garden['next']
    p.evaluate("sampleLeg='home'")
    press(p, '#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
    at(p)
    assert not capture(v, 'home')['near']
    v.weight('home')
    v.data['frames'] = collect(p)
    v.peak()
    assert p.evaluate("performance.timeOrigin") == origin
    assert p.locator('#scene-fullscreen').get_attribute('aria-pressed') == 'true'
    assert not p.evaluate('assets.overlap')
    assert not any(r['transfer'] and '/architecture/' in r['url']
                   for leg in v.data['traffic'] if leg['phase'].endswith('-again')
                   for r in leg['files'])


if __name__ == '__main__':
    test_visit(exercise)
