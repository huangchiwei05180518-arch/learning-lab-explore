"""Probe direction on the optional bulletin and the platform, with and without riding."""
from browser import GUIDE, pose, settle
from campus import press
from metro import ACTION, CLOSE, MENU, button
from visit_receipt import test_visit
from window_route import capture, enter, next_stop, start


def check(v):
    p = v.page
    p.set_default_timeout(105000)
    initial = v.weight('plaza')
    assert not any('transit-board.js' in e['url'] for e in initial)
    start(p)
    enter(p, 'metro-centre', 'metro')
    p.wait_for_function("!document.querySelector('#viewer[data-glide]')")
    v.weight('metro')

    def check_card(tag):
        capture(v, tag)
        row = v.data['steps'][-1]
        place = row['pose']
        hint = p.locator('#walk-next')
        row['hint'] = hint.inner_text() if hint.is_visible() else ''
        press(p, '#city-place-toggle')
        press(p, MENU+' [data-broadcast]')
        card = p.locator('.cast-go')
        card.wait_for()
        settle(p)
        assert p.locator('[data-service="metro"]').get_attribute('aria-pressed') == 'true'
        row['story'] = p.locator('.cast-story p').inner_text()
        row['act'] = card.locator('span').first.inner_text()
        tip = p.locator('.cast-tip')
        row['day'] = tip.inner_text()
        assert ('站名' if tag != 'boarding' else 'B1') in row['day'] and '找捷運入口' not in row['day']
        assert p.locator('#exhibit').evaluate("d=>d.scrollWidth<=d.clientWidth+1")
        print(v.w, tag, row['next'], row['hint'], row['act'], row['story'], flush=True)
        v.shot(tag+'-news')
        if tag == 'arrival':
            press(p, '.cast-light button')
            row['night'] = tip.inner_text()
            assert '夜景' in row['night'] and '出站' in card.inner_text()
            v.shot('night')
            press(p, '.cast-light button')
            assert tip.inner_text() == row['day'] and '出站' in card.inner_text()
        press(p, '#close-exhibit')
        p.locator('#exhibit').wait_for(state='hidden')
        if p.locator(MENU).is_visible():
            press(p, CLOSE)
        settle(p)
        assert pose(p) == place and hint.inner_text() == row['hint']
        if tag == 'boarding':
            assert '候車' in row['act'] and '上車' in row['hint']
        else:
            assert '出站' in row['act'] and '出口' in row['hint']
            assert '上樓' in row['story'] and '站名' in row['story']
            assert not any(word in row['story']+row['hint'] for word in ('候車', '上車', '下樓'))

    def m1_boarding_zone():
        for i in range(1, 7):
            next_stop(p, 'metro-centre', i)
        assert p.locator(ACTION).inner_text() == '上車'

    m1_boarding_zone()
    check_card('boarding')
    assert len([e for e in v.weight('news') if 'transit-board.js' in e['url'] and e['transfer']]) == 1
    # Turn around on foot. No train event can mark this passenger as outbound.
    next_stop(p, 'metro-centre', 7)
    check_card('turn')
    next_stop(p, 'metro-centre', 8)
    assert pose(p)['elevation'] == 0
    m1_boarding_zone()
    for command in ['上車', '發車', '下車']:
        button(p, command)
    check_card('arrival')
    # Reboard without going up. The exit suggestion must not replace controls.
    button(p, '上車')
    assert p.locator(GUIDE).is_hidden()
    button(p, '發車')
    button(p, '下車')
    check_card('return')
    next_stop(p, 'metro-centre', 7)
    next_stop(p, 'metro-centre', 8)
    press(p, '#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'&&!document.querySelector('#viewer[data-glide]')")
    assert not capture(v, 'home')['near']
    assert not any(e['transfer'] and 'transit-board.js' in e['url'] for e in v.weight('home'))
    v.peak()


if __name__ == '__main__':
    test_visit(check)
