"""Exercise the ordinary search form. Never call the ranking functions directly."""
import argparse
from contextlib import nullcontext
import json
from pathlib import Path
import shutil
from urllib.parse import parse_qs, urljoin, urlsplit

from browser import server, settle, sync_playwright
from campus import press

# Questions sampled separately from the question bank, including two routes
# whose card/goal IDs differ from the result's visible catalogue type.
CASES = [
    ('吃下去的飯怎麼會自己跑到胃裡', ('article:human-digestion.html', 'card:gut-peristalsis')),
    ('為什麼有的魚能爬上岸來', ('card:mudskipper',)),
    ('月亮上黑黑的地方是不是裝滿了水', ('card:lunar-mare', 'article:moon.html')),
    ('把電子一發一發打出去怎麼還有一條一條的紋路',
     ('experiment:electron-slits', 'article:quantum-double-slit.html', 'concept:quantum-interference')),
    ('心臟怎麼避免血往回跑', ('card:heart-valves', 'article:human-circulation.html')),
    ('田裡的蟲怎麼噴好幾次藥還殺不死', ('article:pesticide.html', 'card:pesticide-resistance')),
    ('我的體重計怎麼知道身上有多少脂肪', ('concept:bioelectrical-impedance',)),
    ('天上的星星怎麼會一亮一暗的', ('guide:knowledge-city',)),
]
HEIGHTS = {1280: 900, 390: 844, 320: 568}
INVENTORY = """()=>[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')]
    .map(e=>({url:e.name,encoded:e.transferSize?e.encodedBodySize:0,decoded:e.decodedBodySize,
             wire:e.transferSize,kind:e.initiatorType,ms:e.duration}))"""
RESULTS = """()=>[...document.querySelectorAll('#items>li')].map(li=>{
    const a=li.querySelector('h3 a')
    return {key:li.dataset.key,id:a.id,title:a.textContent,href:a.href,kind:li.querySelector('.kind').textContent}
})"""


def index_files(rows):
    return [r for r in rows if urlsplit(r['url']).path.endswith(('/question-search.js', '/question-index.json'))]


def ask(p, phrase):
    field = p.locator('#q')
    mobile = p.viewport_size['width'] < 600
    field.tap() if mobile else field.click()
    field.press('Control+a')
    p.keyboard.insert_text(phrase)
    if mobile:
        press(p, '#searchform [type=submit]')
    else:
        field.press('Enter')
    ready(p, phrase)
    assert field.input_value() == phrase


def ready(p, phrase):
    p.wait_for_function("""q=>document.querySelector('#items[aria-busy=false]') &&
        document.querySelector('#count').textContent.includes(q)""", arg=phrase)
    settle(p)
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")


def screenshot(p, dest, name, full=False):
    settle(p)
    p.screenshot(path=dest/(name+'.png'), scale='css', full_page=full)


