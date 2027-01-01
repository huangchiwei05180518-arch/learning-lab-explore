"""Open the published diagrams using real passport and search controls.
No location/ID injection or request interception.
"""
import argparse
from contextlib import nullcontext
import json
from pathlib import Path
import shutil
from urllib.parse import urlsplit, urljoin, parse_qs
from browser import server, settle, sync_playwright


ACTIONS={
    'ecosystem-alpine-story':'#alpine-inline-bird > summary',
    'ecosystem-forest-story':'button[data-fm-mode=conifer]',
    'ecosystem-freshwater-story':'button[data-fresh-choice=deep]',
    'ecosystem-estuary-story':'button[data-ed-mode=roots]',
    'ecosystem-lake-waterline':'button[data-ll-state=low]',
    'ecosystem-estuary-shorebirds':'label[for=tide-high]',
    'ecosystem-pond-birds':'button[data-pb-mode=flank]',
    'ecosystem-dune-story':'button[data-dune-mode=lost]',
    'ecosystem-coast-story':'button[data-ct-state=high]',
    'ecosystem-ocean-story':'button[data-ocean-choice=reduced]',
    'mars':'.mars-check summary',
    'moon':'button[data-mg-mode=crater]',
    'moon-research':'button[data-mm-mode=soil]',
    'human-circulation':'button[data-step="2"]',
    'human-digestion':'button[data-digest-step=absorb]',
    'quantum-probability-amplitude':'button[data-amp-choice=marked]',
    'quantum-double-slit':'button[data-slits-choice=same]',
    'contact-area-pressure':'#observe details summary',
    'helicopter-hover':'#observe details summary',
    'medical-triage':'#observe details:first-of-type summary',
}


