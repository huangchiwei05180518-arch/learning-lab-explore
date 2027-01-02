"""Public map, actual taps/keyboard and unmodified walking through both teams."""
from browser import pose,GUIDE,USE,act,settle
from campus import press
from window_route import capture,enter,start,next_stop
from visit_receipt import test_visit

ALT='#round-alt'
QUIT='#round-quit'

def check(v):
    p=v.page
    def key(k):
        if v.touch:
            press(p,GUIDE if k=='f' else USE)
        else:
            act(p,k)

    def shot(tag):
        rec=capture(v,tag)
        step=v.data['steps'][-1]
        extra=p.evaluate("""()=>{
          const get=id=>document.getElementById(id);
          const labels=['round-alt','round-quit','building-use','building-visit','walking-cue'].map(get);
          return {controls:labels.filter(e=>e.getClientRects().length).map(e=>{
              const r=e.getBoundingClientRect();
              return {id:e.id,text:e.innerText,w:r.width,h:r.height,x:r.left,y:r.top,
                overflow:Math.max(e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight)};
            }),inside:performance.getEntriesByName('island:residency').at(-1).detail
              .some(a=>a.id==='gym/inside'&&a.lod==='local')};
        }""")
        step.update(extra)
        step['interior']=step['inside']
        for el in extra['controls']:
            assert el['overflow']<=2,(tag,el)
            assert el['y']>=0 and el['y']+el['h']<=v.data['height']+1,(tag,el)
            assert el['x']>=0 and el['x']+el['w']<=v.w+1,(tag,el)
        choices={el['id']:el for el in extra['controls']}
        if 'round-alt' in choices:
            # Both centres can still be clickable when the keyboard badge
            # covers the beginning of the other team's name. Check edges.
            a,b=choices['building-use'],choices['round-alt']
            gap=max(b['x']-a['x']-a['w'],a['x']-b['x']-b['w'],
                    b['y']-a['y']-a['h'],a['y']-b['y']-b['h'])
            assert gap>=6 and min(a['w'],a['h'],b['w'],b['h'])>=44,(tag,gap,a,b)
            step['teamGap']=gap
        if tag not in ('street','return','home'):
            assert step['inside'] and step['near']==['gym']
        return rec

    def do(label,tag,alternate=False):
        before=pose(p)
        b=ALT if alternate else USE
        assert label in p.locator(b).inner_text(),(tag,label,p.locator(b).inner_text())
        if alternate:press(p,ALT)
        else:key('e')
        settle(p)
        rec=shot(tag)
        assert before==pose(p)
        return rec

    def reach(label,tag,where):
        if label:
            assert label in p.locator(GUIDE).inner_text()
            key('f')
        p.locator(USE+'[data-equipment=roundUse]').wait_for(state='visible',timeout=145000)
        rec=shot(tag)
        assert p.locator(GUIDE).is_hidden()
        assert where in rec['where'],(tag,rec)
        return rec
    v.weight('plaza')
    start(p)
    enter(p,'sports','gym')
    outside=pose(p)
    shot('street')
    v.weight('arena')
    if v.w==844:
        key('f')
        p.locator(USE+'[data-equipment=startRound]').wait_for()
    else:next_stop(p,'sports',1,150000)
    assert shot('lobby')['control']=='startRound'
    assert all(p.locator('#play-'+key).is_visible() for key in ('court','hoop','fence'))
    v.weight('hall')
    lobby=pose(p)
    key('e')
    settle(p)
    assert pose(p)==lobby
    reach('服務臺領班牌','desk','大廳')
    assert all(p.locator('#play-'+key).is_hidden() for key in ('court','hoop','fence'))
    do('07','pass')
    reach('刷卡進場','gate','刷卡閘門')
    do('刷 07','open')
    reach('試櫃','cabinet','更衣')
    do('試開','unlock')
    do('關上','locked')
    reach('淋浴間','basin','淋浴間')
    do('打開','water')
    do('關閉','dry')
    reach('池邊','pool','游泳池')
    do('淨空','clear')
    v.weight('pool')
    away=v.w in (390,844)
    team='客隊' if away else '主隊'
    reach('第 2 排','seat','觀眾席第2排')
    assert .8<pose(p)['elevation']<.9
    wrong=do('02','mismatch',True)
    assert '再看' in wrong['cue'] and p.locator(GUIDE).is_hidden()
    do('00','matched')
    reach('記分臺','board','記分臺')
    assert pose(p)['elevation']==0
    do(team,'plus',away)
    assert p.locator(ALT).is_hidden()
    reach('交班','handover','大廳')
    final=do('交班','signed')
    assert '歸零' in final['cue'] and team in final['cue'] and p.locator(QUIT).is_hidden()
    assert '正門' in p.locator(GUIDE).inner_text()
    key('f')
    p.wait_for_function("""()=>document.querySelector('#building-visit').innerText==='進館看分區' &&
      !performance.getEntriesByName('island:residency').at(-1).detail.some(a=>a.id==='gym/inside'&&a.lod==='local')""",timeout=85000)
    shot('return')
    assert pose(p)==outside
    v.weight('return')
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場' && !document.querySelector('#viewer[data-glide]')",timeout=115000)
    assert not shot('home')['near']
    v.weight('home')
    v.peak()

test_visit(check,phones={390:844,320:568,844:390})
