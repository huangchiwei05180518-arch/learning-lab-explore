"""Local-only dry run. Add one test record to a single intercepted response.
No repository mutation, media upload or public URL is used.
"""
from browser import pose,settle
from campus import press,view
from visit_receipt import test_visit
from window_route import enter

# Use the known local decoder fixture (the existing island clip).
EXTRA="""
videoLibrary.videos.push({
  id:'local-dry-run',place:'observatory',exhibit:'temporary',stamp:null,
  title:'本機測試專用',subject:'資料列測試',series:'physics',
  status:'live',cover:videoLibrary.videos[0].cover,
  editions:{'zh-Hant-wide':{local:videoLibrary.videos[0].editions['zh-Hant-wide'].local,status:'僅測試'}}
});
"""

def check(v):
    p=v.page
    assert p.url.startswith('http://127.0.0.1:')
    v.data['fixture']=True
    changed=[];requests=[]
    def add_row(route):
        r=route.fetch()
        assert r.ok
        changed.append(route.request.url)
        route.fulfill(response=r,body=r.text()+EXTRA)
    p.route('**/data/island-videos.js',add_row)
    p.on('request',lambda r:requests.append(r.url))
    p.set_default_timeout(20000)
    v.weight('plaza')
    view(p);enter(p,'observatory','sky')
    v.weight('deck')
    here=pose(p)
    press(p,'#city-place-toggle')
    b='.local-short[data-video="local-dry-run"]'
    p.locator(b).wait_for()
    assert p.locator('#tw-card').is_visible() and p.locator(b).count()==1
    assert len(changed)==1
    press(p,b)
    p.locator('.vs-go').wait_for()
    assert '本機測試專用' in p.locator('.shorts').inner_text()
    assert not p.locator('video').count() and not any(u.endswith('.mp4') for u in requests)
    v.weight('row')
    press(p,'.vs-go')
    p.wait_for_function("()=>document.querySelector('.shorts video')?.currentTime>.3")
    p.locator('.shorts video').evaluate('el=>el.pause()')
    v.shot('playing-local-fixture')
    press(p,'#close-exhibit')
    p.locator('video').wait_for(state='detached')
    assert pose(p)==here
    press(p,'[aria-label="關閉觀察選單"]')
    press(p,'#city-map-toggle');press(p,'#island-shorts')
    p.locator('.vs-pick[data-short=local-dry-run]').wait_for()
    assert p.locator('.vs-pick').count()==p.evaluate("labContentCatalog.videos.length")
    assert len(changed)==1
    v.peak()
    v.data['injected']=changed
    print('PASS local extra row, same drawer, play after click, original pose, same list')

if __name__=='__main__':test_visit(check,phones={390:844})
