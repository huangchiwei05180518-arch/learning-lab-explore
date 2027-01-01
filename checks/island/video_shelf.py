"""Walk the lab's four live/listed entries with real keys or taps. No route interception."""
from browser import pose,settle,plaza
from campus import press,view
from visit_receipt import test_visit
from window_route import start

SKY='star-twinkle'
FIREWORKS='firework-colors'
FIELD='stinger'
TYPES='missile-types'
LINKS={SKY:'https://youtu.be/sws-fP47ewk',FIREWORKS:'https://youtu.be/KRs9ITts_fM'}
SHELF='#island-shorts'

def check(v):
    p=v.page;g=p.locator
    p.set_default_timeout(25000)
    network=[]
    p.on('request',lambda q:network.append(q.url))
    first=v.weight('plaza')
    assert not any('island-videos' in row['url'] or 'shorts/' in row['url'] for row in first)
    assert p.evaluate("typeof labContentCatalog.loadVideos==='function'")
    if v.w==320:view(p)
    else:start(p)
    before=v.data['before']=pose(p)
    press(p,'#city-map-toggle')
    v.weight('map')
    def fit(selector):
        b=g(selector).evaluate("""e=>{
           const r=e.getBoundingClientRect(),d=e.closest('dialog'),shell=d?.getBoundingClientRect();
           return {label:e.innerText,href:e.getAttribute('href'),rel:e.rel,target:e.target,
           frame:[r.x,r.y,r.width,r.height],hit:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),
           edge:r.left>=-.5&&r.top>=-.5&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5,
           scroll:e.scrollWidth-e.clientWidth,dialog:d?d.scrollWidth-d.clientWidth:0}
        }""")
        assert b['hit'] and b['edge'] and b['scroll']<2 and b['dialog']<2 and min(b['frame'][2:])>=43,(selector,b)
        v.data.setdefault('controls',{})[selector]=b
        return b
    fit(SHELF);v.shot('map')
    def listing():
        g('.vs-grid').wait_for()
        p.wait_for_function("""()=>[...document.querySelectorAll('.vs-pick img')].slice(0,4)
          .every(i=>i.complete&&i.naturalWidth>0)""")
        settle(p)
    press(p,SHELF);listing();v.weight('shelf');v.shot('list')
    records=v.data['rows']=p.evaluate("""async()=>{
      const rows=await labContentCatalog.loadVideos();
      return {ids:rows.map(x=>x.id),linked:rows===labContentCatalog.videos,
        formats:Object.values(labContentCatalog.videoFormats),series:Object.keys(labContentCatalog.videoSeries),
        names:[...document.querySelectorAll('.vs-pick')].map(b=>b.querySelector('strong').textContent),
        same:rows.every((r,i)=>r.title===document.querySelectorAll('.vs-pick strong')[i].textContent)} }""")
    assert records['linked'] and records['same'] and len(records['ids'])==g('.vs-pick').count()
    assert set(records['ids'])>={SKY,FIREWORKS,FIELD,TYPES} and len(records['series'])==6
    assert records['formats']==['橫中','橫英','直英']
    def pick(key):
        choice='[data-short="'+key+'"]'
        g(choice).scroll_into_view_if_needed()
        fit(choice);press(p,choice);g('.vs-back').wait_for();settle(p)
        fit('#close-exhibit');fit('.vs-back')
        result=dict(title=g('.vs-title h3').inner_text(),body=g('.shorts').inner_text(),
                    jump=g('.vs-go').count(),urls=g('.vs-links a').evaluate_all('ls=>ls.map(a=>a.href)'))
        assert result['title']==records['names'][records['ids'].index(key)]
        assert result['jump']==int(key in (SKY,FIELD)) and result['urls']==([LINKS[key]] if key in LINKS else []),result
        if result['urls']:
            a=fit('.vs-links a')
            assert a['target']=='_blank' and 'noopener' in a['rel'] and 'noreferrer' in a['rel']
        if result['jump']:fit('.vs-go')
        v.data.setdefault('details',{})[key]=result
        assert g('.shorts video').count()==0
        v.shot(key)
        print(v.w,key,result['title'],result['urls'],flush=True)
    for key in (FIREWORKS,TYPES,FIELD,SKY):
        pick(key)
        if key==TYPES:
            assert '位置待定' in g('.shorts').inner_text()
            for variant,expected in [('en-wide','41.3'),('en-tall','退修'),('zh-Hant-wide','33.8')]:
                ctrl='[data-edition="'+variant+'"]'
                fit(ctrl);press(p,ctrl)
                assert g(ctrl).get_attribute('aria-pressed')=='true'
                assert expected in g('.vs-caption').inner_text()
                assert not g('.vs-links a,.vs-links button').count()
                v.shot(variant)
        elif key==FIREWORKS:
            assert '地點待定' in g('.shorts').inner_text()
        else:
            if key==SKY:
                assert not any(u.endswith('.vtt') for u in network)
            press(p,'.vs-panel summary')
            g('.vs-panel li').first.wait_for();settle(p)
            assert g('.vs-panel li').count()==9 and not g('video').count()
            v.data['details'][key]['cues']=g('.vs-panel li').all_inner_texts()
            v.shot(key+'-cues')
            press(p,'.vs-panel summary')
        press(p,'.vs-back');listing()
    v.weight('details')
    press(p,'#close-exhibit');g('#exhibit').wait_for(state='hidden');settle(p)
    assert pose(p)==before and g('#city-map').is_visible()
    v.shot('restore')
    for key,place,marker in [(SKY,'observatory','#tw-card'),(FIELD,'camp-visitor','#field-card')]:
        press(p,SHELF);listing();pick(key);press(p,'.vs-go')
        g(marker).wait_for();p.wait_for_function("document.querySelector('#street-load').hidden")
        settle(p);v.weight(place)
        assert 'place='+place in p.url,p.url
        fit(marker)
        if key==SKY:
            link=fit('#tw-youtube')
            assert link['href']==LINKS[SKY]==v.data['details'][key]['urls'][0]
            assert g(marker).get_attribute('title')==v.data['details'][key]['title']
            assert g(marker).get_attribute('data-video')==key
        v.shot('at-'+place)
        press(p,'[aria-label="關閉觀察選單"]')
        if key==SKY:press(p,'#city-map-toggle')
    plaza(p);v.weight('return');v.shot('home')
    v.data['network']=network
    assert not any('.mp4' in url or 'youtube.' in url or 'youtu.be/' in url or 'ytimg.' in url for url in network)
    assert not g('video').count() and p.evaluate("performance.getEntriesByType('navigation').length===1")
    v.peak()

if __name__=='__main__':test_visit(check,phones={390:844,320:568,800:360,844:390})
