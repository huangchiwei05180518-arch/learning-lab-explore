"""Open the real reader and term at each corresponding island location."""
from urllib.parse import urlsplit

from browser import pose,settle
from campus import press
from field_walk import at,go
from topic_readings import STOPS,act,illustration
from topic_walk import compact
from visit_receipt import test_visit
from window_route import capture,start


def check(v):
    compact(v)
    p=v.page
    data=v.data['reading']=[]
    cold=v.weight('plaza')
    assert not any('/'+s['reading']['file'] in t['url'] for s in STOPS for t in cold)
    assert any('/city/article-links.js' in t['url'] for t in cold)
    assert not any('/knowledge-article-index.js' in t['url'] for t in cold)
    start(p)
    panel=p.locator('#city-place-controls')
    stage=p.locator('#world').element_handle()
    dialog=p.locator('#exhibit')
    for i,site in enumerate(STOPS,1):
        place=site['id']
        r=site['reading']
        go(p,place)
        v.weight(place)
        snapshot=capture(v,place)
        press(p,'#city-place-toggle')
        before=pose(p)
        article=panel.get_by_role('button',name='圖解 · '+site['subject'],exact=True)
        term=panel.get_by_role('button',name='詞卡 · '+site['term'],exact=True)
        article.wait_for(timeout=6000)
        # Both actions must fit before the reader touches or scrolls the panel.
        for item in (article,term):
            assert item.evaluate("""button=>{
              const b=button.getBoundingClientRect(),panel=button.closest('#city-place-controls').getBoundingClientRect();
              return b.left>=panel.left && b.right<=panel.right && b.top>=panel.top && b.bottom<=panel.bottom &&
                b.height>=44 && b.width>=44 && button.ownerDocument.elementFromPoint(b.x+b.width/2,b.y+b.height/2)===button;
            }"""),(place,item.bounding_box(),panel.bounding_box())
        v.shot('observation-'+str(i))
        act(v,article)
        frame=dialog.locator('iframe.city-diagram-frame:not([aria-busy])')
        frame.wait_for(timeout=16000)
        assert urlsplit(frame.get_attribute('src')).path.endswith('/'+r['file'])
        root=frame.content_frame
        assert root.locator('.article-header').is_hidden()
        assert dialog.locator('#close-exhibit').is_visible()
        illustration(v,r,root,'island-'+str(i))
        load=root.locator('main').evaluate("""e=>{
          const w=e.ownerDocument.defaultView,entries=[...w.performance.getEntriesByType('navigation'),...w.performance.getEntriesByType('resource')];
          return entries.filter(a=>a.name.startsWith(w.location.origin+'/')&&a.transferSize)
            .map(a=>({href:a.name,encoded:a.encodedBodySize,decoded:a.decodedBodySize}))
        }""")
        assert sum(j['encoded'] for j in load)<=96*1024
        assert not any('knowledge-card-data' in j['href'] or 'content-route-data' in j['href'] for j in load)
        if v.touch:press(p,'#close-exhibit')
        else:p.keyboard.press('Escape')
        dialog.wait_for(state='hidden',timeout=4000)
        settle(p)
        assert before==pose(p)
        assert article.evaluate('e=>document.activeElement===e')
        act(v,term)
        dialog.wait_for(timeout=4000)
        p.wait_for_function('document.querySelector("#exhibit-body img")?.naturalWidth>0',timeout=5000)
        assert site['term']==p.locator('#exhibit-title').inner_text()
        v.shot('term-'+str(i))
        act(v,dialog.get_by_text('原地看圖解',exact=True))
        frame.wait_for(timeout=13000)
        assert urlsplit(frame.get_attribute('src')).fragment==r['figure']
        target=frame.content_frame.locator('#'+r['figure'])
        # A visible title alone is insufficient. The correct drawing should
        # remain at the top after the first layout and a potential hash scroll.
        def drawing():
            return target.evaluate("""e=>{const rect=e.getBoundingClientRect();
              return [rect.top,rect.bottom,e.ownerDocument.defaultView.innerHeight];
            }""")
        frame.content_frame.locator('body').evaluate('e=>e.ownerDocument.fonts.ready')
        settle(p)
        positions=[drawing()]
        if i==3:
            p.wait_for_timeout(700)
            positions.append(drawing())
        for top,bottom,height in positions:
            assert -4<=top<=48 and bottom>min(height*.24,80),(r,positions)
        v.shot('figure-'+str(i))
        press(p,'#city-reader-back')
        assert dialog.locator('#exhibit-title').inner_text()==site['term']
        press(p,'#close-exhibit')
        settle(p)
        assert term.evaluate('e=>document.activeElement===e')
        assert before==pose(p)
        press(p,'#city-place-toggle')
        panel.wait_for(state='hidden',timeout=3500)
        assert stage.evaluate('e=>e===document.querySelector("#world")')
        bearing=pose(p)
        resume=capture(v,'resumed-'+str(i))
        for key in ['where','control','next','text','near']:assert snapshot[key]==resume[key],key
        assert before==bearing,(before,bearing)
        data.append(dict(place=place,opened=before,closed=bearing,card=r['card'],figure=r['figure'],rects=positions,load=load))
        v.weight('return-'+str(i))
    press(p,'#plaza')
    at(p)
    assert capture(v,'home')['near']==[]
    v.weight('home')
    v.peak()


if __name__=='__main__':test_visit(check)
