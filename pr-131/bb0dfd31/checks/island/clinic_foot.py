"""A free walk across both connecting doors, the emergency door and main gate.
Look and walk use real drag and pad/keyboard inputs. Coordinates only set the
end conditions of a hold. No guide, position writes, clocks or loaded scenes.
"""
from math import pi
from browser import pose
from campus import press
from field_walk import go, at
from line2.foot import along, look, walk
from window_route import start, capture
from visit_receipt import test_visit
from frame_samples import PROBE, collect


def inspect(v):
    p=v.page
    def photo(tag,where='教學醫院'):
        at(p)
        row=capture(v,tag)
        assert where in row['where'],row
        p.evaluate('s=>window.sampleLeg=s',tag)
        return row

    v.weight('plaza')
    start(p)
    go(p,'hospital')
    p.evaluate(PROBE)
    photo('gate');v.weight('arrival')
    def street(x):
        along(v,'x',x,pi/2 if x<pose(p)['x']else -pi/2)
    def lane(z):
        along(v,'z',z,0 if z<pose(p)['z']else pi)
    street(-35.974)
    look(p,0,.28)
    photo('red')
    lane(6.2);look(p,pi/2)
    assert photo('priority','急診檢傷')['control']=='studyCare'
    lane(4.28);look(p,pi/2)
    assert photo('west','西翼走道')['next']=='回衛教大廳'
    v.weight('entry')
    street(-31.918);lane(2.13)
    photo('desk','門診')
    pos=walk(v,'z',-.5,wall=True)
    assert .77<pos['z']<1.38,pos
    lane(4.28)
    street(-27.1)
    photo('through','衛教大廳')
    street(-32.648);lane(6.17)
    photo('pickup','藥局')
    street(-30.916)
    lane(7.157)
    street(-25);look(p,0)
    photo('east','衛教大廳')
    lane(12.74);look(p,0,.34)
    photo('returned')
    assert abs(pose(p)['x']+25)<.4 and abs(pose(p)['z']-12.739)<.41
    v.weight('release')
    v.data['frames']=collect(p)
    assert not any(f[2]<27 for f in v.data['frames'])
    go(p,'shuttle-plaza')
    photo('shuttle','教學接駁・中央廣場');v.weight('bus')
    go(p,'garden')
    photo('farm','番茄田');v.weight('garden')
    go(p,'hospital')
    photo('again');v.weight('return')
    press(p,'#plaza');at(p);capture(v,'home');v.weight('back')
    v.peak()


if __name__=='__main__':
    test_visit(inspect,phones={390:844,320:568})
