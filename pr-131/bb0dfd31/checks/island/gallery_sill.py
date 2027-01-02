"""Sample both sides of each doorway using the live controls and resume pose."""
from math import pi
import os
from PIL import Image
from landmarks import check_scene
from frame_samples import PROBE, collect
from browser import pose,settle
from campus import press
from crossings import transitions
from visit_receipt import test_visit
from window_route import capture,enter,face

def sample(v,name):
    v.shot(name)
    stats=check_scene(v.page,v.dest/(name+'.png'))
    v.data.setdefault('samples',[]).append(dict(name=name,**stats))

def check_lettering(v,room):
    # At the first outward view, both exit names should be legible in
    # full. A whole-frame contrast check alone misses faded lettering.
    if v.w==320 and room in ('museum','art-gallery'):
        # The short view fits the lettering between the second row of
        # controls. The former empty nameplate had zero bright pixels.
        cy=129 if room=='museum' else 108
        with Image.open(v.dest/(room+'-facing-out.png')) as im:
            area=im.convert('L').crop((95,cy-18,225,cy+18))
            check_ink(v,room,area,290,98,11)
        return
    if v.w not in (390,1280):return
    with Image.open(v.dest/(room+'-facing-out.png')) as image:
        mono=image.convert('L')
        l,r=round(.256*v.w),round(.744*v.w)
        y=174 if v.touch else 142
        lines=mono.crop((l,y-50,r,y+50))
        bright=sum(lines.histogram()[191:])
        v.data.setdefault('lettering',{})[room]=bright
        assert bright>v.w*1.5,(room,v.w,bright)

def check_ink(v,room,area,minimum,width,height):
    mask=area.point(lambda x:255 if x>190 else 0)
    count=mask.histogram()[255]
    box=mask.getbbox()
    v.data.setdefault('lettering',{})[room]=count
    assert box and count>minimum,(room,count,box)
    x,y,r,b=box
    assert r-x>=width and b-y>=height,(room,box)
    return box

def check_lab_sign(v):
    if v.w!=320:return
    # Just below the plaza button, the last glyph of 物理實驗樓
    # should fit in full with a visible margin, even on the short viewport.
    with Image.open(v.dest/'physics-street.png') as im:
        # The last physical step can vary slightly. Locate the dark strip
        # above the lettering, excluding bright sky above the board.
        mono=im.convert('L')
        box=v.page.locator('#plaza').bounding_box()
        start=round(box['y']+box['height'])
        def ink_edge(row):
            line=mono.crop((256,row,288,row+1))
            return sum(line.histogram()[:115])>=30
        edges=[r for r in range(start,start+30) if all(ink_edge(r+i) for i in range(5))]
        assert edges,('no clear strip below plaza control',start)
        area=mono.crop((253,edges[0],293,edges[0]+51))
        x,y,r,b=check_ink(v,'physics',area,350,24,27)
        assert y>=5 and b<51,(x,y,r,b)

def step(v,back=False):
    p=v.page
    if v.touch:press(p,'.pad [data-key="'+('down' if back else 'up')+'"]')
    else:
        p.locator('#world').focus()
        p.keyboard.press('s' if back else 'w')
    settle(p)
    return pose(p)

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
    p.evaluate('leg=>window.sampleLeg=leg',name)
    before=pose(p)
    path.append(dict(raw=before,street=street_z(before)))
    for i in range(23):
        current=step(v)
        dz=(street_z(current)-street_z(before))*(1 if outward else -1)
        path.append(dict(raw=current,street=street_z(current),step=dz))
        assert abs(current['x']-before['x'])<.03 and 0<dz<=.56,path[-2:]
        assert abs(current['yaw']-before['yaw'])<.01 and current['pitch']==before['pitch']
        distance=(street_z(current)-z0)*(1 if outward else -1)
        if -1.12<=distance<=1.12 or not outward and -3.9<distance<-2.2:
            sample(v,name+'-'+str(i+1))
        if before['room']!=current['room']:
            assert (before['room'],current['room'])==((room,'') if outward else ('',room))
            if room=='museum' and not outward:
                assert '往前走近' in p.locator('#walking-cue').inner_text()
                assert p.locator('#walk-next').is_hidden()
            sample(v,name+'-sill')
        if distance>(4.6 if outward else 1.5):break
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
        p.evaluate(PROBE)
        face(p,pi)
        capture(v,room+'-facing-out')
        check_lettering(v,room)
        # A full reading distance and two closer samples of the same inlay.
        for i in range(4):
            step(v,back=True)
            if i in (1,3):capture(v,room+'-read-'+str(i+1))
        steps(v,room,pi,True)
        face(p,0)
        assert capture(v,room+'-street')['near']==[room]
        steps(v,room,0,False)
        capture(v,room+'-back')
        frames=v.data.setdefault('frames',{})[room]=collect(p)
        for leg in (room+'-out',room+'-in'):
            assert sum(row[0]==leg for row in frames)>=3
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
