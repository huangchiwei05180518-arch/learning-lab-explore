"""Approach on foot, test the locked door, work a delivery and retrace the public lane."""
from math import pi,dist,atan2
from browser import pose,USE,GUIDE
from campus import press
from field_walk import go,at
from line2.foot import look,along,walk
from window_route import start,capture
from visit_receipt import test_visit


def check_label(v,tag):
    # Read the rendered touch verb, both alone in the airlock and next
    # to the guide at the locker. The desktop shortcut uses ::after.
    if not v.touch:
        return
    result=v.page.locator(USE).evaluate("""el=>{
        const verb=getComputedStyle(el,'::before'),face=getComputedStyle(el);
        const luminance=color=>color.match(/[0-9.]+/g).slice(0,3).reduce((sum,channel,i)=>{
            const n=Number(channel)/255;
            return sum+[.2126,.7152,.0722][i]*(n<=.04045?n/12.92:Math.pow((n+.055)/1.055,2.4));
        },.05);
        const a=luminance(verb.color),b=luminance(face.backgroundColor);
        return {fg:verb.color,bg:face.backgroundColor,ratio:Math.max(a,b)/Math.min(a,b),
                small:verb.content!=='none'&&el.dataset.verb==='互動'};
    }""")
    v.data.setdefault('labelContrast',{})[tag]=result
    assert result['small'] and result['ratio']>=4.5,result


def check(v):
    p=v.page
    v.weight('plaza')
    start(p)
    go(p,'wafer-hall')
    v.weight('wafer')
    origin=pose(p)
    capture(v,'threshold')
    look(p,pi)
    wall=walk(v,'z',49.58,wall=True)
    assert 48.2<wall['z']<48.79,wall
    held=capture(v,'locked')
    assert '風淋室' in held['where'] and held['control']=='studyDress'
    check_label(v,'solo')
    assert p.locator(GUIDE).is_hidden() and '無塵衣' in held['text']
    press(p,USE)
    p.locator(USE+'[data-equipment=waferGown]').wait_for()
    assert '更衣室' in capture(v,'locker')['where']
    check_label(v,'pair')
    press(p,USE)
    at(p)
    along(v,'x',-8,-pi/2,tol=.3)
    along(v,'z',47.83,pi,tol=.31)
    look(p,pi+.72,-.11)
    assert capture(v,'jets')['control']=='waferAir'
    press(p,USE)
    p.locator(USE+'[aria-busy=true]').wait_for()
    v.shot('cycle')
    p.locator(USE+'[aria-busy=true]').wait_for(state='detached')
    look(p,pi)
    capture(v,'production')
    along(v,'z',49.59,pi,tol=.31)
    along(v,'x',-9.65,pi/2,tol=.26)
    near=pose(p)
    look(p,atan2(near['x']+10.74,near['z']-49.728),.1)
    assert capture(v,'intake')['control']=='waferBox'
    press(p,USE)
    p.locator(USE+'[data-equipment=studyWafer]').wait_for()
    capture(v,'delivered')
    press(p,USE)
    press(p,'.wf-line-main')
    assert p.locator('.wf-line-workpiece').get_attribute('data-phase')=='blank'
    press(p,'[aria-label="關閉觀察選單"]')
    at(p)
    capture(v,'received')
    # The yellow exit has no powered gate. It must work in both directions.
    along(v,'z',48.09,0)
    assert '參觀通道' in capture(v,'exit')['where']
    along(v,'z',46.29,0)
    along(v,'x',-8,-pi/2)
    along(v,'z',origin['z'],0)
    capture(v,'street')
    end=pose(p)
    assert dist((end['x'],end['z']),(origin['x'],origin['z']))<.54,end
    v.weight('street')
    press(p,'#plaza')
    at(p)
    assert not capture(v,'released')['near']
    v.weight('return')
    v.peak()


if __name__=='__main__':
    test_visit(check)
