"""Use public links and search controls. --trip continues into the three live tasks."""
import argparse
from contextlib import nullcontext
import json
from pathlib import Path
import shutil
from urllib.parse import urljoin,urlsplit,parse_qs

from browser import PROBE,server,settle,sync_playwright
from campus import press,view
from crossings import INSTRUMENT
from field_walk import at
from topic_walk import STOPS,TASKS,compact
from visit_receipt import Visit
from window_route import capture

TOPIC='military-technology'
NAMES=['軍營展示區','航空交通區','教學醫院']
GUIDE='guide:'+TOPIC
SCENES=['scene:'+place for place in STOPS]
PAPERS=['article:'+slug+'.html' for slug in ('contact-area-pressure','helicopter-hover','medical-triage')]
TERMS=['card:'+slug for slug in ('wordcard-track','rotor','card-triage')]
TOPIC_ROWS=[GUIDE,*SCENES,*PAPERS,*TERMS]
HEIGHT={320:568,390:844,844:390}
QUERIES=['軍事科技','坦克履帶','履帶','直升機停空','旋翼','戰地醫學','檢傷',
         '軍營','機場','教學醫院','軍營展示區','航空交通區','醫院','戰車履帶','直升機懸停','檢傷分類']


def link(p,selector):
    href=p.locator(selector).evaluate('a=>a.pathname')
    press(p,selector)
    p.wait_for_url(lambda u: urlsplit(u).path==href,wait_until='domcontentloaded')
    p.wait_for_load_state('networkidle')
    settle(p)


def scroll(p,selector,block='center'):
    p.locator(selector).evaluate(" (e,block)=>e.scrollIntoView({block,behavior:'instant'})",block)
    settle(p)


def query(p,label):
    q=p.locator('#q')
    if p.evaluate('navigator.maxTouchPoints>0'):
        q.tap()
    else:
        q.click()
    q.press('Control+a')
    q.press('Backspace')
    p.keyboard.insert_text(label)
    q.press('Enter')
    p.wait_for_function('s=>document.querySelector("#count").textContent.includes(s)',arg=label)
    settle(p)


def results(p):
    return p.locator('#items li[data-key]').evaluate_all("""items=>items.map(li=>{
        const a=li.querySelector('[id^=found-]');
        return {key:li.dataset.key,label:a?.innerText,href:a?.href};
    })""")


def fits(p):
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')


def hub(v,base):
    p=v.page
    journal=v.data['search']={}
    p.goto(urljoin(base,'articles.html'),wait_until='networkidle')
    p.locator('#items li').first.wait_for()
    v.meter('search')
    assert p.locator('#topic option[value="'+TOPIC+'"]').inner_text()=='軍事科技'
    for i,label in enumerate(QUERIES+['電子雙縫']):
        query(p,label)
        scroll(p,'#count')
        fits(p)
        found=results(p)
        journal[label]=dict(url=p.url,count=p.locator('#count').inner_text(),items=found)
        keys=[item['key'] for item in found]
        print(v.w,label,keys[:5],flush=True)
        if i<=9 or i==len(QUERIES):v.shot('query-'+str(i))
        if i==0:
            assert keys[0]==GUIDE and sorted(keys)==sorted(TOPIC_ROWS),keys
        elif i<=len(QUERIES)-1:
            at=(i-1)//2 if i<7 else (i-7)%3
            assert SCENES[at] in keys and keys.count(SCENES[at])==1
            if i<7:
                assert keys[0]==(PAPERS if i%2 else TERMS)[at],keys
                assert set((PAPERS[at],TERMS[at])).issubset(keys),keys
            record=found[keys.index(SCENES[at])]
            assert NAMES[at] in record['label']
            params=parse_qs(urlsplit(record['href']).query)
            assert params['place']==[STOPS[at]] and params['guide']==[TOPIC]
        else:
            assert len(keys)>=5 and not set(keys).intersection(SCENES)
    p.goto(urljoin(base,'index.html'),wait_until='networkidle')
    shortcut='a[href="articles.html?topic='+TOPIC+'"]'
    scroll(p,shortcut)
    v.shot('home')
    link(p,shortcut)
    assert p.locator('#topic').input_value()==TOPIC
    scroll(p,'#heading','start')
    fits(p)
    v.shot('topic')
    for kind,expected in [('scene',SCENES),('guide',[GUIDE]),('article',PAPERS),('card',TERMS),
                          ('experiment',[]),('all',TOPIC_ROWS)]:
        press(p,'#types [data-t="'+kind+'"]')
        settle(p)
        keys=[r['key'] for r in results(p)]
        v.data.setdefault('types',{})[kind]=keys
        assert sorted(keys)==sorted(expected),(kind,keys)
    link(p,'#found-guide-'+TOPIC)
    assert len(p.locator('.station').all())==3
    link(p,'[data-back]')
    assert p.locator('#topic').input_value()==TOPIC and urlsplit(p.url).fragment=='found-guide-'+TOPIC
    p.goto(urljoin(base,'explore.html'),wait_until='networkidle')
    scroll(p,'#guide-'+TOPIC)
    fits(p)
    v.shot('explore')
    link(p,'#guide-'+TOPIC)
    fits(p)
    v.meter('guide')
    assert '尚未上架' not in p.locator('main').inner_text()
    assert p.locator('.reading-links a').count()==6
    assert p.locator('.station img').evaluate_all('images=>images.every(el=>el.naturalWidth>0)')
    v.shot('guide')
    for i,id in enumerate(STOPS):
        station='#'+id+' .station'
        scroll(p,station)
        assert NAMES[i] in p.locator(station).inner_text()
        assert p.locator(station).get_attribute('href')=='knowledge-city.html?place='+id+'&guide='+TOPIC
        if v.touch:v.shot(id)
    p.goto(urljoin(base,TOPIC+'.html?searchReturn=https://invalid.test/articles.html'))
    assert p.locator('[data-back]').get_attribute('href')=='articles.html?topic='+TOPIC
    assert all('returnTo' not in r for r in p.locator('.station').evaluate_all('a=>a.map(el=>el.href)'))

