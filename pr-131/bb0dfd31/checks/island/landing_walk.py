"""One real ticket to the stand. No teleport to a game state or simulated timers."""
import json

from browser import settle, visible_controls, pose, GUIDE
from campus import press, view
from visit_receipt import test_visit
from window_route import start, enter, next_stop

SITE = 'aviation-terminal'
SEAL = 'pilot-crosswind'
ENTRY = '#play-plane'
STAND = ENTRY + '[data-at-plane]'

# Sample the rendered canvas before the browser is free to discard its pixels.
# Do not read the output of a separate renderer or include the HUD in the probe.
WATCH = """async()=>{
  const {Scene}=await import('three'), base=Scene.prototype.onAfterRender;
  const frames=[],canvas=document.createElement('canvas');
  canvas.width=64;canvas.height=40;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  let next=0;
  Scene.prototype.onAfterRender=function(r,s,c) {
    base.apply(this,arguments);
    if(r.domElement.id!=='world')return;
    const now=performance.now();
    const entry={time:Math.round(now),leg:document.querySelector('.jet')?.dataset.leg||'stand',
      eye:c.position.toArray().map(n=>+n.toFixed(3)),fov:+c.fov.toFixed(2),
      draws:r.info.render.calls,triangles:r.info.render.triangles,w:r.domElement.width,h:r.domElement.height};
    if(now>=next){
      next=now+320;
      ctx.drawImage(r.domElement,0,0,64,40);
      const a=ctx.getImageData(0,0,64,40).data;
      let sum=0,lo=255,hi=0;
      for(let i=0;i<a.length;i+=4){
        const x=(a[i]+2*a[i+1]+a[i+2])*.25;
        sum+=x;lo=Math.min(lo,x);hi=Math.max(hi,x);
      }
      entry.mean=+(sum/(64*40)).toFixed(1);
      entry.span=+(hi-lo).toFixed(1);
    }
    frames.push(entry);
  };
  window.finishLandingProbe=()=>{Scene.prototype.onAfterRender=base;return frames;};
}"""

FIT = """el=>{
  const issues=[],buttons=[];
  for(const b of el.querySelectorAll('button,.jet-copy,.jet-note,output,.jet-wind,.jet-alt')){
    const r=b.getBoundingClientRect();
    if(!r.width)continue;
    if(b.scrollWidth>b.clientWidth+1||r.left<-.9||r.right>innerWidth+1||r.bottom>innerHeight+1||r.top<-1)
      issues.push([b.textContent,b.clientWidth,b.scrollWidth,r]);
    if(b.tagName==='BUTTON'){
      if(Math.min(r.height,r.width)<43.9)issues.push(['target',b.innerText]);
      buttons.push([b.innerText,r.width,r.height]);
    }
  }
  return {issues,buttons};
}"""


def stamp(p):
    return p.evaluate("JSON.parse(localStorage.getItem('knowledge-island:learned:1')||'[]')")


def evidence(v, name):
    p = v.page
    visible_controls(p)
    state = {'at': name, 'earned': stamp(p)}
    if p.locator('.jet').count():
        panel = p.locator('.jet')
        state.update(ui=panel.inner_text(), leg=panel.get_attribute('data-leg'), **panel.evaluate(FIT))
        assert not state['issues'], (name, state)
    else:
        state.update(ui=p.locator('#viewer').inner_text())
    v.data['steps'].append(state)
    print(v.w, name, state['ui'][:62].replace('\n', ' '), flush=True)
    v.shot(name)


