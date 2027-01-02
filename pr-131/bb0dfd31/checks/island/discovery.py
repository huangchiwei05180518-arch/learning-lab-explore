"""Find a clue in the passport, then earn it through the real exhibit."""
from slit_choice import predict
from browser import act,follow,settle,pose
from campus import press,view
from mission_labs import key
from passport import BOX,OPEN,ALL
from visit_receipt import test_visit
import gallery

TAB='[data-pp-discover]'
CLUE='.pp-clue'
RIBBON='city-museum-ribbon'
HALF='.ribbon-trace-action:visible'


def check(v):
    p=v.page
    def snap(tag,ids=None,pack=0):
        settle(p)
        d=p.evaluate("""()=>{
          const box=document.querySelector('.island-passport[open]');
          const q=s=>Array.from(box?.querySelectorAll(s)||[]),bad=[];
          for(const el of q('.pp-tabs,.pp-list,.pp-packs,.pp-clue,button,summary,details')){
            const r=el.getBoundingClientRect();
            if(!r.width||!r.height)continue;
            if(r.left<-.5||r.right>innerWidth+.5||el.scrollWidth>el.clientWidth+1||
              (el.matches('summary,button')&&(r.height<43.9||r.width<43.9)))bad.push([el.innerText.slice(0,16),r.width,r.height,el.scrollWidth,el.clientWidth]);
          }
          return {url:location.href,viewport:[innerWidth,innerHeight],bad,
           overflow:document.documentElement.scrollWidth-innerWidth,
           note:box?.querySelector('.pp-note').innerText,
           groups:q('.pp-packs button').map(b=>b.innerText),group:q('.pp-packs button').findIndex(b=>b.getAttribute('aria-pressed')==='true'),
           items:q('.pp-clue').map(card=>({id:card.dataset.clue,name:card.querySelector('strong').innerText,
             earned:card.hasAttribute('data-earned'),text:card.innerText,hint:card.querySelector('details').open})),
           pins:q('.pp-list :is(a,button:not(.pp-packs *),[data-goal],[data-place-id])').length,
           marks:JSON.parse(localStorage.getItem('knowledge-island:learned:1')||'[]')};
        }""")
        v.data['steps'].append(dict(tag=tag,**d))
        v.shot(tag)
        print(v.w,tag,d['groups'],d['marks'],d['bad'],flush=True)
        assert d['overflow']<2 and not d['bad'],d['bad']
        if ids is not None:
            assert d['group']==pack and len(d['groups'])==4 and not d['pins']
            assert len(d['items'])==3 and [x['id'] for x in d['items'] if x['earned']]==ids
            assert d['groups'][pack].endswith(str(len(ids))+'/3')
        return d
    def select(i):
        press(p,'.first-route a:nth-of-type('+str(i)+')')
        view(p)
        p.locator('.lesson-trail:visible').wait_for()
    def enter(anchor=OPEN):
        press(p,anchor)
        p.locator(BOX).wait_for()
    def clues():
        press(p,TAB)
        p.locator(CLUE).first.wait_for()
    def fold():
        press(p,'.pp-close')
        p.locator(BOX).wait_for(state='detached')
    def area(i):
        press(p,'.pp-packs button:nth-child('+str(i+1)+')')
    def edge(text):
        p.locator(HALF+':not([aria-disabled=true])').wait_for()
        if not v.touch:
            p.locator(HALF).focus()
            assert p.locator(HALF+':focus').count()==1
            p.keyboard.press('Enter')
        else:
            press(p,HALF)
        p.locator('.ribbon-trace-status').filter(has_text=text).wait_for()
    def outside():
        press(p,'#return-to-entry')
        p.locator('#return-to-entry').wait_for(state='hidden')
        settle(p)

    def pending(files):
        return not any('discovery.js' in f['url'] for f in files)
    assert pending(v.weight('plaza'))
    start=pose(p)
    enter()
    assert pending(v.weight('passport'))
    snap('passport')
    clues()
    assert not pending(v.weight('clues'))
    seen=set()
    for i,name in enumerate(['square','street','desks','deck']):
        if i:area(i)
        result=snap(name,[],i)
        seen.update(row['id'] for row in result['items'])
        assert not result['marks']
    assert len(seen)==12
    area(0)
    hint='[data-clue="'+RIBBON+'"] summary'
    press(p,hint)
    assert snap('hint',[])['items'][1]['hint']
    if v.w==390:
        for x,y in [(844,390),(568,320),(390,844)]:
            p.set_viewport_size({'width':x,'height':y})
            p.locator(hint).scroll_into_view_if_needed()
            assert snap('turn-'+str(x),[])['items'][1]['hint']
    press(p,hint)
    press(p,'[data-pp-diagrams]')
    assert p.locator('.pp-list [data-diagram]').count()>=17
    clues()
    fold()
    assert start==pose(p)
    press(p,'#walk')
    view(p)
    select(2)
    p.locator('#near-action').wait_for()
    assert not snap('arrive')['marks']
    press(p,'#near-action')
    edge('相對側')
    assert not snap('half')['marks']
    edge('回到起點')
    assert snap('done')['marks']==[RIBBON]
    press(p,'#close-exhibit')
    p.locator('#exhibit').wait_for(state='hidden')
    outside()
    v.weight('museum')
    enter()
    clues()
    one=snap('earned',[RIBBON])
    assert one['items'][1]['name']=='連續的邊'
    press(p,hint)
    assert snap('review',[RIBBON])['items'][1]['hint']
    fold()
    earned=[RIBBON]
    if v.w==390:
        select(1)
        p.locator('#near-action').wait_for()
        press(p,'#near-action')
        predict(p)
        press(p,'#lab-fire')
        p.wait_for_function("!document.querySelector('#lab-count').innerText.startsWith('0 ')")
        press(p,'#lab-fire')
        press(p,'#lab-compare')
        assert snap('empty')['marks']==earned
        press(p,'#lab-fill')
        earned.insert(0,'electron-slits')
        assert set(snap('comparison')['marks'])==set(earned)
        press(p,'#lab-exit')
        outside()
        v.weight('physics')
        select(3)
        for _ in range(3):follow(p)
        act(p,'e')
        p.locator(gallery.GRID).wait_for()
        for i in range(2,6):
            gallery.arrive(p,gallery.GRID,f"document.querySelector('{gallery.STEP}').textContent.startsWith('{i}/5')")
            if i==4: assert set(snap('four')['marks'])==set(earned)
        earned.append('city-power-five-stations')
        assert set(snap('lamp')['marks'])==set(earned)
        press(p,gallery.CLOSE)
        press(p,'#plaza')
        settle(p)
        v.weight('grid')
        enter()
        clues()
        assert '三張' in snap('three',earned)['note']
        fold()
    press(p,'#city-map-toggle')
    enter('#city-map [data-passport]')
    clues()
    area(2)
    snap('before-cloud',[],2)
    press(p,ALL)
    press(p,'.pp-regions button:nth-child(2)')
    press(p,'[data-concept="weather"] .pp-go')
    p.locator('.port-bench[data-operation="weather"]').wait_for()
    press(p,'[data-pick="1"]');press(p,key('run'))
    p.locator(key('verdict')).wait_for()
    assert 'weather' in snap('weather')['marks']
    press(p,key('log'))
    enter('.port-bench [data-passport]')
    clues()
    assert snap('cloud',['weather'],2)['items'][0]['name']=='雲與風速'
    fold()
    v.weight('weather')
    v.peak()
    p.reload(wait_until='networkidle')
    enter()
    clues()
    area(0)
    assert set(snap('reload',earned)['marks'])==set(earned+['weather'])
    area(2)
    snap('desks-again',['weather'],2)
    fold()


if __name__=='__main__':
    test_visit(check)