def trip(v,base):
    p=v.page
    if v.w==1280:
        p.goto(urljoin(base,'explore.html'))
        link(p,'#guide-'+TOPIC)
        link(p,'#camp-visitor .station')
    else:
        p.goto(urljoin(base,'articles.html'),wait_until='networkidle')
        query(p,'軍事科技' if v.w==320 else '坦克履帶')
        if v.w==320:
            link(p,'#found-guide-'+TOPIC)
            link(p,'#camp-visitor .station')
        else:
            link(p,'#found-scene-camp-visitor')
    p.locator('#building-use[data-equipment=studyField]').wait_for(timeout=97000)
    at(p)
    world=p.locator('#world').element_handle()
    v.data['source']=p.locator('#island-version').get_attribute('href')
    if v.source:assert v.data['source'].endswith(v.source)
    v.meter('direct')
    def landed(i):
        label=str(i+1)+' / 3'
        p.locator('#topic-lead').filter(has_text=label).wait_for()
        at(p)
        assert NAMES[i] in p.locator('#topic-lead strong').inner_text()
        assert p.locator('.first-route').first.is_hidden()
        assert world.evaluate('e=>e===document.querySelector("#world")')
        q=parse_qs(urlsplit(p.url).query)
        assert q['place']==[STOPS[i]] and q['guide']==[TOPIC]
        assert ('returnTo' in q)==v.touch
        fits(p)
    for i,(place,task) in enumerate(zip(STOPS,TASKS)):
        landed(i)
        v.shot('enter-'+place)
        if i==0:
            scroll(p,'#topic-lead','start')
            v.shot('directions')
            view(p)
            # Short, inline phones put the upper HUD closest to the theatre
            # board. Cover that view as well as immersive touch/keyboard.
            if v.w!=320:
                press(p,'#scene-fullscreen')
                p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
        capture(v,place)
        task(v)
        v.meter(place)
        press(p,'#city-map-toggle')
        p.locator('.topic-stops').wait_for()
        settle(p)
        assert NAMES[i] in p.locator('.topic-stops').inner_text()
        fits(p)
        buttons=p.locator('.topic-stops :is(a,button)').evaluate_all("""links=>links.map(el=>{
          const {x,y,width:w,height:h}=el.getBoundingClientRect();
          return {name:el.innerText,x,y,w,h,inside:y>=0 && x>=0 && x+w<=innerWidth+1 &&
            y+h<=innerHeight+1 && el.contains(document.elementFromPoint(x+w/2,y+h/2))};
        })""")
        v.data.setdefault('maps',[]).append(buttons)
        v.shot('map-'+str(i+1))
        assert all(b['inside'] for b in buttons),buttons
        if i+1<len(STOPS):
            assert NAMES[i+1] in p.locator('.topic-stops button').inner_text()
            press(p,'.topic-stops button')
            p.locator('#city-map').wait_for(state='hidden')
        else:
            assert not p.locator('.topic-stops button').count()
    if v.w==1280:
        press(p,'#city-map-toggle')
        p.go_back()
        landed(1)
        capture(v,'back')
        p.go_forward()
        landed(2)
        capture(v,'forward')
        press(p,'#plaza')
        at(p)
        assert not p.locator('#topic-lead,.topic-stops').count()
        assert 'guide=' not in p.url
        assert capture(v,'plaza')['near']==[]
        p.go_back()
        landed(2)
        press(p,'#city-map-toggle')
        p.locator('.topic-stops').wait_for()
    v.peak()
    if v.w==320:
        link(p,'.topic-stops a:last-of-type')
    else:
        link(p,'.topic-stops a:first-of-type')
        assert urlsplit(p.url).fragment=='hospital'
        v.shot('guide-return')
        link(p,'[data-back]')
    if v.touch:
        assert p.locator('#q').input_value()==('軍事科技' if v.w==320 else '坦克履帶')
        assert urlsplit(p.url).fragment==('found-guide-'+TOPIC if v.w==320 else 'found-scene-camp-visitor')
    else:
        assert p.locator('#topic').input_value()==TOPIC
    v.data['return']=p.url
    v.shot('returned')


