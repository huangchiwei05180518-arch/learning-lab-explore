"""Enter a chapter from the actual map. Check the picture or control, not just the hash."""
from browser import settle, pose
from campus import press
from visit_receipt import test_visit

def check(v):
    p=v.page
    v.weight('plaza')
    p.set_default_timeout(20000)
    forest='mixed' if v.w==320 else 'conifer'
    for site,selector in [
        ('lake','[id="page=habitat-2"] h2'),
        (forest,f'[data-fm-mode={forest}][aria-pressed=true]'),
        ('nearshore','[data-ct-state=low]'),
        ('grass','#alpine-board-roots'),
    ]:
        press(p,'#city-map-toggle')
        press(p,f'#city-map-content [data-place-id="ecosystem-{site}"]')
        settle(p)
        launch=p.get_by_role('button',name='原地看棲地圖解',exact=True)
        if not launch.is_visible():press(p,'#city-place-toggle')
        here=p.locator('#location').inner_text()
        origin=pose(p)
        if v.touch:launch.tap()
        else:launch.press('Enter')
        reader=p.locator('.city-diagram-frame:not([aria-busy])')
        doc=reader.content_frame
        target=doc.locator(selector)
        target.wait_for()
        if site==forest:
            photo=doc.locator('#fm-photo')
            photo.evaluate('e=>e.decode()')
            species,asset=('紅檜','eco-forest.webp') if site=='mixed' else ('冷杉','eco-fir.webp')
            assert species in photo.get_attribute('alt')
            assert asset in photo.evaluate('e=>e.currentSrc')
        if site=='lake':
            assert '沿水面線' in target.inner_text()
            cattail=doc.locator('img[alt*="香蒲細長"]').first
            if cattail.evaluate('el=>el.getBoundingClientRect().top<el.ownerDocument.defaultView.innerHeight'):
                cattail.evaluate('e=>e.decode()')
        settle(p)
        v.shot(site)
        row=target.evaluate("""el=>{
          const d=el.ownerDocument,w=d.defaultView,t=w.performance,r=el.getBoundingClientRect();
          const rows=[...t.getEntriesByType('navigation'),...t.getEntriesByType('resource')]
            .filter(x=>x.transferSize&&x.name.startsWith('http')).map(x=>[x.name.split('/').pop(),x.encodedBodySize]);
          return {href:w.location.href,top:r.top,bottom:r.bottom,height:w.innerHeight,overflow:d.documentElement.scrollWidth-w.innerWidth,
            title:el.innerText.slice(0,48),credit:!!el.closest('#sources'),bytes:rows.reduce((n,x)=>n+x[1],0),rows}
        }""")
        v.data['steps'].append(dict(site=site,place=here,**row))
        print(v.w,site,here,round(row['top']),row['bytes'],flush=True)
        assert -2<=row['top']<row['height']*.66 and row['overflow']<=1 and not row['credit'],row
        assert row['bytes']<=96*1024, row
        if site=='lake':
            cattail.scroll_into_view_if_needed()
            doc.locator('img[src*="lake-cattail"]').first.evaluate('e=>e.decode()')
            intro=doc.locator('.fw-r3-art-stream')
            intro.scroll_into_view_if_needed()
            p.wait_for_function("""()=>!document.querySelector('.city-diagram-frame')
                .contentDocument.documentElement.classList.contains('fw-chapter')""")
            assert 'freshwater-board' in intro.evaluate('el=>getComputedStyle(el).backgroundImage')
            v.shot('back-to-stream')
        if site=='nearshore':
            button=doc.locator('[data-ct-state=high]')
            if v.touch:button.tap()
            else:button.press('Enter')
            assert button.get_attribute('aria-pressed')=='true'
            assert '漲潮' in doc.locator('#ct-current').inner_text()
            v.shot('tide')
        press(p,'#close-exhibit')
        p.locator('#exhibit').wait_for(state='hidden')
        # Closing a dialog hides it synchronously. The browser dispatches
        # 'close' (and releases the iframe) on the following render turn.
        p.locator('.city-diagram-frame').wait_for(state='detached',timeout=5000)
        assert p.locator('#location').inner_text()==here and pose(p)==origin
        if p.locator('#city-place-controls').is_visible():
            press(p,'#city-place-toggle')
    press(p,'#plaza')
    v.peak()

if __name__=='__main__':test_visit(check)
