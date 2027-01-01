"""Physical walk around both ends of each table. Use normal controls for
every movement. Read the source plan only to select the end of a held key."""
import json,subprocess
from math import pi, atan2, hypot
from browser import pose
from campus import press
from field_walk import at,go
from window_route import start,capture
from visit_receipt import test_visit
from line2.foot import walk,along,look
from clinic_shift import choose
from frame_samples import PROBE,collect


def inspect(v):
    p=v.page
    js="""
    import {clinic as site} from './city/architecture/sites.js';
    const {items,room}=site.gallery;
    console.log(JSON.stringify({room:site.bounds(room.bounds),
       stands:items.map(({work:{id},plate:[u,y,w],input,bounds,view,dir})=>({
         id,view:site.pose(view),plate:site.world(u,w),dir,input,bounds:site.bounds(bounds)
       }))}));
    """
    plan=v.data['layout']=json.loads(subprocess.check_output(['node','--input-type=module','-e',js]))
    v.weight('plaza')
    start(p);go(p,'hospital')
    v.weight('arrival')
    p.evaluate(PROBE)
    press(p,'#clinic-case');choose(v,'education')
    p.locator('#building-use[data-equipment="health-joint"]').wait_for(timeout=98000)
    at(p)
    v.weight('entry')
    west,east,north,south=plan['room']
    expected={'joint':['看脊柱','看髖關節'],'column':['看眼球剖面','看脊柱'],'eye':['走到醫院北門','看眼球剖面']}
    def sight(obj,back):
        x,z=obj['plate']
        q=pose(p)
        yaw=atan2(q['x']-x,q['z']-z)
        look(p,yaw,atan2(.91,hypot(q['x']-x,q['z']-z)) if back else obj['view'][3])
        tag=obj['id']+('-back' if back else '-front')
        record=capture(v,tag)
        assert record['where'].endswith('衛教操作區'),record
        assert record['next']==expected[obj['id']][int(back)],record
        if back:assert not record['control'],record
        else:assert record['control']==obj['input'],record
        p.evaluate('s=>window.sampleLeg=s',tag)
    for i,obj in enumerate(plan['stands']):
        x,z,heading,pitch=obj['view']
        direction=obj['dir']
        if i:
            along(v,'x',x,-pi/2 if pose(p)['x']<x else pi/2)
            along(v,'z',z,0 if pose(p)['z']>z else pi)
        sight(obj,False)
        look(p,heading)
        index=3 if direction>0 else 2
        edge=obj['bounds'][index]
        probe=walk(v,'z',edge-direction*.61,wall=True)
        assert .123<direction*(probe['z']-edge)<.329,probe
        capture(v,obj['id']+'-bumper')
        along(v,'z',z,heading,-1)
        side=1 if i<2 else -1
        boundary=west if side==1 else east
        look(p,pi/2*side)
        corner=walk(v,'x',boundary-side*.68,wall=True)
        assert .11<side*(corner['x']-boundary)<.29,corner
        # Glance diagonally at the wall and press into the corner, then
        # follow the side edge past the model, staying entirely indoors.
        far=north if direction>0 else south
        look(p,heading+direction*side*.32)
        last=walk(v,'z',far-direction*.66,wall=True)
        assert .11<direction*(last['z']-far)<.30,last
        assert .106<side*(last['x']-boundary)<.33,last
        along(v,'x',x,-pi/2*side)
        sight(obj,True)
        look(p,pi/2*side)
        walk(v,'x',boundary-side*.68,wall=True)
        along(v,'z',z,heading,-1)
    v.data['frames']=collect(p)
    press(p,'#plaza');at(p)
    capture(v,'home')
    v.weight('return')
    v.peak()


if __name__=='__main__':test_visit(inspect,phones={320:568,390:844})
