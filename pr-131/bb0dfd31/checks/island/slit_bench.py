"""Use the source, plate, swivelling screen and ledger in the actual scene."""
import io
import json
from pathlib import Path
import subprocess

from PIL import Image
from browser import pose,settle
from campus import press
from frame_samples import PROBE,collect
from marker_walk import DOCK,data
from shuttle import wait_area
from slit_choice import predict
from slit_plates import MODES,plots
from visit_receipt import test_visit
from trails import compare_transfer


def read_face(p,face,offset):
    """Detect the 3 different row colours inside the projected glass."""
    image=Image.open(io.BytesIO(p.screenshot(scale='css'))).convert('RGB')
    # The bezels are foreshortened. Evaluate the middle two thirds of each
    # measured row to exclude rules, legends and unrelated room furnishings.
    def at(x,y):
        return tuple(round(o+(1-y)*((1-x)*a+x*b)+y*((1-x)*c+x*d))
            for o,a,b,c,d in zip(offset,face[2],face[3],face[0],face[1]))
    counts=[]
    for i in range(3):
        counts.append([0,0,0])
        seen=set()
        for nx in range(120):
            for ny in range(30):
                k=at(.12+.76*nx/120,(i+.18+.64*ny/30)/3)
                if k in seen:continue
                seen.add(k)
                r,g,b=image.getpixel(k)
                counts[-1][0]+=r>80 and r>g and g-b>r-g
                counts[-1][1]+=g>80 and g>r+20 and b>r+16
                counts[-1][2]+=r>80 and r>g+18 and r-g>=g-b
    return counts


