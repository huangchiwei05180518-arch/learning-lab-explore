"""Offline sampling of a generated lesson kit. No writes to the island."""
import argparse, hashlib, json, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

SIZES={1280:900,320:568,390:844,800:360,844:390}
SCAN="""()=>{const q=s=>document.querySelector(s),problems=[];
for (const el of document.querySelectorAll('button,summary,a,input,select')){
 if(!el.offsetWidth||el.closest('details:not([open])')&&el.tagName!=='SUMMARY')continue;
 const r=el.getBoundingClientRect();
 if(r.x<-.1||r.right>innerWidth+1)problems.push([el.tagName,el.innerText,'outside']);
 if(el.tagName==='BUTTON'&&(r.height<43||r.width<43||el.scrollWidth>el.clientWidth+1))problems.push([el.innerText,'control']);
}
return {spill:document.documentElement.scrollWidth-innerWidth,problems,label:q('#choose').selectedOptions[0]?.text||'',
   question:q('h2')?.textContent||'',buttons:q('.choices')?.getBoundingClientRect().bottom||0,scroll:scrollY};
}"""
def check(b,src,folder,w):
    touch=w<1000
    out=folder/str(w)
    out.mkdir(parents=True,exist_ok=True)
    row={'touch':touch,'width':w,'height':SIZES[w],'physical':False,'errors':[],'external':[],'states':{}}
    page=b.new_page(viewport=dict(width=w,height=SIZES[w]),has_touch=touch,is_mobile=touch,offline=True,
                    device_scale_factor=2 if touch else 1,locale='zh-TW')
    page.set_default_timeout(4500)
    page.on('pageerror',lambda e:row['errors'].append(str(e)))
    page.on('request',lambda r:row['external'].append(r.url) if not r.url.startswith(('blob:','file:'))else None)
    q=page.locator
    def go(css):
        el=q(css)
        if touch:el.tap()
        else:el.click()
    def take(tag,snap=True):
        state=row['states'][tag]=page.evaluate(SCAN)
        if snap:page.screenshot(path=out/(tag+'.png'),scale='css')
        assert not state['problems'] and state['spill']<=1 and not row['errors'],state
    def select(n):
        q('#choose').select_option(index=n)
        page.evaluate('scrollTo(0,0)')
    try:
        page.set_content(src.read_text(encoding='utf-8'))
        page.evaluate('document.fonts.ready')
        take('opening')
        assert row['states']['opening']['buttons']<=SIZES[w]
        assert not q('#verdict').is_visible() and '？' in q('.second strong').inner_text()
        go('[data-guess="1"]')
        assert '再對' in q('#verdict').inner_text()
        take('slits')
        go('[data-retry]')
        assert not q('#verdict').is_visible()
        go('[data-guess="-1"]')
        assert '和你預測' in q('#verdict').inner_text()
        go('[data-another]')
        take('marker',False)
        for index in ([1,2,3,4,5,6,7] if w==390 else [2,5,7]):
            select(index)
            assert page.evaluate(SCAN)['buttons']<=SIZES[w],page.evaluate(SCAN)
            go('[data-guess="skip"]')
            take('pair-'+str(index),index in [2,5,7])
            assert q('#verdict').is_visible()
        go('[data-mode="diagrams"]')
        assert q('#choose option').count()==20
        go('.answer summary')
        assert q('.answer[open]').count()==1
        assert q('.links a').first.get_attribute('href').endswith('quantum-double-slit.html#diagram')
        take('diagram')
        select(19)
        assert q('.links a').first.get_attribute('href').endswith('medical-triage.html#diagram')
        go('.answer summary')
        assert q('.answer[open]').count()==1
        assert '需求與照護能力' in q('.answer').inner_text()
        take('diagram-topic')
        go('[data-mode="cards"]')
        assert q('#choose option').count()==74
        q('#q').fill('旋翼')
        assert q('h2').inner_text()=='旋翼'
        go('.answer summary')
        assert 'card=rotor' in q('.links a').first.get_attribute('href')
        take('rotor')
        q('#q').fill('不存在的名稱')
        assert not q('#choose option').count()
        go('#reset')
        q('#q').fill('海雞冠')
        assert q('h2').inner_text()=='軟珊瑚'
        go('.answer summary');go('article details:not(.answer) summary')
        assert 'CC BY-SA' in q('article').inner_text()
        take('coral')
        go('[data-mode="voice"]')
        assert q('#choose option').count()==6 and q('#save').is_disabled()
        select(1);take('script')
        test='僅驗匯出，不是講稿。\n<script>驗證純文字</script>  測試 & #1'
        q('#draft').fill(test)
        go('#next')
        assert q('#draft').input_value()==''
        go('[data-mode="cards"]');go('[data-mode="voice"]');go('#prev')
        assert q('#draft').input_value()==test and 'labBench' in q('.label').inner_text()
        for selector in ['#save','#batch']:
            with page.expect_download() as d:go(selector)
            content=d.value.path().read_text()
            row[selector]=d.value.suggested_filename
            if selector=='#save':assert content==test
            else:assert test in content and content.count('## ')==6 and content.count('（待填）')==5
        page.reload()
        page.set_content(src.read_text(encoding='utf-8'))
        go('[data-mode="voice"]');select(1)
        assert q('#draft').input_value()=='' and not row['external'] and not row['errors'],row
        row['passed']=True
        print(w,len(row['states']),row['states']['opening'],flush=True)
    except Exception:
        page.screenshot(path=out/'failure.png',scale='css')
        raise
    finally:
        row['sha256']=hashlib.sha256(src.read_bytes()).hexdigest()
        (out/'view.json').write_text(json.dumps(row,ensure_ascii=False,indent=1))
        page.close()

if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('src',type=Path)
    cli.add_argument('out',type=Path)
    cli.add_argument('--width',type=int,nargs='+',choices=SIZES,default=[1280,390,320])
    args=cli.parse_args()
    with sync_playwright()as p,p.chromium.launch(executable_path=shutil.which('chromium'),args=['--disable-dev-shm-usage'])as browser:
        for width in args.width:check(browser,args.src/'notebook.html',args.out,width)
