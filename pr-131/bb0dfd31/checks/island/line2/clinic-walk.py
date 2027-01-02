"""Enter through the old hospital lock, work at all three integrated tables, then go outside."""
from foot import *
from browser import tour_order,TOURS,check_arrival
from visit_receipt import test_visit
import json,subprocess

def layout():
    js="""
    import {walks} from './city/architecture/clinic.js';
    import {clinic} from './city/architecture/sites.js';
    const e=clinic.gallery;
    console.log(JSON.stringify({stops:walks[0].stops,via:walks[0].via,
        pool:e&&clinic.world(-e.beds[1][0],0)[0],last:e?.finalLabel,items:e?.items}));
    """
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',js]))
def check(v):
    p=v.page
    start=gate(v,'hospital')
    plan=layout()
    v.data['layout']=plan
    block,count,controls=TOURS['hospital']
    final=len(plan['stops'])
    assert final>=count
    for i in tour_order('hospital',final):
        stop=plan['stops'][i-1]
        tag='stop-%02d'%i if i<=count-2 else 'return-%d'%(i-final+2) if i>final-2 else 'rear-%02d'%(i-count+2)
        assert p.locator(GUIDE).inner_text()==stop[0],(stop,p.locator(GUIDE).inner_text())
        rec=guide(v,tag);q=rec['pose']
        check_arrival(p,'hospital',i)
        assert block in rec['near'],rec
        if tag.startswith('rear-'):
            room='花園' if stop[0] in ('走到橫向步道','沿水池看花園','沿金黃線回醫院') else '衛教操作區'
            assert rec['where']=='教學醫院・'+room,rec
        elif tag in ('stop-03','stop-10','return-1'):
            assert rec['where']=='教學醫院・衛教大廳',rec
        assert hypot(q['x']-stop[1],q['z']-stop[2])<.001 and abs(remainder(q['yaw']-stop[3],2*pi))<.001
        if i==2:v.weight('entry')
        if stop[0]=='走到橫向步道':v.weight('garden')
        if tag=='return-1':v.weight('reentry')
        if i==1:
            look(p,0,.673);capture(v,'02-crown')
            look(p,stop[3],stop[4])
        if i in controls:
            key=controls[i]
            assert rec['control']==key,(rec,key)
            if key!='studyBody':
                act(p,'e');on=capture(v,key+'-on');assert on['text']!=rec['text']
                act(p,'e');off=capture(v,key+'-off');assert off['text']==rec['text']
        if tag.startswith('rear-') and rec['control']:
            item=next(r for r in plan['items'] if r['input']==rec['control'])
            work=item['work']
            assert stop[0]=='看'+work['name'] and work['note']==rec['cue'],rec
            for once in [True,False]:
                act(p,'e')
                p.wait_for_function("!document.querySelector('#building-use').hasAttribute('aria-busy')")
                result=capture(v,work['id']+('-on' if once else '-off'))
                check_arrival(p,'hospital',i)
                assert result['text']==item['control'][int(once)] and result['pose']==q,result
                assert result['cue']==(item['change'] if once else work['note']),result
        if stop[0]==plan.get('last'):
            edge=plan['pool']
            q=walk(v,'x',edge-.62,wall=True)
            assert edge+.113<q['x']<edge+.39,(edge,q)
            capture(v,'wall')
            look(p,pi,.121);capture(v,'back')
    assert len([r for r in v.data['steps'] if r['tag'].endswith('-on') and
                r['control'].startswith('health-')])==len(plan.get('items',[]))
    end=pose(p)
    assert hypot(end['x']-start['x'],end['z']-start['z'])<.001
    # Keep a record of the front / garden thresholds. Nothing is
    # allowed to pin a second copy or leak the lobby into the street.
    if p.evaluate("crossings.some(q=>q.id==='clinic/inside')"):
        doors=p.evaluate("""crossings.filter(q=>q.id==='clinic/inside'&&
            ['interior-ready','interior-release'].includes(q.phase))""")
        v.data['doorHistory']=doors
        # A third, still building room would escape a ready/released count.
        requests=p.evaluate("crossings.filter(q=>q.id==='clinic/inside'&&q.phase==='interior-request')")
        v.data['doorRequests']=requests
        assert len(requests)==2,requests
        assert [q['phase'] for q in doors]==['interior-ready','interior-release']*2,doors
    done(v)
if __name__=='__main__':test_visit(check)
