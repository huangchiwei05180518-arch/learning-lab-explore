"""Wear a gown, run all machines, compare two batches and return to the same door."""
from math import dist
from browser import pose,USE,settle,align_wafer
from frame_samples import PROBE,collect
from campus import press
from field_walk import go,at,forward,stamps
from gallery import WORK,PART,WALK,CLOSE
from window_route import start,capture
from visit_receipt import test_visit

EARN='city-wafer-line'
PLAY='.wf-line-yield'
RUN='.wy-run'
STATION=['load','coat','expose','etch','inspect','dice','pack','test']
PHASE=['blank','coated','exposed','etched','probed','die','package','qualified']

def slider(v,name,index):
    p=v.page
    el=p.locator('.wf-yield input[name='+name+']')
    if v.touch:
        step=(index-1)/(int(el.get_attribute('max'))-1)
        box=el.bounding_box()
        el.tap(position={'x':10+step*(box['width']-20),'y':box['height']/2})
    else:
        for _ in range(abs(int(el.input_value())-index)):
            el.press('ArrowRight' if int(el.input_value())<index else 'ArrowLeft')
    assert el.input_value()==str(index),(name,index,el.input_value())

def scores(v,tag,result,number=None):
    p=v.page
    p.locator('.wf-yield[data-result='+result+']').wait_for(timeout=8000)
    settle(p)
    state=p.evaluate("""()=>{
      const q=s=>document.querySelector(s),div=q('#exhibit');
      const block=s=>{
        const b=q(s),r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
        return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,front:b.contains(document.elementFromPoint(x,y))};
      };
      return {layout:['#close-exhibit','.wy-target','.wy-hint','.wy-run',...['time','heat','clean'].map(n=>'.wf-yield input[name='+n+']')].map(block),
       read:q('.wy-score').innerText,hint:q('.wy-hint').innerText,wafer:q('.wy-deck svg').getAttribute('aria-label'),
       clear:q('.wy-trace').style.filter,settings:Array.from(document.querySelectorAll('.wf-yield input'),n=>n.value),
       count:Array.from(document.querySelectorAll('.wy-dies path')).filter(x=>x.getAttribute('d').includes('L5-4')).length,
       overflow:div.scrollWidth-div.clientWidth,inside:div.scrollHeight-div.clientHeight,t:div.scrollTop};
    }""")
    v.data.setdefault('results',[]).append(dict(tag=tag,**state))
    v.shot(tag)
    print(v.w,tag,state['read'],state['hint'],state['inside'],flush=True)
    assert state['overflow']<2 and all(
       b['front'] and b['top']>=0 and b['left']>=0 and
       b['right']<=v.w+1 and b['bottom']<=p.viewport_size['height']+1 for b in state['layout']),state
    if number is not None:
        assert f'{number} / 21' in state['read'] and state['count']==number,state
    return state

