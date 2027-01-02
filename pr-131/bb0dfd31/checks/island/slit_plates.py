"""Choose a real plate and compare the same detector samples downstairs and upstairs."""
from slit_choice import predict
import math
import re
from browser import GUIDE, USE, pose, settle
from campus import press, view
from frame_samples import PROBE, collect
from marker_walk import DOCK, data
from visit_receipt import test_visit

MODES=('single','double','marked')
# CSS pixels at the actual rack stop after scrolling the viewer to the top.
# These are intentionally independent of the renderer and of plateHit.
PICKS={390:('single','nameplate',96,271),320:('marked','face',238,194),
       1280:('marked','button',895,425),800:('double','choice'),
       1024:('single','keyboard')}

def plots(p):
    """Check the graph itself, not just the statement of sample size."""
    samples=data(p)
    n=min(map(len,samples.values()))
    bins=[]
    for key in MODES:
        row=[0]*36
        for x,y in samples[key][:n]:
            row[35-min(35,math.floor(x*36))]+=1
        bins.append(row)
    peak=max(map(max,bins))
    paths=p.locator('#lab-comparison-legend svg').evaluate_all("""els=>els.map(e=>({
        d:e.lastElementChild.getAttribute('d'),alt:e.getAttribute('aria-label'),
        width:e.clientWidth,height:e.clientHeight}))""")
    assert len(paths)==3
    for r,graph in enumerate(paths):
        assert graph['width']>=75 and graph['height']>=28,graph
        values=bins[r]
        bars=re.findall(r'M(\d+) 40v-([\d.]+)h3\.35V40Z',graph['d'])
        assert len(bars)==sum(v>0 for v in values),(graph,values)
        if not n:
            assert not graph['d'] and '還沒有' in graph['alt']
            continue
        assert '、'.join(map(str,values)) in graph['alt']
        assert [int(x) for x,h in bars]==[4*i for i,v in enumerate(values) if v]
        for x,h in bars:
            assert abs(float(h)-40*values[int(x)//4]/peak)<.00501,(x,h,peak)
    return dict(n=n,peak=peak,counts=bins,paths=paths)

def check(v):
    p=v.page
    def step(tag,**kw):
        view(p)
        dock=p.evaluate(DOCK)
        print(v.w,tag,dock and (dock['box'],dock['scroll']),flush=True)
        v.data['steps'].append(dict(tag=tag,pose=pose(p),dock=dock,
            location=p.locator('#location').inner_text(),**kw))
        v.shot(tag)
        if dock:
            assert max(dock['scroll'])<=1,(tag,dock['scroll'])
            for c in dock['controls']:
                assert c['clear'] and not c['clip'],(tag,c)
            assert 0<=dock['box'][1]<dock['box'][3]<=v.data['height']+1
    def walk_to(equipment):
        press(p,GUIDE)
        p.locator(USE+'[data-equipment='+equipment+']').wait_for()
        settle(p)
    def mark(phase):
        p.evaluate('(s)=>window.sampleLeg=s',phase)

    start=p.evaluate('performance.timeOrigin')
    first=v.weight('plaza')
    assert not any('slit-lesson.' in f['url'] or 'quantum-objects.' in f['url'] for f in first)
    press(p,'#markers [data-go=physics]')
    p.locator('#near-action').wait_for()
    p.locator('#street-load').wait_for(state='hidden')
    step('room')
    v.weight('physics')
    p.evaluate(PROBE)
    mark('prepare')
    walk_to('labPlate')
    p.locator('#plate-choices').wait_for()
    view(p)
    choices=p.locator('#plate-choices button').evaluate_all("""buttons=>buttons.map(b=>{
      const {left,top,right,bottom,height}=b.getBoundingClientRect();
      return {mode:b.dataset.rackMode,name:b.innerText,rect:[left,top,right,bottom],clear:
        b.contains(document.elementFromPoint((left+right)/2,(top+bottom)/2))&&
        left>=0&&right<=innerWidth+1&&top>=0&&bottom<=innerHeight+1&&height>=44&&
        b.scrollWidth<=b.clientWidth+1&&b.scrollHeight<=b.clientHeight+1};
    })""")
    step('rack',choices=choices)
    assert [b['mode'] for b in choices]==list(MODES) and all(b['clear'] for b in choices),choices
    base=pose(p)
    if v.w==390:
        for name in ('雙縫＋路徑標記','單縫','雙縫'):
            press(p,USE)
            assert name in p.locator('#walking-cue').inner_text() and pose(p)==base
        view(p)
    mode,target,*point=PICKS[v.w]
    v.data['pick']=PICKS[v.w]
    mark('carry')
    if point:
        (p.touchscreen.tap if v.touch else p.mouse.click)(*point)
    elif target=='keyboard':
        p.locator('#world').focus()
        p.keyboard.press('1')
    else:
        press(p,'[data-rack-mode='+mode+']')
    p.wait_for_function("document.querySelector('#building-visit').innerText==='停下來'",timeout=4000)
    assert p.locator('#city-lab').is_hidden()
    step('carry')
    p.locator('#lab-forecast').wait_for()
    step('prediction')
    predict(p)
    p.locator('#lab-fire').wait_for()
    p.wait_for_timeout(690)
    step('desk')
    assert p.locator('[data-slit-mode='+mode+']').get_attribute('aria-pressed')=='true'
    assert '開始發射' in p.locator('#lab-fire').inner_text()
    assert p.locator('#lab-count').inner_text().startswith('0 ')
    if p.evaluate("sessionStorage.getItem('city-single-photon-v1')"):
        assert not any(data(p).values())
    assert '量子實驗室' in p.locator('#location').inner_text()
    mark('emit')
    press(p,'#lab-fire')
    p.wait_for_function("parseInt(document.querySelector('#lab-count').textContent)>0")
    press(p,'#lab-fire')
    fired=data(p)
    assert 0<len(fired[mode])<400 and all(not fired[k] for k in MODES if k!=mode)
    step('shot',fired=fired)
    press(p,'#lab-compare')
    empty=plots(p)
    assert not empty['n'] and '400' in p.locator('#lab-feedback').inner_text()
    step('empty',graph=empty)
    mark('compare')
    press(p,'#lab-fill')
    measured=plots(p)
    groups=data(p)
    assert measured['n']==400 and all(len(g)==400 for g in groups.values())
    assert groups[mode][:len(fired[mode])]==fired[mode]
    conclusion=p.locator('#lab-feedback')
    assert conclusion.is_visible() and '干涉條紋' in conclusion.inner_text()
    assert p.locator('#lab-comparison-legend').is_visible()
    bars=p.locator('#lab-comparison-legend').bounding_box()
    words=conclusion.bounding_box()
    assert bars['y']+bars['height']<=words['y']+.5 and words['y']+words['height']<=v.data['height']+1
    step('compare',graph=measured)
    v.weight('compare')
    # More events in just one arm must not change the other arms or the
    # common prefix used for comparison. No whiteboard action is needed.
    press(p,'#lab-compare')
    view(p)
    boxes=p.evaluate("""()=>Object.fromEntries(['world','plaza','scene-fullscreen'].map(id=>{
        const r=document.getElementById(id).getBoundingClientRect();
        return [id,[r.left,r.top,r.width,r.height]];
    }))""")
    step('reopen',boxes=boxes,samples=groups[mode])
    press(p,'#lab-fire')
    p.wait_for_function("parseInt(document.querySelector('#lab-count').textContent)>400")
    press(p,'#lab-fire')
    press(p,'#lab-compare')
    assert data(p)[mode][:400]==groups[mode] and plots(p)==measured
    press(p,'#lab-exit')
    step('back',counts={k:len(a) for k,a in data(p).items()})
    mark('stairs')
    walk_to('labCompare')
    step('second')
    press(p,USE)
    p.locator('#lab-compare').wait_for()
    assert plots(p)==measured
    step('upstairs')
    press(p,'#lab-exit')
    view(p)
    mark('exit')
    press(p,'#return-to-entry')
    p.wait_for_function("document.querySelector('#location').innerText.includes('門口外')")
    step('door')
    v.data['samples']=collect(p)
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
    v.weight('back')
    v.peak()
    v.data['returnURL']=p.url
    assert p.evaluate('performance.timeOrigin')==start, 'page reloaded'
    assert p.url.split('?')[0].split('#')[0]==v.data['url'].split('?')[0].split('#')[0]
    assert sum(t['encoded'] for t in v.data['traffic'][1:-1])<96*1024

if __name__=='__main__':
    test_visit(check,phones={800:360})
