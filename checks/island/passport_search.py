"""Look up real passport labels, check stable targets, sample one route per area."""
import argparse
from contextlib import nullcontext
from pathlib import Path
import shutil
from urllib.parse import parse_qs, urljoin, urlsplit
from browser import server, sync_playwright, settle
from campus import press, save
from campus_recheck import ready
from mission_labs import key
import flight

EXPERIMENTS = {'electron-slits':'knowledge-city.html', 'city-museum-ribbon':'ribbon-experiment.html',
               'city-power-five-stations':'power-experiment.html'}


def run(browser, site, width, out, terms, board):
    small = width < 600
    size = dict(width=width, height={320:568, 390:844}.get(width, 1080))
    p = browser.new_page(viewport=size, device_scale_factor=2 if width==390 else 1,
                         is_mobile=small, has_touch=small, locale='zh-TW')
    p.set_default_timeout(45000)
    search = urljoin(site, 'articles.html')
    errors = []
    result = dict(url=site, size=size, touch=small, physical=False, browser=browser.version,
                  errors=errors, terms={}, goals={}, opened={})
    p.on('pageerror', lambda error: errors.append(str(error)))
    p.on('response', lambda r: errors.append([r.status,r.url]) if r.status>=400 else None)

    def lookup(label, capture=None):
        field=p.locator('#q')
        field.tap() if small else field.click()
        field.press('Control+a')
        field.press('Backspace')
        p.keyboard.insert_text(label)
        field.press('Enter')
        assert field.input_value()==label
        p.wait_for_function('q=>document.querySelector("#count").textContent.includes(q)',arg=label)
        settle(p)
        rows=p.locator('#items li[data-key]').evaluate_all("""list=>list.map(el=>{
          const a=el.querySelector('h3 a');
          return {key:el.dataset.key,title:a.textContent,href:a.href,selector:'#'+a.id}
        })""")
        count=p.locator('#count').inner_text()
        print(label,count,rows[0]['key'] if rows else '-',flush=True)
        if capture:
            p.locator('#count').evaluate("el=>el.scrollIntoView({block:'start',behavior:'instant'})")
            save(p,out,capture)
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        return dict(typed=field.input_value(),count=count,rows=rows)

    try:
        p.goto(site,wait_until='domcontentloaded')
        result['code']=p.locator('#island-version').inner_text()
        p.locator('#walk').wait_for()
        press(p,'.island-tools [data-passport]')
        p.locator('.pp-list article').first.wait_for()
        def rows():
            return p.locator('.pp-list article').evaluate_all(
                "list=>list.map(r=>[r.dataset.concept,r.querySelector('strong').textContent])")
        result['now']=rows()
        assert len(result['now'])==5
        save(p,out,'now')
        press(p,'.pp-tabs button:nth-child(2)')
        for n,total in enumerate([3,7,5]):
            press(p,f'.pp-regions button:nth-child({n+1})')
            goals=rows()
            assert len(goals)==total
            result['goals'].update(goals)
        assert len(result['goals'])==15
        press(p,'.pp-close')
        search_link=p.get_by_role('link',name='搜尋',exact=True).first
        search_link.tap() if small else search_link.click()
        p.wait_for_url(search)
        result['search']=search
        p.locator('#items h3 a').first.wait_for()
        for n,term in enumerate(terms):
            result['terms'][term]=lookup(term,'term-'+str(n))
        for item,name in result['goals'].items():
            entry=lookup(name,'match-'+item) if name not in result['terms'] else result['terms'][name]
            result['terms'][name]=entry
            first=entry['rows'][0]
            assert name in first['title'] and name in entry['count'],first
            assert p.locator('#items h3 a').first.is_visible()
            u=urlsplit(first['href'])
            args=parse_qs(u.query)
            if item in EXPERIMENTS:
                assert first['key']=='experiment:'+item and u.path.endswith('/'+EXPERIMENTS[item])
                if item=='electron-slits':assert args.get('exhibit')==['double-slit']
            else:
                assert first['key']=='guide:knowledge-city' and args['goal']==[item]
                assert args['place']==['spaceport']
            assert 'articles.html?' in args['returnTo'][0]
        assert lookup('迴帶')['rows'][0]['title'].startswith('《迴帶》')
        lookup('連續的邊')
        press(p,'[data-t="scene"]')
        assert not p.locator('#items li[data-key^="experiment:"]').count()
        hit=p.locator('#passport-hit a')
        assert hit.is_visible() and '連續的邊' in hit.inner_text()
        assert 'ribbon-experiment.html' in hit.get_attribute('href')
        press(p,'[data-t="experiment"]')
        assert not hit.is_visible()
        assert p.locator('#items li[data-key="experiment:city-museum-ribbon"]').count()==1
        lookup('雲與風速','outside')
        assert hit.is_visible() and 'goal=weather' in hit.get_attribute('href')
        assert not p.locator('#items li[data-key^="guide:"]').count()
        press(p,'#passport-hit button')
        assert not hit.is_visible() and p.locator('[data-t="all"]').get_attribute('aria-pressed')=='true'
        assert 'goal=weather' in p.locator('#items h3 a').first.get_attribute('href')
        assert '連續的邊' in lookup('✓ 連\u200b續的邊')['rows'][0]['title']
        def enter(item):
            name=result['goals'][item]
            first=lookup(name)['rows'][0]
            press(p,first['selector'])
            return first
        def back(item):
            press(p,'[data-experiment-search-return]')
            p.wait_for_url('**/articles.html?**')
            p.locator('#items li[data-key="guide:knowledge-city"]').wait_for()
            assert p.locator('#q').input_value()==result['goals'][item]
        enter('city-museum-ribbon')
        box=p.frame_locator('.lab-inline-frame')
        advance=box.locator('.ribbon-trace-action')
        advance.wait_for(state='visible')
        result['laps']=[]
        for label,stop in [('再沿邊走一圈','相對側'),('再追一次','回到起點')]:
            if small:advance.tap()
            else:
                advance.press('Enter')
            box.get_by_role('button',name=label,exact=True).wait_for()
            lap=box.locator('.ribbon-trace-status').evaluate("""el=>{
                const r=el.getBoundingClientRect();
                return {text:el.innerText,scroll:scrollY,
                        space:Math.min(r.top,innerHeight-r.bottom,r.left,innerWidth-r.right)};
            }""")
            result['laps'].append(lap)
            assert stop in lap['text'] and lap['space']>=0 and lap['scroll']==0,(label,lap)
            if len(result['laps'])==1:
                save(p,out,'first-loop')
        result['opened']['city-museum-ribbon']=result['laps'][-1]['text']
        save(p,out,'loop')
        press(p,'.lab-inline-dialog[open] button')
        p.locator('.lab-inline-dialog').wait_for(state='hidden')
        assert p.locator('#q').input_value()=='連續的邊'
        for task in (['weather','crewSeal'] if width==390 else ['weather']):
            enter(task)
            panel=p.locator(f'.port-bench[data-operation="{task}"]')
            panel.wait_for()
            result['opened'][task]=[panel.locator('.port-head').inner_text(),panel.locator(key('result')).inner_text()]
            save(p,out,task)
            press(p,'.port-head button')
            back(task)
        if board:
            enter('microgravity')
            ready(p,'spaceport')
            flight.launch(p);flight.jump(p,57);press(p,'#flight-station')
            p.wait_for_function("document.querySelector('.station-guide')?.innerText.includes('雙球')")
            result['opened']['microgravity']=p.locator('.station-guide').inner_text()
            save(p,out,'deck')
        assert not errors,errors
        result['status']='PASS'
        print('PASS',width,result['opened'])
    except Exception:
        print('FAIL',p.url,errors,p.locator('body').inner_text()[:440])
        save(p,out,'failure')
        raise
    finally:
        flight.record(out/f'{width}-search.json',result)
        p.context.close()


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--out',type=Path,required=True)
    parser.add_argument('--url')
    parser.add_argument('--width',type=int,default=390)
    parser.add_argument('--term',action='append',default=[])
    parser.add_argument('--board',action='store_true')
    a=parser.parse_args()
    with (nullcontext(a.url) if a.url else server()) as url, sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader','--no-sandbox']) as browser:
            run(browser,url,a.width,a.out,a.term,a.board)
