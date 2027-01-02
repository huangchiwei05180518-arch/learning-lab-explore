"""Travel with the actual ship controls, solve the first two trials and supply the outpost."""
from browser import USE,plaza,settle
from campus import press
from flight_brief import entry
from moon_observation import TASK,SNAP,control,stamp
from visit_receipt import test_visit
import flight
import lunar

NEEDED=['moon-base','moon-night']
WATER=NEEDED+['moon-oxygen']
# Buttons, balances and comparisons must fit before any automatic tap-scroll.
TARGETS="""d=>{
 const r=d.querySelector('div').shadowRoot,main=r.querySelector('main').getBoundingClientRect();
 const sel='.feedback, .choice button, #guess, .r-gauge, .r-tanks>div, .s-score, .s-plan button, .g-status, .g-clock, .g-timeline button';
 return [...r.querySelectorAll(sel)].map(b=>{
   const t=b.getBoundingClientRect();
   return {label:b.innerText,x:t.x,y:t.y,w:t.width,h:t.height,
     fits:t.top>=main.top-1&&t.bottom<=main.bottom+1&&t.x>=main.left-1&&t.right<=main.right+1,
     live:b.contains(r.elementFromPoint(t.x+t.width/2,t.y+t.height/2))};
 });
}"""


def snap(v,name,words,visible=True):
    p=v.page
    settle(p)
    row=p.locator(TASK).evaluate(SNAP)
    row['controls']=p.locator(TASK).evaluate(TARGETS)
    v.data['steps'].append(dict(tag=name,**row))
    v.shot(name)
    print(v.w,name,row['page'],row['learned'],row['visible'],flush=True)
    assert row['overflow']<2 and row['bottom']<=p.viewport_size['height']+1,row
    assert all(b['live'] and b['h']>=43 for b in row['buttons']),row
    assert all(word in row['text'] for word in words),row
    assert not visible or row['visible'],row
    assert all(c['fits'] and c['live'] for c in row['controls']),row
    return row


def depart(v):
    p=v.page
    p.evaluate(flight.ATTACHMENTS)
    v.weight('plaza')
    if v.touch and v.w>=600:
        # Horizontal handsets scroll down to the express links below the plaza.
        flight.from_plaza(p)
        v.shot('lobby')
    else:
        entry(p,v.dest,v.data)
    v.weight('spaceport')
    if v.touch:
        assert p.locator(USE).get_attribute('data-equipment')=='studyBoard'
        press(p,USE)
        flight.at(p,'ready')
        assert p.locator('#mission').get_attribute('data-view')=='3d'
    else:
        flight.launch(p)
    v.weight('board')
    flight.jump(p,61)
    v.weight('cupola')
    v.shot('cupola')
    lunar.direct(p)
    v.weight('surface')
    assert not any('lunar-base.min.js' in i['url'] for t in v.data['traffic'] for i in t['files'])
    v.data['surfaceBytes']=p.evaluate('crossings.at(-1).total')
    assert p.locator('#mission').get_attribute('data-view')=='3d'
    initial=lunar.frame(p)
    assert initial['odometer']==384400 and not initial['back'] and not stamp(p)
    v.shot('land')
    lunar.button(p,'base')
    root=p.locator(TASK)
    root.wait_for()
    files=v.weight('open')
    assert any('lunar-base.' in r['url'] for r in files)
    assert not root.locator('[data-do=w-open]').count()
    site=snap(v,'site',['低緯平原','336 h'])
    assert site['diagram']==940*370*4
    control(p,'motive','光暗長短')
    control(p,'quiz')
    snap(v,'observations',['直射日光'])
    for move in [('shade','shadow'),('water','不能'),('check',)]:control(p,*move)
    assert stamp(p)==NEEDED[:1] and not root.locator('[data-do=w-open]').count()
    control(p,'capacity',96)
    control(p,'full')
    snap(v,'night',['電池容量'])
    control(p,'fast')
    root.locator('h3.good').wait_for()
    assert stamp(p)==NEEDED
    snap(v,'powered',['672 h 全程供電'])
    control(p,'w-open')
    return initial


