"""The teaching model belongs to the workshop. Navigate there without
fetching it, using the same entrance as the independent 22-stop walk."""
from math import pi
from browser import pose,settle
from campus import press,view as scroll_view
from clinic_shift import entry,card,choose
from field_walk import at,forward,go
from frame_samples import PROBE,collect
from line2.foot import look
from visit_receipt import test_visit
from window_route import start,capture


def sign_clearance(v,tag):
    """Read the hanging board in the screenshot below the actual HUD."""
    from PIL import Image
    rect=v.page.evaluate("""()=>{
      const root=document.querySelector('#viewer'),r=root.getBoundingClientRect();
      const x=r.x+r.width/2,d=.09*r.height;
      const rows=[...root.querySelectorAll('button')].map(b=>b.getBoundingClientRect())
        .filter(b=>b.height&&b.left<x+d&&b.right>x-d&&b.top<r.top+.24*r.height);
      return [x,d,Math.max(0,r.top,...rows.map(b=>b.bottom)),r.top+.38*r.height]
    }""")
    mid,r,stop,end=map(round,rect)
    with Image.open(v.dest/(tag+'.png')) as img:
        pixels=img.convert('RGB').load()
        ink=[]
        for y in range(stop,end):
            row=[pixels[x,y] for x in range(mid-r,mid+r)]
            if sum(a<58 and b<130 and c<137 and c>=a+9 for a,b,c in row)>.9*r:
                ink.append(y)
    assert len(ink)>=8 and ink[0]-stop>=6,(tag,rect,ink)
    v.data.setdefault('signs',{})[tag]=dict(controls=stop,top=ink[0],gap=ink[0]-stop)


def check(v):
    p=v.page
    v.weight('plaza')
    start(p)
    go(p,'hospital')
    p.evaluate(PROBE)
    landing=pose(p)
    menu='#clinic-shift'
    def no_action(tag):
        row=capture(v,tag)
        assert not row['control'] and p.locator('#city-place-action').is_hidden(),row
        assert not p.locator('#viewer [aria-keyshortcuts=E]:visible').count()
        p.locator('#world').focus()
        p.keyboard.press('e')
        settle(p)
        assert not p.locator('dialog[open],.city-body-stage:visible').count()
    def gate(tag):
        row=capture(v,tag)
        assert row['text']=='選院內路線' and row['control']=='studyCare'
        assert pose(p)==landing and row['next']=='沿青綠線進大廳'
    def back(tag):
        press(p,'#return-to-entry')
        p.locator('#building-use').filter(has_text='選院內路線').wait_for(timeout=97000)
        at(p)
        gate(tag)

    gate('gate')
    v.weight('arrival')
    entry(v)
    view=card(v,'routes','entry','衛教操作區')
    assert [b['label'] for b in view['buttons']]==['回現場','門診掛號','急診交班','衛教操作','到人體模型']
    choose(v,'close')
    p.locator(menu).wait_for(state='hidden')
    gate('cancel')
    v.weight('card')
    p.evaluate("sampleLeg='main-door'")
    forward(v,'lobby')
    no_action('no-preview')
    assert forward(v,'register')['control']=='checkIn'
    v.weight('main')
    back('first-return')
    entry(v)
    p.evaluate("sampleLeg='to-model'")
    choose(v,'model')
    p.locator('#building-use').filter(has_text='操作人體模型').wait_for(timeout=97000)
    at(p)
    stand=capture(v,'model')
    view=pose(p)
    assert stand['where'].endswith('衛教操作區') and stand['control']=='studyBody'
    assert abs(view['x']+22.035)<.01 and abs(view['z']+2.244)<.01
    assert p.locator('.city-body-stage').count()==0
    sign_clearance(v,'model')
    for mode in ('false','true'):
        press(p,'#scene-fullscreen')
        p.locator(f'#scene-fullscreen[aria-pressed={mode}]').wait_for()
        scroll_view(p)
        if mode=='false':
            assert capture(v,'model-inline')['control']=='studyBody'
            sign_clearance(v,'model-inline')
        assert pose(p)==view
    v.weight('education')
    if v.w==390:
        look(p,pi/2)
        no_action('across-aisle')
        look(p,view['yaw'],view['pitch'])
        assert capture(v,'face-model')['control']=='studyBody'
    p.evaluate("sampleLeg='back'")
    back('return')
    press(p,'#plaza')
    at(p)
    p.wait_for_function("()=>!performance.getEntriesByName('island:residency').at(-1)?.detail.some(d=>d.lod==='near')")
    v.weight('back')
    v.data['frames']=collect(p)
    v.peak()
    assert not [t for part in v.data['traffic'] for t in part['files']
                if 'assets/human/' in t['url'] or 'human-study.js' in t['url']]
    assert p.evaluate("performance.getEntriesByType('navigation').length===1")


if __name__=='__main__':test_visit(check)
