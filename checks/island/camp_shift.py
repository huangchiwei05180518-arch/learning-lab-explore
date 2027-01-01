"""Take the public shift. Click visible buttons, never write progress or pose."""
from math import pi
from line2.foot import look, along
from browser import pose, settle
from campus import press
from field_walk import go, at, use, screen, button, stamps
from window_route import start, capture
from visit_receipt import test_visit

DESK='#camp-round'
E='#building-use'
F='#building-visit'


def press_desk(p,action,number=None):
    selector=DESK+' [data-do="'+action+'"]'
    if number is not None:
        selector+=f'[data-value="{number}"]'
    press(p,selector)


def check_card(v,tag,kind='task',expected=''):
    p=v.page
    panel=p.locator(DESK+'[open][data-page="'+kind+'"]')
    panel.wait_for(timeout=16000)
    settle(p)
    record=panel.evaluate("""el=>{
      const r=el.getBoundingClientRect(),root=el.querySelector('div').shadowRoot;
      const m=root.querySelector('main'),buttons=[...root.querySelectorAll('button')].map(b=>{
        const t=b.getBoundingClientRect();
        return {label:b.innerText,w:t.width,h:t.height,clear:t.left>=r.left&&t.right<=r.right+1&&
          t.top>=r.top&&t.bottom<=r.bottom+1&&b.scrollWidth<=b.clientWidth+1&&
          b.contains(root.elementFromPoint(t.left+t.width/2,t.top+t.height/2))};
      });
      return {copy:m.innerText,buttons,over:Math.max(el.scrollHeight-el.clientHeight,m.scrollHeight-m.clientHeight),
        within:r.top>=0&&r.bottom<=innerHeight+.5&&r.left>=0&&r.right<=innerWidth+1};
    }""")
    record.update(tag=tag,page=kind,stamps=stamps(p),pose=pose(p))
    v.data.setdefault('desks',[]).append(record)
    v.shot(tag)
    print(v.w,tag,record['copy'][:54].replace('\n',' '),record['stamps'],flush=True)
    assert expected in record['copy'] and record['within'] and record['over']<=1,record
    assert all(b['clear'] and b['w']>=43 and b['h']>=43 for b in record['buttons']),record
    return record


def inspect(v,post=None):
    prior=[]
    p=v.page
    v.weight('plaza')
    start(p)
    go(p,'camp-visitor')
    v.weight('camp')
    entry=capture(v,'entry')
    assert entry['control']=='studyField' and entry['where']=='軍營' and entry['next']=='到哨所報到',entry
    assert not stamps(p)
    if v.w==320 or post:
        use(v)
        screen(v,'menu','gate',0)
        v.weight('desk')
        button(p,'duty')
    else:
        if v.touch:press(p,F)
        else:
            p.locator('#world').focus()
            p.keyboard.press('f')
    stages=[('gate','營門哨所'),('locker','營舍'),('muster','操場'),('track','訓練場'),('lamp','警戒棚'),('log','指揮所')]
    for i,(tag,where) in enumerate(stages):
        p.locator(E+'[data-equipment=studyCampDuty]').wait_for(timeout=95000)
        at(p)
        live=capture(v,tag)
        assert where in live['where'] and live['control']=='studyCampDuty' and p.locator(F).is_hidden(),live
        assert stamps(p)==prior
        if i==1:v.weight('rear')
        if v.touch:press(p,E)
        else:
            p.locator('#world').focus()
            p.keyboard.press('e')
        check_card(v,tag+'-task','pace' if i==3 else 'task')
        if i==0:
            v.weight('shift')
            if v.w==390:
                press_desk(p,'choose',0)
                check_card(v,'incorrect',expected='海隊')
                before=pose(p)
                press_desk(p,'close')
                at(p)
                assert pose(p)==before
                assert capture(v,'held')['control']=='studyCampDuty'
                assert not stamps(p)
                press(p,E)
                check_card(v,'resume',expected='2 / 3')
                for _ in range(2):press_desk(p,'choose',0)
                check_card(v,'retry','failed')
                assert not stamps(p)
                press_desk(p,'again')
                check_card(v,'fresh',expected='3 / 3')
        if i<3:
            press_desk(p,'choose',[1,2,0][i])
        if i==3:
            press_desk(p,'mode',2)
            for k in range(4):
                press_desk(p,'tick')
                press_desk(p,'tick')
                if k==0:check_card(v,'centre','pace','亮帶內')
                press_desk(p,'foot',k%2)
        if i==4:
            if post:prior=[post(v)]
            press_desk(p,'observe',1)
        if i==5:
            if v.w==390:
                press_desk(p,'relay',0)
                check_card(v,'recall',expected='不符')
                assert stamps(p)==prior
            press_desk(p,'relay',1)
            check_card(v,'missing',expected='防噪耳罩')
            assert stamps(p)==prior
            press_desk(p,'log',1)
        result=check_card(v,tag+'-done','done')
        assert result['stamps']==prior+(['camp-day'] if i==5 else [])
        if i==0 and v.w==390:
            press_desk(p,'close')
            at(p)
            assert pose(p)==before
            assert capture(v,'issued')['next']=='進營舍領裝備'
            cue=p.locator('#walk-lines').inner_text()
            assert '已報到' in cue and '核對報到證' not in cue,cue
            assert not stamps(p)
            press(p,F)
        else:press_desk(p,'next')
    # Trace the 33 m leg even on slow software WebGL. Fail on a stalled
    # pose, a discontinuity, or a missing return to the original tour.
    trip=p.evaluate_handle("""()=>{
      const o={legs:[],last:performance.now()};
      function trace(){
        window.dispatchEvent(new PageTransitionEvent('pagehide'));
        const {x,z,yaw}=JSON.parse(sessionStorage.getItem('knowledge-city-place-v1'));
        const t=document.querySelector('#building-visit'),a=o.legs.at(-1);
        if(!a||x!==a[0]||z!==a[1]||yaw!==a[2]){
          o.legs.push([x,z,yaw]);o.last=performance.now();
        }
        o.arrived=!t.hidden&&t.innerText==='走到展室中庭';
        o.stalled=performance.now()-o.last>18000;
        if(!o.arrived&&!o.stalled)requestAnimationFrame(trace);
      }
      trace();
      return o;
    }""")
    p.wait_for_function("o=>o.stalled||o.arrived",arg=trip,timeout=180000)
    trace=v.data['homeward']=trip.json_value()
    assert trace['arrived'] and not trace['stalled'],trace['legs'][-1]
    legs=trace['legs']
    assert len(legs)>40 and max((x-a)**2+(z-b)**2 for (x,z,_),(a,b,_) in zip(legs,legs[1:]))<.6**2
    at(p)
    assert capture(v,'returned')['control']=='studyField'
    foot=pose(p)
    assert abs(foot['x']-1)<.1 and abs(foot['z']-58.5)<.1
    assert stamps(p)==prior+['camp-day']
    v.weight('return')
    if v.w==390 and not post:
        # Walk back to read the register. Looking must not start a second shift.
        along(v,'z',63.43,pi,tol=.265)
        along(v,'x',4.68,-pi/2,tol=.245)
        look(p,-pi/2,-.18)
        at(p)
        check=capture(v,'signed-out')
        assert '哨所' in check['where'] and check['control']=='studyCampDuty',check
        assert '重新報到' in p.locator(E).inner_text()
        assert stamps(p)==['camp-day']
        v.weight('register')
    press(p,'#plaza')
    at(p)
    capture(v,'home')
    v.weight('back')
    v.peak()


if __name__=='__main__':
    test_visit(inspect,phones={390:844,320:568,844:390,800:360})