def fallback(b,base,w,out):
    opts=dict(viewport={'width':w,'height':HEIGHT.get(w,900)},locale='zh-TW',is_mobile=True,has_touch=True)
    print(w,'static directory',flush=True)
    p=b.new_page(**opts,java_script_enabled=False)
    p.goto(urljoin(base,'articles.html'),wait_until='networkidle')
    details=p.locator('details').filter(has_text='軍事科技（10）')
    details.locator('summary').tap()
    assert details.locator('a').count()==10
    details.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
    p.screenshot(path=out/'fallback.jpg',scale='css',quality=86)
    details.locator('a[href="'+TOPIC+'.html"]').tap()
    p.wait_for_url('**/'+TOPIC+'.html',wait_until='domcontentloaded')
    assert p.locator('a.station').count()==3
    p.context.close()
    print(w,'blocked cover',flush=True)
    p=b.new_page(**opts)
    p.route('**/military-technology/gate.webp',lambda r:r.abort())
    p.goto(urljoin(base,'articles.html?q=坦克履帶'),wait_until='networkidle')
    scroll(p,'#found-scene-camp-visitor')
    p.locator('.preview-unavailable').wait_for()
    assert p.locator('#found-scene-camp-visitor').is_visible()
    p.screenshot(path=out/'cover-blocked.jpg',scale='css',quality=86)
    p.context.close()


class Route(Visit):
    def __init__(self,b,w,args):
        self.w=w
        self.dest=args.out/str(w)
        self.dest.mkdir(exist_ok=True,parents=True)
        self.touch=w in HEIGHT
        errors=[]
        self.page=p=b.new_page(viewport=dict(width=w,height=HEIGHT.get(w,900)),locale='zh-TW',
            has_touch=self.touch,is_mobile=self.touch,device_scale_factor=2 if self.touch else 1)
        p.set_default_timeout(62000)
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('response',lambda r:errors.append(f'{r.status} {r.url}') if r.status>=400 else None)
        p.add_init_script(PROBE+INSTRUMENT)
        self.source=args.source
        self.data=dict(width=w,height=p.viewport_size['height'],physical=False,touch=self.touch,
            browser=b.version,steps=[],traffic=[],errors=errors)
        compact(self)

    def meter(self,tag):
        p=self.page
        p.wait_for_load_state('networkidle')
        sizes=p.evaluate("""()=>[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')]
          .filter(e=>e.name.startsWith(location.origin+'/')&&e.transferSize)
          .map(e=>({url:e.name,encoded:e.encodedBodySize,decoded:e.decodedBodySize}))""")
        self.data['traffic'].append(dict(phase=tag,files=sizes,encoded=sum(r['encoded'] for r in sizes)))


def check(b,base,w,args):
    v=Route(b,w,args)
    try:
        if args.trip:
            trip(v,base)
        else:
            hub(v,base)
            if w==390:
                fallback(b,base,w,v.dest)
        assert not v.data['errors'],v.data['errors']
        v.data['passed']=True
    except Exception:
        v.shot('failure')
        raise
    finally:
        (v.dest/'audit.json').write_text(json.dumps(v.data,ensure_ascii=False,indent=2))
        v.page.context.close()


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--url')
    parser.add_argument('--source')
    parser.add_argument('--out',type=Path,required=True)
    parser.add_argument('--width',type=int,nargs='+',default=[390,1280,320])
    parser.add_argument('--trip',action='store_true')
    args=parser.parse_args()
    flags=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']
    with (nullcontext(args.url) if args.url else server()) as base,sync_playwright() as pw, \
            pw.chromium.launch(executable_path=shutil.which('chromium'),args=flags) as b:
        for width in args.width:
            check(b,base,width,args)


if __name__=='__main__':
    main()