def check(v):
    p=v.page
    loc=p.locator
    def leg(tag):p.evaluate('s=>window.sampleLeg=s',tag)
    def step(tag,**extra):
        settle(p)
        dock=p.evaluate(DOCK)
        if tag in ('results','update','full','normal'):
            extra['transfer']=compare_transfer(p)
        elif tag in ('prediction','open','fold'):
            assert not loc('#viewer .lesson-trail[data-result]').is_visible()
        v.shot(tag)
        out=dict(tag=tag,dock=dock,pose=pose(p),**extra)
        v.data['steps'].append(out)
        print(tag,dock and dock['box'],extra.get('colours',''),flush=True)
        if dock:
            assert max(dock['scroll'])<=1 and dock['box'][3]<=v.data['height']+1 and dock['world'][1]>=-1,(tag,dock['scroll'],dock['box'],dock['world'])
            for b in dock['controls']:assert b['clear'] and not b['clip'],(tag,b)
        return out['pose']
    taps=v.data['taps']=[]
    def tap(part,opened=False):
        r=loc('#world').bounding_box()
        pt=targets[int(opened)][part]
        pos=tuple(round(k+d,1) for k,d in zip(pt,(r['x'],r['y'])))
        assert p.evaluate('([x,y])=>document.elementFromPoint(x,y)?.id',pos)=='world',pos
        (p.touchscreen.tap if v.touch else p.mouse.click)(*pos)
        settle(p)
        taps.append(dict(part=part,open=opened,xy=pos))
    def sizes():
        shots=data(p)
        return [len(shots[k]) for k in MODES]
    def copy():
        press(p,'#lab-record')
        assert loc('#lab-record').inner_text()=='已記錄'
        assert not loc('#exhibit').is_visible()
    v.weight('plaza')
    p.evaluate(PROBE)
    leg('door')
    press(p,'#markers [data-go=physics]')
    loc('#near-action').wait_for()
    loc('#street-load').wait_for(state='hidden')
    start=step('door')
    v.weight('physics')
    leg('desk')
    if v.touch:press(p,'#near-action')
    else:
        loc('#world').focus()
        p.keyboard.press('e')
    loc('#lab-forecast').wait_for()
    settle(p)
    p.wait_for_timeout(620)
    r=loc('#world').bounding_box()
    targets=json.loads(subprocess.check_output(['node',str(Path(__file__).with_suffix('.mjs')),
        str(round(r['width'])),str(round(r['height']))]))
    v.data['projection']=targets
    tap('fire')
    assert loc('#lab-forecast').is_visible() and loc('#lab-fire').is_hidden()
    predict(p,'single')
    step('prediction')
    # A touch can be followed by a compatibility click. It must not advance twice.
    for mode in ['marked','single']:
        tap('plate')
        assert loc('[data-slit-mode][aria-pressed=true]').get_attribute('data-slit-mode')==mode
        assert sizes()==[0,0,0]
        step(mode)
    leg('shoot')
    tap('fire')
    p.wait_for_function('parseInt(document.querySelector("#lab-count").innerText)>0')
    tap('fire')
    assert loc('#lab-fire').inner_text()=='開始發射'
    old=sizes()
    first=data(p)['single']
    assert old[0]>0 and old[1:]==[0,0]
    copy()
    assert str(old[0]) in loc('#lab-prior').inner_text()
    step('record',saved=old)
    leg('swivel')
    tap('screen')
    loc('#lab-fill').wait_for()
    p.wait_for_timeout(440)
    assert plots(p)['n']==0
    step('open')
    press(p,'#lab-fill')
    settle(p)
    p.wait_for_timeout(260)
    graph=plots(p)
    assert graph['n']==400 and sizes()==[400]*3 and data(p)['single'][:old[0]]==first
    lines=loc('#lab-comparison-legend small').all_inner_texts()
    assert len(lines)==3 and all(str(n) in s and '400' in s for n,s in zip(old,lines))
    r=loc('#world').bounding_box()
    colours=read_face(p,targets[1]['face'],(r['x'],r['y']))
    step('results',old=old,graph=graph,labels=lines,colours=colours)
    assert all(a[i]>8 and a[i]==max(a) for i,a in enumerate(colours)),colours
    v.weight('compare')
    if v.w==390:
        press(p,'#lab-screenshot')
        image=loc('#exhibit .lab-capture img')
        image.wait_for()
        assert image.evaluate('e=>e.decode().then(()=>e.naturalWidth>0)')
        v.shot('photo')
        press(p,'#close-exhibit')
        loc('#exhibit').wait_for(state='hidden')
        assert plots(p)==graph
    copy()
    assert loc('#lab-comparison-legend small').all_inner_texts()==['已記 400 點']*3
    step('update')
    if v.w==320:
        for flag in ['true','false']:
            press(p,'#scene-fullscreen')
            loc('#scene-fullscreen[aria-pressed='+flag+']').wait_for()
            p.wait_for_timeout(320)
            step('full' if flag=='true' else 'normal')
            assert sizes()==[400]*3
    press(p,'#lab-note')
    loc('.slit-note [data-copy]').wait_for()
    assert loc('.slit-note [data-record]').all_inner_texts()==['400']*3
    assert loc('.slit-note [aria-current]').inner_text()=='發射桌'
    v.shot('whiteboard')
    press(p,'#close-exhibit')
    loc('#exhibit').wait_for(state='hidden')
    v.weight('notebook')
    leg('return')
    tap('screen',True)
    loc('#lab-fire').wait_for()
    p.wait_for_timeout(400)
    assert '400' in loc('#lab-prior').inner_text()
    assert sizes()==[400]*3 and pose(p)==start
    step('fold')
    press(p,'#lab-exit')
    p.wait_for_timeout(590)
    assert step('back')==start
    press(p,'#return-to-entry')
    p.wait_for_function("document.querySelector('#location').innerText.includes('門口外')")
    step('outside')
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'&&!performance.getEntriesByName('island:residency').at(-1).detail.some(r=>r.lod==='near')")
    step('home')
    v.weight('return')
    if v.w==390:
        origin=p.evaluate('performance.timeOrigin')
        for name in ['museum','physics']:
            leg(name)
            press(p,'#markers [data-go='+name+']')
            wait_area(p,name)
            loc('#near-action').wait_for()
            loc('#street-load').wait_for(state='hidden')
            step(name)
            if name=='physics':
                press(p,'#near-action')
                loc('#lab-compare').wait_for()
                press(p,'#lab-compare')
                p.wait_for_timeout(620)
                assert plots(p)==graph and loc('#lab-record').inner_text()=='已記錄'
                step('revisit')
                press(p,'#lab-exit')
            press(p,'#plaza')
            p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'&&!performance.getEntriesByName('island:residency').at(-1).detail.some(r=>r.lod==='near')")
            v.weight('side' if name=='museum' else 'revisit')
        assert p.evaluate('performance.timeOrigin')==origin
        step('home-again')
    v.data['frames']=collect(p)
    v.peak()


if __name__=='__main__':
    test_visit(check,phones={390:844,320:568,844:390,568:320})
