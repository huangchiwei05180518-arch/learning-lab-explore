"""Go directly to the first hands-on table without relocating the camera."""
from browser import pose, settle, act
from visit_receipt import test_visit
from window_route import start, capture
from field_walk import go, forward, at
from campus import press, view
from clinic_shift import card, choose
from frame_samples import PROBE, collect
from frontage_walk import night


def inspect(v):
    p=v.page
    v.weight('plaza')
    start(p)
    go(p,'hospital')
    p.evaluate(PROBE)
    gate=pose(p)
    capture(v,'gate')
    assert not any('clinic-shift' in f['url'] for f in v.weight('gate'))
    press(p,'#clinic-case')
    card(v,'routes','entry','衛教操作')
    assert any('clinic-shift' in f['url'] for f in v.weight('routes'))
    choose(v,'education')
    p.locator('#building-use[data-equipment="health-joint"]').wait_for(timeout=98000)
    at(p)
    capture(v,'joint')
    v.weight('workshop')
    for index,(model,clue) in enumerate([('joint','紅色球頭'),('column','藍片'),('eye','黃線')]):
        if index:forward(v,model)
        before=v.data['steps'][-1]
        assert before['control']=='health-'+model and '衛教' in before['where'],before
        p.evaluate('s=>window.sampleLeg=s',model)
        press(p,'#building-use') if v.touch else act(p,'e')
        p.wait_for_function("!document.querySelector('#building-use').hasAttribute('aria-busy')")
        settle(p)
        capture(v,model+'-active')
        after=v.data['steps'][-1]
        assert before['pose']==after['pose'] and clue in after['cue'],after
        assert before['text']!=after['text']
    if v.w==390:
        night(v,True)
        dark=capture(v,'eye-night')
        assert pose(p)==after['pose'] and dark['cue']==after['cue']
    for tag in ['north','crossing','pool','toward-lock','indoor','leave','street','back']:
        p.evaluate('s=>window.sampleLeg=s',tag)
        forward(v,tag)
        if v.w in (320,390) and tag=='leave':
            # Same camera with the two sets of top controls. The shorter
            # embedded viewport used to hide both exit characters.
            saved=pose(p)
            press(p,'#scene-fullscreen')
            p.locator('#scene-fullscreen[aria-pressed=false]').wait_for()
            view(p)
            capture(v,'leave-short')
            assert pose(p)==saved
            press(p,'#scene-fullscreen')
            p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
            settle(p)
            assert pose(p)==saved
        if v.w==390 and tag=='indoor':
            night(v,False)
            capture(v,'day')
    assert pose(p)==gate
    v.weight('street')
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
    at(p)
    capture(v,'home')
    v.data['frames']=collect(p)
    v.weight('home')
    v.peak()


if __name__=='__main__':
    test_visit(inspect,phones={390:844,320:568,844:390})
