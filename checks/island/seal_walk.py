"""Earn a real stamp, return twice, and verify the same equipment stays idle."""
from browser import settle,pose,plaza
from campus import press
from visit_receipt import test_visit
from vault_walk import check as earn_parkour

BOOK='.pp-book'
HEAD='.island-tools [data-passport]'


def revisit(v,ids,control):
    p=v.page
    g=p.locator
    goal=ids[-1]
    action='[data-return="'+goal+'"]'
    def earned():
        return p.evaluate("JSON.parse(localStorage.getItem('knowledge-island:learned:1')||'[]')")
    def inspect(tag,selector):
        q=g('.island-passport[open]')
        rect=q.evaluate("""(d,s)=>{
            const controls=[...d.querySelectorAll('button,div.pp-list,div.pp-receipt')].filter(b=>b.clientWidth);
            const bad=controls.filter(b=>b.scrollWidth>b.clientWidth+1||
              (b.tagName==='BUTTON'&&b.getBoundingClientRect().height<43.9));
            const r=d.querySelector(s).getBoundingClientRect(),h=d.getBoundingClientRect();
            const top=document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2);
            return {bad:bad.map(x=>x.innerText),x:r.x,y:r.y,width:r.width,height:r.height,
              clear:top?.closest(s)!=null&&r.left>=0&&r.right<=innerWidth&&r.top>=h.top&&r.bottom<=Math.min(h.bottom,innerHeight)}
        }""",selector)
        v.data['steps'].append(dict(at=tag,ui=q.inner_text(),rect=rect,earned=earned()))
        v.shot(tag)
        assert not rect['bad'] and rect['clear'],(tag,rect)
    def book():
        press(p,BOOK)
        g(action).wait_for()
        assert g('[data-seal]').evaluate_all('els=>els.map(e=>e.dataset.seal)')==ids[::-1]
        assert g('[data-seal]').all_inner_texts()==v.data['seals'][::-1]
        assert earned()==ids
    def arrive(tag):
        g(control).wait_for(timeout=86000)
        p.wait_for_function("s=>document.activeElement===document.querySelector(s)",arg=control,timeout=18000)
        settle(p)
        assert g('#city-map').is_hidden()
        assert g('#viewer').evaluate("""el=>{
            const b=el.getBoundingClientRect()
            return b.y>=-1 && (b.height>innerHeight || b.bottom<=innerHeight+1)
        }""")
        assert not g('.island-game,.island-passport[open],#civic-challenge').count()
        assert earned()==ids
        v.shot(tag)
        v.data['steps'].append(dict(at=tag,ui=g('#viewer').inner_text(),focus=g(control).inner_text(),earned=earned()))
        print(v.w,tag,g(control).inner_text(),earned(),flush=True)
    press(p,HEAD)
    g(BOOK).wait_for()
    assert g(BOOK).inner_text()=='印章 '+str(len(ids))
    inspect('shortcut',BOOK)
    v.weight('passport')
    press(p,'[data-pp-diagrams]')
    assert g('[data-diagram]').count()>=17
    book()
    inspect('book',action)
    if v.w==320:
        p.set_viewport_size(dict(width=568,height=320));settle(p)
        inspect('book-wide',action)
        p.set_viewport_size(dict(width=320,height=568));settle(p)
    press(p,BOOK)
    assert g('[data-pp-diagrams]').get_attribute('aria-pressed')=='true'
    book()
    if v.touch:press(p,action)
    else:g(action).click()
    arrive('at-equipment')
    v.weight('return-via-book')
    here=pose(p)
    press(p,'#city-map-toggle')
    press(p,'#city-map [data-passport]')
    book()
    inspect('map-book',action)
    press(p,action)
    arrive('same-position')
    assert here==pose(p)
    if goal=='sport-vault':
        press(p,control)
        g('.island-game[data-phase=ready]').wait_for()
        v.shot('play-again')
        press(p,'.island-game [data-leave]')
        g('.island-game').wait_for(state='detached')
        settle(p)
        assert here==pose(p) and earned()==ids
    plaza(p)
    v.weight('home')
    assert p.evaluate('performance.getEntriesByType("navigation").length')==1
    v.peak()


def check(v):
    earn_parkour(v)
    revisit(v,['sport-vault'],'#play-vault')


if __name__=='__main__':test_visit(check)
