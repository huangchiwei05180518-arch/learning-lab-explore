"""Use the pilot as a visitor. No pose injection, hidden controls or direct engine calls."""
import math
from browser import pose,settle
from campus import press
from field_walk import at,stamps
from frame_samples import PROBE,collect
from marker_walk import data,result,marks,DOCK
from visit_receipt import test_visit

SEAL='physics-recall'
PANEL='#recall-panel'
START='#recall-launch'
ACTION='#recall-go'
CHOICE='.rm-choices button'
VOICE='#recall-guide .bg-sound button'

CHECK="""()=>{
  const el=id=>document.getElementById(id);
  const box=e=>[e.x,e.y,e.right,e.bottom].map(Math.round);
  const panel=el('recall-panel');
  const items=[...document.querySelectorAll(
    '#recall-go,#recall-launch,#recall-panel button,#viewer #plaza,#viewer #return-to-entry'
  )].filter(e=>e.getClientRects().length);
  const controls=items.map(e=>{
    const r=e.getBoundingClientRect(),[x,y,b,h]=box(r);
    const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
    return {key:e.id||e.textContent,box:[x,y,b,h],
      clear:e.contains(hit)&&x>=-1&&y>=-1&&b<=innerWidth+1&&h<=innerHeight+1,
      clip:e.scrollHeight>e.clientHeight+2||e.scrollWidth>e.clientWidth+2};
  });
  const moving=panel?.hasAttribute('data-moving');
  const arrived=panel?.hasAttribute('data-arrived');
  return {controls,moving,arrived,station:panel?.dataset.station,
    strip:panel?.getClientRects().length?panel.innerText:'',
    overflow:panel?[panel.scrollWidth-panel.clientWidth,panel.scrollHeight-panel.clientHeight]:[],
    canvas:box(el('world').getBoundingClientRect()),
    heading:el('location').innerText};
}"""

