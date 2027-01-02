"""Keep a photo through two full district changes. Use visitor map shortcuts."""
from browser import settle,pose,follow,check_arrival
from crossings import transitions
from campus import press,view
from visit_receipt import test_visit

def check(v):
    p=v.page
    def inspect(tag):
        settle(p)
        d=p.evaluate("""()=>{
          const here=performance.getEntriesByName('island:residency').at(-1).detail;
          return {where:document.querySelector('#location').innerText,block:here.find(x=>x.lod==='near')?.id,
            pixels:document.querySelector('.fc-view img')?.naturalWidth*document.querySelector('.fc-view img')?.naturalHeight||0,
            total:here.reduce((a,b)=>a+b.total,0),camera:here.find(x=>x.id==='field-camera')?.total||0,
            title:document.querySelector('.fc-meta h3')?.textContent,second:!!document.querySelector('.fc-swap:not([hidden])'),
            overflow:document.documentElement.scrollWidth-innerWidth,record:localStorage.getItem('knowledge-island:learned:1')};
        }""")
        v.data['steps'].append(dict(tag=tag,pose=pose(p),**d))
        print(tag,d['where'],d['total'],d['camera'],flush=True)
        assert d['overflow']<2 and not d['record'] and d['total']<=24*1024**2
        v.shot(tag)
        return d
    def change(place,block):
        press(p,'#city-map-toggle')
        press(p,'#city-map-content [data-place-id="'+place+'"]')
        p.wait_for_function("id=>performance.getEntriesByName('island:residency').at(-1).detail.some(x=>x.id===id&&x.lod==='near')",arg=block)
        p.locator('#building-visit').wait_for()
        p.wait_for_function("document.querySelector('#street-load').hidden")
        view(p)
    def take(tag):
        press(p,'#city-map-toggle')
        press(p,'#city-map [data-field-camera]')
        p.locator('.fc-view').wait_for()
        d=inspect(tag)
        assert d['title']==d['where'] and 0<d['camera']<1200000
        assert d['pixels']>0 and 4*(d['pixels']+144)+2*128*1024<=d['camera']
        assert d['total']<24*1024**2-360000
        return d
    def close():
        press(p,'.fc-return');p.locator('.field-camera').wait_for(state='detached')
    v.weight('plaza')
    press(p,'#walk');view(p)
    press(p,'#scene-fullscreen')
    p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
    change('fire-station','fire')
    v.weight('fire')
    fire=take('vehicle')
    press(p,'.fc-view');press(p,'.fc-keep')
    close()
    saved=inspect('keep')['camera']
    assert 0<saved<=128*1024
    v.weight('shutter')
    change('shopping-centre','mall')
    assert inspect('arcade')['camera']==saved
    entry=take('entrance')
    assert entry['second']
    press(p,'.fc-swap')
    assert inspect('older')['title']==fire['title']
    close()
    follow(p);check_arrival(p,'shopping-centre',1)
    assert inspect('atrium')['camera']==saved
    before=pose(p)
    interior=take('roof')
    assert interior['camera']<fire['camera'] and interior['pixels']<fire['pixels']
    press(p,'.fc-view');press(p,'.fc-keep')
    close()
    assert pose(p)==before
    second=inspect('kept')['camera']
    assert 0<second<=128*1024
    v.weight('mall')
    change('fire-station','fire')
    assert inspect('return')['camera']==second
    assert take('another')['second']
    press(p,'.fc-swap')
    press(p,'.fc-clear')
    close()
    assert not inspect('released')['camera']
    v.weight('back')
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
    assert not inspect('plaza').get('block')
    transitions(p.evaluate('crossings'))
    v.peak()

if __name__=='__main__':
    test_visit(check)
