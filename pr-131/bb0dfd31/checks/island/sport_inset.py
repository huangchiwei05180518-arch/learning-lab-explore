"""Keep the full action hit area below the expanded neighbourhood map."""
from browser import pose, settle
from campus import press, view
from local_inset import INSET, select
from visit_receipt import test_visit

READ = """m => {
  const r=m.getBoundingClientRect();
  return [...document.querySelectorAll('.sport-choices button:not([hidden])')].map(b=>{
    const q=b.getBoundingClientRect(),x=q.left+q.width/2;
    return {id:b.id,gap:q.top-r.bottom,height:q.height,
      hits:[q.top+4,q.top+q.height/2,q.bottom-4].map(y=>b.contains(document.elementFromPoint(x,y)))};
  });
}"""


def check(v):
    page = v.page
    inset = page.locator(INSET)

    def check_station_button():
        # The enlarged return label can wrap under the sports row at 320 px.
        station = page.locator('#rail-direction')
        rect = station.bounding_box()
        assert rect and rect['height'] >= 44
        assert station.evaluate("""b => {
          const r = b.getBoundingClientRect(), x = r.x + r.width / 2;
          const lines = document.createRange();
          lines.selectNodeContents(b);
          return lines.getClientRects().length === 1 && b.scrollWidth <= b.clientWidth + 1 &&
            [r.top+4, r.bottom-4].every(y=>b.contains(document.elementFromPoint(x,y)));
        }""")

    def inspect(tag, expected):
        view(page)
        here = pose(page)
        if tag.startswith('entry'):
            check_station_button()
        press(page, INSET)
        page.locator(INSET+'[aria-expanded=true]').wait_for()
        settle(page)
        if tag.startswith('entry'):
            check_station_button()
        keys = inset.evaluate(READ)
        v.data['steps'].append(dict(tag=tag, at=here, buttons=keys, box=inset.bounding_box()))
        v.shot(tag)
        assert expected <= {k['id'] for k in keys}, keys
        for k in keys:
            assert k['gap'] >= 6 and k['height'] >= 44 and all(k['hits']), k
        assert inset.evaluate('m=>m.scrollHeight<=m.clientHeight+1 && m.scrollWidth<=m.clientWidth+1')
        assert inset.locator('svg').is_visible()
        press(page, INSET)
        settle(page)
        assert pose(page) == here

    def large(on):
        press(page, '[data-display]:visible')
        box = page.locator('.island-display [name=large]')
        assert box.is_checked() != on
        if v.touch:
            box.tap()
        else:
            box.press('Space')
        assert box.is_checked() == on
        press(page, '.island-display header button')
        assert bool(page.locator('html[data-large-hud]').count()) == on

    v.weight('plaza')
    select(page, 'sports')
    choices = {'ride-board', 'play-fence', 'play-court'}
    inspect('entry', choices)
    large(True)
    inspect('entry-large', choices)
    large(False)
    press(page, '#ride-board')
    page.locator('#ride-board[data-at-track]').wait_for()
    inspect('track', {'ride-board', 'play-vault'})
    large(True)
    inspect('large', {'ride-board', 'play-vault'})
    v.weight('track')

    select(page, 'island-sports')
    view(page)
    for expanded in (False, True):
        if expanded:
            press(page, INSET)
            settle(page)
        onward = page.locator('#building-visit')
        assert onward.inner_text() == '走到體育館站月台'
        assert onward.evaluate("""b => {
          const r=b.getBoundingClientRect(), label=document.createRange();
          label.selectNodeContents(b);
          return b.scrollWidth<=b.clientWidth+1 && [...label.getClientRects()].every(line =>
            line.left>=r.left && line.right<=r.right && line.top>=r.top && line.bottom<=r.bottom &&
            b.contains(document.elementFromPoint(line.right-2, line.y+line.height/2)));
        }""")
        v.shot('station-open' if expanded else 'station')
    press(page, INSET)
    large(False)
    v.weight('station')

    for place, key in [('aviation-terminal', 'play-plane'), ('passenger-pier', 'ride-cycle')]:
        select(page, place)
        inspect(place, {key})
        v.weight(place)
    press(page, '#plaza')
    page.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
    v.weight('return')
    v.peak()


if __name__ == '__main__':
    test_visit(check)
