"""Use the public museum and art gallery, moving the real bird on the lit stage."""
from io import BytesIO
from PIL import Image
from browser import pose,settle,visible_controls
from campus import press,view
from frame_samples import PROBE,collect
from gallery_readings import SLIDER,reading,change,step
from ribbon_room import drag
from shuttle import wait_area
from visit_receipt import test_visit

READY='.puppet-stage[data-ready]'
READ="""()=>{
  const q=s=>document.querySelector(s);
  const box=s=>{
    const b=q(s).getBoundingClientRect();
    return [b.x,b.y,b.width,b.height];
  };
  const win=q('#exhibit'),tools=q('.work-tools');
  const keys=['#close-exhibit','#city-shadow-distance','.ask-exhibit>summary','.shadow-notes>summary'];
  const ctrls=keys.map(s=>{
    const [x,y,w,h]=box(s);
    return [s,x,y,w,h,q(s).contains(document.elementFromPoint(x+w/2,y+h/2))];
  });
  return {
    world:box('#world'),stage:box('.puppet-stage'),handle:box('.pull-tab'),rule:box('.height-mark'),
    light:box('.point-source'),controls:ctrls,inner:[innerWidth,innerHeight],
    over:[document.documentElement.scrollWidth-innerWidth,win.scrollHeight-win.clientHeight,
          tools.scrollHeight-tools.clientHeight,tools.scrollWidth-tools.clientWidth],
    repeats:win.querySelectorAll('canvas,img').length,
    guess:q('.shadow-guess').innerText,answer:q('#city-shadow-feedback').innerText,stageName:q('#exhibit-hall').innerText,
    focus:document.activeElement.id,scroll:scrollY
  };
}"""


def silhouette(p,crop,tab):
    """Measure the longest dark span in a fixed screen window, not the HTML ruler."""
    image=Image.open(BytesIO(p.screenshot(scale='css'))).convert('RGB')
    x0,y0,x1,y1=crop
    tx,ty,tw,th=tab
    pixels=image.load()
    areas=span=longest=0
    for y in range(y0,y1):
        count=0
        for x in range(x0,x1):
            if tx-4<x<tx+tw+4 and ty-7<y<ty+th+5:
                continue
            r,g,b=pixels[x,y]
            if r<156 and g<139 and b<156:
                count+=1
        areas+=count
        span=span+1 if count else 0
        longest=max(span,longest)
    return dict(px=longest,area=areas,window=crop)


