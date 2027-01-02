"""Walk the original sculpture in the island. No mock room, state writes or test camera."""
from math import dist
from browser import pose,settle
from campus import press
from frame_samples import PROBE,collect
from gallery_readings import step as walk
from shuttle import wait_area
from visit_receipt import test_visit

DETAIL='#exhibit.in-room[open]'
EDGE='.ribbon-trace-action'
CONTROL='.rim-slide input'
READY='.work-aperture[data-ready]'
READ="""()=>{
 const dialog=document.getElementById('exhibit');
 const q=s=>document.querySelector(s);
 const box=s=>{
   const r=q(s).getBoundingClientRect();
   return [r.x,r.y,r.width,r.height];
 };
 const mid=s=>{
   const [x,y,w,h]=box(s);return [x+w/2,y+h/2];
 };
 const out={world:box('#world'),inner:[innerWidth,innerHeight],scrollY,
   extra:document.documentElement.scrollWidth-innerWidth,dialog:dialog.open};
 if(!dialog.open){
   const panel=q('.lesson-trail:not([hidden])');
   const cue=q('#walking-cue');
   if(panel){
     const a=panel.getBoundingClientRect(),map=panel.querySelector('.trail-map');
     out.route={text:panel.innerText,rect:box('.lesson-trail'),over:panel.scrollWidth-panel.clientWidth,
       cue:box('#walking-cue'),mini:map?.getBoundingClientRect().width};
   }
   return out;
 }
 const stage=box('.work-aperture');
 const dot=mid('.ribbon-trace-dot'),start=mid('.ribbon-trace-start');
 const test=['#close-exhibit','.ribbon-trace-action','.rim-slide input',
    '#exhibit-body>details:not(.ask-exhibit)>summary','.ask-exhibit>summary'];
 const actions=test.map(s=>{
    const n=q(s),b=box(s),hit=n.contains(document.elementFromPoint(...mid(s)));
    return [s,...b,hit];
 });
 const tools=q('.work-tools');
 return {...out,stage,dot,start,actions,progress:+q('.rim-slide input').value,
    status:q('.ribbon-trace-status').innerText,
    next:q('#exhibit .lesson-transfer:not([hidden])')?.innerText||'',
    cue:q('.work-key').innerText,over:[tools.scrollWidth-tools.clientWidth,
      tools.scrollHeight-tools.clientHeight,dialog.scrollHeight-dialog.clientHeight],
    duplicate:dialog.querySelectorAll('canvas,img').length};
}"""


def drag(v,a,b):
    p=v.page
    xy=lambda i:[round(x+(y-x)*i/6,1) for x,y in zip(a,b)]
    v.data.setdefault("drags",[]).append([xy(0),xy(6)])
    if v.touch:
        c=p.context.new_cdp_session(p)
        try:
            for i in range(7):
                x,y=xy(i)
                c.send("Input.dispatchTouchEvent",{"type":"touchMove" if i else "touchStart",
                  "touchPoints":[{"x":x,"y":y,"id":1}]})
            c.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]})
        finally:
            c.detach()
    else:
        p.mouse.move(*xy(0))
        p.mouse.down()
        p.mouse.move(*xy(6),steps=6)
        p.mouse.up()
    settle(p)