def walk(browser, site, width, out, source):
    out.mkdir(parents=True, exist_ok=True)
    url = urljoin(site, 'articles.html')
    errors = []
    result = dict(url=url, width=width, height=HEIGHTS[width], touch=width<600, physical=False,
                  errors=errors, browser=browser.version, traffic=[], rows=[], visits=[], passed=False)
    p = browser.new_page(viewport=dict(width=width, height=HEIGHTS[width]), locale='zh-TW',
                         has_touch=width<600, is_mobile=width<600, device_scale_factor=2 if width==390 else 1)
    p.set_default_timeout(35000)
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('response', lambda r: errors.append([r.status,r.url]) if r.status>=400 else None)
    g = p.locator
    offset = 0

    def collect(key):
        nonlocal offset
        p.wait_for_load_state('networkidle')
        rows = p.evaluate(INVENTORY)
        new = rows[offset:]
        offset = len(rows)
        proof = dict(phase=key,encoded=sum(i['encoded'] for i in new),files=new,
                     questions=sum(r['encoded'] for r in index_files(new)))
        result['traffic'].append(proof)
        return proof

    def again(i):
        q = CASES[i][0]
        ready(p, q)
        assert parse_qs(urlsplit(p.url).query)['q'] == [q]
        assert g('#q').input_value() == q
        assert [r['key'] for r in p.evaluate(RESULTS)] == [r['key'] for r in result['rows'][i]['hits']]
        assert not g('#empty').is_visible()
        original = result['rows'][i]['hits'][0]['id']
        p.wait_for_function("id=>document.activeElement.id===id",arg=original,timeout=4000)
        result['visits'].append(dict(index=i,back=p.url,focus=p.evaluate("document.activeElement.id")))
        screenshot(p, out, 'back-'+str(i))

    try:
        p.goto(url, wait_until='domcontentloaded')
        g('#items li h3 a').first.wait_for()
        assert all(g(sel).count()==1 for sel in ('#q','#items','#empty','#retry-questions','#heading'))
        assert not index_files(collect('open')['files'])
        screenshot(p, out, 'entry')
        p.on('request', lambda req: errors.append(req.url) if urlsplit(req.url).netloc and
             urlsplit(req.url).netloc != urlsplit(site).netloc else None)
        for i,(q,wanted) in enumerate(CASES):
            start = p.evaluate("performance.now()")
            ask(p,q)
            elapsed = p.evaluate("performance.now()")-start
            hits = p.evaluate(RESULTS)
            keys = [r['key'] for r in hits]
            record = dict(q=q, hits=hits, expected=wanted, count=g('#count').inner_text(),
                          url=p.url, elapsed=elapsed, match=any(k in wanted for k in keys[:3]))
            result['rows'].append(record)
            print(width, i, q, keys, flush=True)
            assert 1 <= len(keys) <= 3 and len(set(keys))==len(keys) and record['match'],record
            assert g('#items[data-related]').count() and g('#heading').inner_text()=='相關內容'
            assert '未逐字命中' in record['count']
            assert all(urlsplit(r['href']).netloc==urlsplit(site).netloc for r in hits)
            if i==7:
                assert parse_qs(urlsplit(hits[0]['href']).query).get('goal')==['sky-twinkle']
            if i==0:
                first = collect('first')
                rect = g('#items h3 a').first.bounding_box()
                assert rect and 0 <= rect['y'] and rect['y']+rect['height']<=HEIGHTS[width],rect
                result['firstLink'] = rect
                assert 0 < first['questions'] <= 24*1024 and len(index_files(first['files']))==2
                assert {Path(urlsplit(r['url']).path).name:urlsplit(r['url']).query
                        for r in index_files(first['files'])}=={'question-search.js':'v=2','question-index.json':'v=4'}
                screenshot(p, out, 'visible')
            if i==1:
                assert not index_files(collect('next')['files'])
            p.evaluate("Promise.all([...document.querySelectorAll('#items img')].map(im=>{im.loading='eager';return im.decode()}))")
            screenshot(p,out,'q'+str(i),True)
        assert not index_files(collect('remaining')['files'])

        # Touch a card, open a concept, follow a diagram, then walk up to a
        # physical instrument. Return via the notebook's own controls.
        for i in [1,6,0,7]:
            q, target = CASES[i]
            ask(p,q)
            link = g('[data-key="'+target[0]+'"] h3 a')
            sel = '#'+link.get_attribute('id').replace('.',r'\.')
            press(p,sel)
            if i==1:
                g('#inline-card-mudskipper').wait_for()
                screenshot(p,out,'card')
                box=g('#inline-card-mudskipper [data-close-card]').bounding_box()
                assert box['width']>=44 and box['height']>=44,box
                press(p, '#inline-card-mudskipper [data-close-card]')
                g('#inline-card-mudskipper').wait_for(state='hidden')
            elif i==6:
                g('dialog.concept-card-dialog[open]').wait_for()
                assert '生物電阻抗' in g('#concept-card-title').inner_text()
                screenshot(p,out,'concept')
                press(p,'.concept-card-head button')
                g('.concept-card-dialog').wait_for(state='hidden')
            elif i==0:
                g('main#diagram h1').wait_for()
                assert urlsplit(p.url).fragment=='diagram'
                screenshot(p,out,'diagram')
                back=p.get_by_role('link',name='回到剛才的搜尋結果').first
                back.tap() if width<600 else back.press('Enter')
            else:
                p.wait_for_url('**/knowledge-city.html?**')
                result['source'] = g('#island-version').get_attribute('href')
                if source:
                    assert result['source'].endswith(source)
                g('#exhibit[open] #tw-save').wait_for(timeout=90000)
                assert '觀月台' in g('#location').inner_text()
                p.wait_for_function("document.querySelector('#tw-field')?.children.length>0")
                screenshot(p,out,'twinkle')
                press(p,'#close-exhibit')
                press(p,'[data-experiment-search-return]')
            again(i)
        assert not errors,errors
        result['passed'] = True
        print(width,'PASS',[(d['phase'],d['encoded'],d['questions'])for d in result['traffic']],flush=True)
    except Exception:
        screenshot(p,out,'failure')
        raise
    finally:
        (out/'walk.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
        p.context.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out',required=True,type=Path)
    parser.add_argument('--width',nargs='+',type=int,default=[390,320,1280])
    parser.add_argument('--url')
    parser.add_argument('--source')
    args=parser.parse_args()
    with (nullcontext(args.url) if args.url else server()) as site, sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader',
                                '--disable-dev-shm-usage','--disable-accelerated-2d-canvas']) as b:
            for w in args.width:
                walk(b,site,w,args.out/str(w),args.source)
