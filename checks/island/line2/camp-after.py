from foot import *
from visit_receipt import test_visit
import json,subprocess
def layout():
    source="""import {campRooms,campGuide,campOrigin} from './city/camp-exhibition.js';
    console.log(JSON.stringify({halls:campRooms,origin:campOrigin,stops:campGuide(campRooms).stops}));"""
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',source]))
def check(v):
    p=v.page
    base=gate(v,'camp-visitor')
    model=layout();rooms=model['halls'];oz=model['origin']
    assert abs(base['x']-1)<.001 and abs(base['z']-58.5)<.001
    targets=[('02-square','')]
    for room in rooms:
        key='west' if room['side']<0 else 'east'
        targets.append((key+'-entry',''))
        for item in room['items']:
            targets.append((key+'-'+item['work']['id'],room['name']))
        targets.extend([(key+'-window',room['name']),(key+'-exit','')])
    targets.append(('99-return',''))
    v.data['layout']=model
    for (tag,owner),stop in zip(targets,model['stops'],strict=True):
        assert p.locator(GUIDE).inner_text()==stop[0],(stop,p.locator(GUIDE).inner_text())
        r=guide(v,tag)
        q=r['pose']
        assert owner in r['where'] if owner else '軍營展示區' in r['where'],r
        assert q['elevation']==0 and not q['room'] and not q['flying'] and q['mode']=='walk'
        assert hypot(q['x']-stop[1],q['z']-stop[2])<.001 and abs(remainder(q['yaw']-stop[3],2*pi))<.001
        if tag.endswith('-window'):
            room=next(h for h in rooms if h['name']==owner)
            end=room['end']+oz
            rear=walk(v,'z',end+1.5,wall=True)
            assert end-.314<rear['z']<end-.129 and abs(rear['x']-room['x'])<.001,(rear,end)
            key=tag.split('-')[0]
            wall=capture(v,key+'-wall')
            assert owner in wall['where']
            look(p,0,.178)
            capture(v,key+'-back')
    finish=pose(p)
    assert hypot(finish['x']-base['x'],finish['z']-base['z'])<.001
    done(v)
if __name__=='__main__':test_visit(check)
