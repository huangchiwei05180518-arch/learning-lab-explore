"""Flick the view, lift, tap a button at once. Every tap has to act.

python checks/island/touch_tap.py --out /tmp/touch-tap --width 390 844
Chromium touch emulation, public controls only. Chromium flings a dragged
canvas that cannot scroll, and a tap during a fling reaches no button.
"""
import time

from browser import settle
from campus import press
from visit_receipt import test_visit
from window_route import capture,enter,start

ACTION='#rail-action'


def flick(c,p,points):
    """One 72 ms stroke, lifted while still moving.

    The events carry their own times. A busy machine would otherwise slow the
    finger down until nothing is flung and the fault hides.
    """
    now=time.time()
    def send(kind,at,ms):
        c.send('Input.dispatchTouchEvent',dict(type='touch'+kind,timestamp=now+ms/1000,
            touchPoints=[dict(x=at[0],y=at[1])] if at else []))
    (x,y),(u,w)=points
    send('Start',(x,y),0)
    for i in range(1,7):
        send('Move',(x+(u-x)*i/6,y+(w-y)*i/6),12*i)
    send('End',None,74)


def middle(p,selector):
    b=p.locator(selector).bounding_box()
    return b['x']+b['width']/2,b['y']+b['height']/2


def tap(c,p,selector):
    # A finger rests for a moment. Playwright's tap has no contact time.
    x,y=middle(p,selector)
    c.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[dict(x=x,y=y)]))
    p.wait_for_timeout(40)
    c.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))


def check(v):
    p=v.page
    assert v.touch
    v.weight('plaza')
    c=p.context.new_cdp_session(p)
    # The overview still has to scroll the page under a vertical stroke.
    if v.w<600:
        p.locator('#world').scroll_into_view_if_needed()
        before=p.evaluate('scrollY');x,y=middle(p,'#world')
        flick(c,p,[(x,y+70),(x,y-70)])
        p.wait_for_function('y=>scrollY>y+20',arg=before)
        v.data['scrolled']=p.evaluate('scrollY')-before
        p.wait_for_timeout(1500)
    start(p)
    enter(p,'island-sports','rail')
    w,h=p.viewport_size['width'],p.viewport_size['height']
    side=min(110,w*.14);level=h*.42
    view=[(w/2-side,level),(w/2+side,level)]
    taps=v.data['taps']={}
    if p.locator('#island-stick').is_visible():
        # Held sideways the thumb leaves the stick and goes to another button.
        p.evaluate("""()=>{window.nativeClicks=0;
          document.querySelector('#island-jump').addEventListener('click',()=>nativeClicks++)}""")
        x,y=middle(p,'#island-stick')
        for _ in range(5):
            flick(c,p,[(x,y),(x+34,y)])
            tap(c,p,'#island-jump')
            p.wait_for_timeout(900)
        taps['stick']=[p.evaluate('nativeClicks'),5]
        print(v.w,'stick then jump',*taps['stick'],flush=True)
        enter(p,'island-sports','rail')
    press(p,'#building-visit')
    settle(p)
    def act(label,after):
        p.wait_for_function("t=>document.querySelector('#rail-action:not([hidden])')?.innerText===t",arg=label)
        flick(c,p,view)
        tap(c,p,ACTION)
        try:
            p.wait_for_function(after,timeout=3000)
            taps[label]=True
        except Exception:
            taps[label]=False
            p.wait_for_timeout(1500)
            p.locator(ACTION).tap()
            p.wait_for_function(after)
        print(v.w,label,'first tap',taps[label],flush=True)
    text="document.querySelector('#rail-action').innerText"
    act('候車',text+"!=='候車'")
    act('上車',text+"==='發車'")
    capture(v,'seat')
    act('發車',"document.querySelector('#rail-live').innerText.includes('行駛中')")
    act('下車',text+"!=='下車'")
    capture(v,'platform')
    v.peak()
    lost={k:t for k,t in taps.items() if t is False or isinstance(t,list) and t[0]<t[1]}
    assert not lost,('a tap after a flick did nothing',lost)
    print('OK',v.w,taps,'peak',v.data['peak']['total'],flush=True)


if __name__=='__main__':
    test_visit(check,phones={844:390})