def check(v):
    p=v.page
    def loaded():
        return p.evaluate("performance.getEntriesByType('resource').filter(e=>e.name.includes('/wafer-yield.js')).length")
    v.weight('plaza')
    start(p)
    go(p,'wafer-hall')
    start_pose=pose(p)
    capture(v,'entrance')
    v.weight('wafer')
    assert EARN not in stamps(p) and not loaded()
    p.evaluate(PROBE)
    p.evaluate("sampleLeg='entry'")
    assert forward(v,'change')['control']=='waferGown'
    press(p,USE)
    at(p)
    assert '已穿好' in capture(v,'worn')['text']
    assert forward(v,'shower')['control']=='waferAir'
    press(p,USE)
    p.locator(USE+'[aria-busy=true]').wait_for()
    v.shot('air-cycle')
    p.locator(USE+'[aria-busy=true]').wait_for(state='detached',timeout=15000)
    at(p)
    capture(v,'open')
    assert forward(v,'first')['control']=='waferBox'
    press(p,USE)
    p.locator(USE+'[aria-busy=true]').wait_for()
    v.shot('carriage')
    p.locator(USE+'[data-equipment=studyWafer]').wait_for(timeout=18000)
    capture(v,'docked')
    press(p,USE)
    v.data['machines']=[]
    def visible(selector):
        info=p.locator(selector).evaluate("""b=>{
           const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
           return {selector:b.className,front:b.contains(document.elementFromPoint(x,y)),y:r.top,b:r.bottom,w:r.width,h:r.height};
        }""")
        v.data.setdefault('actions',[]).append(info)
        assert info['front'] and info['y']>=-1 and info['b']<=p.viewport_size['height']+1,info
    for i,(step,phase) in enumerate(zip(STATION,PHASE)):
        p.evaluate("s=>window.sampleLeg=s",arg=step)
        if i:press(p,WALK)
        p.wait_for_function("id=>document.querySelector('.wf-line')?.dataset.waferStage===id",arg=step,timeout=95000)
        p.locator(WORK).wait_for()
        settle(p)
        visible(WORK)
        if step=='expose':
            visible('.wf-line input[type=range]')
            if v.touch:
                shift=p.locator('.wf-line input[type=range]')
                shift.tap()
                assert shift.input_value()=='0'
            else:
                align_wafer(p)
            v.shot('aligned')
        assert not p.locator(PLAY).is_visible()
        press(p,WORK)
        if step=='inspect':press(p,WORK)
        p.locator(PART+'[data-phase="'+phase+'"]').wait_for(timeout=12000)
        settle(p)
        v.shot(step)
        visible(PLAY if step=='test' else WALK)
        v.data['machines'].append([step,phase,pose(p),p.locator('.wf-line').inner_text()[:340]])
        print(v.w,step,phase,flush=True)
    assert 'W001·B2' in p.locator('.wf-line-id').inner_text()
    assert not loaded() and EARN not in stamps(p)
    v.weight('lesson')
    terminal=pose(p)
    press(p,PLAY)
    p.locator(RUN).wait_for(timeout=36000)
    original=pose(p)
    assert dist([terminal['x'],terminal['z']],[original['x'],original['z']])>1.2
    initial=scores(v,'trial','ready')
    v.weight('challenge')
    assert initial['settings']==['1','3','4'] and loaded()==1
    press(p,RUN)
    scores(v,'failed','retry',11)
    assert EARN not in stamps(p)
    slider(v,'time',2)
    press(p,RUN)
    t=scores(v,'middle','retry',16)
    assert '上次 11 顆' in t['read'] and EARN not in stamps(p)
    assert '曝光時間拉長，多 5 顆。' in t['hint'] and '未達標' in t['hint']
    slider(v,'time',3)
    assert scores(v,'refocus','ready')['clear']!=initial['clear']
    press(p,'#close-exhibit')
    settle(p)
    assert original==pose(p)
    at(p)
    assert capture(v,'same')['control']=='studyYield'
    press(p,USE)
    assert scores(v,'restored','ready')['settings']==['3','3','4']
    press(p,RUN)
    result=scores(v,'earned','pass',21)
    assert '曝光時間拉長，多 5 顆。' in result['hint']
    assert '上次 16 顆' in result['read'] and stamps(p).count(EARN)==1
    if v.w in (390,1280):
        for key,t,aim in [('heat',1,13),('heat',3,21),('clean',2,15),('clean',3,18)]:
            slider(v,key,t)
            press(p,RUN)
            delta=scores(v,key+str(t),'pass' if aim>=18 else 'retry',aim)['hint']
            if aim==13:assert '少 8 顆' in delta
            if aim==18:assert '多 3 顆' in delta
    assert loaded()==1 and stamps(p).count(EARN)==1
    press(p,'#close-exhibit')
    settle(p)
    assert original==pose(p)
    at(p)
    capture(v,'after')
    assert forward(v,'desk')['control']=='studyHandover'
    press(p,USE)
    expected='18' if v.w in (390,1280) else '21'
    press(p,'#exhibit [data-fab-answer]:not([data-fab-answer="'+expected+'"]) >> nth=0')
    p.locator('[data-fab-answer][aria-invalid=true]').wait_for()
    v.shot('recall-retry')
    press(p,'#exhibit [data-fab-answer="'+expected+'"]')
    p.locator('[data-outcome=signed]').wait_for()
    v.shot('signed')
    press(p,'#close-exhibit')
    at(p)
    capture(v,'handed')
    p.evaluate("sampleLeg='out'")
    press(p,'#return-to-entry')
    at(p)
    back=pose(p)
    capture(v,'back')
    frames=v.data['frames']=collect(p)
    assert all(any(q[0]==s for q in frames) for s in ('entry','test','out'))
    v.data['distanceToEntry']=dist([back['x'],back['z']],[start_pose['x'],start_pose['z']])
    assert v.data['distanceToEntry']<=.12,(start_pose,back)
    press(p,'#plaza')
    at(p)
    assert not capture(v,'return')['near']
    v.weight('back')
    v.peak()
    if p.locator('#scene-fullscreen').get_attribute('aria-pressed')=='true':
        press(p,'#scene-fullscreen')
        p.locator('#scene-fullscreen[aria-pressed=false]').wait_for()
        settle(p)
    press(p,'.island-tools [data-passport]')
    seal='[data-seal="'+EARN+'"]'
    p.locator(seal).wait_for(timeout=13000)
    assert p.locator(seal).count()==1
    p.locator(seal).scroll_into_view_if_needed()
    settle(p);v.shot('passport')
    press(p,'.pp-book')
    link='.pp-receipt [data-return="'+EARN+'"]'
    p.locator(link).wait_for()
    p.locator(link).scroll_into_view_if_needed()
    settle(p);v.shot('book')
    v.weight('passport')
    assert p.evaluate('performance.getEntriesByType("navigation").length===1&&!assets.overlap')
    assert '晶圓良率挑戰' in p.locator('.pp-receipt').first.inner_text()
    if v.w==390:
        press(p,link)
        p.locator(USE+'[data-equipment=studyWafer]').wait_for(timeout=90000)
        at(p);capture(v,'revisit')
        assert pose(p)['x']==terminal['x'] and pose(p)['z']==terminal['z']
        press(p,USE)
        p.locator(PLAY).wait_for(timeout=9000)
        press(p,PLAY)
        p.locator(RUN).wait_for(timeout=36000)
        assert original==pose(p)
        scores(v,'replay','pass',18)
        press(p,'#close-exhibit')
        press(p,'#plaza');at(p)
        assert not capture(v,'home-again')['near']
        v.weight('revisit')
    else:
        press(p,'.pp-close')
    v.peak()

if __name__=='__main__':
    test_visit(check,phones={800:360,844:390})
