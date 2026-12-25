"""Read actual non-blank field photographs and compare to the rendered street."""
from base64 import b64decode
from io import BytesIO
from PIL import Image,ImageChops,ImageStat
from browser import pose,settle
from campus import press,view
from visit_receipt import test_visit

PHOTO='.field-camera[open]'
SHUTTER=' [data-field-camera]'
NOTE='屋簷底下的圖案和立柱有什麼關係？'


def check(v):
    p=v.page
    captures=v.data['captures']=[]
    def shot(tag,where=False):
        settle(p)
        state=p.evaluate("""()=>{
          const camera=document.querySelector('.field-camera[open]'),bad=[];
          const found=q=>camera?.querySelector(q);
          for(const el of document.querySelectorAll('.field-camera[open],.field-camera button,.field-camera textarea,.fc-sheet,.island-map-tools button,[data-field-camera]')){
            if(!el.getClientRects().length)continue;
            const r=el.getBoundingClientRect();
            if(r.x<-.5||r.right>innerWidth+1||(!el.matches('.fc-view')&&el.scrollWidth>el.clientWidth+1)||
               (el.matches('button,textarea')&&(r.width<43.9||r.height<43.9)))bad.push([el.className,r.width,r.height,el.scrollWidth,el.clientWidth]);
          }
          const view=found('.fc-view');
          return {viewport:[innerWidth,innerHeight],location:document.querySelector('#location').textContent,
            title:found('h3')?.textContent,bearing:found('.fc-meta span')?.textContent,layout:view?.getBoundingClientRect().toJSON(),
            scroll:camera?found('.fc-sheet').scrollHeight-found('.fc-sheet').clientHeight:0,
            mark:!found('b')?.hidden,status:found('.fc-mark')?.innerText,note:found('textarea')?.value,
            earned:found('[data-stamped]')!==null&&!!camera,big:camera?.hasAttribute('data-big'),
            original:found('.fc-view')?.getAttribute('aria-label'),bad,overflow:document.documentElement.scrollWidth-innerWidth,
            route:location.href,goals:localStorage.getItem('knowledge-island:learned:1')};
        }""")
        v.data['steps'].append(dict(tag=tag,pose=pose(p),**state))
        v.shot(tag)
        print(v.w,tag,state.get('bearing'),state.get('scroll'),state['bad'],flush=True)
        assert not state['bad'] and state['overflow']<2 and not state['goals']
        if where:
            assert state['layout']['height']>85
            assert state['scroll']<=1,(tag,state['scroll'])
        return state
    def source(tag):
        p.wait_for_function("document.querySelector('#street-load').hidden")
        settle(p)
        v.shot(tag+'-scene')
        p.locator('#world').screenshot(path=v.dest/(tag+'-world.png'),scale='css')
        return pose(p)
    def take(tag,control=None):
        if control:press(p,control+SHUTTER)
        else:
            p.locator('#world').focus()
            p.keyboard.press('p')
        p.locator(PHOTO+' .fc-card').wait_for(timeout=27000)
        p.wait_for_function("document.querySelector('.fc-view img').complete")
        actual=shot(tag,True)
        assert actual['location']==actual['title']
        raw=p.locator('.fc-view img').evaluate("""async img=>{
            const blob=await fetch(img.src).then(r=>r.blob());
            return new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(blob)});
        }""")
        assert raw.startswith('data:image/jpeg;base64,')
        binary=b64decode(raw.split(',')[1])
        (v.dest/(tag+'.jpg')).write_bytes(binary)
        with Image.open(BytesIO(binary)) as jpeg,Image.open(v.dest/(tag+'-world.png')) as world:
            assert len(binary)<=128*1024 and jpeg.width*jpeg.height<=220000 and max(jpeg.size)<=1024
            def crop(im):
                return im.convert('RGB').resize((160,160)).crop((48,56,112,104))
            diff=ImageStat.Stat(ImageChops.difference(crop(jpeg),crop(world)))
            delta=round(sum(diff.mean)/3,2)
            light=ImageStat.Stat(jpeg.convert('L'))
            sample=dict(tag=tag,size=jpeg.size,bytes=len(binary),delta=delta,median=light.median[0],contrast=round(light.stddev[0],2))
            print(sample,flush=True)
            captures.append(sample)
            assert sample['median']>4 and sample['contrast']>4 and delta<22,sample
        return actual
    def back(tag,original):
        if v.touch:press(p,'.fc-return')
        else:p.keyboard.press('Escape')
        p.locator(PHOTO).wait_for(state='detached')
        settle(p)
        assert pose(p)==original,(original,pose(p))
        assert p.locator('#city-map').is_hidden() and p.locator('#city-place-controls').is_hidden()
        shot(tag)
    def enter(sel):
        press(p,sel)
        p.locator('#city-map').wait_for(state='hidden')
        view(p)
    def move():
        if v.touch:
            btn=p.locator('.fc-view')
            r=btn.bounding_box()
            btn.tap(position=dict(x=r['width']*.4,y=r['height']*.58))
        else:
            p.locator('.fc-view').focus()
            p.keyboard.press('ArrowLeft')
            p.keyboard.press('ArrowDown')
    assert not any('field-camera.js' in f['url'] for f in v.weight('plaza'))
    press(p,'#walk');view(p)
    start=source('street')
    if v.touch:
        press(p,'#city-map-toggle')
        shot('map')
    if v.w==1280:
        # Deliberate real dwell, with no fake timer or programmatic state.
        p.bring_to_front()
        p.wait_for_timeout(6300)
    first=take('street','#city-map' if v.touch else None)
    assert not first['earned'] and not first['mark']
    assert any('field-camera.js' in f['url'] for f in v.weight('shutter'))
    move()
    point=shot('point',True)
    assert point['mark']
    if v.w==1280:assert first['status']=='點一下照片' and point['earned']
    p.locator('.fc-write textarea').fill(NOTE)
    press(p,'.fc-zoom')
    assert shot('zoom',True)['note']==NOTE
    press(p,'.fc-zoom')
    press(p,'.fc-large')
    assert shot('large',True)['big']
    p.locator('.fc-mark[data-stamped]').wait_for(timeout=18000)
    press(p,'.fc-large')
    press(p,'.fc-keep')
    retained=shot('saved',True)
    assert retained['earned'] and retained['note']==NOTE
    if v.w==390:
        for w,h in [(844,390),(568,320),(390,844)]:
            p.set_viewport_size(dict(width=w,height=h))
            assert shot('turn-'+str(w),True)['note']==NOTE
    back('back',start)
    press(p,'#city-map-toggle')
    enter('#city-map-content [data-place-id="ecosystem-estuary"]')
    p.locator('#location').filter(has_text='河口').wait_for()
    p.locator('#city-place-toggle').wait_for()
    coast=source('estuary')
    press(p,'#city-place-toggle')
    shot('observe')
    second=take('estuary','#city-place-controls')
    assert not second['note'] and not second['earned']
    press(p,'.fc-swap')
    p.locator('.fc-meta h3').filter(has_text=first['title']).wait_for()
    old=shot('earlier',True)
    assert old['bearing']==first['bearing'] and old['note']==NOTE and old['earned'] and old['mark']
    press(p,'.fc-swap')
    assert not shot('now',True)['note']
    back('shore',coast)
    v.weight('estuary')
    if v.w==390:
        press(p,'.first-route a:nth-of-type(2)')
        view(p);p.locator('#near-action').wait_for()
        inside=source('museum')
        press(p,'#city-map-toggle')
        scene=take('museum','#city-map')
        assert '館內' in scene['bearing']
        press(p,'.fc-swap')
        press(p,'.fc-clear')
        assert not p.locator('.fc-swap').is_visible()
        back('art',inside)
        v.weight('museum')
        press(p,'#return-to-entry');p.locator('#return-to-entry').wait_for(state='hidden')
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
    shot('plaza')
    v.weight('return')
    v.peak()
    p.reload(wait_until='networkidle')
    press(p,'#walk');view(p)
    press(p,'#city-map-toggle');press(p,'#city-map'+SHUTTER)
    p.locator('.fc-view').wait_for()
    assert not p.locator('.fc-swap').is_visible() and not shot('reload',True)['note']
    press(p,'.fc-return')


if __name__=='__main__':
    test_visit(check)
