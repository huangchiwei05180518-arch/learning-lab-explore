"""Ride the island line past the sports hall, both ways. Public controls only, no state injection."""
from math import pi
from browser import pose
from campus import press
from line2.foot import look
from metro import button
from visit_receipt import test_visit
from window_route import capture,enter,start

LIVE="document.querySelector('#rail-live').innerText.includes('行駛中')"
DONE="document.querySelector('#rail-action').innerText==='下車'"


def view(v,tag):
    v.page.wait_for_function("document.querySelector('#street-load').hidden")
    v.shot(tag)
    here=pose(v.page)
    v.data['steps'].append(dict(tag=tag,pose=here,url=v.page.url,
        where=v.page.locator('#location').inner_text()))
    print(v.w,tag,v.data['steps'][-1]['where'],round(here['x'],2),round(here['z'],2),flush=True)


def ride(v,tag,target):
    """Look along the line from the seat while the coach is under way."""
    p=v.page
    button(p,'上車')
    assert target in p.locator('#rail-live').inner_text()
    view(v,tag+'-seat')
    button(p,'發車')
    p.wait_for_function(LIVE)
    for i in range(40):
        if p.evaluate(DONE):
            break
        v.shot(f'{tag}-run-{i:02}')
    p.wait_for_function(DONE)
    assert target in p.locator('#location').inner_text()
    view(v,tag+'-arrived')
    button(p,'下車')
    view(v,tag+'-platform')


def check(v):
    p=v.page
    v.weight('plaza')
    start(p)
    enter(p,'island-sports','rail')
    capture(v,'gym-stop')
    press(p,'#building-visit')
    p.wait_for_function("document.querySelector('#rail-action:not([hidden])')?.innerText==='候車'")
    button(p,'候車')
    p.wait_for_function("document.querySelector('#rail-action').innerText==='上車'")
    # The coach stands at the platform. Read it from end to end.
    for tag,yaw in [('coach-north',.85),('coach-middle',pi/2),('coach-south',2.25)]:
        look(p,yaw,.02)
        view(v,tag)
    ride(v,'west','大廳月台')
    ride(v,'east','體育館站')
    press(p,'#plaza')
    v.peak()
    print('OK',v.w,'both directions, platform and seat, peak',v.data['peak']['total'],flush=True)


if __name__=='__main__':
    test_visit(check)
