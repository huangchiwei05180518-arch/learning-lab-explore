"""Ask a question where the exhibit is, then verify it with the original controls."""
from slit_choice import predict
from browser import GUIDE,USE,act,pose,settle
from campus import press,view
from shuttle import wait_area
from visit_receipt import test_visit
import os

def check(v):
    p=v.page
    sel='.ask-exhibit>summary'
    rooms=os.getenv('ASK_ROOMS','museum,art-gallery,physics').split(',')
    failure=bool(os.getenv('ASK_FAILURE'))
    if failure:
        assert p.url.startswith('http://')
        v.data['fixture']='one deliberate question import failure'
        p.route('**/city/exhibit-questions.js?v=*',lambda r:r.abort('failed'),times=1)
    def do(s):press(p,s)
    def walk():
        label=p.locator(GUIDE).inner_text()
        act(p,'f')
        p.wait_for_function("""label=>{
          const b=document.querySelector('#building-visit');
          return !b.hidden&&![label,'停下來'].includes(b.innerText);
        }""",arg=label,timeout=110000)
        view(p)
        assert '靠近走道再試' not in p.locator(GUIDE).inner_text()
    def ask(label,index):
        nonlocal failure
        p.locator(sel).wait_for()
        do(sel)
        if failure:
            retry='.ask-exhibit [role=status] button'
            p.locator(retry).wait_for()
            v.shot('offline')
            assert all('ERR_FAILED' in x for x in v.data['errors'])
            v.data['expected']=v.data['errors'][:]
            v.data['errors'].clear()
            do(retry)
            failure=False
        p.locator('.ask-row').first.wait_for()
        settle(p)
        choices=p.locator('.ask-row summary').all_inner_texts()
        assert len(set(choices))==3 and all(t.endswith('？') for t in choices)
        assert p.locator('.ask-list').evaluate("""r=>{
          const d=r.closest('dialog'),b=r.closest('.dialog-body'),box=r.getBoundingClientRect();
          const limit=Math.min(b.getBoundingClientRect().bottom,d.getBoundingClientRect().bottom);
          return box.bottom<=limit+1&&box.top>=d.querySelector('.dialog-head').getBoundingClientRect().bottom-1
        }"""),label
        if not v.data['steps']:
            v.shot('picker')
            do('.ask-row summary[data-n="1"]')
            settle(p)
        do('.ask-row summary[data-n="'+str(index)+'"]')
        settle(p)
        r=p.locator('.ask-row[open]')
        assert r.count()==1
        info=r.evaluate("""r=>{
          const d=r.closest('dialog'),a=r.querySelector('a'),b=r.querySelector('button');
          const t=d.querySelector('.dialog-head').getBoundingClientRect().bottom;
          const clip=Math.min(d.getBoundingClientRect().bottom,r.closest('.dialog-body').getBoundingClientRect().bottom);
          const box=b.getBoundingClientRect();
          return {active:r.firstChild.innerText,answer:r.querySelector('p').innerText,source:a.href,
             name:a.innerText,verify:b.innerText,width:b.offsetWidth,height:b.offsetHeight,
             overflow:Math.max(d.scrollWidth-d.clientWidth,r.scrollWidth-r.clientWidth,document.documentElement.scrollWidth-innerWidth),
             hiddenTop:Math.ceil(t-r.getBoundingClientRect().top),hiddenBottom:Math.ceil(box.bottom-clip),
             outside:Math.max(0,box.right-innerWidth,-box.x,box.bottom-innerHeight)}
        }""")
        print(v.w,label,info['active'],info['overflow'],info['hiddenTop'],info['hiddenBottom'],flush=True)
        v.data['steps'].append(dict(step=label,questions=choices,**info))
        v.shot(label)
        assert info['active']==choices[index-1]
        assert info['answer'] and info['source'].startswith('https://') and '出處' in info['name']
        assert min(info['width'],info['height'])>=44
        assert max(info[k] for k in ('overflow','hiddenTop','hiddenBottom','outside'))<=1,info
        do('.ask-row[open] button')
        settle(p)
    def verify_focus(target):
        assert p.locator(target).evaluate('e=>document.activeElement===e'),target
    def back(where):
        do('#close-exhibit')
        p.locator('#exhibit').wait_for(state='hidden')
        view(p)
        assert pose(p)==where
    def shadow(room):
        origin=pose(p)
        do('#near-action')
        slider='#city-shadow-distance'
        p.locator('.puppet-stage[data-ready]').wait_for()
        p.locator(slider).wait_for()
        art=room=='art-gallery'
        ask(room+'-shadow',3 if art else 1)
        verify_focus(slider)
        if v.touch:
            b=p.locator(slider).bounding_box()
            p.touchscreen.tap(b['x']+(b['width']-8 if art else 8),b['y']+b['height']/2)
        else:p.keyboard.press('End' if art else 'Home')
        p.wait_for_function("t=>document.querySelector('#city-shadow-measurement').innerText===t",arg='1.5 格' if art else '3 格')
        v.shot(room+'-shadow-result')
        back(origin)
        v.weight(room+'-puppet')
    def museum():
        start=pose(p)
        do('#near-action')
        p.locator('.ribbon-trace-action').wait_for()
        v.weight('close-up')
        ask('edge',2)
        verify_focus('.ribbon-trace-action')
        for text in ['相對側','回到起點']:
            do('.ribbon-trace-action')
            p.wait_for_function("t=>document.querySelector('.ribbon-trace-status').innerText.includes(t)",arg=text)
        v.shot('edge-result')
        v.weight('questions')
        back(start)
        if os.getenv('ASK_SHORT'):return
        walk()
        shadow('museum')
        # From the stage, pass the wing, rear of the ribbon and ceramics.
        for _ in range(4):
            walk()
            if p.locator('#press-more').is_visible():break
        assert p.locator('#press-more').is_visible(),p.locator('#location').inner_text()
        start=pose(p)
        do('#press-more')
        ask('sugar',1)
        p.locator('#exhibit').wait_for(state='hidden')
        verify_focus(USE)
        assert start==pose(p)
        act(p,'e')
        p.wait_for_function("()=>document.querySelector('#building-use').innerText.includes('復原')")
        v.shot('sugar-result')
        act(p,'e')
        settle(p)
        assert start==pose(p)
        v.weight('press')
    def lab():
        do('#near-action')
        do('#lab-note')
        p.locator('.slit-note input').fill('先試一道縫')
        ask('slits',2)
        verify_focus('.slit-note [data-apply]')
        assert p.locator('.slit-note [aria-pressed=true]').get_attribute('data-plate')=='single'
        do('.slit-note [data-apply]')
        predict(p)
        p.locator('[data-slit-mode=single][aria-pressed=true]').wait_for()
        do('#lab-fire')
        p.wait_for_function("!document.querySelector('#lab-count').innerText.startsWith('0 ')")
        do('#lab-note')
        p.locator('.slit-note input').wait_for()
        assert p.locator('.slit-note input').input_value()=='先試一道縫'
        assert int(p.locator('.slit-note [data-plate=single] [data-current]').inner_text())>0
        v.shot('slits-result')
        do('#close-exhibit')
        do('#lab-exit')
        v.weight('slits')
    start=v.weight('plaza')
    assert not any('exhibit-questions' in x['url'] for x in start)
    for room in rooms:
        view(p)
        do('#markers [data-go="'+room+'"]')
        wait_area(p,room)
        p.locator(GUIDE).wait_for()
        view(p)
        v.weight(room)
        if room=='physics':lab()
        else:
            walk()
            if room=='museum':museum()
            else:shadow(room)
        do('#return-to-entry')
        p.wait_for_function("document.querySelector('#location').innerText.includes('門口外')")
        do('#plaza')
        p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
        v.weight(room+'-home')
    assert p.evaluate('performance.getEntriesByType("navigation").length===1')
    requests=[(i['phase'],f['url']) for i in v.data['traffic'] for f in i['files'] if 'exhibit-questions' in f['url'] and f['encoded']]
    print('card request',requests,flush=True)
    assert len(requests)==1 and (rooms[0]!='museum' or requests[0][0]=='questions')
    v.peak()

if __name__=='__main__':test_visit(check)
