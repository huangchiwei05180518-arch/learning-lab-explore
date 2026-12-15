"""Check the same hall links with and without JavaScript, including transfer.

Regenerate a card without changing the full-size source (replace NAME):
    magick city/NAME.webp -filter Lanczos -resize 432x270 -strip -quality 82 -define webp:method=6 city/NAME-card.webp
"""
import os
import shutil
from playwright.sync_api import sync_playwright
from browser import new_page, resources, server, transferred


def directory(page):
    items = page.locator('.hall-card').evaluate_all("""async cards=>{
      await Promise.all(cards.map(card=>card.querySelector('img').decode()));
      return cards.map(card=>{
        const image=card.querySelector('img'), rect=image.getBoundingClientRect();
        return {id:card.dataset.go,width:rect.width,height:rect.height,href:card.getAttribute('href'),
                natural:[image.naturalWidth,image.naturalHeight]};
      });
    }""")
    for item in items:
        assert item['width']>0 and item['height']>0,item
        if item['id'] in ('physics','museum'):
            assert item['natural']==[432,270] and item['width']<=181,item
    return items


def test(browser,url,width,dpr):
    errors = []
    page = new_page(browser,url,width,errors,dpr)
    page.wait_for_load_state('networkidle')
    items = directory(page)
    # Project Pages has no host-level /favicon.ico. The mark travels with the page.
    assert page.locator('link[rel="icon"]').evaluate("""async link=>{
        const image=new Image(32,32);
        image.src=link.href;
        await image.decode();
        return link.href.startsWith('data:image/svg+xml,') && image.naturalWidth>0;
    }""")
    initial = resources(page)
    count = transferred(initial)
    assert count['gzip']<=896*1024,count
    thumbnails = [r for r in initial if r['url'] in ('city/lab-card.webp','city/museum-card.webp')]
    assert len(thumbnails)==2 and sum(i['encoded'] for i in thumbnails)<=24*1024
    assert not any(r['url'] in ('city/lab.webp','city/museum.webp','city/ribbon.webp') for r in initial)
    assert page.evaluate('live.cls')<.01
    for id,title in [('physics','物理實驗樓'),('museum','博物館')]:
        link=page.locator('.hall-card.'+id)
        if width<600:
            link.tap()
        else:
            link.focus()
            page.keyboard.press('Enter')
        page.wait_for_function("title=>document.querySelector('#location').innerText.includes(title)",arg=title)
        page.locator('#plaza').click()
        page.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
    assert not errors,errors
    print('OK',width,'plaza',count['gzip'],'B, cards',sum(i['encoded'] for i in thumbnails),'B',flush=True)
    page.close()
    # Without JavaScript, the original physics link and museum article remain.
    plain = browser.new_page(java_script_enabled=False,viewport={'width':width,'height':844})
    plain.goto(url)
    assert plain.locator('.hall-card.physics').get_attribute('href')=='quantum.html#experiment'
    assert plain.locator('.hall-card.museum').get_attribute('href')=='#ribbon-guide'
    assert plain.locator('#ribbon-guide img').get_attribute('src')=='city/ribbon.webp'
    assert [item['id'] for item in items]==['physics','museum','sports']
    plain.close()


if __name__=='__main__':
    with server() as base,sync_playwright() as driver:
        chromium=os.getenv('CHROMIUM') or shutil.which('chromium')
        with driver.chromium.launch(headless=True,executable_path=chromium,
                args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']) as b:
            for width,dpr in [(390,2),(320,1),(1280,1)]:
                test(b,base,width,dpr)
