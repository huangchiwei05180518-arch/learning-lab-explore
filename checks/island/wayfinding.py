"""Reproduce the M2, walking, second cue and telescope feedback in one visit."""
import json
import shutil
from argparse import ArgumentParser
from contextlib import nullcontext
from pathlib import Path
from browser import (new_page, server, sync_playwright, pose, act, visible_controls, settle, GUIDE, plaza)
from campus import press, save, touch
from campus_recheck import ready, layout, jump
from observatory import stage, LEAVE
from rooms import wait_area

WATCH = """()=>{
  const result=[];
  const bar=document.querySelector('#walk-progress'),guide=document.querySelector('#building-visit');
  const start=performance.now();
  window.segment=result;
  function sample(){
    if(guide.innerText==='停下來'&&!guide.hidden){
      const val=bar.value;
      const label=document.querySelector('#walking-cue').innerText;
      if(!result.length||val!==result.at(-1)[1])
        result.push([Math.round(performance.now()-start),val,label,!!bar.getClientRects().length]);
    }else if(result.length)return;
    if(performance.now()-start<54000)requestAnimationFrame(sample);
  }
  sample();
}"""

def glossary(p,dest):
    # Swipe until the summary is above the tabs. Blindly centring the
    # definitions after opening masks scroll anchoring below the glossary.
    cdp=p.context.new_cdp_session(p) if touch(p) else None
    def read():
        return p.locator('.sky-sources summary').evaluate("""summary=>{
          const panel=summary.closest('#city-study-controls'),rect=summary.getBoundingClientRect();
          const top=panel.querySelector('.city-study-header').getBoundingClientRect().bottom;
          const end=Math.min(innerHeight,panel.getBoundingClientRect().bottom);
          const terms=[...panel.querySelectorAll('.sky-angles dt')].map(e=>{
            const a=e.getBoundingClientRect(),b=e.nextElementSibling.getBoundingClientRect();
            return {term:e.innerText,top:a.top,bottom:b.bottom,
              visible:e.nextElementSibling.innerText.length>=20&&a.top>=top-.5&&b.bottom<=end+.5
                  &&e.contains(document.elementFromPoint(a.x+10,a.y+6))};
          });
          return {top,end,x:rect.x+rect.width/2,y:rect.y+rect.height/2,heading:rect.y,
            expanded:summary.parentElement.open,scroll:panel.scrollTop,terms};
        }""")
    def swipe(r,dy):
        y=r['end']-21
        distance=min(r['end']-r['top']-46,dy+14)
        for i in range(8):
            cdp.send('Input.dispatchTouchEvent',dict(type='touchStart' if i==0 else 'touchMove',
                     touchPoints=[dict(x=r['x'],y=y-distance*i/7)]))
            p.wait_for_timeout(18)
        p.wait_for_timeout(155)
        cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
        settle(p)
    r=read()
    if cdp:
        for _ in range(5):
            if r['y']<=r['end']-90: break
            swipe(r,max(49,r['heading']-r['top']-72))
            r=read()
        assert r['heading']>=r['top'] and r['y']<=r['end']-24,r
        save(p,dest,'angles-closed')
        p.touchscreen.tap(r['x'],r['y'])
    else:
        press(p,'.sky-sources summary')
    p.locator('.sky-sources[open]').wait_for()
    settle(p)
    after=read()
    assert after['top']-1<=after['heading']<=after['top']+10,after
    assert after['terms'][0]['visible'],after
    assert p.locator('.sky-angles').evaluate("e=>e.scrollWidth<=e.clientWidth+1")
    save(p,dest,'angles')
    seen=[after]
    for i,term in enumerate(('方位角','高度角','赤緯')):
        assert term in after['terms'][i]['term']
        if any(r['terms'][i]['visible'] for r in seen): continue
        if cdp:
            swipe(seen[-1],seen[-1]['terms'][i]['top']-seen[-1]['top']-17)
        else:
            p.locator('.sky-angles dt').nth(i).evaluate("e=>e.scrollIntoView({block:'start'})")
        seen.append(read())
        assert seen[-1]['terms'][i]['visible'],seen
        save(p,dest,f'angles-{i}')
    if cdp: cdp.detach()
    return dict(before=r,views=seen)


