"""Hold the public photo responses while reading. Credits and controls must stay put."""
from browser import pose, settle
from campus import press
from local_inset import select
from visit_receipt import test_visit

FIGURE = '#exhibit-body figure'
LAYOUT = """() => {
    const dialog = document.querySelector('#exhibit');
    const top = selector => dialog.querySelector(selector).getBoundingClientRect().top;
    // The last illustration has no separate caption. Check its bottom edge.
    const figures = [...dialog.querySelectorAll('figure')].map(f =>
        f.querySelector('figcaption')?.getBoundingClientRect().top ?? f.getBoundingClientRect().bottom);
    return [top('#close-exhibit'), ...figures, top('.city-resources')];
}"""


def check(v):
    p = v.page
    v.weight('plaza')

    def activate(target):
        if v.touch:
            target.tap()
        else:
            target.press('Enter')

    # One tall picture and one card with two photographs and a diagram.
    for place, label, count in [('lake', '香蒲', 1), ('nearshore', '石珊瑚', 3)]:
        select(p, 'ecosystem-' + place)
        initial = pose(p)
        cdp = p.context.new_cdp_session(p)
        cdp.send('Network.enable')
        cdp.send('Network.emulateNetworkConditions', dict(
            offline=False, latency=2100, downloadThroughput=-1, uploadThroughput=-1))
        try:
            activate(p.locator('.city-world-pin:visible').filter(has_text=label).first)
            p.locator('#exhibit[open] .city-resources').wait_for()
            assert not p.locator(FIGURE + ' img').evaluate_all(
                'list => list.some(i => i.complete && i.naturalWidth)')
            before = p.evaluate(LAYOUT)
            v.shot(place + '-waiting')
            p.wait_for_function("""expected => {
                const images = [...document.querySelectorAll('#exhibit-body figure img')];
                return images.length === expected && images.every(i => i.complete && i.naturalWidth);
            }""", arg=count)
        finally:
            cdp.send('Network.emulateNetworkConditions', dict(
                offline=False, latency=0, downloadThroughput=-1, uploadThroughput=-1))
            cdp.detach()
        after = p.evaluate(LAYOUT)
        assert len(before) == len(after) == count + 2
        assert all(abs(a-b) <= 1 for a, b in zip(before, after)), (before, after)
        v.shot(place + '-ready')

        link = p.locator(FIGURE + ' a:has(img)').first
        img = link.locator('img')
        src = img.evaluate('i => i.currentSrc')
        original = link.evaluate('a => a.href')
        assert ('/search-thumbs/' in src) == (v.w <= 480)
        caption = p.locator(FIGURE + ' figcaption').first.inner_text()
        assert caption and label in p.locator('#exhibit-title').inner_text()
        activate(link)
        p.wait_for_function("""url => {
            const img = document.querySelector('#exhibit-body img');
            return img && img.currentSrc === url && img.complete && img.naturalWidth;
        }""", arg=original)
        press(p, '#city-reader-back')
        assert img.evaluate('i => i.currentSrc') == src
        assert p.locator(FIGURE + ' figcaption').first.inner_text() == caption
        press(p, '#close-exhibit')
        settle(p)
        assert pose(p) == initial
        v.data['steps'].append(dict(place=place, before=before, after=after,
                                    src=src, original=original, position=initial))
    press(p, '#plaza')
    p.wait_for_function("document.querySelector('#location').innerText === '中央廣場'")
    v.peak()


if __name__ == '__main__':
    test_visit(check)
