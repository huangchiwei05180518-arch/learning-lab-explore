"""Compare a seawalk with explicitly reading its catalogue cover."""
from math import pi
from pathlib import Path
import json
import sys
from urllib.parse import urljoin

here = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(here), str(here / 'line2')]
from foot import gate, along, capture, done, press, pose, settle
from crossings import transitions
from visit_receipt import test_visit as visit


def check(v):
    p = v.page
    doc = (here.parents[1] / 'island-plan.html').read_text()
    plan = json.loads(doc.split('id="survey">', 1)[1].split('</script>', 1)[0])
    points = {q['id']: q['point'] for q in plan['entries']}
    reef, deep = points['ecosystem-nearshore'], points['ecosystem-ocean']
    assert reef[0] < deep[0] and reef[1] == deep[1]
    gate(v, 'ecosystem-nearshore')
    photo = '#city-place-controls .city-city-catalogue img'
    panel = '#city-place-controls'
    summary = panel + ' .city-city-catalogue summary'
    assert p.locator(panel).is_hidden()
    src = p.evaluate("""()=>labContentCatalog.destinations.find(d=>d.id==='ecosystem-nearshore'&&
        d.type==='scene'&&!d.searchHidden).cover""")
    assert src
    v.data['cover'] = src
    path = urljoin(p.url, src)

    def meter(phase):
        p.wait_for_load_state('networkidle')
        rows = p.evaluate("""url=>performance.getEntriesByName(url).map(e=>({
           url:e.name,encoded:e.encodedBodySize,decoded:e.decodedBodySize,
           transfer:e.transferSize,initiator:e.initiatorType}))""",path)
        v.data.setdefault('coverTraffic', {})[phase] = rows
        print(phase, rows, flush=True)
        return sum(r['encoded'] for r in rows if r['transfer'])

    assert meter('hidden') == 0
    # The first entry into the reef does not show its information panel.
    # Returning from the east used to fetch the hidden cover.
    along(v, 'x', deep[0], -pi/2)
    ocean = capture(v, '02-ocean')
    assert '海面到深海' in ocean['where']
    assert p.locator(panel).is_hidden()
    cost = meter('east')
    along(v, 'x', reef[0], pi/2)
    before = capture(v, '03-reef')
    assert '近岸淺海' in before['where']
    total = meter('return')
    assert total == cost == 0
    v.weight('seabed')
    press(p, '#city-place-toggle')
    p.locator(summary).wait_for()
    assert p.locator(photo).is_hidden()
    assert meter('collapsed') == 0
    v.shot('04-collapsed')
    # Explicitly requested reading media are recorded separately from
    # street transfer. They must use the original catalogue URL and alt.
    last = p.evaluate("performance.getEntriesByType('resource').length")
    press(p, summary)
    img = p.locator(photo)
    img.scroll_into_view_if_needed()
    assert img.evaluate('img=>img.decode().then(()=>img.naturalWidth>0)')
    assert img.get_attribute('src') == src and img.get_attribute('alt')
    encoded = meter('opened')
    assert encoded > 0
    assert p.locator(panel).evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    v.shot('05-open')
    press(p, summary)
    press(p, summary)
    assert meter('again') == encoded
    transfer = p.evaluate("""n=>performance.getEntriesByType('resource').slice(n).map(e=>({
        url:e.name,encoded:e.encodedBodySize,decoded:e.decodedBodySize,transfer:e.transferSize}))""",last)
    assert [r['url'] for r in transfer if r['transfer']] == [path], transfer
    v.data['reading'] = transfer
    # Account for every request since weight('seabed') as a separate
    # user-requested reading action before measuring the return leg.
    assert len(transfer) == 1
    v.seen += 1
    press(p, 'button[aria-label="關閉觀察選單"]')
    assert pose(p) == before['pose']
    done(v)
    transitions(p.evaluate('crossings'))


if __name__ == '__main__':
    visit(check)
