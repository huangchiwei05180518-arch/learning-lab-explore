"""Street inset with no roof of its own. Use the public map, real taps and keys."""
from browser import settle, pose, follow
from campus import press
from visit_receipt import test_visit

INSET = '#nearby-map'


def select(p, place):
    press(p, '#city-map-toggle')
    press(p, f'#city-map-content [data-place-id="{place}"]')
    p.wait_for_function("!document.querySelector('#viewer[data-glide]')", timeout=80000)
    p.locator('#street-load').wait_for(state='hidden')
    settle(p)


def check(v):
    p = v.page
    m = p.locator(INSET)
    v.weight('plaza')
    # A cold arrival can still be installing the station after map travel.
    # Sample actual landing frames separately from the finished sign.
    p.evaluate("""()=>{
      window.landing = {samples:0, covered:0};
      function watch(){
        if(document.querySelector('#street-load.landing:not([hidden])')){
          landing.samples++;
          const inset=document.querySelector('#nearby-map');
          if(inset?.offsetWidth && getComputedStyle(inset).visibility==='visible')
            landing.covered++;
        }
        requestAnimationFrame(watch);
      }
      watch();
    }""")
    for key, word in [
        ('shuttle-old', '車站前'), ('shuttle-plaza', '中央廣場'), ('shuttle-shops', '商圈'),
        ('ecosystem-estuary', '河口'), ('mountain-band-rong', '榕楠林帶'),
        ('ecosystem-broadleaf', '闊葉林'), ('island-sports', '體育館站'),
    ]:
        select(p, key)
        m.wait_for()
        where = p.locator('#location').inner_text()
        label = m.get_attribute('aria-label')
        row = dict(place=key, where=where, label=label, focus=m.get_attribute('data-id'),
                   box=m.bounding_box(), at=pose(p))
        v.data['steps'].append(row)
        v.shot(key)
        assert word in where and word in label and row['focus'] == key, row
        assert row['box']['width'] >= 44 and row['box']['height'] >= 44, row
        if key == 'island-sports' and v.touch:
            # The north door's R2 lettering runs across the right-hand lane.
            viewer = p.locator('#viewer').bounding_box()
            assert row['box']['y'] >= viewer['y'] + .42 * viewer['height'], row
        press(p, INSET)
        p.locator(INSET+'[aria-expanded=true]').wait_for()
        settle(p)
        row['open'] = m.locator('span').inner_text()
        v.shot(key+'-open')
        assert word in row['open'] and m.get_attribute('data-id') == key, row
        press(p, INSET)
        p.locator(INSET+'[aria-expanded=false]').wait_for()
        settle(p)
        assert pose(p) == row['at'], row
        if key == 'ecosystem-broadleaf':
            pin = p.locator('.city-world-pin').filter(has_text='赤腹松鼠')
            # Do not use force-click or a second entry via the observation list.
            assert pin.evaluate("""e=>{
              const b=e.getBoundingClientRect();
              return [.08,.5,.92].every(f=>e.contains(document.elementFromPoint(
                b.x+b.width*f,b.y+b.height/2)));
            }"""), row
            if v.touch:
                pin.tap()
            else:
                pin.click()
            p.locator('#exhibit[open]').wait_for(timeout=5000)
            row['card'] = p.locator('#exhibit-title').inner_text()
            assert '赤腹松鼠' in row['card']
            v.shot('squirrel')
            press(p, '#close-exhibit')
            settle(p)
            assert pose(p) == row['at']
        if key == 'island-sports':
            follow(p)
            v.shot('platform')
            assert p.locator('#rail-action').is_visible()
    press(p, '#plaza')
    p.wait_for_function("""()=>!document.querySelector('#viewer[data-glide]') &&
        document.querySelector('#location').innerText==='中央廣場'""", timeout=80000)
    settle(p)
    assert not m.is_visible()
    v.shot('returned')
    v.data['loading'] = p.evaluate('window.landing')
    assert not v.data['loading']['covered']
    v.peak()


if __name__ == '__main__':
    test_visit(check)
