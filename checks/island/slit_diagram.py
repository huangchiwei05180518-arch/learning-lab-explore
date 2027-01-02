"""Verify island and search entrances, including a one-off failed frame request."""
from contextlib import nullcontext
from pathlib import Path
from urllib.parse import urljoin
import argparse, json, shutil
from browser import server, settle, sync_playwright


def verify(browser,site,out,width,entry,fault):
    mobile=width<600
    p=browser.new_page(locale='zh-TW',viewport={'width':width,'height':{320:568,390:844}.get(width,900)},
                       device_scale_factor=2 if width==390 else 1,is_mobile=mobile,has_touch=mobile)
    p.set_default_timeout(42000)
    out.mkdir(parents=True,exist_ok=True)
    result=dict(site=site,entry=entry,physical=False,touch=mobile,width=width,
                engine=browser.browser_type.name,version=browser.version,errors=[],injectFailure=fault,failures=[])
    p.on('pageerror',lambda e:result['errors'].append(str(e)))
    p.on('requestfailed',lambda r:result['failures'].append([r.url,r.failure]))
    prefix=out/f'{width}-{entry}'
    def press(el):
        el.wait_for(state="visible")
        if mobile:return el.tap()
        # A disabled button cannot take focus, so Enter would reach 關閉 outside.
        el.element_handle().wait_for_element_state('enabled')
        el.press('Enter')
    def save(name):
        settle(p)
        p.screenshot(path=str(prefix)+'-'+name+'.png',scale='css')
    root=p
    try:
        if entry=='flat':
            p.route('**/city/{walk,walk.min}.js*',lambda r:r.abort())
            p.goto(site+'?exhibit=double-slit',wait_until='domcontentloaded')
            p.locator('#exhibit[open]').wait_for()
            assert '3D 未載入' in p.locator('#exhibit-title').inner_text()
            save('fallback')
            trigger=p.locator('[data-city-article]').first
        else:
            if entry=='search':
                p.goto(urljoin(site,'articles.html'),wait_until='domcontentloaded')
                p.locator('#items h3 a').first.wait_for()
                p.locator('#q').focus()
                p.keyboard.insert_text('電子的落點')
                p.keyboard.press('Enter')
                press(p.locator('#items h3 a').first)
                root=p.frame_locator('.lab-inline-frame')
            elif entry=='plaza':
                p.goto(site,wait_until='domcontentloaded')
                press(p.locator('#markers [data-go="physics"]'))
                # The HUD adds the input hint 互動 or E as generated content.
                trigger=p.get_by_role('button',name='操作雙縫實驗')
                trigger.wait_for(state='visible')
                assert trigger.inner_text().strip()=='操作雙縫實驗'
                result['accessible']=trigger.aria_snapshot()
                press(trigger)
            else:
                p.goto(site+'?exhibit=double-slit&view=experiment#city-lab',wait_until='domcontentloaded')
            press(root.locator('#lab-forecast [data-prediction=single]'))
            fire=root.locator('#lab-fire')
            mode=root.locator('[data-slit-mode=double]')
            press(root.locator('[data-slit-mode=single]'))
            press(mode)
            press(fire)
            hit=root.locator('#lab-count')
            handle=hit.element_handle()
            p.wait_for_function("n=>!n.innerText.startsWith('0 ')",arg=handle)
            press(fire)
            result['before']=hit.inner_text()
            save('fire')
            trigger=root.locator('[data-city-reader]')
        if fault:
            p.route('**/quantum-double-slit.html?view=island-diagram*',lambda route:route.abort('failed'),times=1)
        press(trigger)
        if fault:
            alert=root.locator('#exhibit-body [role=alert]')
            alert.wait_for(timeout=10000)
            result['failureMessage']=alert.inner_text()
            save('failed')
            press(alert.get_by_role('button',name='重新載入圖解'))
        board=root.frame_locator('.city-diagram-frame')
        board.locator('main#diagram .slits-board').wait_for()
        # Keep pre-diagram fragment URLs from ccab2fb. Only an empty
        # inert target may have this name. No duplicate reader or entry.
        anchor=board.locator('#slits-reading')
        assert anchor.count()==1
        assert anchor.evaluate("""n=>n.matches('span[aria-hidden=true]')&&
          !n.childNodes.length&&n.tabIndex<0&&getComputedStyle(n).pointerEvents==='none'""")
        assert not board.locator('a[href="#slits-reading"],[aria-controls="slits-reading"]').count()
        assert '原始教材' not in board.locator('body').inner_text()
        result['legacyAnchor']='inert'
        result['href']=root.locator('.city-diagram-frame').get_attribute('src')
        save('reading')
        press(board.locator('.ql-article-cover img').first if mobile else board.locator('.ql-article-cover a').first)
        panel=board.locator('.pilot-image-dialog[open]')
        panel.locator('.pilot-image-viewport:not([aria-busy]) img').wait_for()
        result['preview']=panel.locator('.pilot-image-viewport').evaluate("e=>[e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight]")
        assert max(result['preview'])<=1
        save('enlarged')
        press(panel.get_by_role('button',name='關閉放大'))
        for choice,value in [('opposite','0'),('same','→→')]:
            press(board.locator('[data-slits-choice="'+choice+'"]'))
            assert board.locator('[data-slits-sum]').inner_text()==value
            result[choice]=board.locator('[data-slits-result]').inner_text()
            save(choice)
        press(board.locator('#compare a[href^="quantum-probability-amplitude.html"]'))
        next_board=root.frame_locator('.city-diagram:not([hidden]) iframe')
        press(next_board.locator('[data-amp-choice=marked]'))
        result['related']=next_board.locator('[data-amp-result]').inner_text()
        assert '記下路徑' in result['related']
        save('related')
        press(root.locator('#city-reader-back'))
        assert board.locator('[data-slits-choice=same]').get_attribute('aria-pressed')=='true'
        assert board.locator('[data-slits-sum]').inner_text()=='→→'
        save('restored')
        press(root.locator('#close-exhibit'))
        root.locator('#exhibit').wait_for(state='hidden')
        if entry!='flat':
            result['after']=hit.inner_text()
            assert result['before']==result['after']
            assert mode.get_attribute('aria-pressed')=='true'
            save('back')
        if entry=='search':
            press(p.locator('.lab-inline-dialog[open] .lab-inline-head button'))
            assert p.locator('#q').input_value()=='電子的落點'
        elif entry=='plaza':
            press(root.locator('#lab-exit'))
            press(p.locator('#return-to-entry'))
            p.wait_for_function("!document.querySelector('#location').innerText.includes('量子室')")
            save('exit')
        assert not result['errors'],result['errors']
        assert not fault or any('quantum-double-slit.html' in u for u,_ in result['failures'])
        result['passed']=True
        print('PASS',entry,result.get('before','3D 未載入'),result['same'],result['preview'])
    except Exception:
        print('FAIL',result,p.url,p.locator('body').inner_text()[:133])
        save('error')
        raise
    finally:
        prefix.with_suffix('.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
        p.context.close()


if __name__=='__main__':
    a=argparse.ArgumentParser()
    a.add_argument('--width',type=int,default=390)
    a.add_argument('--entry',choices=['plaza','search','link','flat'],default='plaza')
    a.add_argument('--fault',action='store_true')
    a.add_argument('--webkit',action='store_true')
    a.add_argument('--url')
    a.add_argument('--out',type=Path,required=True)
    opt=a.parse_args()
    with (nullcontext(opt.url) if opt.url else server()) as url,sync_playwright() as pw:
        engine=pw.webkit if opt.webkit else pw.chromium
        kw={} if opt.webkit else {'executable_path':shutil.which('chromium'),'args':['--enable-unsafe-swiftshader','--disable-dev-shm-usage']}
        with engine.launch(**kw) as browser:
            verify(browser,url,opt.out,opt.width,opt.entry,opt.fault)