def check(v):
    p=v.page
    g=p.locator
    def tap(sel):press(p,sel)
    def capture(tag):
        settle(p)
        v.shot(tag)
    def visit(hall):
        tap('#markers [data-go='+hall+']')
        wait_area(p,hall)
        g('#street-load').wait_for(state='hidden')
        g('#near-action').wait_for()
        view(p)
        if hall=='museum':
            assert '迴帶' in g('#near-action').inner_text()
            for _ in range(2):
                step(p)
                if '試皮影' in g('#near-action').inner_text():break
        assert '試皮影' in g('#near-action').inner_text()
        capture(hall)
        a=pose(p)
        assert a['room']==hall
        return a
    def enter():
        tap('#near-action')
        g(READY).wait_for(timeout=18000)
        assert not g('.shadow-diagram svg').is_visible()
        assert g('.viewing-work #world').is_visible()
        assert world.evaluate('c=>c===document.getElementById("world")')
    def shot(tag,d):
        settle(p)
        reading(p,d)
        row=p.evaluate(READ)
        row.update(tag=tag,distance=d,pose=pose(p))
        v.data['steps'].append(row)
        v.shot(tag)
        assert not row['repeats'] and max(row['over'])<=1,row
        assert max(abs(m-n)for m,n in zip(row['world'],row['stage']))<=1
        w,h=row['inner']
        for key,x,y,width,height,hit in row['controls']:
            assert hit and min(width,height)>=44 and min(x,y)>=-1,(key,row['controls'])
            assert x+width<=w+1 and y+height<=h+1,key
        sx,sy,sw,sh=row['stage']
        for item in ('handle','rule'):
            x,y,tw,th=row[item]
            assert x>=sx-1 and x+tw<=sx+sw+1 and y>=sy-1 and y+th<=sy+sh+1,item
        return row
    def pull(row,target):
        x,y,w,h=row['stage']
        tx,ty,tw,_=row['handle']
        _,top,_,height=row['rule']
        # Start on the bird and move along the horizontal projection.
        a=[tx+tw/2,min(ty-12,top+height/2-.015*h)]
        b=[x+w*(.22 if target==2 else .76),a[1]]
        drag(v,a,b)
        reading(p,target)
    def back(entry):
        tap('#close-exhibit')
        g('#exhibit').wait_for(state='hidden')
        g('#city-scene.viewing-work').wait_for(state='detached')
        p.wait_for_timeout(640)
        assert pose(p)==entry
        assert g('#near-action').inner_text()=='試皮影'
        assert not g('#exhibit .puppet-stage').count()
        visible_controls(p)
    def out(hall):
        tap('#return-to-entry')
        p.wait_for_function("document.querySelector('#location').innerText.includes('門口外')")
        assert not pose(p)['room']
        view(p)
        v.shot(hall+'-door')
        tap('#plaza')
        p.wait_for_function("""()=>document.querySelector('#location').innerText==='中央廣場'
          && !document.querySelector('#viewer[data-glide]')
          && !performance.getEntriesByName('island:residency').at(-1).detail.some(r=>r.lod==='near')""")
        v.weight(hall+'-return')
    first=v.weight('plaza')
    assert not any('/shadow/room.mjs' in f['url']for f in first)
    world=g('#world').element_handle()
    p.evaluate(PROBE)
    entry=visit('museum')
    v.weight('museum')
    enter()
    v.weight('stage')
    middle=shot('ready',3)
    assert g('#city-shadow-feedback').is_hidden()
    sx,sy,_,h=middle['rule']
    fixed=[round(sx-h),round(sy-.27*h),round(sx-.09*h),round(sy+1.27*h)]
    def measure(row):
        row['screen']=silhouette(p,fixed,row['handle'])
        assert row['pose']==entry
        print(v.w,row['tag'],row['distance'],row['screen'],flush=True)
        return row['screen']['px']
    mid=measure(middle)
    def predict(which):
        sel='.shadow-guess [data-guess="'+str(which)+'"]'
        btn=g(sel)
        assert btn.evaluate("""b=>{const r=b.getBoundingClientRect();
          return Math.min(r.width,r.height)>=44 && b.contains(document.elementFromPoint(
           r.x+r.width/2,r.y+r.height/2))}""")
        tap(sel)
        assert btn.get_attribute('aria-pressed')=='true'
        assert not g('.shadow-guess button:last-child').is_visible()
    predict(4)
    guess=shot('predict',3)
    assert '你猜靠幕' in guess['guess'] and g('#city-shadow-feedback').is_hidden()
    assert abs(guess['rule'][3]-middle['rule'][3])<1
    pull(middle,2)
    near=shot('light',2)
    big=measure(near)
    assert '猜靠幕，實際靠燈大' in near['guess']
    pull(near,4)
    far=shot('cloth',4)
    small=measure(far)
    assert big>mid>small>18 and 1.81<big/small<2.2,(big,mid,small)
    assert near['screen']['area']>middle['screen']['area']>far['screen']['area']
    assert near['handle'][0]<middle['handle'][0]<far['handle'][0]
    for r in (near,far):
        assert r['light']==middle['light']
        assert abs(r['controls'][1][2]-middle['controls'][1][2])<1
        assert '影子越大' in r['answer']
    # Range and pointer must change the same objects, including in the side drawing.
    change(v,3)
    back_at_three=shot('middle',3)
    assert abs(measure(back_at_three)-mid)<=2
    tap('.shadow-notes summary')
    g('.shadow-notes[open] svg').wait_for()
    capture('diagram')
    assert '點光源' in g('.shadow-notes p').first.inner_text()
    assert 'city-museum-shadow' in g('.shadow-notes a').get_attribute('href')
    if not v.touch:
        p.keyboard.press('Escape')
        g('.shadow-notes[open]').wait_for(state='detached')
        assert g(READY).is_visible()
    else:tap('.shadow-notes summary')
    change(v,2)
    back(entry)
    capture('returned')
    enter()
    retained=shot('retained',2)
    assert retained['pose']==entry and retained['guess']==near['guess']
    tap('.shadow-guess button:last-child')
    assert '先猜' in g('.shadow-guess').inner_text()
    reading(p,2)
    predict(2)
    reading(p,2)
    back(entry)
    if v.w==390:
        # Cancel during the approach and immediately re-open at the same distance.
        tap('#near-action')
        g('.puppet-stage').wait_for()
        tap('#close-exhibit')
        g('#city-scene.viewing-work').wait_for(state='detached')
        assert pose(p)==entry
        enter()
        assert shot('quick',2)['pose']==entry
        back(entry)
    out('museum')
    entry=visit('art-gallery')
    v.weight('art-gallery')
    enter()
    art=shot('art-start',2)
    assert '美術館' in art['stageName']
    assert '你猜靠燈' in art['guess']
    pull(art,4)
    final=shot('art-screen',4)
    assert '猜對了，靠燈影子大' in final['guess']
    assert final['pose']==entry and abs(final['rule'][3]*2-art['rule'][3])<1
    back(entry)
    capture('art-returned')
    out('art-gallery')
    capture('home')
    v.data['frames']=collect(p)
    v.peak()


if __name__=='__main__':
    test_visit(check,phones={320:568,390:844,568:320,844:390})