def tour(browser, url, width, height, dest):
    errors=[]
    p=new_page(browser,url,width,errors,2 if width==390 else 1,height=height)
    g=p.locator
    dest.mkdir(parents=True,exist_ok=True)
    rows=dict(url=url,viewport=[width,height],browser=browser.version,touch=touch(p),physicalDevice=None,
              source=g('#island-version').get_attribute('href'),notes={},segments={},steps=[])
    seen=0

    def network(step):
        nonlocal seen
        p.wait_for_load_state('networkidle')
        files=p.evaluate("""()=>[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')]
          .filter(e=>e.name.startsWith('http')).map(e=>({url:e.name.split('/learning-lab-explore/').at(-1),
              encoded:e.encodedBodySize,decoded:e.decodedBodySize,transfer:e.transferSize}))""")
        delta=files[seen:]
        seen=len(files)
        downloaded=[r for r in delta if r['transfer']]
        assert all(r['encoded'] for r in downloaded)
        sizes={key:sum(r[key] for r in downloaded) for key in ('encoded','decoded')}
        assert sizes['encoded']<=(896 if step=='plaza' else 96)*1024,(step,sizes)
        if step!='plaza':assert sizes['decoded']<=320*1024,(step,sizes)
        rows['steps'].append(dict(step=step,files=delta,**sizes))
        print(width,step,sizes)

    def capture(name,first,second=None,walking=False):
        # No scroll-to-element before checking visibility. Test every line
        # at the position obtained from the real button or keyboard action.
        check=p.evaluate("""moving=>{
          const strip=document.querySelector('#campus-wayfinding'), r=strip.getBoundingClientRect();
          const ids=moving?['walking-cue','walk-percent']:['walking-cue','walk-next'];
          const lines=ids.map(id=>{
            const el=document.getElementById(id), v=document.createRange();
            v.selectNodeContents(el);
            return {text:el.innerText,rects:[...v.getClientRects()].map(box=>{
              const {top,bottom,left,right}=box;
              const visible=box.height>8&&top>=Math.max(0,r.top)&&bottom<=Math.min(innerHeight,r.bottom)+1
                 &&left>=r.left+9&&right<r.right&&strip.contains(document.elementFromPoint((left+right)/2,(top+bottom)/2));
              return {top,bottom,left,right,visible};
            })};
          });
          return {lines,bounds:r.toJSON(),vw:innerWidth,vh:innerHeight,
                  fits:strip.scrollWidth<=strip.clientWidth&&document.documentElement.scrollWidth<=innerWidth+1};
        }""",walking)
        rows['notes'][name]=check
        a,b=check['lines']
        assert check['fits'] and first in a['text'] and (second is None or second in b['text']),(name,check)
        for line in [a,b]:
            assert line['rects'] and all(q['visible'] for q in line['rects']),(name,check)
        for x in a['rects']:
            for y in b['rects']:
                assert x['right']<=y['left'] or x['bottom']<=y['top']+1,(name,check)
        if walking:
            assert b['text'].endswith('%')
            assert g('#walk-progress').evaluate("""b=>b.clientWidth>30&&b.clientHeight>=6&&b.max===100&&b.value<100""")
        save(p,dest,name)

    def rotate(name,a,b):
        if width>=600:return
        start=pose(p)
        press(p,'#scene-fullscreen')
        p.wait_for_function("!!document.fullscreenElement||!!document.querySelector('.scene-expanded')")
        p.set_viewport_size(dict(width=height,height=width))
        settle(p)
        visible_controls(p)
        capture(name+'-horizontal',a,b)
        p.set_viewport_size(dict(width=width,height=height))
        settle(p)
        press(p,'#scene-fullscreen')
        p.wait_for_function("!document.fullscreenElement&&!document.querySelector('.scene-expanded')")
        settle(p)
        assert pose(p)==start
        capture(name+'-restored',a,b)

    def track(name):
        data=p.evaluate('segment')
        assert data and all(r[3] and 0<=r[1]<=99 for r in data),(name,data)
        assert all(a[1]<b[1] for a,b in zip(data,data[1:])),name
        rows['segments'][name]=data
        assert g('#walk-meter').is_hidden()

    def metro():
        ready(p,'metro')
        assert g(GUIDE).inner_text()=='下樓進月台 1/2'
        assert g('#city-map').is_hidden()
        layout(p,[GUIDE,'#rail-direction'])

    try:
        network('plaza')
        press(p,'#campus-shortcut')
        metro()
        network('m2')
        capture('m2','步行到學校','過藍色校門')
        rotate('m2','步行到學校','過藍色校門')
        p.evaluate(WATCH)
        if touch(p):press(p,'#rail-direction')
        else:
            g('#world').focus()
            p.keyboard.press('e')
        p.wait_for_function("document.querySelector('#walk-progress').value>10")
        capture('toward-school','步行到學校',walking=True)
        act(p,'f')
        settle(p)
        track('cancel')
        here=pose(p)
        p.wait_for_timeout(330)
        assert pose(p)==here and len(rows['segments']['cancel'])>=2
        jump(p,'metro-campus')
        metro()
        for i in range(7):
            old=g(GUIDE).inner_text()
            p.evaluate(WATCH)
            act(p,'f')
            if i==1:
                p.wait_for_function("""()=>{
                  const e=document.querySelector('#walk-progress');
                  return e.getClientRects().length&&e.value>=12;
                }""")
                capture('stairs','下樓進校園站',walking=True)
            p.wait_for_function("""s=>{const b=document.querySelector('#building-visit');
               return !b.hidden&&![s,'停下來'].includes(b.innerText)}""",arg=old,timeout=52000)
            settle(p)
            assert g(GUIDE).inner_text()!='靠近走道再試'
            track(str(i))
            if i==0:
                assert g(GUIDE).inner_text()=='下樓進月台 2/2'
                capture('gate','校門','B1')
            elif i==1:
                assert len(rows['segments']['1'])>=4 and pose(p)['elevation']<0
                capture('downstairs','站名','候車區')
        assert g('#rail-action').inner_text()=='候車'
        capture('platform','候車標記','按「候車」')
        rotate('platform','候車標記','按「候車」')
        press(p,'#rail-action')
        g('#rail-action:text-is("上車")').wait_for(timeout=60000)
        settle(p)
        capture('train','候車標記','上車')
        plaza(p)
        press(p,'#markers [data-go="museum"]')
        wait_area(p,'museum')
        network('museum')
        capture('museum','眼前','近看')
        rotate('museum','眼前','近看')
        press(p,'#return-to-entry')
        g('#near-action').wait_for()
        settle(p)
        capture('outside','博物館門外','進入博物館')
        jump(p,'observatory')
        ready(p,'sky')
        act(p,'e')
        stage(p)
        network('sky')
        rows['glossary']=glossary(p,dest)
        press(p,LEAVE)
        ready(p,'sky')
        plaza(p)
        assert not errors,errors
        assert p.evaluate("performance.getEntriesByType('navigation').length===1")
        rows['passed']=True
        print('PASS',width,height,'stop, walk, stairs, both cues, train, museum, glossary, plaza')
    except Exception:
        print('Failed',width,p.url,g('#location').inner_text(),g(GUIDE).inner_text(),errors)
        save(p,dest,'failure')
        raise
    finally:
        (dest/f'{width}-walk.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
        p.context.close()

def station_link(browser,url,width,height,dest):
    errors=[]
    p=new_page(browser,url+'?place=metro-campus',width,errors,1,height=height)
    try:
        ready(p,'metro')
        visible_controls(p)
        assert p.locator(GUIDE).inner_text()=='下樓進月台 1/2'
        bounds=p.evaluate("""()=>['#scene-fullscreen','#building-visit','#rail-direction','#walking-cue','#walk-next']
          .map(s=>{const r=document.querySelector(s).getBoundingClientRect();
            return [s,r.top,r.bottom,r.left,r.right]})""")
        assert all(top>=0 and height+1>=bottom>top and 0<=left<right<=width+1
                   for key,top,bottom,left,right in bounds),bounds
        save(p,dest,'direct')
        assert not errors,errors
        print('PASS direct',width,height,bounds,flush=True)
    finally:p.context.close()


if __name__=='__main__':
    ap=ArgumentParser(description=__doc__)
    ap.add_argument('--url')
    ap.add_argument('--out',type=Path,required=True)
    ap.add_argument('--sizes',nargs='+',default=['1920x959','390x844','320x568'])
    ap.add_argument('--direct',action='store_true',help='Open the M2 bookmark instead of arriving from the plaza')
    args=ap.parse_args()
    with (nullcontext(args.url) if args.url else server()) as u,sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader']) as browser:
            run=station_link if args.direct else tour
            for size in args.sizes:run(browser,u,*map(int,size.split('x')),args.out)
