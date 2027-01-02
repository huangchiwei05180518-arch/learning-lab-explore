"""Visit the real street plan. The compass and start use the same camera as the plaza."""
from browser import settle
from PIL import Image,ImageChops,ImageStat
from campus import press,view
from visit_receipt import test_visit

P='.street-map[open]'
PLANNER='.island-plan[open]'

def check(v):
    p=v.page
    def shot(tag):
        settle(p)
        visible=p.evaluate("""()=>{
          const n=document.querySelector('.street-map[open]'),bad=[];
          for(const el of document.querySelectorAll('.street-map button,.street-map input,.island-map-tools button')){
            if(!el.getClientRects().length||getComputedStyle(el).visibility==='hidden')continue;
            const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width*.5,r.y+r.height*.5);
            if(r.x<-.5||r.right>innerWidth+1||el.scrollWidth>el.clientWidth+1||
              r.height<43.9||r.width<43.9||n&&(r.top<-.5||r.bottom>innerHeight+1||!el.contains(hit)))bad.push([el.outerHTML.slice(0,68),r.x,r.y,r.width,r.height,el.scrollWidth,el.clientWidth,hit?.tagName]);
          }
          const see=s=>document.querySelector(s);
          const marker=n?.querySelector('.map-point');
          if(n&&!n.hasAttribute('data-moving')){
            const m=marker.getBoundingClientRect();
            if(m.x<0||m.right>innerWidth||m.top<n.querySelector('header').getBoundingClientRect().bottom-2||
               m.bottom>n.querySelector('footer').getBoundingClientRect().top)bad.push(['marker',m.x,m.y,m.width,m.height]);
          }
          return {title:n?.querySelector('b').textContent,goal:n?.querySelector('[data-goal]').innerText,
            moving:n?.hasAttribute('data-moving'),zoom:n?.querySelector('input').value,
            position:see('#location').textContent,active:document.activeElement.outerHTML.slice(0,69),
            viewport:[innerWidth,innerHeight],world:see('#world').getBoundingClientRect().toJSON(),
            map:n?.getBoundingClientRect().toJSON(),url:location.href,
            overflow:document.documentElement.scrollWidth-innerWidth,bad,
            pins:n?[...n.querySelectorAll('.map-neighbour:not([hidden])')].map(b=>b.textContent):[],
            visited:sessionStorage.getItem('knowledge-island:first-route:visited'),
            near:performance.getEntriesByName('island:residency').at(-1)?.detail?.filter(r=>r.lod==='near').map(r=>r.id),
            learned:localStorage.getItem('knowledge-island:learned:1')};
        }""")
        print(v.w,tag,visible.get('title'),visible.get('position'),visible['bad'])
        v.shot(tag)
        if visible.get('title'):
            assert visible.get('near',[])==[] and not visible.get('learned')
            assert visible['map']['height']>=visible['viewport'][1]-2
            with Image.open(v.dest/(tag+'.png')) as im:
                patch=im.convert('L').resize((90,90)).crop((5,20,85,68))
                visible['contrast']=round(ImageStat.Stat(patch).stddev[0],2)
                assert visible['contrast']>9
        v.data['steps'].append(dict(tag=tag,**visible))
        assert not visible['bad'] and visible['overflow']<=1
        return visible
    def rest():
        p.locator(P+':not([data-moving])').wait_for()
        settle(p)
    def start():
        press(p,'#city-map-toggle')
        press(p,'#open-overlook')
        p.locator(P).wait_for()
    def do(key):
        press(p,P+' [data-'+key+']')
    def choice(topic):
        press(p,'#city-map-toggle')
        press(p,'#city-map [data-itinerary]')
        p.locator(PLANNER).wait_for()
        press(p,PLANNER+' [data-pick="none"]')
        if v.touch:press(p,PLANNER+' .plan-topic:has([value="'+topic+'"])')
        else:
            p.locator(PLANNER+' input[value="'+topic+'"]').focus()
            p.keyboard.press('Space')
        press(p,PLANNER+' [data-keep]')
        p.locator(PLANNER).wait_for(state='detached')
        if p.locator('#city-map').is_visible():press(p,'#city-map-close')
        view(p)
    def back():
        if v.touch:do('close')
        else:p.keyboard.press('Escape')
        p.locator(P).wait_for(state='detached')
        settle(p)
    def travel():
        do('goal')
        p.locator(P).wait_for(state='detached')
        p.wait_for_function("document.querySelector('#street-load').hidden")
        view(p)
    assert not any('overlook.js' in f['url'] for f in v.weight('plaza'))
    view(p)
    home=shot('plaza')
    press(p,'#city-map-toggle')
    shot('map')
    press(p,'#open-overlook')
    p.locator(P).wait_for()
    if not v.data['software']:v.shot('rise')
    rest()
    part=v.weight('overlook')
    assert len([l for l in part if 'overlook.js' in l['url']])==1
    assert not any('/architecture/' in r['url'] for r in part)
    assert shot('high')['title']=='物理實驗樓'
    do('out')
    do('out')
    wide=shot('wide')
    assert wide['zoom']=='0' and set(wide['pins'])=={'博物館','電力教學站','太空中心'}
    if v.w==390:
        for w,h in [(844,390),(568,320),(390,844)]:
            p.set_viewport_size(dict(width=w,height=h))
            settle(p)
            shot('turn-'+str(w))
    p.locator(P+' input').fill('100')
    close=shot('close')
    assert close['zoom']=='100'
    with Image.open(v.dest/'wide.png') as one,Image.open(v.dest/'close.png') as two:
        diff=ImageChops.difference(one.convert('L'),two.convert('L')).resize((100,100))
        delta=v.data['zoomDelta']=round(ImageStat.Stat(diff.crop((8,20,92,80))).mean[0],2)
        assert delta>13,delta
    p.locator(P+' input').fill('0')
    rest()
    button=P+' .map-neighbour[aria-label="選擇博物館"]'
    if p.locator(button).is_visible():press(p,button)
    elif v.touch:do('next')
    else:p.keyboard.press('ArrowRight')
    rest()
    assert shot('museum')['title']=='博物館'
    p.locator(P+' input').fill('31')
    do('next')
    rest()
    assert shot('power')['title']=='電力教學站'
    if v.touch:do('next')
    else:p.keyboard.press('ArrowRight')
    rest()
    assert shot('port')['title']=='太空中心'
    back()
    returned=shot('cancel')
    for key in ['url','position','learned','visited']:assert home.get(key)==returned.get(key),key
    choice('museum')
    start()
    rest()
    target=shot('selected')
    assert target['title']=='博物館' and '連續的邊' in target['goal']
    v.weight('planned')
    if not v.data['software']:
        do('goal')
        p.locator(P+'[data-flight]').wait_for()
        v.shot('flight')
        p.locator(P).wait_for(state='detached')
    else:travel()
    p.wait_for_function("()=>document.querySelector('#location').textContent.includes('博物館')&&document.querySelector('#street-load').hidden")
    v.weight('door')
    view(p)
    assert not shot('inside')['learned']
    press(p,'#plaza')
    view(p)
    assert shot('back')['position']=='中央廣場'
    if v.w==390 and not v.data['software']:
        p.emulate_media(reduced_motion='reduce')
        for key in ['control','orbit']:
            choice(key)
            start()
            rest()
            res=shot(key+'-plan')
            assert res['title']=='太空中心'
            travel()
            if key=='control':
                p.locator('.port-bench[data-operation=weather]').wait_for()
                v.weight('weather')
                shot('weather')
                press(p,'.port-head button')
                p.locator('.port-bench').wait_for(state='detached')
            else:
                v.weight('board')
                assert p.locator('#mission,.station-tour,.port-bench').count()==0
                assert '太空中心' in shot('boarding')['position']
            press(p,'#plaza')
            view(p)
        assert not shot('home')['learned']
    v.peak()

if __name__=='__main__':test_visit(check)