def run(b, site, args):
    out,w=args.out,args.width
    out.mkdir(exist_ok=True,parents=True)
    mobile=w<600
    p=b.new_page(viewport=dict(width=w,height={390:844,320:568,1440:900}.get(w,1080)),
                 device_scale_factor=2 if w==390 else 1,is_mobile=mobile,has_touch=mobile,locale='zh-TW')
    p.set_default_timeout(23000)
    errors=[]
    result=dict(url=site,width=w,physical=False,touch=mobile,browser=b.browser_type.name,version=b.version,
                errors=errors,passport=[],search=[])
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('response',lambda r:errors.append(f'{r.status} {r.url}') if r.status>=400 else None)
    def save(name):
        p.screenshot(path=out/f'{w}-{name}.png',scale='css')
    def act(target):
        if isinstance(target,str):target=p.locator(target)
        target.wait_for()
        if mobile:target.tap()
        else:target.press('Enter')
    def board(frame):
        heading=frame.locator('main#diagram h1')
        heading.wait_for()
        frame.locator('main#diagram #sources').first.wait_for(state='attached')
        settle(p)
        assert heading.inner_text()
        for legacy in ['原教材','原始教材']:
            assert not frame.get_by_text(legacy,exact=False).count()
        extent=heading.evaluate("e=>e.ownerDocument.documentElement.scrollWidth-e.ownerDocument.defaultView.innerWidth")
        assert extent<=1,extent
        return heading.inner_text()
    def shoot(where,idx):save(f'{where}-{idx:02}')
    try:
        p.goto(site,wait_until='domcontentloaded',timeout=60000)
        result['stamp']=p.locator('#island-version').get_attribute('href')
        act('.island-tools [data-passport]')
        act('[data-pp-diagrams]')
        shelf=p.locator('.pp-list [data-diagram]')
        shelf.first.wait_for()
        targets=[(row.get_attribute('data-diagram'),row.inner_text()) for row in shelf.all()]
        assert len(targets)==len(ACTIONS) and {t[0] for t in targets}=={k+'.html' for k in ACTIONS}
        assert 'pesticide.html' not in dict(targets)
        result['visibleNames']=targets
        save('list')
        def selected(index):
            return not args.sample or index in args.sample
        for i,(key,label) in enumerate(targets,1):
            if not selected(i) or args.only=='search':continue
            act(shelf.nth(i-1))
            iframe=p.locator('#exhibit .city-diagram-frame:not([aria-busy])')
            iframe.wait_for()
            src=iframe.get_attribute('src')
            frame=iframe.content_frame
            title=board(frame)
            actual=urlsplit(src).path.split('/')[-1]
            assert actual==('ecosystem-forest-story-scroll.html' if key=='ecosystem-forest-story.html' else key)
            assert urlsplit(src).fragment=='diagram'
            assert p.locator('#close-exhibit').is_visible()
            loaded=frame.locator('main#diagram').evaluate("""e=>{
              const perf=e.ownerDocument.defaultView.performance;
              const rows=[...perf.getEntriesByType('navigation'),...perf.getEntriesByType('resource')]
                .filter(r=>r.name.startsWith('http'))
                .map(r=>({file:r.name.split('/learning-lab-explore/').pop(),encoded:r.encodedBodySize,transfer:r.transferSize}));
              return {network:rows.filter(r=>r.transfer).reduce((s,r)=>s+r.encoded,0),rows};
            }""")
            shoot('passport',i)
            if key in ('ecosystem-freshwater-story.html','ecosystem-ocean-story.html',
                       'ecosystem-alpine-story.html','ecosystem-forest-story.html','ecosystem-coast-story.html'):
                assert loaded['network']<=96*1024,loaded
            if args.exercise:
                action=frame.locator(ACTIONS[key.removesuffix('.html')])
                state=action.get_attribute('aria-pressed')
                if key=='ecosystem-estuary-shorebirds.html' and not mobile:
                    frame.locator('input#tide-high').press('Space')
                else:act(action)
                settle(p)
                if key=='ecosystem-alpine-story.html':
                    # JS-on: the native details stays closed; its card is moved into the popover portal.
                    assert action.get_attribute('aria-expanded')=='true'
                    assert action.get_attribute('aria-controls')=='alpine-r76-card-bird'
                    portal=frame.locator('#alpine-r76-card-bird')
                    assert portal.is_visible()
                    card_link=portal.get_by_role('link',name='閱讀金翼白眉知識卡',exact=True)
                    assert card_link.is_visible()
                    page_url=frame.locator('main#diagram').evaluate('e=>e.ownerDocument.location.href')
                    destination=urlsplit(urljoin(page_url,card_link.get_attribute('href')))
                    current=urlsplit(page_url)
                    assert (destination.scheme,destination.netloc)==(current.scheme,current.netloc)
                    assert destination.path.rsplit('/',1)[-1]=='eco-cards.html' and destination.fragment=='bird'
                    return_values=parse_qs(destination.query).get('return',[])
                    assert len(return_values)==1 and return_values[0]
                    return_page=urlsplit(urljoin(page_url,return_values[0]))
                    assert (return_page.scheme,return_page.netloc,return_page.path)==(current.scheme,current.netloc,current.path)
                    assert frame.locator('[data-alpine-choice]').count()==0
                    assert frame.locator('#alpine-observation').count()==1
                elif key=='ecosystem-estuary-shorebirds.html':
                    assert frame.locator('input#tide-high').is_checked()
                elif key in ('contact-area-pressure.html','helicopter-hover.html','medical-triage.html'):
                    assert frame.locator('#observe details[open] p').first.is_visible()
                elif key=='mars.html':
                    assert frame.locator('.mars-check[open] p').is_visible()
                elif key=='human-circulation.html':
                    assert action.get_attribute('aria-current')=='step'
                else:
                    assert action.get_attribute('aria-pressed')=='true',key
                    assert state!='true',key
                loaded['operation']=action.inner_text().strip()
                shoot('operation',i)
                if key=='ecosystem-freshwater-story.html':
                    assert not any('ecology-profile-life.svg' in r['file'] for r in loaded['rows'])
                    # The current comparison uses an inline SVG, followed by
                    # linked field photographs instead of a second SVG.
                    vector=frame.locator('svg [data-fresh-zone="deep"].active')
                    assert vector.evaluate('e=>e.getBBox().width>0')
                    assert '水下' in frame.locator('#fresh-result-label').inner_text()
                    act(frame.locator('button[data-fresh-choice=stream]'))
                    assert frame.locator('svg [data-fresh-zone="stream"].active').is_visible()
                    evidence=frame.locator('#fresh-evidence')
                    assert evidence.get_attribute('href')=='#page=concept-1'
                    act(evidence)
                    settle(p)
                    assert '石蠶' in frame.locator('[id="page=concept-1"]').inner_text()
                    shoot('field',i)
                if key in ('ecosystem-freshwater-story.html','ecosystem-ocean-story.html'):
                    photo=frame.locator('.fw-proof img,.ocean-proof img').first
                    for detail in photo.locator('xpath=ancestor::details').all():
                        if not detail.evaluate('e=>e.open'):act(detail.locator('summary').first)
                    photo.scroll_into_view_if_needed()
                    photo.locator('xpath=self::img[@srcset]').wait_for(state='attached')
                    loaded['fieldPhoto']=photo.evaluate("""async e=>{
                      await e.decode();
                      return {file:e.currentSrc.split('/').pop(),width:e.naturalWidth,
                              height:e.naturalHeight,preview:e.currentSrc.includes('diagram-thumbs/')};
                    }""")
                    meta=loaded['fieldPhoto']
                    assert meta['width']>0 and meta['height']>0 and meta['preview'],meta
                    assert not any(meta['file'] in r['file'] for r in loaded['rows']),loaded
                    shoot('extension',i)
                    act(photo)
                    modal=frame.locator('dialog.pilot-image-dialog[open]')
                    modal.wait_for()
                    modal.locator('img').first.evaluate('e=>e.decode()')
                    shoot('enlarge',i)
                    act(modal.locator('button').first)
                    modal.wait_for(state='hidden')
                if key in ['quantum-double-slit.html','human-circulation.html','ecosystem-estuary-story.html']:
                    card=frame.locator('#terms a[data-term-card]').first
                    act(card)
                    modal=frame.locator('dialog.article-term-dialog[open]')
                    modal.wait_for()
                    loaded['card']=modal.locator('#article-term-title').inner_text()
                    shoot('card',i)
                    act(modal.locator('.article-term-close'))
                    modal.wait_for(state='hidden')
                    assert action.get_attribute('aria-pressed')=='true' or action.get_attribute('aria-current')=='step'
            act('#close-exhibit')
            p.locator('#exhibit').wait_for(state='hidden')
            assert p.locator('.island-passport[open] [data-pp-diagrams][aria-pressed=true]').is_visible()
            p.locator('.city-diagram-frame').wait_for(state='detached')
            result['passport'].append(dict(position=i,key=key,label=label,title=title,href=src,**loaded))
            print('PASSPORT',i,title,flush=True)
        act('.pp-close')
        if args.only!='passport':
            act(p.get_by_role('link',name='搜尋',exact=True).first)
            p.locator('#items h3').first.wait_for()
            for i,(key,label) in enumerate(targets,1):
                if not selected(i):continue
                q=p.locator('#q')
                q.focus()
                q.press('Control+a')
                p.keyboard.insert_text(label)
                q.press('Enter')
                first=p.locator('#items li[data-key]').first
                assert first.get_attribute('data-key')=='article:'+key,(label,first.inner_text())
                assert first.locator('.kind').inner_text()=='圖解'
                link=first.locator('h3 a').first
                src=link.get_attribute('href')
                assert urlsplit(src).fragment=='diagram',(label,src)
                first.scroll_into_view_if_needed()
                shoot('query',i)
                act(link)
                title=board(p)
                shoot('search',i)
                back=p.get_by_role('link',name='回到剛才的搜尋結果').first
                act(back)
                p.wait_for_function("label=>document.querySelector('#q')?.value===label",arg=label)
                assert p.locator('#items li[data-key]').first.get_attribute('data-key')=='article:'+key
                result['search'].append(dict(position=i,key=key,label=label,title=title,href=src))
                print('SEARCH',i,title,flush=True)
        assert not errors,errors
        result['pass']=True
    except Exception:
        save('failure')
        print('FAIL',p.url,errors,p.locator('body').inner_text()[:145])
        raise
    finally:
        (out/f'{w}-routes.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
        p.context.close()


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--url')
    parser.add_argument('--out',type=Path,required=True)
    parser.add_argument('--width',type=int,default=390)
    parser.add_argument('--webkit',action='store_true')
    parser.add_argument('--exercise',action='store_true')
    parser.add_argument('--only',choices=['passport','search'])
    parser.add_argument('--sample',type=int,nargs='+')
    a=parser.parse_args()
    with (nullcontext(a.url) if a.url else server()) as site,sync_playwright() as pw:
        engine=pw.webkit if a.webkit else pw.chromium
        kwargs={} if a.webkit else dict(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
        with engine.launch(**kwargs) as browser:
            run(browser,site,a)
