"""Use the real shot controls, instrument board and wall without seeding hits."""
from slit_choice import predict
from browser import act,pose,settle
from campus import press,view
from visit_receipt import test_visit
import os

def check(v):
    p=v.page
    p.set_default_timeout(36000)
    def button(s):press(p,s)
    def read(label,trigger='#lab-note'):
        button(trigger)
        root=p.locator('.slit-note')
        root.locator('[data-copy]').wait_for()
        settle(p)
        state=root.evaluate("""r=>{
          const d=r.closest('dialog'), rows=Array.from(r.querySelectorAll('[data-plate]'));
          const below=e=>e.getBoundingClientRect().bottom-d.getBoundingClientRect().bottom;
          return {current:rows.map(row=>row.querySelector('[data-current]').innerText),
            prior:rows.map(row=>row.querySelector('[data-record]').innerText),
            labels:rows.map(row=>row.getAttribute('aria-label')),
            picked:r.querySelector('[aria-pressed=true]').dataset.plate,
            memo:r.querySelector('input').value,
            place:r.querySelector('[aria-current]').innerText,
            totals:rows.map(row=>row.querySelector('svg').getAttribute('aria-label').split('，')[1].split('、').map(Number).reduce((x,y)=>x+y)),
            overflow:Math.max(d.scrollWidth-d.clientWidth,document.documentElement.scrollWidth-innerWidth),
            clipped:below(r.querySelector('[data-apply]')),status:r.querySelector('[role=status]').innerText}
        }""")
        v.data['steps'].append(dict(label=label,**state))
        v.shot(label)
        print(v.w,label,state['current'],state['prior'],state['overflow'],state['clipped'],flush=True)
        assert state['overflow']<=1 and state['clipped']<=1,state
        return state
    def hide(trigger='#lab-note',esc=False):
        if esc:p.keyboard.press('Escape')
        else:button('#close-exhibit')
        p.locator('#exhibit').wait_for(state='hidden')
        settle(p)
        assert p.evaluate('document.activeElement.id')==trigger[1:],p.evaluate('document.activeElement.outerHTML.slice(0,130)')
    v.weight('plaza')
    view(p)
    button('#markers [data-go=physics]')
    p.locator('#near-action').wait_for()
    p.locator('#street-load').wait_for(state='hidden')
    view(p)
    start=pose(p)
    v.weight('physics')
    assert not any('lab-note.js' in r['url'] for t in v.data['traffic'] for r in t['files'])
    button('#near-action')
    v.shot('bench')
    empty=read('empty')
    assert empty['current']==['0']*3 and empty['prior']==['—']*3 and empty['totals']==[0,0,0]
    v.weight('notebook')
    p.locator('.slit-note input').fill('比較三組的明暗間隔')
    button('.slit-note [data-plate=single]')
    button('.slit-note [data-apply]')
    p.locator('#exhibit').wait_for(state='hidden')
    predict(p)
    assert p.locator('[data-slit-mode=single][aria-pressed=true]').is_visible()
    button('#lab-fire')
    p.wait_for_function("!document.querySelector('#lab-count').innerText.startsWith('0 ')")
    fire=read('after-shot')
    assert fire['memo']=='比較三組的明暗間隔' and 0<fire['totals'][0]<400 and fire['picked']=='single'
    button('.slit-note [data-copy]')
    hide(esc=True)
    assert p.locator('#lab-fire').inner_text()=='開始發射'
    assert int(p.locator('#lab-count').inner_text().split()[0])==fire['totals'][0]
    button('#lab-compare')
    button('#lab-fill')
    filled=read('same-number')
    assert filled['current']==['400']*3 and filled['prior']==fire['current'] and filled['totals']==[400]*3 and '400' in filled['status']
    hide()
    assert p.locator('#lab-count').inner_text()=='每組 400 個落點'
    button('#lab-exit')
    assert start==pose(p)
    if os.getenv('WALL'):
        for key in ['labPlate','labBench','labCompare','labGraph','labCopy']:
            act(p,'f')
            condition='#near-action' if key=='labBench' else '#building-use[data-equipment="'+key+'"]'
            p.locator(condition).wait_for(timeout=90000)
            p.wait_for_function("document.querySelector('#building-visit').innerText!=='停下來'")
            view(p)
        pos=pose(p)
        v.shot('before-copy')
        row=read('from-wall','#lab-wall-note')
        assert row['prior']==fire['current'] and row['place']=='紀錄牆'
        hide('#lab-wall-note')
        act(p,'e')
        p.wait_for_function("document.querySelector('#walking-cue').innerText.includes('400、400、400')")
        v.shot('physical-copy')
        assert read('synced','#lab-wall-note')['prior']==['400']*3
        hide('#lab-wall-note',True)
        assert pos==pose(p)
    button('#return-to-entry')
    p.wait_for_function("document.querySelector('#location').innerText.includes('門口外')")
    button('#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
    v.peak()
    v.shot('home')

if __name__=='__main__':test_visit(check)
