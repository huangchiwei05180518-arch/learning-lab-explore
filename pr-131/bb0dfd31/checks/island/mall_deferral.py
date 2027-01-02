"""Return to a mall that has no room in flight, then land and go upstairs.
Browser-only fixture. The scene limit is lowered in this page to sit between the
flight demand and the street demand, so the shipped 24 MiB refusal replays on
any machine. Flight, landing and walking use the public controls.
"""
from browser import GUIDE,pose,settle
from campus import press
from crossings import stride
from field_walk import at
from visit_receipt import test_visit
from window_route import capture,enter,next_stop

LIMIT='active:24*1024*1024'
FLIGHT='#city-flight-toggle'
NOTICE="""()=>{
  const e=document.querySelector('#street-load'),r=e.getBoundingClientRect(),b=e.querySelector('button');
  const hit=[...document.querySelectorAll('#viewer button,#island-stick,#nearby-map')].filter(n=>{
    const q=n.getBoundingClientRect(),s=getComputedStyle(n);
    return !e.contains(n)&&q.width&&s.visibility!=='hidden'&&q.left<r.right&&q.right>r.left&&q.top<r.bottom&&q.bottom>r.top;
  }).map(n=>n.id||n.className||n.innerText);
  const v=document.querySelector('#viewer').getBoundingClientRect();
  return {text:e.hidden?'':e.querySelector('span').innerText,role:e.querySelector('span').getAttribute('role'),
    button:!b.hidden,hit,busy:document.querySelector('#world').ariaBusy,
    inside:r.top>=v.top&&r.bottom<=v.bottom&&r.left>=v.left&&r.right<=v.right};
}"""


def visit(v):
    p=v.page
    warnings=v.data['warnings']=[]
    p.on('console',lambda m:warnings.append(m.text) if 'District ' in m.text else None)
    requests=lambda:p.evaluate("crossings.filter(t=>t.phase==='request'&&t.id==='mall').length")
    def notice(tag):
        settle(p)
        row=p.evaluate(NOTICE)
        v.data['steps'].append(dict(tag=tag,pose=pose(p),**row))
        v.shot(tag)
        print(v.w,tag,row,flush=True)
        return row
    v.weight('plaza')
    press(p,'#scene-fullscreen')
    enter(p,'clothing-shop','mall')
    files=v.weight('shop')
    assert not any('/cinema' in f['url'] for f in files),'the street paid for the cinema'
    # The installation guard counts the outgoing silhouette's arrays too.
    street=p.evaluate("""()=>{
      const last=x=>crossings.filter(t=>t.id==='mall'&&t.phase===x).at(-1);
      return last('admit').total+last('ready').near;
    }""")
    press(p,FLIGHT)
    p.locator(FLIGHT+'[aria-pressed=true]').wait_for()
    stride(p,'d',17)
    p.wait_for_function("crossings.some(m=>m.phase==='ready'&&m.id==='metro')")
    assert not notice('metro')['text']
    # Just above what the street needs. The wider ring of flight silhouettes
    # puts the same shop over it.
    limit=v.data['fixtureLimit']=street+.4*1024**2
    p.evaluate('n=>{window.sceneLimit=n}',limit)
    stride(p,'a',9.66)
    p.wait_for_function("crossings.some(t=>t.phase==='deferred'&&t.id==='mall')")
    held=notice('aloft')
    assert '商場' in held['text'] and '降落' in held['text'] and held['role']=='status',held
    assert held['inside'] and not held['hit'] and not held['button'] and held['busy']=='false',held
    before=requests()
    p.wait_for_timeout(900)
    assert requests()==before,'rebuilds without new room'
    press(p,FLIGHT)
    p.locator(FLIGHT+'[aria-pressed=false]').wait_for()
    p.wait_for_function("crossings.at(-1).near>0&&document.querySelector('#street-load').hidden",timeout=15000)
    landed=capture(v,'landed')
    assert landed['near']==['mall'] and '進店' in landed['next'],landed
    assert requests()==before+1,'one attempt on landing'
    assert warnings and all('deferred' in w for w in warnings),warnings
    shops=p.evaluate('crossings.at(-1)')
    p.evaluate('()=>{delete window.sceneLimit}')
    # Now climb. The cinema comes with the stairs and leaves with the visitor.
    enter(p,'cinema','mall')
    v.weight('entrance')
    assert p.evaluate("!crossings.some(t=>t.id==='mall/inside')")
    next_stop(p,'cinema',1)
    upstairs=capture(v,'tickets')
    assert upstairs['control']=='startSale',upstairs
    files=v.weight('cinema')
    assert sum('/cinema.min.js' in f['url'] for f in files)==1
    loaded=p.evaluate("performance.getEntriesByName('island:residency').at(-1).detail.find(r=>r.id==='mall/inside')")
    v.data['saved']=dict(cinema=loaded['total'],shops=shops['near'])
    print(v.w,'kept out of the shops',round(loaded['total']/1024**2,3),'MiB',flush=True)
    assert loaded['lod']=='local' and loaded['total']>2.6*1024**2
    press(p,'#plaza')
    at(p)
    assert p.evaluate("!performance.getEntriesByName('island:residency').at(-1).detail.some(r=>r.id.startsWith('mall/')||r.lod==='near')")
    v.weight('home')
    v.peak()
    assert not p.evaluate('assets.overlap')


def check(v):
    """Replace one number in this page, before the first visit is loaded."""
    def patch(route):
        r=route.fetch()
        body=r.text()
        assert body.count(LIMIT)==1
        route.fulfill(response=r,body=body.replace(LIMIT,'get active(){return globalThis.sceneLimit||24*1024*1024}'))
    v.page.route('**/architecture/resources.js*',patch)
    v.page.reload(wait_until='domcontentloaded')
    v.page.locator('#world').wait_for()
    v.page.wait_for_function("performance.getEntriesByName('island:residency').length>0")
    v.data['fixture']='scene limit lowered in the page for the flight leg'
    visit(v)


if __name__=='__main__':
    test_visit(check,phones={390:844,320:568,844:390})
