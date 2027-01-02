"""Keep active equipment and its home on the same map as the visitor."""
from browser import GUIDE, USE, exercise, follow, pose, settle, visible_controls
from campus import press
from line2.foot import walk
from local_inset import select, INSET
from visit_receipt import test_visit


def check(v):
    p = v.page
    p.set_default_timeout(45000)
    v.weight('plaza')

    def focus(tag, key, name, device=None):
        p.locator('#street-load').wait_for(state='hidden')
        settle(p)
        visible_controls(p)
        m = p.locator(INSET)
        m.wait_for()
        row = dict(tag=tag, where=p.locator('#location').inner_text(), at=pose(p),
                   title=m.get_attribute('aria-label'), target=m.get_attribute('data-id'),
                   next=p.locator(GUIDE).inner_text(), box=m.bounding_box())
        v.data['steps'].append(row)
        v.shot(tag)
        assert row['target'] == key and name in row['where'] and name in row['title'], row
        # Read the rendered width too. A cropped label can still have
        # the right innerText, especially at the campus approach.
        row['excess'] = m.evaluate('b => b.scrollWidth - b.clientWidth')
        assert row['excess'] <= 1, row
        if not (device and v.touch):
            assert m.locator('span').is_visible()
            assert name in m.locator('span').inner_text(), row
        if tag == 'opposite' and v.w == 320:
            # The power station's sign starts below the one-line map.
            frame = p.locator('#viewer').bounding_box()
            assert row['box']['y'] + row['box']['height'] - frame['y'] <= 158, row
        if device:
            assert p.locator(USE).get_attribute('data-equipment') == device
            if v.touch:
                assert 44 <= row['box']['width'] < 50, row
            exercise(p, device)
            row['result'] = p.locator(USE).inner_text()
            v.shot(tag+'-used')
        press(p, INSET)
        p.locator(INSET+'[aria-expanded=true]').wait_for()
        settle(p)
        assert m.locator('span').inner_text() == name
        v.shot(tag+'-open')
        press(p, INSET)
        settle(p)
        assert pose(p) == row['at'] and m.get_attribute('data-id') == key

    select(p, 'garden')
    for _ in range(3):
        follow(p)
    focus('seedling', 'garden', '番茄田', 'seedling')
    follow(p)
    focus('drip', 'garden', '番茄田', 'drip')
    v.weight('garden')
    select(p, 'market')
    for _ in range(5):
        follow(p)
    focus('stock', 'market', '鄰里市場', 'stock')
    v.weight('market')

    # Keep looking at the power station while crossing to the opposite door.
    select(p, 'power-hall')
    end = pose(p)['z']
    walk(v, 'z', 38.8, -1, margin=.08)
    focus('opposite', 'clothing-shop', '服飾店')
    assert '進店看衣架' in p.locator(GUIDE).inner_text()
    walk(v, 'z', end, margin=.1)
    # The beginner's lesson map replaces the ordinary inset at stop 3.
    settle(p)
    trail = p.locator('.lesson-trail[data-goal="power-hall"]')
    trail.locator('.trail-map').wait_for()
    assert p.locator(INSET).is_hidden()
    row = dict(tag='back', where=p.locator('#location').inner_text(), at=pose(p),
               title=trail.locator('.trail-building').inner_text(),
               next=p.locator(GUIDE).inner_text())
    v.data['steps'].append(row)
    v.shot('back')
    assert row['title'] == row['where'] == '電力教學站', row
    assert '從正門進展示廳' in row['next'], row
    v.weight('crossing')

    select(p, 'clothing-shop')
    for _ in range(3):
        follow(p)
    assert p.locator('#location').inner_text() == '商場共用走廊'
    assert p.locator('#return-to-entry').inner_text() == '回商場正門'
    visible_controls(p)
    exercise(p, 'brew')
    v.shot('cafe')
    press(p, '#return-to-entry')
    p.wait_for_function("""()=>!document.querySelector('#viewer[data-glide]') &&
      document.querySelector('#location').innerText==='購物中心'""", timeout=60000)
    # The button walks the visitor back along the aisle. Wait until it stops.
    p.wait_for_function("document.querySelector('#building-visit').innerText!=='停下來'")
    focus('mall', 'shopping-centre', '購物中心')
    assert p.locator('#return-to-entry').inner_text() == '回到入口'
    assert '進購物中心中庭' in p.locator(GUIDE).inner_text()
    v.weight('coffee')

    # R2 is next to the sports grounds. The skate track belongs to
    # the gym even if the camera is still pointed at the station.
    select(p, 'island-sports')
    end = pose(p)['z']
    walk(v, 'z', -12.35, -1, margin=.1)
    focus('skate', 'sports', '體育館')
    assert '滑板練習道' in p.locator('#location').inner_text()
    walk(v, 'z', end, margin=.1)
    focus('platform', 'island-sports', '體育館站')
    assert '體育館站月台' in p.locator(GUIDE).inner_text()
    v.weight('track')
    press(p, '#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
    v.shot('plaza')
    v.weight('home')
    v.peak()


if __name__ == '__main__':
    test_visit(check)