def check(v,fixture=None):
    p=v.page
    find=p.locator
    events=v.data['steps']
    f=fixture is not None
    if f: v.data['fixture']=True
    def leg(name):
        p.evaluate('(name)=>window.sampleLeg=name',name)
    def do(selector=ACTION):
        if selector==ACTION:
            action=find(ACTION)
            action.wait_for()
            expected='E' if action.inner_text() in ('操作雙縫','比較兩排','同量看圖','抄下讀值') else 'F'
            assert action.get_attribute('aria-keyshortcuts')==expected,(expected,action.inner_text())
            if not v.touch:
                action.focus()
                p.keyboard.press(expected.lower())
                return
        press(p,selector)
    def choice(n):
        do(CHOICE+':nth-child('+str(n)+')')
    def take(tag):
        settle(p)
        q=pose(p)
        ui=p.evaluate(CHECK)
        dock=p.evaluate(DOCK)
        events.append(dict(tag=tag,pose=q,ui=ui,dock=dock,stamps=stamps(p)))
        v.shot(tag)
        print(v.w,tag,ui['heading'],flush=True)
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        for item in (ui,dock):
            if not item:continue
            for control in item['controls']:
                assert control['clear'] and not control['clip'],(tag,control)
        assert max(ui['overflow']+[0])<=1,(tag,ui['overflow'])
        if dock:assert max(dock['scroll'])<=1,(tag,dock['scroll'])
        return q
    def arrive(k,tag=None):
        find(PANEL+'[data-station="'+k+'"][data-arrived]').wait_for(timeout=140000)
        q=take(tag or k)
        assert q['room']=='physics'
        level=4.56 if k in ('labCompare','labGraph','labCopy') else 0
        assert abs(q['elevation']-level)<.01
        assert events[-1]['ui']['arrived'] and not events[-1]['ui']['moving']
        if not tag:
            do('.rm-open')
            find('#recall-guide .bg-close').wait_for()
            p.wait_for_function("""()=>!document.querySelector('#recall-guide blockquote').innerText.includes('讀取')""")
            assert find('#recall-guide [data-again]').is_hidden()
            if f:fixture(k)
            else:assert find(VOICE).is_hidden()
            if v.w in (390,800) or k=='labPlate':take('guide-'+k)
            if v.touch:do('#recall-guide .bg-close')
            else:p.keyboard.press('Escape')
            assert find('#recall-guide').is_hidden() and pose(p)==q
        return q
    def stairs(k):
        p.wait_for_function("document.getElementById('location').innerText.includes('樓梯')",timeout=45000)
        q=take(k)
        assert q['room']=='physics' and 0<=q['elevation']<=4.56
    p.evaluate(PROBE)
    lazy=('physics-trail.js','physics-strip.js','marker-bench.js','bench-guide.js','physics-cues.js')
    plaza=v.weight('plaza')
    assert not any(any(k in r['url'] for k in lazy) for r in plaza)
    assert SEAL not in stamps(p)
    leg('entry')
    if v.w==390 and not f:
        # Prove the complete route from a fresh, unparameterized city.
        assert '?' not in p.url and '#' not in p.url
        launch='.island-intro [data-maze]'
        find(launch).wait_for()
        assert find(launch).inner_text()=='記憶迷宮'
        v.shot('origin')
        do(launch)
        leg('labPlate')
    else:
        do('.first-route a:first-of-type')
        find(START).wait_for()
        at(p)
        take('entry')
        files=v.weight('physics')
        assert not any(any(k in r['url'] for k in lazy) for r in files)
        leg('labPlate')
        do(START)
    find(PANEL).wait_for()
    if v.w==390:
        find(PANEL+'[data-moving]').wait_for()
        do()
        take('pause')
        assert not events[-1]['ui']['moving'] and not events[-1]['ui']['arrived']
        assert find('.rm-open').is_hidden()
        do()
    files=v.weight('pilot')
    assert not any(any(k in r['url'] for k in lazy[2:]) for r in files)
    start=arrive('labPlate')
    v.weight('guide')
    # Shortcuts are never answer keys, even when an answer is focused.
    if not v.touch:
        before_prompt=find(PANEL).inner_text()
        find(CHOICE).first.focus()
        p.keyboard.press('e')
        p.keyboard.press('f')
        settle(p)
        assert find(ACTION).is_hidden() and find(PANEL).inner_text()==before_prompt
        assert pose(p)==start
    choice(2)
    assert '不會' in find(PANEL).inner_text()
    if v.w==390:
        do(START)
        assert find(PANEL).count()==0 and find(START).inner_text()=='繼續路線'
        assert pose(p)==start
        take('free')
        do(START)
        assert arrive('labPlate','resumed')==start
        assert '不會' in find(PANEL).inner_text()
    leg('labBench')
    do()
    bench=arrive('labBench')
    do()
    find('#lab-fire').wait_for()
    assert find('#lab-forecast').is_hidden() and '不會' in find('#lab-caption').inner_text()
    take('emit')
    assert find('#lab-compare').is_disabled()
    do('#lab-fire')
    p.wait_for_function("parseInt(document.querySelector('#lab-count').textContent)>0")
    do('#lab-fire')
    take('stop')
    assert find('#lab-compare').is_enabled()
    do('#lab-compare')
    do('#lab-fill')
    p.wait_for_function("document.querySelector('#lab-count').textContent.includes('400')")
    take('full')
    before=data(p)
    assert [len(before[k]) for k in ('single','double','marked')]==[400]*3
    do('#lab-exit')
    assert take('kept')==bench
    assert SEAL not in stamps(p)
    leg('labCompare')
    do()
    stairs('up')
    desk=arrive('labCompare')
    do()
    find('#lab-pair .mb-ask').wait_for()
    take('predict')
    assert find('#lab-pair .mb-test').is_hidden()
    do('.mb-choices button:first-child')
    take('compare')
    assert result(p)==[marks(before['double']),marks(before['marked'])]
    do('.mb-save')
    if v.w==390 and not f:
        do('#lab-exit')
        assert take('insufficient')==desk
        assert '先記一筆' in find(PANEL).inner_text()
        do()
        find('#lab-pair input').wait_for()
    slider=find('#lab-pair input')
    if v.touch:
        box=slider.bounding_box()
        p.touchscreen.tap(box['x']+3,box['y']+box['height']/2)
    else:slider.press('Home')
    p.wait_for_function("document.querySelector('.mb-rate').textContent==='0%'")
    after=result(p)
    take('changed')
    assert '可以回比較台' in find('.mb-test').inner_text()
    v.weight('pair')
    do('#lab-exit')
    assert take('readings')==desk and data(p)==before
    assert '變成 '+str(after[1])+' 點' in find(PANEL).inner_text()
    leg('labGraph')
    do()
    arrive('labGraph')
    do()
    take('equal')
    assert '每組 400 點' in find(PANEL).inner_text()
    leg('labCopy')
    do()
    arrive('labCopy')
    do()
    take('noted')
    assert '已抄 400、400、400' in find(PANEL).inner_text()
    assert data(p)==before
    leg('exit')
    do()
    stairs('down')
    door=arrive('exit')
    assert SEAL not in stamps(p)
    choice(1)
    take('wrong')
    assert find(PANEL+'[data-wrong]').is_visible() and SEAL not in stamps(p)
    choice(2)
    take('rate')
    choice(3)
    take('fringe')
    assert SEAL not in stamps(p)
    choice(1)
    assert take('stamp')==door
    assert stamps(p).count(SEAL)==1
    leg('door')
    do()
    p.wait_for_function("!document.querySelector('#location').innerText.includes('量子實驗室')")
    outside=take('out')
    assert not outside['room'] and math.cos(outside['yaw']-door['yaw'])>.99
    assert abs(outside['x']-door['x'])<1
    assert find(PANEL).count()==0
    leg('home')
    do('#plaza')
    at(p)
    p.wait_for_function("""document.querySelector('#location').innerText==='中央廣場'&&
        !performance.getEntriesByName('island:residency').at(-1).detail.some(r=>r.lod==='near')""")
    take('home')
    v.data['frames']=collect(p)
    v.peak()
    v.weight('home')
    assert sum(row['encoded'] for row in v.data['traffic'][1:])<96*1024
    assert p.evaluate('performance.getEntriesByType("navigation").length===1&&!assets.overlap')
    if not f:
        assert not any('.wav' in file['url'] or '.mp3' in file['url'] for r in v.data['traffic'] for file in r['files'])
    if v.w==390 and not f:
        do('.island-tools [data-passport]')
        seal=find('[data-seal="'+SEAL+'"]')
        seal.wait_for()
        assert seal.count()==1
        seal.scroll_into_view_if_needed()
        v.shot('passport')
        do('.pp-book')
        link='.pp-receipt [data-return="'+SEAL+'"]'
        find(link).wait_for()
        find(link).scroll_into_view_if_needed()
        v.shot('book')
        v.weight('passport')
        do(link)
        assert arrive('labPlate','replay')==start
        assert stamps(p).count(SEAL)==1 and find(CHOICE).count()==2
        v.weight('replay')
        do(START)
        do('#plaza')
        at(p)
        v.peak()

if __name__=='__main__':
    test_visit(check,phones={800:360,844:390})
