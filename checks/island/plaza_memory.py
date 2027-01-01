"""Walk the initial three activities and recollect them through the public UI."""
from slit_choice import predict
from campus import press,view
from browser import pose,settle,act,follow,GUIDE as NEXT,USE
from field_walk import at,stamps
from visit_receipt import test_visit
from frame_samples import PROBE,collect
import gallery

MARK='plaza-recall'
CARD='#plaza-recall'
GUIDE='#island-stops [data-first-guide]'
TOOL='#city-map [data-first-guide]'
CTA='#city-place-controls [data-plaza-recall]'
PAGES=['physics','museum','power-hall']

FORM="""node=>{
    const controls=[...node.querySelectorAll('button')].map(e=>{
        const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
        return {name:e.innerText,ok:r.x>=-1&&r.bottom<=innerHeight+1&&r.y>=-1&&r.right<=innerWidth+1&&
          r.width>=44&&r.height>=44&&e.contains(hit)&&e.scrollWidth<=e.clientWidth+1&&e.scrollHeight<=e.clientHeight+1,rect:r.toJSON()};
    });
    return {controls,ok:node.scrollWidth<=node.clientWidth+1&&node.scrollHeight<=node.clientHeight+1,
            step:node.dataset.step,text:node.innerText};
}"""

# A pointer-events:none trail can cover an actionable button.
# Hit testing alone does not catch that failure.
BENCH="""use=>{
    const next=document.getElementById('building-visit');
    const controls=[use,next].map(button=>{
        const box=button.getBoundingClientRect();
        const hit=document.elementFromPoint(box.x+box.width/2,box.y+box.height/2);
        const covered=[...document.querySelectorAll('#viewer .lesson-trail,#viewer .trail-pin,#nearby-map')]
          .filter(el=>{
            const r=el.getBoundingClientRect();
            return r.width&&r.height&&r.left<box.right&&r.right>box.left&&r.top<box.bottom&&r.bottom>box.top;
          }).map(el=>el.id||el.className);
        return {text:button.innerText,box:box.toJSON(),covered,
          ok:box.height>=44&&box.width>=44&&box.x>=-1&&box.right<=innerWidth+1&&box.y>=-1&&
            box.bottom<=innerHeight+1&&button.contains(hit)&&!covered.length&&
            button.scrollWidth<=button.clientWidth+1&&button.scrollHeight<=button.clientHeight+1};
    });
    return {id:use.dataset.equipment,controls};
}"""

