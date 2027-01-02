"""Break off an F walk, or open the mini map, then use E and F from there.

    python checks/island/guide_break.py --width 1280 640 390 320 --out /tmp/island-guide-break

Only real pointers and keys. Never focus the canvas for the visitor: where
the focus lands after each gesture is part of what is checked here.
"""
from math import hypot

from browser import GUIDE, USE, pose, settle
from local_inset import INSET, select
from visit_receipt import test_visit

HOME, FORK = '進店看衣架', '沿街去市場'
STATE = """()=>{
  const shown=s=>{const b=document.querySelector(s);return b.getClientRects().length?b:null;};
  const e=shown('#building-use'),f=shown('#building-visit');
  return {focus:document.activeElement.id||document.activeElement.tagName,
    e:e&&e.innerText,eKey:e&&e.getAttribute('aria-keyshortcuts'),
    f:f&&f.innerText,fKey:f&&f.getAttribute('aria-keyshortcuts'),
    cue:document.querySelector('#walking-cue').innerText,
    dialog:!!document.querySelector('dialog[open]')};
}"""
# A point of the scene with no control, label or dialog over it.
OPEN = """()=>{
  const c=document.querySelector('#world'),r=c.getBoundingClientRect();
  for(let y=r.top+r.height*.5;y<Math.min(innerHeight,r.bottom)-5;y+=17)
    for(let x=r.left+20;x<r.right-20;x+=23)if(document.elementFromPoint(x,y)===c)return [x,y];
}"""

GRID = """()=>{
  const c=document.querySelector('#world'),r=c.getBoundingClientRect(),found=[];
  for(let y=r.top+r.height*.4;y<Math.min(innerHeight,r.bottom)-5;y+=40)
    for(let x=r.left+r.width*.4;x<r.left+r.width*.7;x+=40)
      if(document.elementFromPoint(x,y)===c)found.push([x,y]);
  return found;
}"""


def check(v):
    p = v.page
    v.weight('plaza')

    def point(x, y):
        if v.touch:
            p.touchscreen.tap(x, y)
        else:
            # A hand holds the button for a moment. Anything that moves from
            # under the pointer in the meantime loses the click.
            p.mouse.move(x, y)
            p.mouse.down()
            p.wait_for_timeout(90)
            p.mouse.up()

    def scene():
        point(*p.evaluate(OPEN))

    def centre(selector):
        b = p.locator(selector).bounding_box()
        assert b, selector
        point(b['x']+b['width']/2, b['y']+b['height']/2)

    def key(name):
        if v.touch:
            centre(USE if name == 'e' else GUIDE)
        else:
            p.keyboard.press(name)

    def label(text, timeout=4000):
        p.wait_for_function("([s,t])=>document.querySelector(s).innerText===t", arg=[GUIDE, text], timeout=timeout)

    def shelf():
        """Find the book rack by tapping the scene, as a visitor would."""
        for x, y in p.evaluate(GRID):
            point(x, y)
            p.wait_for_timeout(80)
            if p.evaluate(STATE)['dialog']:
                p.keyboard.press('Escape')
                p.locator('dialog[open]').wait_for(state='hidden')
                settle(p)
                return x, y
        raise AssertionError('no rack in view')

    def start():
        select(p, 'clothing-shop')
        scene()
        settle(p)
        now = p.evaluate(STATE)
        assert now['focus'] == 'world' and now['e'] == '改往市場' and now['f'] == HOME, now
        return pose(p)

    def walk():
        origin = pose(p)
        key('f')
        label('停下來')
        p.wait_for_timeout(350)
        now = p.evaluate(STATE)
        assert now['f'] == '停下來' and now['e'] is None, now
        assert hypot(pose(p)['x']-origin['x'], pose(p)['z']-origin['z']) > .05

    def ready(tag, focus):
        """The stop is complete: both keys on show and the cue has moved on."""
        settle(p)
        now = p.evaluate(STATE)
        v.data['steps'].append(dict(tag=tag, **now))
        print(v.w, tag, now, flush=True)
        v.shot(tag)
        if focus:
            assert now['focus'] == focus, (tag, now)
        assert now['f'] == HOME and now['fKey'] == 'F', (tag, now)
        assert now['e'] == '改往市場' and now['eKey'] == 'E', (tag, now)
        assert now['cue'] and now['cue'] != HOME, (tag, 'cue still describes the walk', now)
        assert not now['dialog'], (tag, now)
        still = pose(p)
        p.wait_for_timeout(250)
        assert pose(p) == still, (tag, 'still walking')

    def both(tag):
        """The two keys on show act at once, from wherever the focus is."""
        key('e')
        label(FORK)
        key('e')
        label(HOME)
        key('f')
        label('停下來')
        key('f')
        label(HOME)
        print(v.w, tag, 'E and F answer', flush=True)

    # (A) Each way to break off a walk.
    start()
    walk()
    scene()
    ready('tap', 'world')
    both('tap')

    if not v.touch:
        # On to the next control over the scene, then out of the scene.
        start()
        walk()
        p.keyboard.press('Tab')
        ready('tab', 'plaza')
        both('tab')

        start()
        walk()
        p.keyboard.press('Shift+Tab')
        ready('blur', None)
        assert v.data['steps'][-1]['focus'] not in ('world', 'BODY'), v.data['steps'][-1]

        start()
        walk()
        centre(INSET)
        p.locator(INSET+'[aria-expanded=true]').wait_for(timeout=4000)
        ready('map-walking', 'nearby-map')
        both('map-walking')

    # A pause holds the rest of the route. Leaving it is a stop as well.
    start()
    walk()
    key('f')
    label(HOME)
    settle(p)
    scene()
    ready('tap-paused', 'world')

    # (B) Open and close the mini map while standing still.
    start()
    for expanded in ('true', 'false'):
        centre(INSET)
        p.locator(INSET+f'[aria-expanded={expanded}]').wait_for(timeout=4000)
        # A tap is translated to a click and leaves the focus alone.
        ready('map-'+('open' if expanded == 'true' else 'closed'), 'world' if v.touch else 'nearby-map')
        if not v.touch:
            key('e')
            label(FORK)
            centre(INSET)
            centre(INSET)
            assert p.evaluate(STATE)['focus'] == 'nearby-map'
            key('e')
            label(HOME)
    if not v.touch:
        centre(INSET)
        assert p.evaluate(STATE)['focus'] == 'nearby-map'
    both('map')

    # Stopping brings E back. That same tap must not operate it as well.
    # This leg is short. If a busy machine reaches its end before the tap,
    # nothing was stopped, so walk it again.
    for _ in range(4):
        start()
        key('f')
        label('看縫紉機', timeout=45000)
        settle(p)
        x, y = shelf()
        key('f')
        label('停下來')
        if v.touch:
            p.touchscreen.tap(x, y)
        else:
            p.mouse.click(x, y)
        settle(p)
        now = p.evaluate(STATE)
        if now['f'] == '看縫紉機':
            break
    v.data['steps'].append(dict(tag='stop-tap', **now))
    print(v.w, 'stop-tap', now, flush=True)
    assert now['f'] == '看縫紉機' and now['e'] and not now['dialog'], now
    point(x, y)
    p.locator('dialog[open]').wait_for(timeout=4000)


if __name__ == '__main__':
    test_visit(check)
