"""Check real steps for the three published illustrated readers and word cards.
See topic_at_site.py for the in-scene drawer after a cold plaza visit.
"""
import argparse
from contextlib import nullcontext
import json
from pathlib import Path
import shutil
from urllib.parse import parse_qs,urljoin,urlsplit

from browser import server,settle,sync_playwright
from campus import press
from topic_guide import Route,TOPIC,query,results,link,scroll,fits

SPEC=json.loads((Path(__file__).resolve().parents[2]/'data/military-technology.json').read_text())
STOPS=SPEC['stops']


def act(v,b):
    b.scroll_into_view_if_needed(timeout=6600)
    settle(v.page)
    if v.touch:b.tap(timeout=5200)
    else:b.focus();b.press('Enter')
    settle(v.page)


def illustration(v,r,root,tag):
    p=v.page
    art=root.locator('main#diagram')
    art.locator('h1').wait_for(timeout=9100)
    assert art.locator('#sources a[href^="https://"]').count()>=2
    assert not art.get_by_text('私用候選',exact=False).count()
    assert root.locator('html').evaluate('e=>e.scrollWidth-e.ownerDocument.defaultView.innerWidth')<=1
    graphic=art.locator('figure svg').first
    graphic.scroll_into_view_if_needed()
    settle(p)
    stats=art.evaluate("""e=>{
      const win=e.ownerDocument.defaultView;
      const graphs=[...e.querySelectorAll('figure svg')];
      const ids=[...e.ownerDocument.querySelectorAll('[id]')].map(n=>n.id);
      const labels=graphs.flatMap(s=>[...s.querySelectorAll('text')].map(t=>{
        const dim=t.getBoundingClientRect(),frame=s.getBoundingClientRect();
        return {label:t.textContent,size:parseFloat(win.getComputedStyle(t).fontSize)*s.getScreenCTM().a,
          clip:Math.max(0,frame.left-dim.left,dim.right-frame.right,frame.top-dim.top,dim.bottom-frame.bottom)}
      }));
      return {heading:e.querySelector('h1').textContent,
        missing:[...e.querySelectorAll('a[href^="#"]')].filter(a=>!e.ownerDocument.getElementById(a.hash.slice(1))).map(a=>a.hash),
        duplicate:ids.length-new Set(ids).size,labels,
        min:Math.min(...labels.map(q=>q.size)),cut:Math.max(...labels.map(q=>q.clip)),
        count:graphs.length,external:[...e.querySelectorAll('#sources a[href^="https:"]')].map(a=>a.href),
        width:win.innerWidth,overflow:e.ownerDocument.documentElement.scrollWidth-win.innerWidth}
    }""")
    v.data.setdefault('figures',{})[tag]=stats
    print(tag,stats['width'],round(stats['min'],2),round(stats['cut'],2),stats['heading'],flush=True)
    assert stats['duplicate']==0 and not stats['missing'] and stats['overflow']<=1
    assert stats['cut']<=1,stats
    v.shot(tag+'-first')
    act(v,graphic)
    popup=root.locator('dialog.pilot-image-dialog[open]')
    popup.wait_for(timeout=3200)
    act(v,popup.get_by_text('放大細節',exact=True))
    act(v,popup.get_by_text('符合視窗',exact=True))
    over=popup.locator('.pilot-image-viewport').evaluate('e=>[e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight]')
    assert max(over)<=1,over
    stats['fit']=over
    if tag.startswith('search'):v.shot(tag+'-fit')
    if v.touch:act(v,popup.get_by_text('關閉放大',exact=True))
    else:p.keyboard.press('Escape')
    popup.wait_for(state='hidden',timeout=3000)
    assert graphic.evaluate('e=>e.ownerDocument.activeElement===e')
    card=r['card']
    mark=art.locator('a[href="#'+card+'"]').last
    if mark.evaluate("e=>!!e.closest('details:not([open])')"):
        act(v,mark.locator('xpath=ancestor::details[1]').locator('summary'))
    act(v,mark)
    target=art.locator('#'+card)
    expect=art.locator('#'+r['figure'])
    target.wait_for(timeout=4500)
    assert target.evaluate('e=>e.ownerDocument.location.hash==="#"+e.id')
    if target.evaluate("e=>e.matches('details')"):assert target.evaluate('e=>e.open')
    jump=target.locator('a[href="#'+r['figure']+'"]')
    jump.scroll_into_view_if_needed()
    if tag.startswith('search'):v.shot(tag+'-term')
    act(v,jump)
    assert expect.evaluate('e=>e.ownerDocument.location.hash==="#"+e.id')
    stats['return']=expect.get_attribute('id')
    questions=art.locator('#observe details')
    assert questions.count()==(2 if card=='card-triage' else 1)
    answers=[]
    for detail in questions.all():
        act(v,detail.locator('summary'))
        assert detail.locator('p').first.is_visible()
        answers.append(detail.locator('p').first.inner_text())
    stats['answers']=answers
    questions.last.scroll_into_view_if_needed()
    v.shot(tag+'-answer')


