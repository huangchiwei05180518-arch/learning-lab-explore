"""Sample both sides of each doorway using the live controls and resume pose."""
from io import BytesIO
from math import pi
import os
from PIL import Image
from browser import pose,settle
from campus import press
from crossings import transitions
from visit_receipt import test_visit
from window_route import capture,enter,face

def steps(v,room,heading,outward):
    p=v.page
    face(p,heading)
    # In local gallery coordinates z=0 is the door. In street coordinates
    # the same sill sits at z=-2.67, at the far end of the forecourt.
    z0=-2.67 if room=='art-gallery' else 0
    def street_z(s):
        return s['z']+(z0 if s['room'] else 0)
    name=room+('-out' if outward else '-in')
    path=v.data.setdefault('paths',{})[name]=[]
    before=pose(p)
    path.append(dict(raw=before,street=street_z(before)))
    for i in range(12):
        if v.touch:press(p,'.pad [data-key="up"]')
        else:
            p.locator('#world').focus()
            p.keyboard.press('w')
        settle(p)
        current=pose(p)
        step=(street_z(current)-street_z(before))*(1 if outward else -1)
        path.append(dict(raw=current,street=street_z(current),step=step))
        assert abs(current['x']-before['x'])<.03 and 0<step<=.56,path[-2:]
        if before['room']!=current['room']:
            assert (before['room'],current['room'])==((room,'') if outward else ('',room))
            if room=='museum' and not outward:
                assert '往前走近' in p.locator('#walking-cue').inner_text()
                assert p.locator('#walk-next').is_hidden()
            image=p.screenshot(path=v.dest/(name+'-sill.png'),scale='css')
            w,h=p.viewport_size['width'],p.viewport_size['height']
            center=Image.open(BytesIO(image)).crop((w//8,h//3,7*w//8,2*h//3)).convert('L')
            lo,hi=center.getextrema()
            assert hi>55 and hi-lo>30,(name,lo,hi)
        if (street_z(current)-z0)*(1 if outward else -1)>(1.2 if outward else 1.5):break
        before=current
    assert current['room']==('' if outward else room)
    print(v.w,name,len(path)-1,round(max(e.get('step',0) for e in path),3),flush=True)

def check(v):
    p=v.page
    v.weight('plaza')
    press(p,'#scene-fullscreen')
    p.locator('#scene-fullscreen[aria-pressed=true]').wait_for(timeout=5500)
    rooms=os.getenv('SILLS','museum art-gallery').split()
    for room in rooms:
        enter(p,room,room)
        capture(v,room)
        v.weight(room)
        if not v.touch and room=='museum':
            p.locator('#world').focus()
            before=pose(p)
            p.keyboard.press('s')
            settle(p)
            back=pose(p)
            p.keyboard.press('ArrowUp')
            settle(p)
            assert 0<back['z']-before['z']<=.56
            assert abs(pose(p)['z']-before['z'])<.04
        face(p,pi)
        capture(v,room+'-facing-out')
        steps(v,room,pi,True)
        face(p,0)
        assert capture(v,room+'-street')['near']==[room]
        steps(v,room,0,False)
        capture(v,room+'-back')
        p.locator('#near-action').wait_for(timeout=3500)
        press(p,'#near-action')
        museum=room=='museum'
        control=p.locator('.ribbon-trace-action' if museum else '#city-shadow-distance')
        control.wait_for(timeout=12000)
        if museum:
            press(p,'.ribbon-trace-action')
            p.wait_for_function("document.querySelector('.ribbon-trace-status').innerText.includes('相對側')")
        else:
            control.focus()
            p.keyboard.press('ArrowLeft')
            assert control.input_value()=='2'
        v.shot(room+'-used')
        press(p,'#close-exhibit')
        assert pose(p)['room']==room
        v.weight(room+'-use')
    press(p,'#plaza')
    assert not capture(v,'home')['near']
    v.weight('home')
    events=p.evaluate('crossings')
    transitions(events)
    assert [m['id'] for m in events if m['phase']=='ready']==rooms
    v.peak()

if __name__=='__main__':test_visit(check)
