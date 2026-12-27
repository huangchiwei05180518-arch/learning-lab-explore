"""Touch/keyboard visits into both educational buildings. Run from the desired snapshot."""
import os,subprocess,gzip
import browser
from browser import settle,pose,GUIDE,act,check_arrival
from crossings import transitions
from campus import press,DEVICES,title,close
from visit_receipt import test_visit
from moving_camera import motion
from window_route import enter,capture,start
from math import hypot
from urllib.parse import urlsplit

# Use this snapshot's own illustration. Only a deliberately sparse checkout
# may serve that single tracked file from the local index on localhost.
ILLUSTRATION='assets/card-diagrams/bioelectrical-impedance.svg'
def sparse_illustration(root):
    if (root/ILLUSTRATION).exists() or not (root/'.git').exists():
        return None
    git=['git','-C',str(root)]
    tag=subprocess.check_output([*git,'ls-files','-t','--',ILLUSTRATION],text=True).rstrip()
    if tag!='S '+ILLUSTRATION:
        return None
    return subprocess.check_output([*git,'cat-file','blob',':'+ILLUSTRATION])

class LearningPages(browser.LocalPages):
    def do_GET(self):
        if urlsplit(self.path).path==browser.PREFIX+ILLUSTRATION:
            raw=sparse_illustration(browser.ROOT)
            if raw is not None:
                encoded=gzip.compress(raw,compresslevel=6,mtime=0)
                self.send_response(200)
                self.send_header('Content-Type','image/svg+xml')
                self.send_header('Content-Encoding','gzip')
                self.send_header('Content-Length',len(encoded))
                self.end_headers()
                self.wfile.write(encoded)
                return
        super().do_GET()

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
    p.set_default_timeout(95000)
    name=os.getenv('LEARNING_STOP') or ('school' if '29-school' in v.dest.parts else 'library')
    assert name in ('school','library'),name
    school=name=='school'
    v.weight('plaza')
    v.data['stop']=name
    assert not v.data['errors']
    start(p)
    enter(p,name,name)
    origin=pose(p)
    capture(v,'01-entrance')
    v.weight('premises')
    look(v)
    capture(v,'02-porch')
    p.evaluate('islandMotion.watch()')
    for i,key in enumerate(DEVICES[1 if school else 2],1):
        prev=p.locator(GUIDE).inner_text()
        def advance():
            act(p,'f')
            p.wait_for_function("""label=>{const b=document.querySelector('#building-visit');return !b.hidden&&![label,'停下來'].includes(b.innerText)}""",arg=prev,timeout=160000)
        motion(v,f'{name}-{i:02}',advance)
        assert p.locator(GUIDE).inner_text()!='靠近走道再試'
        settle(p)
        check_arrival(p,name,i)
        r=capture(v,'03-stop-'+str(i))
        assert r['near']==[name]
        if i==1:v.weight('interior')
        if not key:continue
        assert r['control']==key,(r,key)
        before=pose(p)
        act(p,'e')
        settle(p)
        if key=='studyC03':
            title(p)
            p.wait_for_load_state('networkidle')
            picture=p.locator('#exhibit img[src*="bioelectrical-impedance.svg"]')
            picture.wait_for(state='attached')
            assert picture.evaluate('img=>img.complete && img.naturalWidth>0')
            v.data['cardImage']=picture.evaluate('img=>img.currentSrc')
            v.shot('04-'+key)
            v.data['steps'].append(dict(tag='04-'+key,pose=pose(p),where=r['where'],control=key,text=p.locator('#exhibit-title').inner_text(),next=r['next']))
            close(p)
            v.weight('C03')
        else:
            new=capture(v,'04-'+key)
            assert new['text']!=r['text']
            if key=='scanLoan':
                assert new['control']=='studyC03'
                act(p,'e')
                title(p)
                v.shot('04-read-loan')
                close(p)
                assert p.locator(browser.USE).inner_text()=='讀借來的 C03'
            if key=='bookReturn':
                assert new['control']=='sortBooks'
                act(p,'e')
                assert capture(v,'04-sort')['text']=='放回書車'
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
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場' && !document.querySelector('#viewer[data-glide]')")
    assert not capture(v,'home')['near']
    transitions(p.evaluate('crossings'))
    v.weight('return')
    v.peak()
    assert p.evaluate("performance.getEntriesByType('navigation').length===1&&!assets.overlap")
if __name__=='__main__':
    browser.LocalPages=LearningPages
    test_visit(check)
