"""Arrivals, check-in, boarding gate, the public cabin and the aircraft on the apron."""
import json,subprocess,math
from foot import *
from browser import check_arrival,USE,TOURS
from visit_receipt import test_visit
from moving_camera import motion

def layout():
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
      import {walks} from './city/architecture/terminal.js';
      import {airfield as s} from './city/architecture/sites.js';
      import {rainBasin,vehicles,section,sectionRows} from './city/airport-landside.js';
      console.log(JSON.stringify({stops:walks[0].stops,via:walks[0].via,section:section.position,port:section.world(2.215,sectionRows[1]),vehicles,basin:rainBasin,world:s.world(rainBasin.x,rainBasin.z)}))
    """]))
def toggle(v,tag):
    p=v.page;old=p.locator(USE).inner_text()
    act(p,'e')
    p.wait_for_function("""last=>{const b=document.querySelector('#building-use');
      return !b.hidden&&!b.disabled&&b.innerText!==last;}""",arg=old)
    return capture(v,tag)
def windows(v,row):
    p=v.page
    x,z=row['port']
    u=row['section'][0]
    def pane(tag):
        q=pose(p)
        look(p,math.atan2(q['x']-x,q['z']-z),-.064)
        return capture(v,tag)['pose']
    first=pane('first-port')
    look(p,pi,.014)
    step=walk(v,'z',z,margin=.162)
    assert abs(step['z']-z)<.303,step
    look(p,pi/2,-.078)
    edge=walk(v,'x',x,wall=True)
    assert .413<u-edge['x']<=.636,edge
    other=pane('second-port')
    assert other['z']>first['z']+.417 and first['x']-other['x']>.445
    look(p,-pi/2,-.126)
    capture(v,'opposite-port')
    look(p,-pi/2,.006)
    home=walk(v,'x',u,margin=.163)
    assert abs(home['x']-u)<.241,home
    look(p,pi,-.035)
    capture(v,'row-aisle')
def check(v):
    p=v.page
    site='aviation-terminal'
    block,n,controls=TOURS[site]
    initial=gate(v,site)
    row=v.data['layout']=layout()
    assert len(row['stops'])==n
    assert not v.data['steps'][-1]['interior']
    p.evaluate('islandMotion.watch()')
    for i,stop in enumerate(row['stops'],1):
        assert p.locator(GUIDE).inner_text()==stop[0],(stop,pose(p))
        motion(v,'air-%02d'%i,lambda:guide(v,'stop-%02d'%i))
        result=v.data['steps'][-1]
        check_arrival(p,site,i)
        q=result['pose']
        assert not q['flying'] and q['mode']=='walk'
        assert block in result['near'] and not q['room'] and q['elevation']==0
        assert hypot(q['x']-stop[1],q['z']-stop[2])<.001
        if i==3:
            assert result['interior']
            v.weight('entry')
        elif i==11:v.weight('indoor')
        if i in controls:
            key=controls[i]
            assert result['control']==key,result
            r=toggle(v,key+'-on')
            assert r['control']==key,r
            assert toggle(v,key+'-off')['text']==result['text']
        water=math.atan2(q['x']-row['world'][0],q['z']-row['world'][1])
        angles={
          1:[('avenue',2.292,.217)],2:[('facade',2.079,.642)],
          3:[('water',water,.198),('canopy',water,1.008),('bowl',water,-.415)],
          5:[('hall',water,.224)],8:[('wall',.993,.079),('terminal',.011,.133)],
          10:[('runway',-1.982,.027),('oculus',water,.563)],
          11:[('sign',pi,.56)],12:[('motor',.204,-.244)],
          13:[('cabin',pi,.106)],14:[('aisle',pi,.053)],
          15:[('jet',-3.032,-.027)],16:[('tractor',.444,-.216)],
          17:[('side',-2.072,.188),('plane-window',1.496,.174)]
        }.get(i,[])
        for tag,a,b in angles:
            look(p,a,b);capture(v,tag)
        if i==14:windows(v,row)
        if angles:look(p,stop[3],stop[4])
    end=pose(p)
    assert hypot(end['x']-initial['x'],end['z']-initial['z'])<.001
    assert not v.data['steps'][-1]['interior']
    phases=p.evaluate("""crossings.filter(e=>e.id==='air/inside'&&
        ['interior-request','interior-ready','interior-release'].includes(e.phase))""")
    v.data['doorHistory']=phases
    assert [e['phase'] for e in phases]==['interior-request','interior-ready','interior-release'],phases
    # The forecourt and the display cabin never need passenger-hall equipment.
    assert not any(s['interior'] for s in v.data['steps'] if s['tag'] in ('stop-11','stop-12','stop-13','stop-14'))
    done(v)
if __name__=='__main__':test_visit(check)