def visit(v,pavement=None):
    p=v.page
    def do(s):press(p,s)
    def take(tag,dialog=False):
        if not dialog and not pavement:view(p)
        settle(p)
        d=dict(tag=tag,pose=pose(p),where=p.locator('#location').inner_text(),stamps=stamps(p),
            marks=p.locator('.first-route a[data-learned]').count(),
            trail=p.locator('.lesson-trail:visible').all_inner_texts())
        if dialog:
            d['form']=p.locator(CARD).evaluate(FORM)
            assert d['form']['ok'] and all(r['ok'] for r in d['form']['controls']),d
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        v.shot(tag)
        print(v.w,tag,d['where'],d['trail'],flush=True)
        v.data['steps'].append(d)
        return d
    def arrive(n):
        if pavement:
            pavement(v,take,n)
        else:
            do('.first-route a:nth-of-type('+str(n)+')')
            view(p)
        at(p)
        if n!=3:p.locator('#near-action').wait_for()
    def count(n):
        p.wait_for_function("n=>document.querySelectorAll('.first-route a[data-learned]').length===n",arg=n)
    def mark(label):p.evaluate('s=>window.sampleLeg=s',label)

    v.weight('plaza')
    p.evaluate("scrollTo(0,0)");settle(p);v.shot('top')
    assert p.locator(GUIDE).inner_text()=='先自由逛'
    assert not stamps(p)
    p.evaluate(PROBE)
    take('plaza')
    mark('to-physics')
    arrive(1)
    take('room')
    v.weight('physics')
    do('#near-action')
    predict(p)
    p.locator('#lab-fire').wait_for()
    do('#lab-fire')
    p.wait_for_function("!document.querySelector('#lab-count').innerText.startsWith('0 ')")
    do('#lab-fire')
    assert not take('fired')['marks']
    do('#lab-compare');do('#lab-fill')
    count(1);take('filled')
    do('#lab-exit')
    do('#return-to-entry')
    p.locator('#return-to-entry').wait_for(state='hidden')
    at(p)
    q=take('physics-back')
    assert '博物館' in q['trail'][0]
    v.weight('inside')
    if not pavement:
        do('#city-map-toggle')
        assert p.locator(TOOL).inner_text()=='收起主線'
        v.shot('menu')
        do(TOOL)
        p.locator('#city-map').wait_for(state='hidden')
        p.locator('.lesson-trail').wait_for(state='hidden')
        paused=take('free')
        assert paused['pose']==q['pose'] and paused['marks']==1
        do('#city-map-toggle')
        assert p.locator(TOOL).inner_text()=='續走主線'
        do(TOOL)
        p.locator('.lesson-trail:visible').wait_for()
        resumed=take('resume')
        assert resumed['pose']==q['pose'] and resumed['trail']==q['trail']
    mark('to-museum')
    arrive(2)
    take('museum')
    do('#near-action')
    for i,text in enumerate(['相對側','回到起點']):
        p.locator('.ribbon-trace-action:visible').wait_for()
        do('.ribbon-trace-action')
        p.wait_for_function("s=>document.querySelector('.ribbon-trace-status').innerText.includes(s)",arg=text)
        count(i+1)
        take('trace'+str(i))
    do('#close-exhibit')
    p.locator('#exhibit').wait_for(state='hidden')
    do('#return-to-entry')
    p.locator('#return-to-entry').wait_for(state='hidden')
    at(p)
    row=take('museum-back')
    assert '電力教學站' in row['trail'][0]
    v.weight('museum')
    mark('to-power')
    arrive(3)
    take('power')
    for step in range(3):
        if v.touch:
            before=p.locator(NEXT).inner_text()
            do(NEXT)
            p.wait_for_function("""s=>{
                const b=document.getElementById('building-visit');
                return !b.hidden&&![s,'停下來'].includes(b.innerText);
            }""",arg=before)
        else:
            follow(p)
        assert p.locator(NEXT).inner_text()!='靠近走道再試'
        if step in (1,2):
            p.locator(USE).wait_for()
            state=take('light' if step==1 else 'generator')
            device=state['device']=p.locator(USE).evaluate(BENCH)
            assert device['id']==('studyGrid' if step==1 else 'studyGrid/0'),device
            assert all(item['ok'] for item in device['controls']),device
    if v.touch:do(USE)
    else:act(p,'e')
    p.locator(gallery.GRID).wait_for()
    take('energy')
    for i in range(2,6):
        assert not p.locator(CTA).is_visible()
        do(gallery.GRID)
        p.wait_for_function("""n=>document.querySelector('[data-city-power-step]').textContent.startsWith(n+'/5')
            &&document.querySelector('[data-city-power-next]').getAttribute('aria-disabled')==='false'""",arg=i)
        settle(p)
    count(3)
    p.locator(CTA).wait_for()
    q=take('bulb')
    assert not q['trail'] and MARK not in q['stamps']
    assert p.locator(gallery.GRID).inner_text()=='從第 1 站重看'
    assert p.locator(CTA).evaluate('e=>e.getBoundingClientRect().bottom<=innerHeight+1')
    v.weight('power')
    assert not any('plaza-recall.js' in x['url'] for stage in v.data['traffic'] for x in stage['files'])
    mark('recall')
    def page(step,tag):
        p.locator(f'{CARD}[open][data-step="{step}"]').wait_for()
        r=take(tag,True)
        assert r['pose']==q['pose'] and r['marks']==3
        assert r['stamps'].count(MARK)==int(step=='done')
        return r
    def close():
        if v.touch:do(CARD+' [data-close]')
        else:p.keyboard.press('Escape')
        p.locator(CARD).wait_for(state='detached')
    do(CTA)
    page(0,'recall')
    fetched=v.weight('recall')
    assert len([x for x in fetched if 'plaza-recall.js' in x['url']])==1
    do(CARD+' [data-place=museum]')
    assert '再選一次' in page(0,'retry')['form']['text']
    close()
    assert pose(p)==q['pose'] and p.locator(gallery.STEP).inner_text().startswith('5/5')
    do(CTA)
    for i,id in enumerate(PAGES):
        page(i,id+'-clue')
        do(CARD+' [data-place="'+id+'"]')
    page('done','earned')
    do(CARD+' .pr-options button')
    p.locator(CARD).wait_for(state='detached')
    assert take('back')['pose']==q['pose'] and p.locator(gallery.STEP).inner_text().startswith('5/5')
    assert not v.weight('again')
    do(gallery.CLOSE)
    mark('home')
    do('#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'&&!document.querySelector('#viewer[data-glide]')")
    at(p);take('end')
    v.data['frames']=collect(p)
    v.weight('return')
    assert p.evaluate("performance.getEntriesByType('navigation').length===1&&!assets.overlap")
    if pavement:do('#scene-fullscreen')
    p.evaluate("window.scrollTo({top:0,behavior:'instant'})")
    settle(p);v.shot('complete')
    assert p.locator(GUIDE).inner_text()=='回想三站'
    if not pavement:
        do('.island-tools [data-passport]')
        seal=p.locator('[data-seal="'+MARK+'"]')
        seal.wait_for()
        assert seal.count()==1
        seal.scroll_into_view_if_needed();v.shot('passport')
        do('.pp-book')
        link='.pp-receipt [data-return="'+MARK+'"]'
        p.locator(link).wait_for()
        p.locator(link).scroll_into_view_if_needed()
        v.shot('book')
        v.weight('passport')
        do(link)
        p.locator(CARD+'[data-step="0"]').wait_for()
        take('replay',True)
        close()
        assert stamps(p).count(MARK)==1
        v.weight('replay')
    v.peak()

if __name__=='__main__':
    test_visit(visit,phones={800:360,844:390})
