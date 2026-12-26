"""Touch/keyboard visits into both educational buildings. Run from the desired snapshot."""
import os,subprocess,gzip
import browser
from browser import settle,pose,GUIDE,USE,act,check_arrival,visible_controls
from campus import press,DEVICES,title,close
from visit_receipt import test_visit
from window_route import enter,capture,start
from math import hypot
from urllib.parse import urlsplit

# The sparse test checkout does not include the site's illustration folder.
# Read the matching existing SVG blob, without modifying the game or the diagram.
orig = browser.LocalPages.do_GET
def get(self):
    name = 'assets/card-diagrams/bioelectrical-impedance.svg'
    if urlsplit(self.path).path==browser.PREFIX+name and not (browser.ROOT/name).exists():
        raw=subprocess.check_output(['git','-C',os.environ.get('EXHIBIT_REPO',str(browser.ROOT)),'cat-file','blob','a7a77c09be58b5f1b3fba5ce74c56f03254c8877'])
        encoded=gzip.compress(raw,compresslevel=6,mtime=0)
        self.send_response(200)
        self.send_header('Content-Type','image/svg+xml')
        self.send_header('Content-Encoding','gzip')
        self.send_header('Content-Length',len(encoded))
        self.end_headers()
        self.wfile.write(encoded)
    else:orig(self)
browser.LocalPages.do_GET=get

def look(v):
    p=v.page
    # A short upward camera drag through the viewer.
    r=p.locator('#world').bounding_box()
    x=r['x']+.54*r['width'];y=r['y']+.59*r['height']
    old=pose(p)
    if v.touch:
        c=p.context.new_cdp_session(p)
        def touch(event,u):
            c.send('Input.dispatchTouchEvent',dict(type='touch'+event,touchPoints=[] if u is None else [dict(x=x,y=u)]))
        touch('Start',y)
        for j in range(1,7):touch('Move',y-12*j)
        touch('End',None);c.detach()
    else:
        p.mouse.move(x,y);p.mouse.down();p.mouse.move(x,y-78,steps=5);p.mouse.up()
    settle(p)
    q=pose(p)
    assert (old['x'],old['z'])==(q['x'],q['z'])
    assert q['pitch']>old['pitch']+.12
    print('pitch',old['pitch'],q['pitch'])
def check(v):
    p=v.page
    school='29-school' in v.dest.parts
    name='school' if school else 'library'
    v.weight('plaza')
    print(v.data['errors'])
    assert not v.data['errors']
    start(p)
    enter(p,name,name)
    origin=pose(p)
    capture(v,'01-entrance')
    v.weight('premises')
    look(v)
    capture(v,'02-porch')
    for i,key in enumerate(DEVICES[1 if school else 2],1):
        prev=p.locator(GUIDE).inner_text()
        act(p,'f')
        p.wait_for_function("""label=>{const b=document.querySelector('#building-visit');return !b.hidden&&![label,'停下來'].includes(b.innerText)}""",arg=prev,timeout=160000)
        assert p.locator(GUIDE).inner_text()!='靠近走道再試'
        settle(p)
        check_arrival(p,name,i)
        r=capture(v,'03-stop-'+str(i))
        assert r['near']==[name]
        if not key:continue
        assert r['control']==key,(r,key)
        before=pose(p)
        act(p,'e')
        settle(p)
        if key=='studyC03':
            title(p)
            p.wait_for_load_state('networkidle')
            v.shot('04-'+key)
            v.data['steps'].append(dict(tag='04-'+key,pose=pose(p),where=r['where'],control=key,text=p.locator('#exhibit-title').inner_text(),next=r['next']))
            close(p)
        else:
            new=capture(v,'04-'+key)
            assert new['text']!=r['text']
        assert pose(p)==before
        if key in ('libraryShade','airFlow'):
            press(p,'#city-place-toggle');press(p,'#building-view')
            settle(p)
            assert p.locator('#building-roof').inner_text()=='揭開屋頂'
            capture(v,'05-whole')
            press(p,'#building-roof')
            settle(p)
            assert p.locator('#building-roof').inner_text()=='蓋回屋頂'
            capture(v,'06-open')
            press(p,'#building-resume')
            settle(p)
            assert before==pose(p) and r['next']==p.locator(GUIDE).inner_text()
            look(v)
            capture(v,'07-header')
    end=pose(p)
    assert hypot(end['x']-origin['x'],end['z']-origin['z'])<.001
    v.weight('walk')
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
    v.weight('return')
    v.peak()
    assert p.evaluate("performance.getEntriesByType('navigation').length===1&&!assets.overlap")
if __name__=='__main__':test_visit(check)
