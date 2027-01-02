"""Touch and keyboard through the three door types and the terminal.

Use map entries between blocks only. Keep the real player controls at every
threshold. Compare gallery distances in street coordinates, since the art
foyer has a different local origin. No session-state injection.
"""
from slit_choice import predict
import os
from math import pi
from browser import exercise, pose, settle
from campus import press
from crossings import transitions
from frame_samples import PROBE, collect
from gallery_sill import steps, check_lettering, check_lab_sign
from moving_camera import motion
from visit_receipt import test_visit
from window_route import capture, enter, face, next_stop, start


def portal(v, room):
    p=v.page
    enter(p,room,room)
    capture(v,room)
    v.weight(room)
    p.evaluate(PROBE)
    face(p,pi)
    capture(v,room+'-facing-out')
    if room!='physics':check_lettering(v,room)
    steps(v,room,pi,True)
    face(p,0)
    assert capture(v,room+'-street')['near']==[room]
    if room=='physics':check_lab_sign(v)
    steps(v,room,0,False)
    assert capture(v,room+'-back')['near']==[room]
    frames=collect(p)
    v.data.setdefault('frames',{})[room]=frames
    for leg in (room+'-out',room+'-in'):
        assert sum(row[0]==leg for row in frames)>=3
    assert pose(p)['room']==room
    press(p,'#near-action')
    if room=='physics':
        predict(p)
        press(p,'#lab-fire')
        p.wait_for_function("!document.querySelector('#lab-count').innerText.startsWith('0 ')")
        press(p,'#lab-fire')
        v.data['counts']=p.locator('#lab-count').inner_text()
    elif room=='museum':
        # The trace control is mounted hidden until its view module loads.
        # Wait before keyboard focus so Enter cannot activate Close instead.
        p.locator('.ribbon-trace-action').wait_for(state='visible')
        press(p,'.ribbon-trace-action')
        p.wait_for_function("document.querySelector('.ribbon-trace-status').innerText.includes('相對側')")
    else:
        distance=p.locator('#city-shadow-distance')
        # The static illustration appears while the optional slider loads.
        # Move focus only after the interactive control is actually on screen.
        distance.wait_for(state='visible')
        assert distance.input_value()=='3'
        if v.touch:
            box=distance.bounding_box()
            p.touchscreen.tap(box['x']+8,box['y']+box['height']/2)
        else:
            distance.focus()
            assert distance.evaluate("s=>s===document.activeElement")
            p.keyboard.press('ArrowLeft')
        assert distance.input_value()=='2'
        assert p.locator('#city-shadow-measurement').inner_text()=='3 格'
    v.shot(room+'-used')
    press(p,'#lab-exit' if room=='physics' else '#close-exhibit')
    settle(p)
    assert pose(p)['room']==room
    v.weight(room+'-use')


def terminal(v):
    p=v.page
    enter(p,'aviation-terminal','air')
    capture(v,'air')
    assert not any('air-interior.js' in row['url'] for row in v.weight('air'))
    for i in range(1,int(os.getenv('AIR_STOPS',4))+1):
        tag='air-'+str(i)
        motion(v,tag,lambda:next_stop(p,'aviation-terminal',i,timeout=130000))
        state=capture(v,tag)
        assert state['interior']==(3<=i<=10)
        if i in (4,7,8,9):
            control={4:'airDesk',7:'airTray',8:'airGate',9:'airClaim'}[i]
            assert state['control']==control
            exercise(p,control)
            settle(p)
            v.shot(tag+'-used')
        if i==4:
            v.weight('air-inside')
            pair=v.data['traffic'][-2:]
            assert sum(t['encoded'] for t in pair)<96*1024
            assert sum(t['decoded'] for t in pair)<320*1024


def check(v):
    p=v.page
    v.weight('plaza')
    start(p)
    p.evaluate('islandMotion.watch()')
    for room in os.getenv('BLOCKS','museum physics air art-gallery').split():
        if room=='air':terminal(v)
        else:portal(v,room)
    press(p,'#plaza')
    assert not capture(v,'home')['near']
    v.weight('home')
    v.peak()
    transitions(p.evaluate('crossings'))
    assert p.evaluate('performance.getEntriesByType("navigation").length')==1


if __name__=='__main__':test_visit(check)
