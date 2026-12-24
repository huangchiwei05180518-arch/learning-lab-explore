"""Exercise the actual article controls. Only fault cases intercept an image."""
from contextlib import nullcontext
from pathlib import Path
from urllib.parse import urljoin, urlencode
import argparse, json, shutil
from browser import server, sync_playwright, settle

DIALOG='dialog.pilot-image-dialog[open]'
PANE=DIALOG+' .pilot-image-viewport'
FRAME='figure .pilot-media-frame'
METRICS="""d=>{
 const v=d.querySelector('.pilot-image-viewport'),g=v.firstElementChild;
 const r=v.getBoundingClientRect(), a=d.getBoundingClientRect(),b=g.getBoundingClientRect();
 const inside=(rect,parent)=>rect.top>=parent.top-1&&rect.left>=parent.left-1&&
    rect.right<=parent.right+1&&rect.bottom<=parent.bottom+1;
 const visible=inside(a,{top:0,left:0,right:innerWidth,bottom:innerHeight});
 return {screen:[innerWidth,innerHeight], visible, imageInside:inside(b,r),
   src:g.currentSrc||'svg',size:[g.naturalWidth||g.viewBox.baseVal.width,g.naturalHeight||g.viewBox.baseVal.height],
   viewport:[v.clientWidth,v.clientHeight],scroll:[v.scrollLeft,v.scrollTop],
   overflow:[v.scrollWidth-v.clientWidth,v.scrollHeight-v.clientHeight],
   dialogOverflow:[d.scrollWidth-d.clientWidth,d.scrollHeight-d.clientHeight],bottomGap:a.bottom-r.bottom,
   detail:v.classList.contains('show-detail'),fit:d.querySelector('button[aria-pressed=true]')?.textContent,
   controls:[...d.querySelectorAll(':scope>button')].every(e=>{const c=e.getBoundingClientRect();
      return c.height>=44&&c.width>=44&&inside(c,a)&&c.bottom<=r.y+1})};
}"""
def verify(browser,url,w,out,extra):
    small=w<600
    p=browser.new_page(locale='zh-TW',is_mobile=small,has_touch=small,device_scale_factor=2 if w==390 else 1,
        viewport=dict(width=w,height={390:844,320:568}.get(w,1080)))
    p.set_default_timeout(30000)
    out.mkdir(parents=True,exist_ok=True)
    errors=[];faults=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('response',lambda r:errors.append([r.status,r.url]) if r.status>=400 else None)
    p.on('requestfailed',lambda req:faults.append([req.url,req.failure]) if req.resource_type=='image' else None)
    report=dict(browser=browser.version,source=url,size=p.viewport_size,physical=False,touch=small,errors=errors,requestsFailed=faults)
    d=p.locator(DIALOG)
    v=p.locator(PANE)
    def save(name):
        p.screenshot(path=out/f'{w}-{name}.png')
    def go(file):
        p.goto(urljoin(url,file),wait_until='domcontentloaded')
        p.locator('dialog.pilot-image-dialog').wait_for(state='attached')
        if file in {'human-circulation.html','ecosystem-estuary-story.html'}:
            p.wait_for_load_state('load')
            folded=p.locator('details:is(#circulation-reading,#estuary-original):not([open])>summary')
            if folded.count():press(folded)
    def press(el):
        if small:el.tap()
        else:el.press('Enter')
    def click(text):
        press(d.get_by_role('button',name=text,exact=True))
    def snap(name,detail=False):
        d.wait_for()
        p.wait_for_function("""s=>{
          const el=document.querySelector(s),g=el?.firstElementChild;
          return g&&(g.tagName==='svg'||(g.complete&&g.naturalWidth>0))&&!el.hasAttribute('aria-busy')
        }""",arg=PANE)
        settle(p);save(name)
        info=d.evaluate(METRICS)
        report[name]=info
        print(name,info,flush=True)
        assert all(info[k] for k in ('controls','visible'))
        assert max(info['dialogOverflow'])<=1 and info['detail']==detail
        if not detail:
            assert info['imageInside'] and info['fit']=='符合視窗' and info['bottomGap']<18
            assert max(info['overflow'])<=1 and info['scroll']==[0,0]
        return info
    def test(file,label,selector=':has(img)'):
        go(file)
        button=p.locator(FRAME+selector+'>button.pilot-zoom:visible').first
        button.wait_for()
        button.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
        settle(p)
        scroll=p.evaluate('scrollY')
        press(button)
        snap(label)
        if label=='moon':
            report['transfers']=p.evaluate(r"""performance.getEntriesByType('resource')
               .filter(r=>/reader-rail-pilot\.|earth-moon\./.test(r.name))
               .map(r=>({name:r.name,bytes:r.encodedBodySize,transfer:r.transferSize}))""")
            click('放大細節')
            zoom=snap('detail',True)
            assert min(zoom['overflow'])>0
            assert all(abs(a-b/2)<=1 for a,b in zip(zoom['scroll'],zoom['overflow']))
            v.evaluate('e=>e.scrollTo(e.scrollWidth,e.scrollHeight)')
            before=v.evaluate('e=>[e.scrollLeft,e.scrollTop]')
            report['beforeReset']=before
            assert min(before)>0
            click('符合視窗');snap('reset')
            if w==390:
                p.set_viewport_size(dict(width=844,height=390));snap('wide')
                p.set_viewport_size(dict(width=390,height=844));snap('upright')
        if small:click('關閉放大')
        else:p.keyboard.press('Escape')
        d.wait_for(state='hidden');settle(p)
        p.wait_for_function("document.activeElement?.matches('.pilot-zoom')",timeout=4500)
        if label=='moon':
            report['articleScroll']=[scroll,p.evaluate('scrollY')]
            assert abs(scroll-p.evaluate('scrollY'))<3
            press(button);snap('reopen');click('關閉放大')
    def fail(asset):
        target=urljoin(url,'assets/'+asset)
        def abort(route):route.abort('failed')
        p.route(target,abort)
        return target
    def message(tag,el,term,target):
        el.wait_for()
        el.scroll_into_view_if_needed()
        settle(p);save(tag)
        report[tag]=dict(url=p.url,image=target,notice=el.inner_text(),controlled=True)
        print(tag,report[tag],flush=True)
        assert term in el.inner_text()
        assert any(t[0]==target for t in faults)
        p.unroute(target)
    try:
        test('moon-research.html','moon')
        test('quantum-double-slit.html','slit')
        test('ecosystem-forest-story-scroll.html','leaf')
        test('ecosystem-estuary-story.html','portrait',':has(img[src$="eco-mudflat-crab.webp"])')
        if extra:
            test('ecosystem-alpine-story.html','svg',':has(>svg)')
            test('human-circulation.html','human')
        t=fail('earth-moon.jpg')
        go('moon-research.html')
        button=p.locator(FRAME+':has(img[src$="earth-moon-article.webp"]) .pilot-zoom').first
        press(button)
        message('error-large',d.locator('.pilot-photo-error'),'大圖暫時無法載入',t)
        click('重新載入');snap('recovered');click('關閉放大')
        if extra:
            t=fail('research-soil.jpg')
            go('moon-research.html')
            figure=p.locator('figure:has(img[src$="research-soil.jpg"])').first
            figure.scroll_into_view_if_needed()
            message('soil',figure.locator('[data-image-fallback]'),'無法載入',t)
            t=fail('human/red-blood-cells.webp')
            go('human-circulation.html')
            figure=p.locator('figure:has(img[src$="red-blood-cells.webp"])').first
            figure.scroll_into_view_if_needed()
            message('article',figure.locator('.micrograph-retry'),'載入失敗',t)
            press(figure.locator('button.pilot-zoom'))
            snap('human-retry')
            click('關閉放大')
            t=fail('forest-quercus-glauca-preview.webp')
            go('ecosystem-forest-story-scroll.html')
            figure=p.locator('figure:has(img[src$="forest-quercus-glauca-preview.webp"])').first
            figure.scroll_into_view_if_needed()
            message('leaf-error',figure.locator('.pilot-photo-error'),'圖片暫時無法載入',t)
            press(figure.get_by_role('button',name='重新載入'))
            figure.locator('.pilot-photo-error').wait_for(state='hidden')
            figure.locator('.pilot-media-frame img').wait_for()
            save('article-retry')
            t=urljoin(url,'city/ribbon.webp')
            p.route(t,lambda route:route.abort('failed'))
            p.goto(urljoin(url,'articles.html?'+urlencode({'q':'連續的邊'})),wait_until='domcontentloaded')
            li=p.locator('#items li[data-key="experiment:city-museum-ribbon"]')
            li.scroll_into_view_if_needed()
            message('search',li.locator('.preview-unavailable'),'仍可開啟實驗',t)
            press(li.locator('h3 a'))
            p.frame_locator('.lab-inline-frame').locator('#ribbon-lab-advance').wait_for()
            save('still-opens')
        assert not errors,errors
        report['status']='PASS'
        print('PASS',w)
    except Exception:
        print('FAIL',p.url,errors,flush=True)
        save('failure')
        raise
    finally:
        (out/f'{w}-preview.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
        p.context.close()

if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--url')
    ap.add_argument('--out',type=Path,required=True)
    ap.add_argument('--width',type=int,default=390)
    ap.add_argument('--webkit',action='store_true')
    ap.add_argument('--extra',action='store_true')
    a=ap.parse_args()
    with (nullcontext(a.url) if a.url else server()) as site, sync_playwright() as pw:
        engine=pw.webkit if a.webkit else pw.chromium
        kwargs={} if a.webkit else dict(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
        with engine.launch(**kwargs) as b:
            verify(b,site,a.width,a.out,a.extra)
