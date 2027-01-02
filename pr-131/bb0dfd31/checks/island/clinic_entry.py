"""Press the actual walk controls. Observe the camera and the two rendered
pairs of panels without placing a visitor, changing clocks or forcing a load.
"""
from math import pi
from browser import act,pose,settle
from campus import press
from field_walk import at,go,forward
from window_route import start,capture
from line2.foot import look,walk,along
from frame_samples import PROBE,collect
from visit_receipt import test_visit

WATCH="""async()=>{
  const {Object3D,PerspectiveCamera}=await import('three');
  const track=window.hallTrace={rows:[],leg:'start'};
  const panel=Object3D.prototype.updateMatrix;
  Object3D.prototype.updateMatrix=function(...args){
    const r=panel.apply(this,args);
    const {gate,side,rear,urgent}=this.userData;
    if(gate&&!rear&&!urgent&&side===1)track[gate]=this.position.x;
    return r;
  };
  const proto=PerspectiveCamera.prototype;
  const update=proto.updateMatrixWorld;
  let last;
  proto.updateMatrixWorld=function(...args){
    const result=update.apply(this,args);
    if(this.near===.08){
      const {leg,outer,inner}=track;
      const {x,z}=this.position;
      const row=[leg,x,z,outer,inner];
      if(!last||row.some((k,i)=>last[i]!==k))track.rows.push(row);
      last=row;
    }
    return result;
  };
}"""

def inspect(v):
    p=v.page
    v.weight('plaza')
    start(p)
    go(p,'hospital')
    p.evaluate(WATCH)
    p.evaluate(PROBE)
    def leg(tag):p.evaluate('s=>{window.sampleLeg=hallTrace.leg=s}',tag)
    def snap(tag):
        at(p)
        return capture(v,tag)
    def lane(z,d=1):
        return walk(v,'z',z,d,margin=.176)
    snap('street')
    v.weight('gate')
    look(p,0,0)
    leg('enter')
    a=lane(7.393)
    if 8.9<a["z"]<9.24:
        snap("load-stop")
        a=lane(7.393)
    assert abs(a['z']-7.393)<.4,a
    snap('entrance')
    v.weight('inside')
    leg('axis')
    b=lane(-1.02)
    assert abs(b['z']+1.02)<.4,b
    assert snap('aisle')['where'].endswith('衛教操作區')
    leg('return')
    c=lane(12.739,-1)
    snap('out')
    assert abs(c['z']-12.739)<.4,c
    v.weight('out')
    # Tall white van on the right. First press straight, then slide
    # diagonally past the van to the opening. Try to push through the jamb.
    leg('van')
    along(v,'x',-22.46,-pi/2)
    look(p,0,0)
    van=walk(v,'z',6.9,wall=True)
    snap('van')
    assert 10.54<van['z']<10.76 and van['x']>-23.4,van
    leg('slide')
    look(p,.384,0)
    for _ in range(4):
        middle=walk(v,'z',8.88,margin=.063)
        if middle['z']<9.23:break
    snap('side')
    assert abs(middle['x']+25)<1.32 and 8.5<middle['z']<9.24,middle
    look(p,-pi/2,0)
    wall=walk(v,'x',-21.59,wall=True)
    snap('jamb')
    assert -23.94<wall['x']<-23.70 and 8.48<wall['z']<9.27,wall
    look(p,0,0)
    leg('guide')
    forward(v,'lobby')
    if v.data['steps'][-1]['control']!='checkIn':
        forward(v,'desk')
    assert v.data['steps'][-1]['control']=='checkIn'
    v.weight('guide')
    def use(selector,key):
        if v.touch:press(p,selector)
        else:
            p.locator('#world').focus()
            act(p,key)
        settle(p)
    use('#building-use','e')
    assert '收回 B11' in snap('registered')['text']
    leg('leave')
    assert '走回醫院正門' in p.locator('#return-to-entry').inner_text()
    press(p,'#return-to-entry')
    p.wait_for_function("document.querySelector('#building-visit').innerText==='停下來'")
    use('#building-visit','f')
    wait=pose(p)
    p.wait_for_timeout(370)
    assert pose(p)==wait and wait['z']<12.6
    snap('paused')
    use('#building-visit','f')
    p.wait_for_function("document.querySelector('#building-visit').innerText==='沿青綠線進大廳'")
    snap('again')
    assert pose(p)==v.data['steps'][0]['pose']
    leg('ticket')
    forward(v,'in-again')
    forward(v,'keep-ticket')
    assert '收回 B11' in v.data['steps'][-1]['text']
    use('#building-use','e')
    assert '報到取 B11' in snap('clear')['text']
    press(p,'#return-to-entry')
    p.wait_for_function("document.querySelector('#building-visit').innerText==='沿青綠線進大廳'")
    snap('repeated')
    assert pose(p)==v.data['steps'][0]['pose']
    leg('plaza')
    press(p,'#plaza')
    snap('home')
    v.data['frames']=collect(p)
    assert all(row[2]>26 for row in v.data['frames'])
    v.weight('return')
    v.peak()
    rows=v.data['passage']=p.evaluate('hallTrace.rows')
    results=v.data['doors']={}
    for tag in ('enter','return','slide','guide','leave','ticket'):
        seen={}
        for k,x,z,o,i in rows:
            if k==tag and 7<=z<=11.55:seen[x,z]=(o,i)
        for (x,z),(o,i) in seen.items():
            assert not (o and i),'open sightline'
            for sill,width in ((9.618,o),(8.214,i)):
                if abs(z-sill)<.213:
                    assert width>1.39 and width-abs(x+25)>.10,(tag,x,z,width)
        if tag in ('guide','slide'):continue
        crossing=[(x,z) for x,z in seen if 8.198<=z<=9.639]
        assert len(crossing)>5 and all(abs(x+25)<1.295 for x,z in crossing),crossing
        print(tag,'door samples',len(seen),'between sills',len(crossing))
        results[tag]=len(crossing)
    opening=[o for (k,x,z,o,i) in rows if k=='enter' and z>9.618 and o and .01<o<1.38]
    results['opening']=len(set(opening))
    print('opening increments',results['opening'],'straight',b['z'])
    assert results['opening']>=4

if __name__=='__main__':
    test_visit(inspect)
