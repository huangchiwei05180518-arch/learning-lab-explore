"""Enter through the 3D police station and compare a classmate's replay without credit."""
from browser import act,pose,settle,plaza,follow,check_arrival,USE,GUIDE
from campus import press,view
from visit_receipt import test_visit
from moon_observation import SNAP

P='#civic-challenge'
def check(v):
    p=v.page
    root=p.locator(P)
    stops=v.data['stops']=[]
    def pick(action,value=None):
        press(p,P+' [data-do="'+action+'"]'+(('[data-value="'+value+'"]') if value else ''))
    def turn(key):
        pick('choose',key)
        root.locator('[data-do=skip]').wait_for(state='hidden')
    def enter(text):
        root.locator('#traffic-code').fill(text)
        if v.touch:pick('load')
        else:p.keyboard.press('Enter')
    def shot(tag,stage='classroom',need=(),done=False):
        settle(p)
        r=root.evaluate(SNAP.replace("k.startsWith('moon-')","k.startsWith('civic-')")
            .replace('.choice button,#guess,[data-do="full"],.feedback','main button,main input,main .feedback'))
        details=root.evaluate("""d=>{
          const root=d.querySelector('div').shadowRoot, list=s=>[...root.querySelectorAll(s)],main=root.querySelector('main');
          const bad=[];
          for(const el of list('button,input')){
            const r=el.getBoundingClientRect();
            if(!r.width)continue;
            const hit=root.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
            if(r.height<43.9||r.width<43.9||!el.contains(hit)||(el.matches('button')&&el.scrollWidth>el.clientWidth+1))
             bad.push([el.outerHTML.slice(0,64),r.width,r.height,hit?.tagName])
          }
          const footer=root.querySelector('footer').getBoundingClientRect();
          const rows=list('.route-row').map(el=>el.getBoundingClientRect().bottom);
          return {bad,cardClip:Math.max(0,...rows.map(y=>y-footer.top)),codes:list('.route-row code').map(e=>e.innerText),
            cards:list('.route-row').map(el=>el.innerText),tallies:list('.tally').map(e=>e.innerText),
            input:root.querySelector('input')?.value,
            overflowBody:document.documentElement.scrollWidth-innerWidth,
            viewport:[innerWidth,innerHeight]};
        }""")
        r.update(tag=tag,**details)
        v.data['steps'].append(r)
        print(v.w,tag,r['page'],r['codes'],r['bad'],r['overflow'],r['learned'])
        v.shot(tag)
        assert r['page']==stage and all(k in r['text'] for k in need)
        assert r['overflow']<2 and r['overflowBody']<2 and not r['bad']
        assert r['bottom']<=p.viewport_size['height']+1 and r['cardClip']<=1,(tag,r['cardClip'])
        assert r['learned']==(['civic-crossing'] if done else [])
        return r

    first=v.weight('plaza')
    assert not any('traffic.min.js' in f['url'] for f in first)
    press(p,'#city-map-toggle')
    press(p,'#city-map-content [data-place-id=police-station]')
    p.locator(GUIDE).wait_for()
    view(p);v.shot('police')
    v.weight('police')
    for i in range(1,7):
        follow(p)
        check_arrival(p,'police-station',i)
        use=p.locator(USE)
        stops.append(dict(no=i,next=p.locator(GUIDE).inner_text(),use=use.get_attribute('data-equipment') if use.is_visible() else ''))
        if i==5:v.shot('crossing')
    assert stops[-1]['use']=='studyTraffic'
    v.shot('table')
    origin=pose(p)
    v.weight('route')
    act(p,'e')
    root.wait_for()
    v.weight('game')
    shot('start','queue',['五回合'])
    turn('B');turn('A');turn('P')
    before=shot('mine','queue')
    pick('classroom')
    assert shot('copy',need=['跟著第 2 枚'])['codes']==['K1-BAP']*2
    enter('K1-HHH')
    peer=shot('peer',need=['已載入'])
    assert peer['codes']==['K1-HHH','K1-BAP']
    pick('watch','P')
    ped=shot('person',need=['試走多等 1 回合'])
    assert '還在排隊' in ped['cards'][0] and '第 3 回合通過' in ped['cards'][1]
    pick('watch','B')
    pick('undo')
    pick('try','B')
    assert shot('blocked',need=['B 閉格'])['codes']==['K1-HH','K1-BAP']
    pick('origin')
    assert shot('reset')['codes']==peer['codes']
    enter('K1-AB')
    assert shot('invalid',need=['第 2 回合 B 閉格'])['codes']==peer['codes']
    enter('k1-bap')
    pick('try','H')
    pick('try','B')
    assert shot('trial',need=['等 3 回合','第 5 回合通過'])['codes']==['K1-BAPHB','K1-BAP']
    pick('undo');pick('undo')
    pick('try','B');pick('try','B')
    assert shot('compare',need=['第 4 回合通過'])['codes']==['K1-BAPBB','K1-BAP']
    pick('back')
    assert shot('retained','queue')['tallies']==before['tallies']
    turn('H');turn('B')
    shot('win','result',['拼圖完成'],True)
    pick('classroom')
    assert shot('difference',need=['試走少等 1 回合'],done=True)['codes']==['K1-BAPBB','K1-BAPHB']
    pick('back')
    pick('record')
    shot('record','record',['0 / 0 / 0'],True)
    pick('back')
    pick('close')
    root.wait_for(state='detached')
    view(p);v.shot('returned')
    assert pose(p)==origin
    press(p,'#plaza')
    view(p);v.shot('plaza')
    v.weight('return')
    v.peak()
if __name__=='__main__':test_visit(check)