def standalone(v,base):
    p=v.page
    p.set_default_timeout(11500)
    p.goto(urljoin(base,'articles.html'),wait_until='networkidle')
    checks=v.data['checks']=[]
    for i,row in enumerate(STOPS,1):
        r=row['reading']
        article=r['file'];card=r['card']
        query(p,row['subject'])
        assert results(p)[0]['key']=='article:'+article
        link(p,'[id="found-article-'+article+'"]')
        assert urlsplit(p.url).fragment=='diagram' and urlsplit(p.url).path.endswith('/'+article)
        v.meter('reader-'+str(i))
        illustration(v,r,p,'search-'+str(i))
        press(p,'.article-reading-done')
        assert p.get_by_text('取消讀完標記',exact=True).is_visible()
        press(p,'.article-reading-done')
        back='[data-article-context] a'
        assert '搜尋結果' in p.locator(back).inner_text()
        link(p,back)
        assert p.locator('#q').input_value()==row['subject']
        assert p.evaluate('document.activeElement.id')=='found-article-'+article
        query(p,row['term'])
        assert results(p)[0]['key']=='card:'+card
        press(p,'#found-card-'+card)
        block=p.locator('#inline-card-'+card)
        block.wait_for(timeout=3300)
        fits(p)
        v.shot('card-'+str(i))
        press(p,'[data-close-card="'+card+'"]')
        assert p.evaluate('document.activeElement.id')=='found-card-'+card
        if i==2:press(p,'#types [data-t="card"]')
        press(p,'#found-card-'+card)
        dest=p.url
        link(p,'#inline-card-'+card+' .inline-card-article')
        assert urlsplit(p.url).fragment==r['figure']
        card_ref=p.url
        p.locator('[data-article-context] a',has_text='回到剛才的詞卡').wait_for(timeout=3600)
        link(p,back)
        assert p.locator('#q').input_value()==row['term']
        assert p.url==dest,(p.url,dest)
        assert p.locator('#types [data-t="'+('card' if i==2 else 'all')+'"]').get_attribute('aria-pressed')=='true'
        assert p.evaluate("document.activeElement.dataset.closeCard")==card
        press(p,'[data-close-card="'+card+'"]')
        checks.append(dict(term=row['term'],subject=row['subject'],article=article,cardUrl=dest,fromCard=card_ref))
        if i==2:press(p,'#types [data-t="all"]')
    query(p,'軍事科技')
    link(p,'#found-guide-'+TOPIC)
    for i,row in enumerate(STOPS,1):
        for key in ('diagram',row['reading']['card']):
            route='#'+row['id']+' .reading-links a[href*="#'+key+'"]'
            scroll(p,route)
            fits(p)
            if key=='diagram':v.shot('guide-'+str(i))
            link(p,route)
            assert urlsplit(p.url).fragment==key
            assert row['id']==parse_qs(urlsplit(p.locator('[data-go-site]').get_attribute('href')).query)['place'][0]
            assert p.locator('#'+key).is_visible()
            link(p,'[data-article-context] a')
            assert urlsplit(p.url).fragment==row['id']
    link(p,'[data-back]')
    assert p.locator('#q').input_value()=='軍事科技'
    assert urlsplit(p.url).fragment=='found-guide-'+TOPIC
    print('PASS',v.w,'readers, subjects, cards, guide and return',flush=True)


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--url')
    parser.add_argument('--source')
    parser.add_argument('--out',type=Path,required=True)
    parser.add_argument('--width',type=int,nargs='+',default=[390,1280,320])
    args=parser.parse_args()
    flags=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']
    with (nullcontext(args.url) if args.url else server()) as base,sync_playwright() as pw, \
            pw.chromium.launch(executable_path=shutil.which('chromium'),args=flags) as b:
        for width in args.width:
            v=Route(b,width,args)
            try:
                standalone(v,base)
                assert not v.data['errors'],v.data['errors']
            except Exception:
                v.shot('failure')
                raise
            finally:
                (v.dest/'audit.json').write_text(json.dumps(v.data,ensure_ascii=False,indent=2))
                v.page.context.close()

if __name__=='__main__':main()
