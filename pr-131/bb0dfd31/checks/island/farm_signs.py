"""Check the real greenhouse entrance and the first three stops, then return."""
from math import atan2
from browser import GUIDE,USE,act,settle,pose,visible_controls
from line2.foot import look
from field_walk import at,go
from campus import press,view
from label_space import HUD
from sign_reading import WATCH
from window_route import next_stop
from frame_samples import PROBE,collect
from visit_receipt import test_visit

# Read the same facade as the renderer. No angle or pose setters.
plates=WATCH.replace('civic,fire,mall','civic,fire,mall,farm').replace('const plates={',"""
  const {frontSign,rowSigns}=await import('./city/architecture/farm-plan.js');
  const plates={
    canopy:[farm,...frontSign],
    ...Object.fromEntries(rowSigns.map(([label,...pose])=>[label,[farm,...pose]])),
""").replace('width,height]=plates','width,height,yaw=0]=plates').replace(
    'site.world(x+i*width/2,z)',
    'site.world(x+i*width/2*Math.cos(yaw),z-i*width/2*Math.sin(yaw))')

def visit(v):
    p=v.page
    p.set_default_timeout(95000)
    v.weight('plaza')
    p.evaluate(plates)
    p.evaluate(PROBE)
    def shot(tag,*targets):
        settle(p)
        visible_controls(p)
        state=p.evaluate(HUD)
        state.update(tag=tag,pose=pose(p),where=p.locator('#location').inner_text(),
                     guide=p.locator(GUIDE).inner_text(),action=p.locator(USE).inner_text())
        if targets:
            state['targets']=list(targets)
            state['signs']={}
            offset=p.locator('#world').bounding_box()
            for k in ('canopy','育苗','觀察','採收'):
                sign=p.evaluate("k=>window.readDiagram(k)",k)
                x,y,u,d=sign['box']
                x-=offset['x'];u-=offset['x'];y-=offset['y'];d-=offset['y']
                gaps=[]
                for item in state['labels']+state['hud']:
                    a,b,c,h=item['rect']
                    dx=max(a-u,x-c);dy=max(b-d,y-h)
                    gaps.append([round(max(dx,dy),2),item['id'],item.get('text','')])
                sign['closest']=min(gaps)
                sign['conflicts']=[r for r in gaps if r[0]<3]
                sign['off']=u<=0 or d<=0 or x>=offset['width'] or y>=offset['height']
                state['signs'][k]=sign
            print(tag,{k:[round(n['frameGap'],1),n['closest'][:2]] for k,n in state['signs'].items()},flush=True)
        v.data['steps'].append(state)
        v.shot(tag)
        assert not state['gaps'],(tag,state['gaps'])
        for k in targets:
            sign=state['signs'][k]
            assert all(-1<z<1 for x,y,z in sign['corners']), (tag,k,sign)
            assert not sign['off'] and sign['frameGap']>=3,(tag,k,sign)
            assert not sign['conflicts'],(tag,k,sign)
        return state
    press(p,'#walk');view(p);at(p)
    go(p,'garden')
    view(p);at(p)
    # The embedded desktop view can fit all four faces. In portrait
    # turn down each side row; only require targets in the current view.
    centre=('canopy','觀察')
    front=centre if v.touch else (*centre,'育苗','採收')
    outside=shot('landing',*front)
    v.weight('farm')
    assert '番茄田' in outside['where']
    assert '看整座番茄田' in outside['guide']
    if v.touch:
        normal=outside['pose']
        for side,tag in [(1,'left'),(-1,'right')]:
            look(p,side*atan2(3.2,2.35),normal['pitch'])
            shot(tag,'育苗' if side>0 else '採收')
        look(p,normal['yaw'],normal['pitch'])
    press(p,'#scene-fullscreen')
    p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
    full=shot('full',*front)
    assert all(abs(outside['pose'][q]-full['pose'][q])<.03 for q in ('x','z','yaw','pitch'))
    next_stop(p,'garden',1)
    shot('rows',*front)
    next_stop(p,'garden',2)
    shot('aisle')
    next_stop(p,'garden',3)
    first=shot('nursery')
    assert p.locator(USE).get_attribute('data-equipment')=='seedling'
    assert not first['labels'] and p.locator('#nearby-map').is_visible()
    act(p,'e')
    flipped=shot('turned')
    assert flipped['action']!=first['action'] and flipped['pose']==first['pose']
    act(p,'e')
    assert shot('return-action')['action']==first['action']
    press(p,'#return-to-entry');at(p)
    street=shot('exit',*front)
    assert street['pose']==outside['pose'] and street['labels']
    v.weight('back')
    press(p,'#plaza');at(p)
    assert shot('plaza')['where']=='中央廣場'
    v.data["frames"]=collect(p)
    v.weight('home')
    v.peak()
if __name__=='__main__':test_visit(visit)
