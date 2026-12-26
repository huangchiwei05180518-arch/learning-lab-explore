"""Walk the existing public stops without seeding a ride or a destination."""
from visit_receipt import test_visit
from browser import GUIDE,act,settle,pose
from shuttle import wait_area,viewpoint
from campus import view,press
import os

def check(v):
    p=v.page
    p.set_default_timeout(42000)
    def tap(s):press(p,s)
    def snap(tag):
        settle(p)
        info=p.evaluate("""()=>{
          const q=s=>document.querySelector(s), get=s=>q(s)?.innerText||'';
          const d=q('#exhibit'), live=q('#rail-live'), row=q('.cast-go');
          const clip=(r,top,end)=>Math.max(top-r.top,r.bottom-end);
          const active=d.open;
          const bound=active?d.getBoundingClientRect():q('#viewer').getBoundingClientRect();
          const read=active?row.getBoundingClientRect():live.getBoundingClientRect();
          const conflicts=[];
          if(!active&&q('#ride-strip time'))for(const key of ['#rail-action','#rail-direction','#shuttle-view','#fullscreen','#plaza','.pad']){
            const el=q(key);if(!el?.getClientRects().length)continue;
            const b=el.getBoundingClientRect();
            if(Math.min(read.bottom,b.bottom)>Math.max(read.top,b.top)+1&&Math.min(read.right,b.right)>Math.max(read.left,b.left)+1)conflicts.push(key)
          }
          const top=active?d.querySelector('.dialog-head').getBoundingClientRect().bottom:bound.top;
          const small=active?[...d.querySelectorAll('button')].filter(e=>e.getClientRects().length&&Math.min(e.offsetWidth,e.offsetHeight)<44).map(e=>e.innerText):[];
          return {title:get('#location'),text:active?get('.traffic-news'):get('#rail-live'),action:get('#rail-action'),
            clock:get('#ride-strip time'),conflicts,small,clipped:clip(read,top,Math.min(bound.bottom,innerHeight)),
            overflow:Math.max(document.documentElement.scrollWidth-innerWidth,active?d.scrollWidth-d.clientWidth:live.scrollWidth-live.clientWidth)};
        }""")
        v.data['steps'].append(dict(tag=tag,**info))
        print(v.w,tag,info['title'],info['clock'],info['clipped'],info['conflicts'],info['small'],flush=True)
        v.shot(tag)
        assert not info['conflicts'] and not info['small'] and max(info['overflow'],info['clipped'])<=1,info
        assert 'undefined' not in info['text'] and 'NaN' not in info['text']
        return info
    def select(line,night=False):
        tap('#city-map-toggle')
        p.locator('#city-map [data-broadcast]').wait_for()
        v.shot('map-'+line)
        tap('#city-map [data-broadcast]')
        p.locator('.cast-go').wait_for()
        for key in (['rail','metro',line] if line=='bus' else [line]):
            tap('[data-service="'+key+'"]')
            assert p.locator('[data-service="'+key+'"]').get_attribute('aria-pressed')=='true'
        if night:
            assert '地面日景' in snap('day')['text']
            tap('.cast-light button')
            assert '地面夜景' in p.locator('.cast-go').inner_text()
        snap(line+'-start')
        v.weight(line+'-card')
        tap('.cast-go')
        p.locator('#exhibit').wait_for(state='hidden')
        assert p.locator('#city-map').is_hidden()
        wait_area(p,{'bus':'shuttle','rail':'rail','metro':'metro'}[line])
        view(p)
        v.weight(line+'-entry')
    def ride(line):
        ride='#rail-action'
        p.locator(ride).wait_for()
        if p.locator(ride).inner_text()=='候車':
            tap(ride)
            p.wait_for_function("document.querySelector('#rail-action').innerText==='上車'")
        tap(ride)
        if line!='bus':
            p.wait_for_function("document.querySelector('#rail-action').innerText==='發車'")
            snap(line+'-seat')
            if line=='rail':
                before=p.locator('#rail-copy').inner_text()
                tap('#rail-direction')
                assert p.locator('#rail-copy').inner_text()!=before
            tap(ride)
        p.wait_for_function("document.querySelector('#ride-strip')?.innerText.includes('第2幕')")
        p.wait_for_function("document.querySelector('#ride-strip time')?.innerText!=='00:00'")
        step=snap(line+'-ride')
        if line=='bus':
            assert '日景' not in step['text']
            viewpoint(p)
            p.wait_for_function("document.querySelector('#rail-copy').innerText.includes('乘車視角')")
            interior=snap('window')
            assert '車窗' in interior['text'] and interior['clock']>=step['clock']
        p.wait_for_function("document.querySelector('#rail-action').innerText==='下車'",timeout=65000)
        arrival=snap(line+'-arrived')
        assert '第3幕' in arrival['text'] and arrival['clock']>=step['clock']
        assert arrival['clock']==p.locator('#ride-strip time').inner_text()
        tap(ride)
        p.locator('#ride-strip').wait_for(state='hidden')
        view(p)
        v.shot(line+'-alighted')
        v.weight(line+'-trip')
    def bus():
        select('bus',True)
        p.locator('#rail-action').wait_for()
        assert '搭接駁車' in p.locator('#rail-action').inner_text()
        assert '往中央廣場'==p.locator('#rail-action').get_attribute('data-to')
        here=pose(p)
        tap('#city-place-toggle')
        tap('#city-place-controls [data-broadcast]')
        p.locator('.cast-go').wait_for()
        st=snap('stop')
        assert '車站前' in st['text'] and '下一站是中央廣場' in st['text'] and '原地' in st['text']
        tap('.cast-go')
        view(p)
        assert here==pose(p)
        ride('bus')
        assert '中央廣場' in p.locator('#location').inner_text()
        if v.touch:
            boxes=p.evaluate("""()=>{
              const rect=e=>e.getBoundingClientRect();
              const [a,b]=['#rail-direction','#rail-action'].map(k=>rect(document.querySelector(k)));
              const other=[...document.querySelectorAll('#building-visit,.pad button')].map(rect);
              return {row:Math.abs(a.top-b.top),height:Math.min(a.height,b.height),
                hit:[a,b].some(r=>other.some(t=>Math.min(r.bottom,t.bottom)>Math.max(r.top,t.top)
                  &&Math.min(r.right,t.right)>Math.max(r.left,t.left))),
                overflow:[...document.querySelectorAll('#rail-direction,#rail-action')].some(e=>e.scrollWidth>e.clientWidth+1)}
            }""")
            v.data['busControls']=boxes
            assert boxes['row']<1 and boxes['height']>=44 and not boxes['hit'] and not boxes['overflow'],boxes
        tap('#city-map-toggle')
        tap('#city-map [data-broadcast]')
        p.locator('.cast-go').wait_for()
        assert '你在中央廣場' in snap('new-stop')['text']
        assert '車站前 → 中央廣場' in p.locator('.cast-log').inner_text()
        tap('.cast-light button')
        tap('.cast-stop')
        assert p.locator('.cast-stop').is_hidden()
        tap('#close-exhibit')
        tap('#city-map-close')
    def walk():
        label=p.locator(GUIDE).inner_text()
        act(p,'f')
        p.wait_for_function("""label=>{
          const b=document.querySelector('#building-visit');
          return !b.hidden&&![label,'停下來'].includes(b.innerText);
        }""",arg=label,timeout=115000)
        view(p)
        print(v.w,label,p.locator('#location').inner_text(),flush=True)
    def train():
        select('rail')
        for _ in range(6):walk()
        v.weight('hall')
        ride('rail')
    def metro():
        from metro import along
        select('metro')
        along(p,'x',17.85)
        assert -3.1<pose(p)['elevation']<-1.7
        v.shot('stairs')
        along(p,'x',25.52)
        assert abs(pose(p)['elevation']+4.32)<.001
        v.shot('B1')
        ride('metro')
    first=v.weight('plaza')
    assert not any('transit-board' in e['url'] for e in first)
    for line in os.getenv('LINES','bus').split(','):
        {'bus':bus,'rail':train,'metro':metro}[line]()
        tap('#plaza')
        p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
        view(p)
        v.weight(line+'-home')
    requests=[f for r in v.data['traffic'] for f in r['files'] if 'transit-board' in f['url'] and f['encoded']]
    assert len(requests)==1
    assert p.evaluate('performance.getEntriesByType("navigation").length===1')
    v.peak()

if __name__=='__main__':test_visit(check)