def check(v):
    p=v.page
    g=p.locator
    first=v.weight("plaza")
    assert not any('ribbon-' in i['url'] or 'gallery-focus' in i['url'] for i in first)
    world=g('#world').element_handle()
    origin=p.evaluate('performance.timeOrigin')
    p.evaluate(PROBE)
    def leg(tag):p.evaluate('name=>window.sampleLeg=name',tag)
    def snap(tag,open_=True,controls=True):
        settle(p)
        row=p.evaluate(READ)
        row.update(tag=tag,pose=pose(p))
        v.data['steps'].append(row)
        print(v.w,tag,row.get('progress'),[round(n,1) for n in row['world']],row['extra'],row.get('over'),flush=True)
        v.shot(tag)
        assert world.evaluate("n=>n===document.querySelector('#world')&&n.isConnected")
        assert row['inner']==[v.w,v.data['height']] and row['extra']<=1,row
        assert row['dialog']==open_
        if tag in ('back','forward','rear','rear-back','revisit-back'):
            route=row['route']
            assert '物理實驗樓' in route['text'] and '秒' in route['text']
            assert route['over']<=1 and route['mini']>=27
            if v.w<=1024:
                x,y,w,h=route['rect']
                a,b,u,t=row['world']
                left,top,cw,ch=route['cue']
                assert y>=b+t-1 and y+h<=row['inner'][1]+1,route
                assert top+ch<=row['inner'][1]+1 and (top>=y+h-1 or left>=x+w-1),route
        if open_:
            assert row['duplicate']==0
            assert max(abs(x-y)for x,y in zip(row['world'],row['stage']))<=1
            x,y,w,h=row['world']
            for target,padding in [('dot',9),('start',15)]:
                a,b=row[target]
                assert x+padding<=a<=x+w-padding and y+padding<=b<=y+h-padding,(row,target)
            if controls:
                for sel,u,r,s,t,hit in row['actions']:
                    assert hit and min(s,t)>=43.9 and min(u,r)>=-1 and u+s<=v.w+1 and r+t<=v.data['height']+1,(row,sel)
                assert max(row['over'])<=1,row
        return row
    def arrive():
        leg('approach')
        press(p,'#markers [data-go=museum]')
        wait_area(p,'museum')
        g('#near-action').wait_for()
        g('#street-load').wait_for(state='hidden')
    def open_view(tag):
        leg(tag)
        if v.touch:press(p,'#near-action')
        else:
            g('#world').focus()
            p.keyboard.press('e')
        g(READY).wait_for(timeout=16000)
        return snap(tag)
    def finish(tag,before):
        leg(tag)
        press(p,'#close-exhibit')
        g(DETAIL).wait_for(state='hidden')
        g('#city-scene.viewing-work').wait_for(state='detached')
        p.wait_for_timeout(650)
        after=snap(tag,False)
        assert after['pose']==before['pose']
        assert max(abs(x-y) for x,y in zip(before['world'],after['world']))<1.1,(before['world'],after['world'])
    def home():
        press(p,'#plaza')
        p.wait_for_function("""()=>document.querySelector('#location').innerText==='中央廣場'
          &&!performance.getEntriesByName('island:residency').at(-1).detail.some(r=>r.lod==='near')""")
        settle(p)
    def lap(n,label):
        leg(label)
        press(p,EDGE)
        g('.ribbon-trace-status').filter(has_text='相對側' if n==1 else '回到起點').wait_for(timeout=12000)
        r=snap(label)
        assert r['progress']==n*100
        gap=dist(r['start'],r['dot'])
        assert gap>28 if n==1 else gap<1
        return r
    arrive()
    entry=snap('museum',False)
    assert entry['pose']['room']=='museum'
    museum=v.weight('museum')
    assert not any('ribbon-room' in i['url']or 'gallery-focus' in i['url']for i in museum)
    start=open_view('start')
    assert start['progress']==0 and dist(start['start'],start['dot'])<1
    v.weight('trace')
    a,b=start['dot']
    span=min(start['world'][2:])
    drag(v,(a,b),(a+.01*span,b-.12*span))
    moved=snap('hand')
    assert 1<=moved['progress']<=20 and dist(start['dot'],moved['dot'])>10
    rect=g(CONTROL).bounding_box()
    y=rect['y']+rect['height']/2
    drag(v,(rect['x']+rect['width']*.12,y),(rect['x']+rect['width']*.3,y))
    mid=snap('slider')
    assert 42<mid['progress']<74
    first=lap(1,'first')
    assert not first['next']
    second=lap(2,'second')
    assert '物理實驗樓' in second['next'] and '秒' in second['next']
    assert max(abs(x-y)for x,y in zip(start['world'],second['world']))<1.1
    press(p,'#exhibit-body>details:not(.ask-exhibit)>summary')
    note=g('#exhibit-body>details:not(.ask-exhibit)>p').first
    assert note.is_visible() and '莫比烏斯帶' in note.inner_text()
    snap('notes',True,False)
    if not v.touch:p.keyboard.press('Escape')
    else:press(p,'#exhibit-body>details:not(.ask-exhibit)>summary')
    closed=snap('resumed')
    assert closed['progress']==200 and closed['dot']==second['dot']
    finish('back',entry)
    walk(p)
    end=snap('forward',False)
    assert end['pose']['z']<-2.6
    if v.w==390:
        for i in range(3):
            walk(p)
            if i==0:assert g('#near-action').inner_text()=='試皮影'
        back=snap('rear',False)
        assert back['pose']['z']<-8 and '迴帶' in g('#near-action').inner_text()
        flipped=open_view('rear-start')
        assert flipped['dot'][0]<flipped['stage'][0]+flipped['stage'][2]/2
        lap(1,'rear-one')
        lap(2,'rear-two')
        finish('rear-back',back)
    v.weight('read')
    press(p,'#return-to-entry')
    p.wait_for_function("document.querySelector('#location').innerText.includes('門口外')")
    snap('door',False)
    leg('return')
    home()
    snap('home',False)
    v.weight('return')
    if v.w==390:
        leg('physics')
        press(p,'#markers [data-go=physics]')
        wait_area(p,'physics')
        snap('other',False)
        home()
        v.weight('other')
        arrive()
        revisit=snap('again',False)
        assert revisit['pose']==entry['pose']
        r=open_view('revisit')
        assert '物理實驗樓' in r['next']
        finish('revisit-back',revisit)
        home()
        v.weight('revisit')
    assert origin==p.evaluate('performance.timeOrigin')
    v.data['frames']=collect(p)
    v.peak()


if __name__=='__main__':
    test_visit(check,phones={390:844,320:568,844:390,568:320})
