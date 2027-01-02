"""Enter via public check-in, turn behind baggage claim, walk to the actual end and back."""
import json,subprocess
from foot import *
from browser import check_arrival
from visit_receipt import test_visit

def layout():
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
      import {walks} from './city/architecture/terminal.js';
      import {airfield as s} from './city/architecture/sites.js';
      const [original,extra]=walks;
      console.log(JSON.stringify({stops:original.stops,via:original.via,passage:extra?.stops,
        extension:s.gallery,wingVia:extra?.via,wall:s.envelope[3]}))
    """]))

def verify(q,stop):
    assert not q['room'] and q['mode']=='walk' and not q['flying'] and q['elevation']==0
    assert hypot(q['x']-stop[1],q['z']-stop[2])<.001,(stop,q)

def explore(v,row,monitor=None):
    p=v.page
    e=row.get('extension')
    look(p,pi,.197)
    capture(v,'arrival')
    look(p,pi,.015)
    if not e:
        wall=row['wall']
        q=walk(v,'z',wall+1,wall=True)
        assert wall-.226<q['z']<wall,q
        look(p,pi,.396);capture(v,'entrance')
        look(p,0,.042);capture(v,'return-belt')
        return
    start=walk(v,'z',e['front']+.658,margin=.204)
    assert start['z']>e['front']+.284
    capture(v,'entrance')
    if v.w==390 and monitor:
        # Walk back just over the threshold. Do not snap to the guided exit.
        look(p,0,.025)
        pos=walk(v,'z',row['wall']-.348,margin=.174)
        assert row['wall']-.63<pos['z']<row['wall']
        assert capture(v,'manual-return')['next']==row['stops'][9][0]
        look(p,pi,.015)
        walk(v,'z',e['front']+.658,margin=.204)
        assert capture(v,'re-enter')['next']==row['passage'][0][0]
    stops=row['passage']
    assert len(stops)==len(e['items'])+2
    def goto(stop,tag):
        assert p.locator(GUIDE).inner_text()==stop[0],(stop,pose(p),p.locator(GUIDE).inner_text())
        if monitor:
            monitor(v,'tour-'+tag,lambda:guide(v,tag))
            r=v.data['steps'][-1]
        else:
            r=guide(v,tag)
        verify(r['pose'],stop)
        return r
    for n,(stop,t) in enumerate(zip(stops[:-2],e['items'],strict=True),1):
        r=goto(stop,'exhibit-%02d'%n)
        assert t['work']['name'] in r['where'] and r['interior'],r
        look(p,stop[3],.284);capture(v,'label-%02d'%n)
        if n==len(e['items']):
            look(p,stop[3],-.165)
            q=walk(v,'x',t['x'],wall=True)
            assert t['base'][0]-.298<q['x']<t['base'][0]-.115,q
            capture(v,'case-edge')
            look(p,pi/2,.021)
            q=walk(v,'x',e['x']-.653,margin=.25)
            assert abs(q['x']-e['x']+.653)<.265
            look(p,1.515,.119);capture(v,'side-window')
    goto(stops[-2],'back-window')
    look(p,pi,.103)
    q=walk(v,'z',e['back']+.501,wall=True)
    assert e['end']-.315<q['z']<e['end']-.114,q
    capture(v,'rear-wall')
    look(p,0,.032);capture(v,'reverse')
    goto(stops[-1],'return-belt')
    assert not p.locator(GUIDE).is_hidden()
    assert p.locator(GUIDE).inner_text()==row['stops'][9][0],pose(p)

def check(v):
    p=v.page
    site='aviation-terminal'
    gate(v,site)
    row=v.data['layout']=layout()
    for i,stop in enumerate(row['stops'][:11],1):
        assert p.locator(GUIDE).inner_text()==stop[0],(i,stop,pose(p),p.locator(GUIDE).inner_text())
        r=guide(v,'stop-%02d'%i)
        check_arrival(p,site,i)
        verify(r['pose'],stop)
        if i==3:v.weight('entry')
        if i==9:
            v.weight('toBelt')
            explore(v,row)
            v.weight('collection')
    assert not r['interior']
    done(v)
if __name__=='__main__':test_visit(check)
