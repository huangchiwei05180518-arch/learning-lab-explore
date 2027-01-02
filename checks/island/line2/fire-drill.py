"""Walk the firehouse and check both the water indicator and moving shutter."""
import json,subprocess
from foot import *
from browser import TOURS,check_arrival,USE
from visit_receipt import test_visit
def plan():
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
        import {walks} from './city/architecture/visits.js';
        import {fire} from './city/architecture/sites.js';
        const walk=walks.find(t=>t.id==='fire-station');
        console.log(JSON.stringify({stops:walk.stops,via:walk.via,display:fire.gallery||null}));
    """]))
def toggle(v,tag):
    p=v.page
    last=p.locator(USE).inner_text()
    act(p,'e')
    p.wait_for_function("""a=>{const b=document.querySelector('#building-use');
      return !b.hidden&&b.innerText!==a}""",arg=last)
    return capture(v,tag)
def check(v):
    p=v.page
    site='fire-station'
    start=gate(v,site)
    look(p,0,.562);capture(v,'02-sky')
    look(p,start['yaw'],start['pitch'])
    layout=plan();v.data['layout']=layout
    block,count,controls=TOURS[site]
    assert len(layout['stops'])>=count
    for i,stop in enumerate(layout['stops'],1):
        button=p.locator(GUIDE).inner_text()
        assert button==('進消防局看接報' if i==1 else stop[0]),(i,button,stop)
        s=guide(v,'stop-%02d'%i)
        check_arrival(p,site,i)
        q=s['pose']
        if layout['display']:
            area=layout['display']['flags']
            if stop[0]=='過橋到訓練器材室':
                assert s['where']=='消防局・訓練塔連橋',s
            if stop[0]==layout['display']['finalLabel'] or any(
                    stop[0]=='看'+item['work']['name'] for item in layout['display']['items']):
                assert s['where']=='消防局・'+area,s
        assert block in s['near'] and not q['flying'],s
        assert hypot(q['x']-stop[1],q['z']-stop[2])<.001
        assert abs(q['elevation']-(stop[5] if len(stop)>5 else 0))<.001
        if i in controls:assert s['control']==controls[i],s
        area={'進門看接報':'值勤室','看消防裝備':'裝備區','到水箱車駕駛座':'車庫',
              '找街屋出口':'訓練教室','下樓回值勤室':'值勤室'}.get(stop[0])
        if area:assert s['where']=='消防局・'+area,s
        device={'找街屋出口':'streetExit','下樓回值勤室':'dockRadio'}.get(stop[0])
        if device:
            assert s['control']==device,s
            assert toggle(v,device+'-on')['text']!=s['text']
            assert toggle(v,device+'-off')['text']==s['text']
        if i in (4,5):
            key=controls[i];toggle(v,key+'-on')
            if i==5:
                look(p,pi,.08);capture(v,'bay-inside')
                look(p,stop[3],stop[4])
            assert toggle(v,key+'-off')['text']==s['text']
        gallery=layout['display']
        if gallery and stop[0]==gallery['finalLabel']:
            end=-gallery['end']
            assert abs(q['x']+gallery['x'])<.001
            landed=walk(v,'z',end-1.11,wall=True,height=gallery['height'])
            assert end+.108<=landed['z']<end+.48 and abs(landed['elevation']-gallery['height'])<.001
            capture(v,'wall')
            look(p,pi,.04);capture(v,'back')
            # Walk back without the guide and turn to the equipment. The
            # panel explains it, and stops when the visitor looks away.
            item=gallery['items'][-1];note=item['work']['note']
            walk(v,'z',-item['z'],height=gallery['height'],margin=.2)
            assert capture(v,'passing')['cue']!=note
            look(p,pi/2,-.06)
            assert capture(v,'near')['cue']==note
            look(p,pi,.04)
            assert capture(v,'away')['cue']!=note
            look(p,stop[3],stop[4])
        if i==1:
            look(p,-2.049,.031);capture(v,'window-a')
            look(p,stop[3],stop[4])
        if i==6:
            look(p,.711,.386);capture(v,'frontage')
            look(p,.492,-.207);capture(v,'depart')
            look(p,stop[3],stop[4])
        if i==7:
            look(p,.687,.225);capture(v,'rigs')
            look(p,stop[3],stop[4])
        if stop[0]=='下樓回值勤室':
            look(p,-2.049,.031);capture(v,'window-b')
            look(p,stop[3],stop[4])
    v.weight('indoor')
    here=pose(p)
    assert here['z']>40 and here['elevation']==0
    look(p,.36,.327);capture(v,'99-home')
    done(v)
if __name__=='__main__':test_visit(check)
