"""Two physical entrances to one page-lived power model, using visitor controls."""
from visit_receipt import test_visit
from browser import act,pose,settle,GUIDE,USE
from campus import press,view
from gallery import arrive,GRID,STEP,CLOSE
import os

def check(v):
    p=v.page
    def tap(s):press(p,s)
    def walk():
        label=p.locator(GUIDE).inner_text()
        act(p,'f')
        p.wait_for_function("""label=>{
          const b=document.querySelector('#building-visit');
          return !b.hidden&&![label,'停下來'].includes(b.innerText);
        }""",arg=label,timeout=100000)
        settle(p)
        assert '靠近走道再試' not in p.locator(GUIDE).inner_text()
        print(v.w,label,'→',p.locator(USE).get_attribute('data-equipment'),flush=True)
    def snap(tag):
        p.locator('.line-bench input').wait_for()
        settle(p)
        state=p.locator('.line-bench').evaluate("""r=>{
          const d=r.closest('dialog'),q=s=>r.querySelector(s),all=s=>[...r.querySelectorAll(s)];
          const bad=[d,...all('button,input,.lb-answer,.lb-chart,.lb-numbers')].filter(e=>{
            const b=e.getBoundingClientRect();
            return !!b.width&&(b.left<0||b.right>innerWidth+1||e.scrollWidth>e.clientWidth+1||
              (e.matches('button,input')&&(b.width<43.9||b.height<43.9||b.bottom>d.getBoundingClientRect().bottom+1||
                 !e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)))));
          });
          return {volt:q('input').value,raw:q('.lb-numbers').hidden?'':q('.lb-numbers').innerText,
            chosen:q('[data-wire][aria-pressed=true]').dataset.wire,ref:q('[data-remembered]').innerText,
            result:q('.lb-answer').innerText,read:all('.lb-chart output').map(b=>b.innerText),
            positions:all('circle').map(n=>[n.getAttribute('cx'),n.getAttribute('cy')]),
            size:all('svg').map(e=>e.getBoundingClientRect().width),
            bad:bad.map(e=>[e.tagName,e.className,e.scrollWidth,e.clientWidth]),overflow:document.documentElement.scrollWidth-innerWidth};
        }""")
        v.data['steps'].append(dict(tag=tag,**state))
        v.shot(tag)
        print(v.w,tag,state['read'],state['bad'],flush=True)
        assert state['overflow']<=1 and not state['bad'],state
        assert len(state['positions'])==4 and min(state['size'])>95
        return state
    def close(trigger,origin):
        if v.touch:tap('#close-exhibit')
        else:p.keyboard.press('Escape')
        p.locator('#exhibit').wait_for(state='hidden')
        settle(p)
        assert p.locator(trigger).evaluate('e=>e===document.activeElement')
        assert origin==pose(p)
    def set_voltage(n):
        inp=p.locator('.line-bench input')
        if v.touch:inp.fill(str(n))
        elif n==int(inp.get_attribute('max')):inp.press('End')
        else:
            step=int(inp.get_attribute('step'))
            delta=n-int(inp.input_value())
            assert delta%step==0
            inp.focus()
            for _ in range(abs(delta)//step):
                p.keyboard.press('ArrowRight' if delta>0 else 'ArrowLeft')
        assert int(inp.input_value())==n
    def measure():
        a=snap('start')
        assert a['read']==['相同']*2 and not a['raw']
        v.weight('instrument')
        set_voltage(200)
        b=snap('double')
        assert b['read']==['較小']*2 and '四分之一' in b['result'] and not b['raw']
        tap('[data-values]')
        c=snap('numbers')
        assert c['read']==['5 A','25 W'] and '975 W' in c['raw']
        tap('[data-save]')
        tap('[data-wire=long]')
        d=snap('long')
        assert d['read']==['5 A','50 W'] and '短線 · 200 V' in d['ref']
        assert d['positions'][0]==d['positions'][1] and d['positions'][2]!=d['positions'][3]
        set_voltage(400)
        assert snap('upper')['read']==['2.5 A','12.5 W']
        set_voltage(200)
    def grid():
        tap('#city-map-toggle')
        tap('#city-map-content [data-place-id=power-hall]')
        p.locator(GUIDE).wait_for()
        p.locator('#street-load').wait_for(state='hidden')
        view(p)
        for _ in range(3):walk()
        p.locator(USE+'[data-equipment="studyGrid/0"]').wait_for()
        act(p,'e')
        p.locator(GRID).wait_for()
        assert p.locator('[data-line-open]').is_hidden()
        arrive(p,GRID,"document.querySelector('[data-city-power-step]').textContent.startsWith('2/5')")
        p.locator('[data-line-open]').wait_for()
        v.shot('grid')
        v.weight('grid')
        origin=pose(p)
        tap('[data-line-open]')
        if os.getenv('GRID_ONLY'):measure()
        d=snap('retained')
        assert d['chosen']=='long' and d['read']==['5 A','50 W'] and '短線 · 200 V' in d['ref']
        close('[data-line-open]',origin)
        assert p.locator(STEP).inner_text().startswith('2/5')
        tap(CLOSE)
    first=v.weight('plaza')
    assert not any('line-bench.js' in f['url'] or 'line-model.js' in f['url'] for f in first)
    if not os.getenv('GRID_ONLY'):
        tap('#markers [data-go=physics]')
        p.locator('#near-action').wait_for()
        p.locator('#street-load').wait_for(state='hidden')
        view(p)
        for key in ['labPlate','labBench','labCompare','labGraph','labCopy','studyLine']:
            walk()
            p.locator('#near-action' if key=='labBench' else USE+'[data-equipment='+key+']').wait_for()
        view(p);v.shot('pylons')
        room=v.weight('physics')
        assert not any('line-bench.js' in r['url'] for r in room)
        origin=pose(p)
        act(p,'e')
        measure()
        close(USE,origin)
        view(p);v.shot('dials')
        walk()
        tap('#return-to-entry')
        p.wait_for_function("document.querySelector('#location').innerText.includes('門口外')")
        tap('#plaza')
        p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
    if not os.getenv('ROOM_ONLY'):grid()
    tap('#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
    v.weight('home')
    assert p.evaluate('performance.getEntriesByType("navigation").length===1')
    v.peak()

if __name__=='__main__':test_visit(check)
