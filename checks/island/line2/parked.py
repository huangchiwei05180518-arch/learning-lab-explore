"""Walk to five parked vehicles on the public route, without moving any rig."""
from foot import capture,done,gate,look,press,settle
from guided_trace import guided_leg
from browser import check_arrival,TOURS
from visit_receipt import test_visit

def check(v):
    p=v.page
    gate(v,'fire-station')
    p.set_default_timeout(180000)
    for start,key,count,angles in (
        ('fire','fire-station',8,{6:('pump-front',.736,-.094)}),
        ('patrol','police-station',13,{}),
        ('plane','aviation-terminal',17,{17:('plane-side',-2.072,.188)})):
        block,_,controls=TOURS[key]
        if start!='fire':
            press(p,'#city-map-toggle')
            press(p,'#city-map-content [data-place-id="'+key+'"]')
            p.wait_for_function("document.querySelector('#city-map').hidden&&!document.querySelector('#viewer[data-glide]')&&document.querySelector('#street-load').hidden")
            settle(p)
            capture(v,start+'-gate')
            v.weight(start+'-entry')
        for i in range(1,count+1):
            result=guided_leg(v,start+'-%02d'%i)
            check_arrival(p,key,i)
            pos=result['pose']
            assert block in result['near'] and not pos['flying'] and pos['mode']=='walk'
            if i in controls:assert result['control']==controls[i],result
            if i in angles:
                tag,yaw,pitch=angles[i]
                look(p,yaw,pitch)
                shot=capture(v,tag)
                assert all(abs(shot['pose'][a]-pos[a])<.001 for a in ('x','z','elevation'))
                look(p,pos['yaw'],pos['pitch'])
        v.weight(start+'-path')
    done(v)
if __name__=='__main__':test_visit(check)