def water(v,detail):
    p=v.page
    root=p.locator(TASK)
    def supply(route):
        control(p,'w-send',route)
        assert root.locator('[data-do=w-run]').is_enabled()
        control(p,'w-run')
        root.locator('[data-do=w-back]').wait_for()

    assert root.locator('[data-do=w-run]').is_disabled()
    if detail:
        snap(v,'tanks',['凝結水 0','淨水 6','電 4','氧氣 2','先選兩處'])
        control(p,'w-note')
        assert root.locator('a').get_attribute('href').startswith('https://www.nasa.gov/reference/')
        snap(v,'reference',['電解','沒有換算'])
        control(p,'w-note')
    supply('beds')
    if detail:snap(v,'collect',['凝結水 1','淨水 4','電 4'])
    supply('beds')
    if detail:
        control(p,'w-send','beds')
        snap(v,'before',['氧氣這班靠庫存','氧氣 0','電 4'])
        control(p,'close')
        assert p.locator('#lunar-base').evaluate('e=>e===document.activeElement')
        lunar.button(p,'base')
        root.locator('[data-do=w-run]').wait_for()
        assert root.locator('[data-do=w-send][aria-pressed=true]').get_attribute('data-value')=='beds'
        supply('beds')
        snap(v,'short',['中斷','氧氣的庫存已用完','短缺 1'])
        assert stamp(p)==NEEDED
        control(p,'w-fix')
        snap(v,'retry',['重試第 3 班','淨水 2','氧氣 0','電 4'])
    supply('air')
    assert stamp(p)==NEEDED
    if detail:
        supply('grow')
        snap(v,'dry',['少 2 格淨水','凝結水 3','電 3'])
        assert stamp(p)==NEEDED
        control(p,'w-fix')
        assert root.locator('[data-do=w-run]').is_disabled()
        assert root.locator('[data-do=w-send][aria-pressed=true]').get_attribute('data-value')=='grow'
    control(p,'w-filter',2)
    if detail:
        snap(v,'purify',['淨化用電 2 格','製氧用電 1 格'])
        control(p,'w-run')
        root.locator('[data-do=w-new]').wait_for()
    else:
        supply('grow')
    assert stamp(p)==WATER
    snap(v,'result',['四班都足夠','回收 2 格水','淨水 0','電 0','氧氣 0','飲水 0','菜床 0','第 4 班'])
    if detail:
        control(p,'w-back')
        assert root.locator('h3.good').is_visible()
        control(p,'w-open')
        assert root.locator('[data-do=w-new]').is_visible()


def home(v,initial,earned):
    p=v.page
    g=p.locator
    v.weight('play')
    for legs in (v.data['traffic'][1:4],v.data['traffic'][4:]):
        assert sum(t['encoded'] for t in legs)<=96*1024
        assert sum(t['decoded'] for t in legs)<=320*1024
    control(p,'close')
    assert lunar.frame(p)['t']==initial['t']
    lunar.button(p,'go')
    lunar.button(p,'back')
    flight.at(p,'return')
    assert not lunar.frame(p)
    for _ in range(2):press(p,'#flight-speed')
    flight.at(p,'landed')
    flight.return_to_pad(p)
    v.weight('pad')
    assert p.evaluate('flightStorage.bytes')==0
    v.data['flightAttachments']=p.evaluate('flightStorage')
    v.shot('pad')
    if v.touch:
        press(p,'#plaza')
        p.wait_for_function("""()=>document.querySelector('#location').innerText==='中央廣場'
          && !document.querySelector('#viewer[data-glide]')
          && !performance.getEntriesByName('island:residency').at(-1)?.detail.some(r=>r.lod==='near')""")
    else:
        plaza(p)
    v.shot('return')
    v.weight('return')
    press(p,'.island-tools [data-passport]')
    g('[data-seal="'+earned[-1]+'"]').wait_for()
    seals=v.data['seals']=g('[data-seal]').all_inner_texts()
    assert len(seals)==len(earned) and stamp(p)==earned
    g('.pp-seals').scroll_into_view_if_needed()
    settle(p)
    v.shot('passport')
    press(p,'.pp-book')
    g('.pp-receipt').first.wait_for()
    targets=v.data['passportTargets']=g('.pp-receipt [data-return]').evaluate_all(
        'a=>a.map(b=>b.dataset.return)')
    assert targets==list(reversed(earned))
    v.shot('book')
    press(p,'.pp-close')
    assert p.evaluate('performance.getEntriesByType("navigation").length')==1
    v.peak()
    v.data['withDiagram']=max(v.data['peak']['total'],v.data['surfaceBytes']+v.data['steps'][0]['diagram'])
    assert v.data['withDiagram']<=flight.LIMIT and v.data['flightAttachments']['closed']==[0]


def check(v):
    initial=depart(v)
    water(v,True)
    home(v,initial,WATER)


if __name__=='__main__':test_visit(check)
