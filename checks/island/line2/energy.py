"""Walk the installed lesson route and the current rear collection."""
import json,subprocess,os
from foot import *
from browser import TOURS,check_arrival
from visit_receipt import test_visit

def layout(hall):
    script="""
    const kind=process.argv[1];
    const {walks}=await import('./city/architecture/'+kind+'-studio.js');
    const sites=await import('./city/architecture/sites.js');
    const room=kind==='power'?sites.gridHall:sites.waferLab;
    const walk=walks[0];
    console.log(JSON.stringify({stops:walk.stops,annex:room.extension||null,via:walk.via}));
    """
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',script,hall]))

def check(v,hall):
    p=v.page
    place=hall+'-hall'
    block,count,controls=TOURS[place]
    origin=gate(v,place)
    plan=layout(hall);ext=plan['annex']
    v.data['layout']=plan
    look(p,pi,.728);capture(v,'02-crown')
    look(p,pi,origin['pitch'])
    core=count-2
    assert len(plan['stops'])>=count
    for i,stop in enumerate(plan['stops'],1):
        key='stop-%02d'%i if i<=core else 'return-%d'%(i-len(plan['stops'])+2) if i>len(plan['stops'])-2 else 'rear-%02d'%(i-core)
        assert p.locator(GUIDE).inner_text()==stop[0],(stop,p.locator(GUIDE).inner_text())
        rec=guide(v,key);q=rec['pose']
        check_arrival(p,place,i)
        assert q['elevation']==0 and q['mode']=='walk' and not q['room'] and not q['flying']
        assert rec['near']==[block],rec
        assert hypot(q['x']-stop[1],q['z']-stop[2])<.001 and abs(remainder(q['yaw']-stop[3],2*pi))<.001
        if i in controls:assert rec['control']==controls[i],(i,rec)
        if rec['control'] in ['gridCall','waferCall']:
            act(p,'e');on=capture(v,'control-on')
            assert rec['text']!=on['text']
            act(p,'e');off=capture(v,'control-off')
            assert rec['text']==off['text']
        if ext and stop[0]==ext['finalLabel']:
            end=ext['end']
            rear=walk(v,'z',end+1.5,wall=True)
            assert end-.33<rear['z']<end-.115,(rear,end)
            capture(v,'wall')
            look(p,0,.163)
            capture(v,'back')
    finish=pose(p)
    assert hypot(finish['x']-origin['x'],finish['z']-origin['z'])<.001
    # Back up along the public pavement for a whole-frontage view.
    v.weight('indoor')
    along(v,'z',39.263,pi,-1)
    look(p,pi,.346)
    rec=capture(v,'99-street')
    assert rec['pose']['z']<41.05
    done(v)

if __name__=='__main__':test_visit(lambda v:check(v,os.environ.get('HALL','power')))
