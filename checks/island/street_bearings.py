"""Face the 27 street targets from the 82r5 survey using the map and real turns.

python checks/island/street_bearings.py --out /path/to/visits --width 390 320 1280
BEARING_SAMPLE=1 runs only the near-collinear, shelter and launch pad cases.
"""
import json
from math import atan2, hypot
import os
from pathlib import Path

from browser import pose, settle
from campus import press
from line2.foot import look
from visit_receipt import test_visit


VIEWS = json.loads(Path(__file__).with_name('line2').joinpath('street-views.json').read_text())
AIM = {key: target for group in VIEWS.values() for key, target, _, _ in group}
POINTS = {
    'shuttle-plaza': 'museum library metro-campus sports',
    'metro-campus': 'physics art-gallery school',
    'island-sports': 'hospital school',
    'shuttle-old': 'fire-station shopping-centre island-station',
    'shuttle-shops': 'police-station market',
    'metro-centre': 'shopping-centre fire-station wafer-hall',
    'island-station': 'aviation-terminal shuttle-old',
    'garden': 'observatory',
    'market': 'garden spaceport rocket',
    'observatory': 'rocket',
    'aviation-terminal': 'camp-visitor island-station',
    'ecosystem-coast': 'passenger-pier',
}

READ = """id => {
  const box = el=>el.getBoundingClientRect(), frame=box(document.querySelector('#world'));
  const shown = el=>el.offsetWidth && el.offsetHeight && getComputedStyle(el).visibility==='visible';
  const markers=[...document.querySelectorAll('.sky-tag')].filter(shown);
  const obstacles=[...document.querySelectorAll('#viewer button,.location,#island-fps,.trail-pin')].filter(shown);
  const conflicts=[];
  for(const tag of markers){
    const a=box(tag);
    if(a.left<frame.left-1 || a.right>frame.right+1 || a.top<frame.top-1 || a.bottom>frame.bottom+1)
      conflicts.push(tag.dataset.id+' clipped');
    for(const el of obstacles){
      const b=box(el);
      if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1 && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)
        conflicts.push([tag.dataset.id,el.id||el.dataset.id||el.className]);
    }
    obstacles.push(tag);
  }
  const tag=markers.find(t=>t.dataset.id===id);
  const path=el=>el?.querySelector('svg path')?.getAttribute('d');
  const original=document.querySelector('#city-map-content [data-place-id="'+id+'"]');
  return {id, visible:markers.map(t=>t.dataset.id), conflicts, bearings:markers.filter(t=>t.dataset.bearing).length,
    symbol:!!path(tag)&&path(tag)===path(original)&&box(tag.querySelector('svg')).width>=23,
    label:tag?.innerText.trim(), layout:tag?.dataset.layout||'roof', metres:tag?.dataset.bearing,
    where:document.querySelector('#location').innerText};
}"""


def toggle(v):
    p = v.page
    press(p, '#city-map-toggle')
    press(p, '#city-map [data-display]')
    control = p.locator('.island-display input[name=shape]')
    if v.touch:
        control.tap()
    else:
        control.press('Space')
    press(p, '.island-display header button')
    press(p, '#city-map-close')
    p.locator('#city-map').wait_for(state='hidden')
    settle(p)


def check(v):
    p = v.page
    sample = bool(os.getenv('BEARING_SAMPLE'))
    v.weight('plaza')
    for origin, names in POINTS.items():
        if sample and origin not in ('island-sports', 'shuttle-shops', 'island-station', 'observatory'):
            continue
        press(p, '#city-map-toggle')
        selector = f'#city-map-content [data-place-id="{origin}"]'
        p.locator(selector).scroll_into_view_if_needed()
        press(p, selector)
        p.locator('#city-map').wait_for(state='hidden')
        p.wait_for_function("!document.querySelector('#viewer[data-glide]')", timeout=85000)
        p.locator('#street-load').wait_for(state='hidden')
        settle(p)
        here = pose(p)
        assert here['mode'] == 'walk' and not here['room'] and not here['flying']
        for k in names.split():
            x, z, h = AIM[k]
            dx, dz = here['x']-x, here['z']-z
            look(p, atan2(dx,dz), atan2(h-here['elevation']-1.67,hypot(dx,dz)))
            target = 'spaceport' if k == 'rocket' else k
            frame = p.evaluate(READ, target)
            at = pose(p)
            assert (here['x'],here['z']) == (at['x'],at['z'])
            frame.update(at=at, origin=origin, target=k)
            v.data['steps'].append(frame)
            v.shot(origin+'--'+k)
            assert frame['symbol'] and frame['visible'].count(target) == 1, frame
            assert not frame['conflicts'] and frame['bearings'] <= 1, frame
            if origin == 'island-sports' and k == 'hospital':
                assert frame['where'] == '體育館站'
                toggle(v)
                assert not p.locator('.sky-tag:visible').count()
                toggle(v)
                assert pose(p) == at and p.evaluate(READ,target)['symbol']
        v.weight(origin)
    assert len(v.data['steps']) == (7 if sample else 27)
    press(p, '#plaza')
    p.wait_for_function("""document.querySelector('#location').innerText==='中央廣場' &&
        !performance.getEntriesByName('island:residency').at(-1).detail.some(x=>x.lod==='near')""")
    assert not p.locator('.sky-tag:visible').count()
    v.weight('return')
    v.peak()


if __name__ == '__main__':
    test_visit(check)
