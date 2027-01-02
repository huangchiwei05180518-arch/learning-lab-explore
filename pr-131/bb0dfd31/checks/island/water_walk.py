"""Plaza → west walk → W → original junction, entirely on foot.
Use the release's route as a list of destinations. No scene or pose writes.
"""
from math import atan2,hypot,pi
from pathlib import Path
import subprocess,json
from browser import pose,act,follow
from campus import press
from field_walk import at
from line2.foot import look,walk
from window_route import start,capture
from visit_receipt import test_visit
from frame_samples import PROBE,collect

data="""import {northWalk,waterWalk,tower,approaches} from './city/architecture/z01-ground.js';
console.log(JSON.stringify({line:northWalk.slice(0,5).concat(waterWalk),...tower,approaches}));"""
tower=json.loads(subprocess.check_output(
    ['node','--input-type=module','-e',data],cwd=Path(__file__).resolve().parents[2]))
line=tower['line']

def inspect(v,plain=None):
    p=v.page
    v.weight('plaza')
    if plain is None:plain=v.w==320
    v.data['ordinary']=plain
    if plain:
        press(p,'#walk')
        at(p)
    else:start(p)
    p.evaluate(PROBE)
    def photo(tag,yaw=None,pitch=.015,location=None):
        if yaw is not None:look(p,yaw,pitch)
        at(p)
        capture(v,tag)
        shot=v.data['steps'][-1]
        if not p.locator('#building-visit').is_visible():shot['next']=''
        p.evaluate('tag=>window.sampleLeg=tag',tag)
        if location:
            assert shot['where']==location,shot
            inset=p.locator('#nearby-map:visible').get_attribute('aria-label')
            assert location in inset,inset
            shot['map']=inset
        if plain and (location or tag=='03-reverse') and v.w<440:
            # Read the same signs on the embedded view before expanding.
            # The heading and fullscreen key must stay on screen through E.
            hud=shot['hud']=p.evaluate("""()=>{
              const rect=s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.x,r.y,r.width,r.height]};
              return {top:rect('#viewer')[1],map:rect('#nearby-map'),key:rect('#scene-fullscreen'),name:rect('#location')};
            }""")
            if p.locator('#viewer').bounding_box()['height']<500:assert 0<hud['map'][2]<=48,hud
            assert min(hud['name'][1],hud['key'][1])>=-.5,(tag,hud)
        return shot
    def point(x,z):
        for _ in range(3):
            a=pose(p)
            dx,dz=x-a['x'],z-a['z']
            if hypot(dx,dz)<.366:return
            look(p,atan2(-dx,-dz))
            lx=abs(dx)>abs(dz)
            b=walk(v,'x'if lx else 'z',x if lx else z,margin=.215)
            if hypot(b['x']-x,b['z']-z)<.367:return
        raise AssertionError((x,z,b))
    signs={s['id']:s for s in tower['approaches']}
    def sign(tag,id,pitch):
        a,b=pose(p),signs[id]
        photo(tag,atan2(a['x']-b['x'],a['z']-b['z']),pitch,None if tag=='03-reverse' else b['name'])
    for i,k in enumerate(line):
        if i==3:continue # collinear
        point(*k)
        if i==0:
            photo('01-walk',0,.05)
            if plain:
                point(k[0],-.87)
                sign('01-park','park-west',-.18)
        if i==4:photo('01-fork',.08,.012)
        if i==5:
            photo('02-left',1.33,location='水塔步道')
            if plain:
                sign('02-branch','water-path',-.229)
                there=pose(p)
                for status in ('true','false'):
                    press(p,'#nearby-map')
                    p.locator('#nearby-map[aria-expanded="'+status+'"]').wait_for()
                    at(p)
                    assert pose(p)==there
                    if status=='true':capture(v,'02-expand')
                b=signs['water-path']
                side=b['x']-1.53
                point(side,b['z']+2.37)
                point(side,b['z']-2.77)
                sign('03-reverse','water-path',-.198)
                point(side,b['z']+2.37)
        if i==10:
            photo('03-track',1.049,.102,'水塔步道')
            v.weight('bend')
        if i==12:photo('03-corner',.287,.073)
        if i==13:
            photo('04-gate',.49,.287,'北側水塔')
            photo('04-entrance',0,.04)
        if i==14:photo('04-post',.173,.07)
        if plain and i==12:
            point(tower['axis'],tower['entrance']+2.42)
            sign('04-marker',tower['id'],-.263)
        if plain and i==13:
            follow(p)
            desk=photo('04-visit',location=tower['name'])
            assert desk['control']=='startRound'
            break
        if i==15:
            photo('05-head',1.056,.519)
            photo('06-dial',0,-.227)
    here=photo('06-face',0,-.431,'北側水塔')
    assert here['control']=='startRound' and here['near']==['water-tower'],here
    v.weight('north')
    def answer(tag,label,expected,alt=False):
        b=p.locator('#round-alt' if alt else '#building-use')
        assert b.is_visible()and label==b.inner_text(),(label,b.inner_text())
        old=pose(p)
        if alt:press(p,'#round-alt')
        else:act(p,'e')
        shot=photo(tag,location='北側水塔')
        assert expected in shot['cue'] and old==shot['pose'],shot
        if 'hud'in shot:assert abs(shot['hud']['top']-here['hud']['top'])<1.5,tag
        shot.update(choice=label)
        print(tag,shot['cue'],flush=True)
    answer('07-predict','試調水位','升高 1 m')
    answer('08-change','不變','28.65',True)
    if v.w==1280:
        answer('08-revise','改猜','升高 1 m',True)
        answer('08-again','會升高','28.65')
    answer('09-high','升高 1 m','38.46')
    answer('10-higher','再升 1 m','48.27')
    glass=photo('10-glass',1.056,.99)
    assert '5.80 m' in glass['cue'] and not glass['control'],glass
    look(p,0,-.431)
    answer('11-recall','想想原因','為什麼')
    answer('12-wrong','管子變寬','沒換',True)
    answer('13-right','落差變大','水柱越高')
    answer('14-reset','降回原位','28.65')
    follow(p)
    gate=photo('15-leave')
    assert not gate['control'] and gate['pose']['z']>tower['entrance']+1
    follow(p)
    desk=photo('16-guide')
    assert desk['control']=='startRound' and abs(desk['pose']['z']-tower['service'])<.03,desk
    look(p,0,-.48)
    q=walk(v,'z',tower['desk'],wall=True)
    assert 1.07<q['z']-tower['desk']<1.18,q
    photo('17-wall')
    for i in range(len(line)-2,-1,-1):
        if i==3:continue
        point(*line[i])
        if i==14:photo('18-return',pi)
        if i==10:photo('19-east',-pi/2)
        if i==5:photo('20-park',-2.92)
        if i==0:photo('21-back',-pi/2)
    v.weight('park-return')
    point(0,7.6)
    middle=photo('22-plaza',0)
    assert not middle['near'] and not middle['next'],middle
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'&&!document.querySelector('#viewer[data-glide]')")
    home=photo('home')
    assert not home['near'] and not home['control']
    v.weight('home')
    assert p.evaluate("performance.getEntriesByType('navigation').length===1&&!assets.overlap")
    v.peak()
    frames=v.data['frames']=collect(p)
    assert frames and min(q[2] for q in frames)>26
    assert max(leg['gap'] for leg in v.data['legs'])<.65

if __name__=='__main__':test_visit(inspect)
