"""Use the physical detector, make an observation and return on foot."""
from slit_choice import predict
from campus import press,view
from browser import pose
from visit_receipt import test_visit
from field_walk import at
from frame_samples import PROBE,collect

DOCK="""()=>{
  const root=document.querySelector('#city-lab');
  if(!root.getClientRects().length)return null;
  const bounds=e=>{let r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(Math.round)};
  const controls=[...root.querySelectorAll('button,a,input,select')].filter(e=>e.getClientRects().length)
    .map(e=>{
      const [x,y,r,b]=bounds(e),hit=document.elementFromPoint((x+r)/2,(y+b)/2);
      return {key:e.id||e.className||e.textContent.trim()||e.ariaLabel,
        coords:[x,y,r,b],clear:e.contains(hit)&&x>=0&&y>=0&&r<=innerWidth+1&&b<=innerHeight+1,
        clip:e.clientWidth+2<e.scrollWidth||e.clientHeight+2<e.scrollHeight};
    });
  const beat=root.querySelector('[data-beat]');
  return {controls,box:bounds(root),scroll:[root.scrollWidth-root.clientWidth,root.scrollHeight-root.clientHeight],
    world:bounds(document.querySelector('#world')),text:root.innerText,beat:beat?.dataset.beat};
}"""

def data(p):
    return p.evaluate("JSON.parse(sessionStorage.getItem('city-single-photon-v1')).hits")

def result(p):
    return [int(p.locator('.mb-'+name).inner_text()) for name in ('upper','lower')]

def marks(seq):
    return sum(.42<=x<.46 or .54<=x<.58 for x,y in seq[:400])

def check(v):
    p=v.page
    def leg(name):
        p.evaluate('(name)=>window.sampleLeg=name',name)

    def take(tag):
        view(p)
        dock=p.evaluate(DOCK)
        if dock:
            print(v.w,tag,dock['box'],dock['scroll'],dock.get('beat'),flush=True)
        else:print(v.w,tag,flush=True)
        v.data['steps'].append(dict(tag=tag,pose=pose(p),dock=dock,location=p.locator('#location').inner_text()))
        v.shot(tag)
        if dock:
            assert max(dock['scroll'])<=1,(tag,dock['scroll'])
            for c in dock['controls']:
                assert c['clear'] and not c['clip'],(tag,c)
            keys=[c['key'] for c in dock['controls']]
            assert ('lab-exit' in keys)!=('bg-close' in keys),(tag,keys)

    def cue(name):
        press(p,'#lab-brief')
        p.locator('#lab-reading .bg-close').wait_for()
        p.wait_for_function("!document.querySelector('#lab-reading blockquote').innerText.includes('讀取')")
        assert p.locator('#lab-reading [data-again]').is_hidden()
        take(name)
        if name=='read':
            for num in [2,3]:
                press(p,'#lab-reading [data-page]')
                take('read'+str(num))
            v.weight('guide')
        press(p,'#lab-reading .bg-close')
        assert p.locator('#lab-reading').is_hidden()

    def rate(n):
        slider=p.locator('#lab-pair input')
        if v.touch:
            box=slider.bounding_box()
            p.touchscreen.tap(box['x']+max(3,min(box['width']-3,box['width']*n/100)),box['y']+box['height']/2)
        else:
            slider.press('Home')
            for _ in range(n//25):slider.press('ArrowRight')
        p.wait_for_function("n=>document.querySelector('.mb-rate').textContent===n+'%'",arg=n,timeout=5000)

    plaza=v.weight('plaza')
    assert not any(any(s in item['url'] for s in ('marker-bench','bench-guide','physics-cues','quantum-double-slit.html')) for item in plaza)
    take('plaza')
    p.evaluate(PROBE)
    leg('entry')
    press(p,'.first-route a:first-of-type')
    view(p)
    p.locator('#near-action').wait_for()
    p.locator('#street-load').wait_for(state='hidden')
    take('room')
    v.weight('physics')
    leg('apparatus')
    press(p,'#near-action')
    predict(p)
    p.locator('#lab-fire').wait_for()
    take('bench')
    v.weight('bench')
    cue('read')
    press(p,'#lab-fire')
    p.wait_for_function("parseInt(document.querySelector('#lab-count').textContent)>0")
    take('shoot')
    press(p,'#lab-fire')
    take('fired')
    leg('comparison')
    press(p,'#lab-compare');take('detector')
    press(p,'#lab-fill')
    p.wait_for_function("document.querySelector('#lab-count').textContent.includes('400')")
    take('filled')
    before=data(p)
    v.weight('inside')
    beats={x['tag']:x['dock'].get('beat') for x in v.data['steps'] if x['dock']}
    for index,key in enumerate(('bench','shoot','fired','detector','filled'),1):
        assert beats[key]==str(index)+'/5'
    leg('observation')
    press(p,'#lab-marker')
    p.locator('.mb-ask').wait_for()
    assert p.locator('.mb-test').is_hidden() and not p.locator('.mb-lower').text_content()
    take('predict')
    v.weight('marker')
    press(p,'.mb-choices button:nth-child(2)')
    take('observed')
    standard=result(p)
    assert standard==[marks(before[k]) for k in ('double','marked')]
    press(p,'.mb-save')
    rate(0);take('zero')
    assert result(p)[0]==standard[0]
    p.locator('#lab-pair select').select_option('100')
    rate(50);take('half')
    v.data['sample100']=result(p)
    assert p.locator('.mb-saved').inner_text().startswith('已記 400')
    p.locator('#lab-pair select').select_option('800')
    take('large')
    reading=result(p)
    assert all(x>=y for x,y in zip(reading,v.data['sample100']))
    v.peak()
    cue('return-read')
    assert result(p)==reading
    rate(100)
    p.locator('#lab-pair select').select_option('400')
    take('restored')
    assert result(p)==standard
    press(p,'.mb-again')
    take('repeat')
    repeated=result(p)
    press(p,'.mb-back')
    take('still400')
    assert before==data(p)
    press(p,'#lab-compare')
    take('free')
    press(p,'#lab-marker')
    p.locator('.mb-test').wait_for()
    assert result(p)==repeated
    press(p,'.mb-back')
    assert p.locator('#lab-fire').is_visible() and data(p)==before
    leg('exit')
    press(p,'#lab-exit');take('after')
    v.weight('repeat')
    press(p,'#return-to-entry')
    p.locator('#return-to-entry').wait_for(state='hidden');take('back')
    press(p,'#plaza');at(p)
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'&&!performance.getEntriesByName('island:residency').at(-1).detail.some(r=>r.lod==='near')")
    take('home')
    v.data.update(baseline=standard,repeated=repeated,frames=collect(p))
    by_name={x['tag']:x for x in v.data['steps']}
    assert by_name['bench']['pose']==by_name['after']['pose']
    v.weight('home')
    for piece,stage in [('bench-guide','guide'),('physics-cues','guide'),('marker-bench','marker')]:
        assert [t['phase'] for t in v.data['traffic'] if any(piece in r['url'] for r in t['files'])]==[stage]
    v.peak()

if __name__=='__main__':test_visit(check,phones={800:360,844:390,568:320,820:990})