def read_probe(v):
    rows = v.page.evaluate("finishLandingProbe()")
    (v.dest/'frames.json').write_text(json.dumps(rows))
    bright = [r for r in rows if 'mean' in r]
    assert all(r['mean'] > 7 and r['span'] > 30 for r in bright)
    assert all(r['draws'] and r['triangles'] for r in rows)
    assert {'frame','roll','final'} <= {r['leg'] for r in bright}
    assert max(r['eye'][2] for r in rows) - min(r['eye'][2] for r in rows) > 300
    # Do not count paused moments or transitions as flying performance.
    intervals = [b['time']-a['time'] for a,b in zip(rows,rows[1:]) if a['leg']==b['leg']=='final']
    v.data['frames'] = dict(renders=len(rows), samples=len(bright),
        darkest=min(r['mean'] for r in bright), minRange=min(r['span'] for r in bright),
        approachIntervals=len(intervals), meanHz=round(1000*len(intervals)/sum(intervals), 1))


def check(v):
    p = v.page
    g = p.locator
    note = lambda tag: evidence(v, tag)

    def wait(leg):
        g('.jet[data-leg='+leg+']').wait_for(timeout=95000)

    def push(attr, key=None):
        if not v.touch and key:
            p.keyboard.press(key)
        else:
            press(p, '.jet [data-'+attr+']')

    assert not any('/play/' in f['url'] for f in v.weight('plaza'))
    # Two paths. Keep one small screen embedded and the others full screen.
    if v.w != 320:
        start(p)
    else:
        view(p)
    enter(p, SITE)
    if v.w == 320:
        view(p)
    note('entry')
    assert g(ENTRY).inner_text() == '去開飛機'
    press(p, ENTRY)
    g(STAND).wait_for(timeout=96000)
    settle(p)
    initial = v.data['stand'] = pose(p)
    assert g(GUIDE).inner_text() == '去行李拖車旁'
    assert g(STAND).inner_text() == '側風降落'
    note('stand')
    approach = v.weight('air')
    assert not any('/play/' in f['url'] for f in approach)
    assert not stamp(p)
    if not v.data['software']:
        p.evaluate(WATCH)
    press(p, ENTRY)
    wait('ready')
    note('ready')
    course = v.weight('landing')
    assert len([f for f in course if '/play/landing.min.js?' in f['url']]) == 1
    assert all('/play/' not in f['url'] or 'landing.min.js' in f['url'] for f in course)
    load = v.data['district'] = {k:sum(q[k] for q in v.data['traffic'][1:]) for k in ('encoded','decoded')}
    assert load['encoded'] < 96*1024 and load['decoded'] < 320*1024
    if v.w == 320:
        push('wind')
        assert '風往左' in g('.jet-wind').inner_text()
        note('reverse')
    if v.w == 390 and not v.data['software']:
        # The default approach misses with no counter-steering. Retry in place.
        push('go')
        wait('final')
        push('pause')
        wait('paused')
        old = g('.jet-alt span').text_content()
        note('paused')
        settle(p)
        assert g('.jet-alt span').text_content() == old
        push('go')
        wait('miss')
        note('miss')
        assert not stamp(p) and '錯過跑道入口' in g('.jet').inner_text()
        push('go')
        wait('ready')
        note('retry')
    if not v.touch:
        # Rapid Enter activation, keyboard steering and a real mouse drag.
        push('go')
        push('turn="-1"')
        p.keyboard.press('ArrowRight')
        assert '正前方' in g('.jet output').inner_text()
        box = g('.jet').bounding_box()
        x, y = box['x']+box['width']/2, box['y']+box['height']*.4
        step = min(36, max(13, .044*box['width']))
        p.mouse.move(x, y)
        p.mouse.down()
        p.mouse.move(x-2*step, y, steps=3)
        p.mouse.up()
        push('pause', 'p')
        wait('paused')
        note('paused')
        push('go', 'p')
    else:
        push('go')
        side = '1' if v.w == 320 else '-1'
        for _ in range(2):
            push('turn="'+side+'"')
    wait('final')
    assert ('右 4°' if v.w==320 else '左 4°') in g('.jet output').inner_text()
    note('align')
    p.wait_for_function("parseFloat(document.querySelector('.jet-alt span').innerText)<12",timeout=85000)
    note('approach')
    p.wait_for_function("document.querySelector('.jet').hasAttribute('data-flare-now')", timeout=68000)
    if v.touch:
        # Verify the response before releasing. Do not let screenshot latency
        # decide whether the aircraft is already on the ground when we tap.
        button = g('.jet [data-flare]')
        box = button.bounding_box()
        cdp = p.context.new_cdp_session(p)
        cdp.send('Input.dispatchTouchEvent', dict(type='touchStart', touchPoints=[
            dict(x=box['x']+box['width']/2, y=box['y']+box['height']/2, id=1)]))
        try:
            assert button.is_disabled() and button.inner_text() == '已抬頭'
            v.data['liftOnPress'] = True
            note('flare')
        finally:
            cdp.send('Input.dispatchTouchEvent', dict(type='touchEnd', touchPoints=[]))
            cdp.detach()
    else:
        note('flare')
        push('flare', 'Space')
    g('.jet:is([data-leg=roll],[data-leg=miss])').wait_for(timeout=81000)
    assert g('.jet').get_attribute('data-leg') == 'roll', g('.jet').inner_text()
    note('roll')
    assert not stamp(p)
    wait('done')
    note('award')
    assert stamp(p) == [SEAL]
    result = g('.jet').inner_text()
    assert all(s in result for s in ['側風降落','不轉向會偏','迎風修正後偏','m/s'])
    for place,value in [(SITE,'2'),('sports','0'),('passenger-pier','0')]:
        assert g('#city-map-content [data-place-id='+place+']').first.get_attribute('data-lamp') == value
    if v.w == 390 and not v.data['software']:
        push('wind')
        wait('ready')
        assert '2.8 m/s' in g('.jet-wind').inner_text()
        note('strong')
        push('go')
        wait('final')
    push('leave','Escape')
    g('.island-game').wait_for(state='detached')
    settle(p)
    assert p.evaluate("document.activeElement.id==='play-plane'")
    restored = v.data['restored'] = pose(p)
    assert initial == restored
    assert g(GUIDE).inner_text() == '去行李拖車旁'
    note('restored')
    if not v.data['software']:
        read_probe(v)
    v.weight('exit')
    for i in (16,17,18):
        next_stop(p, SITE, i)
        note('original-'+str(i))
    press(p, '#plaza')
    p.wait_for_function("""()=>document.querySelector('#location').innerText==='中央廣場'
        && !document.querySelector('#viewer[data-glide]')
        && !performance.getEntriesByName('island:residency').at(-1).detail.some(r=>r.lod==='near')""", timeout=90000)
    settle(p)
    note('home')
    v.weight('return')
    if v.w == 320:
        press(p, '.island-tools [data-passport]')
    else:
        press(p, '#city-map-toggle')
        g('#city-map').wait_for()
        press(p, '#city-map [data-passport]')
    g('[data-seal="'+SEAL+'"]').wait_for()
    v.data['seals'] = g('[data-seal]').all_inner_texts()
    assert v.data['seals'] == ['✓ 飛行體驗 · 側風降落']
    v.shot('passport')
    press(p, '.pp-book')
    back = '.pp-go[data-return="'+SEAL+'"]'
    g(back).wait_for()
    assert '航空交通區民航機' in g(back).get_attribute('aria-label')
    v.shot('stamp')
    press(p, back)
    g(STAND).wait_for(timeout=112000)
    settle(p)
    assert pose(p) == initial
    assert g('.jet').count() == 0 and stamp(p) == [SEAL]
    note('passport-return')
    v.weight('revisit')
    assert p.evaluate("performance.getEntriesByType('navigation').length") == 1
    rows = p.evaluate('crossings')
    assert any(a['id']=='plane' and a['phase']=='study' and a['study']>0 for a in rows)
    assert any(a['id']=='plane' and a['phase']=='study-close' and not a['study'] for a in rows)
    v.peak()


if __name__ == '__main__':
    test_visit(check)
