"""Use the real plaza overview, including the edge shortcut behind the camera."""
from browser import settle
from rain_entry import inspect
from visit_receipt import test_visit

PIN='#markers .rain-pin[data-go="green-roof"]'


def overview(v,tag):
    p=v.page
    p.locator(PIN+' svg').wait_for()
    settle(p)
    v.shot(tag)
    boxes=p.locator('#markers .pin,#scene-fullscreen,#city-map-toggle,#walk,#city-flight-toggle,#location').evaluate_all("""els=>els.filter(el=>el.getClientRects().length).map(el=>{
      const {left:x,top:y,width:w,height:h}=el.getBoundingClientRect()
      const free=[.1,.5,.9].every(u=>[.2,.8].every(t=>el.contains(document.elementFromPoint(x+w*u,y+h*t))))
      return {id:el.dataset.go||el.id,x,y,w,h,free,name:el.innerText,clipped:el.scrollWidth>el.clientWidth+1}
    })""")
    v.data.setdefault('plaza',{})[tag]=boxes
    roof=next(b for b in boxes if b['id']=='green-roof')
    assert '綠坡展廊' in roof['name'] and roof['free'] and not roof['clipped'],roof
    assert roof['w']>=44 and roof['h']>=(44 if v.touch else 40),roof
    for b in boxes:
        if b is roof: continue
        assert (roof['x']+roof['w']<=b['x'] or b['x']+b['w']<=roof['x'] or
                roof['y']+roof['h']<=b['y'] or b['y']+b['h']<=roof['y']),(roof,b)


def check(v):
    overview(v,'start')
    inspect(v,PIN)
    overview(v,'returned')


if __name__=='__main__':
    test_visit(check)
