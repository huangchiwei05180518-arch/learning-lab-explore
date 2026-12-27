"""Follow the public shop pavement, both stalls and the rain court."""
import json,subprocess
from foot import *
from browser import USE,check_arrival,TOURS
from visit_receipt import test_visit
from moving_camera import motion
def layout():
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
        import {walks} from './city/architecture/market.js';
        import {marketSite as s} from './city/architecture/sites.js';
        console.log(JSON.stringify({stops:walks[0].stops,via:walks[0].via,entry:s.pose(s.entrances.market)}))
    """]))
def check(v):
    p=v.page
    gate(v,'clothing-shop')
    assert p.locator(USE).get_attribute('data-equipment')=='marketWalk'
    look(p,-.917,.064);capture(v,'approach')
    p.evaluate('islandMotion.watch()')
    def street():
        act(p,'e')
        p.wait_for_function("document.querySelector('#building-visit').innerText==='到入口取籃'",timeout=160000)
        p.wait_for_function("document.querySelector('#street-load').hidden")
    motion(v,'to-market',street)
    plan=v.data['layout']=layout()
    here=capture(v,'market')['pose']
    assert hypot(here['x']-plan['entry'][0],here['z']-plan['entry'][1])<.001
    look(p,0,.466);capture(v,'portal')
    look(p,.176,.682);capture(v,'crown')
    look(p,plan['entry'][2],plan['entry'][3])
    v.weight('outbound')
    block,count,controls=TOURS['market']
    assert count==len(plan['stops'])
    for i,stop in enumerate(plan['stops'],1):
        assert p.locator(GUIDE).inner_text()==stop[0],(stop,p.locator(GUIDE).inner_text())
        tag='stop-%02d'%i
        # Sample the entrance, rain court and return to the mall on each viewport.
        if i in (1,6,8):
            motion(v,'walk-%02d'%i,lambda:guide(v,tag))
            rec=v.data['steps'][-1]
        else:
            rec=guide(v,tag)
        check_arrival(p,'market',i)
        q=rec['pose']
        assert hypot(q['x']-stop[1],q['z']-stop[2])<.001 and q['mode']=='walk' and not q['flying'] and not q['room']
        if i in controls:
            key=controls[i]
            assert rec['control']==key
            for suffix in ['on','off']:
                label=p.locator(USE).inner_text()
                act(p,'e')
                p.wait_for_function("s=>document.querySelector('#building-use').innerText!==s",arg=label)
                state=capture(v,key+'-'+suffix)
            assert state['text']==rec['text']
        extra={
          1:[('hall',0,.118),('inside',-.047,.714)],
          2:[('roof',.435,1.053),('fork',.034,-.697)],
          3:[('green-vault',.902,.747)],
          4:[('fruit-vault',-1.306,.841)],
          5:[('court',0,.135)],
          6:[('rear',-3.102,.474)],
          7:[('return-vault',2.793,.795)],
          8:[('street',-.822,.126)]}.get(i,[])
        if extra:
            look(p,stop[3],.071)
            for tag,heading,pitch in extra:
                look(p,heading,pitch);capture(v,tag)
            look(p,extra[-1][1],.061);look(p,stop[3],.034);look(p,stop[3],stop[4])
    assert 6.5<q['x']<9.72 and p.url.endswith('?place=clothing-shop')
    v.weight('indoor')
    done(v)
if __name__=='__main__':test_visit(check)
