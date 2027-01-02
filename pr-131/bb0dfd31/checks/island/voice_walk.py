"""Physical double-slit guide. No response substitution on public visits."""
from slit_choice import predict
from browser import pose,settle
from campus import press,view
from field_walk import at
from frame_samples import PROBE,collect
from marker_walk import DOCK,data
from visit_receipt import test_visit


def check(v):
    p=v.page
    find=p.locator
    audio=v.data['media']=[]
    p.on('request',lambda r:audio.append(r.url) if r.resource_type=='media' else None)
    def snap(tag):
        settle(p)
        dock=p.evaluate(DOCK)
        v.data['steps'].append(dict(tag=tag,pose=pose(p),dock=dock,location=find('#location').inner_text()))
        v.shot(tag)
        print(v.w,tag,flush=True)
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        if dock:
            assert max(dock['scroll'])<=1,(tag,dock['scroll'])
            for item in dock['controls']:
                assert item['clear'] and not item['clip'],(tag,item)
    def guide():
        press(p,'#lab-brief')
        find('#lab-reading [data-page]').wait_for()
        assert find('.bg-sound').is_hidden()
        assert find('#lab-reading [data-again]').is_hidden()
    def leg(tag):
        p.evaluate('(v)=>window.sampleLeg=v',tag)

    v.weight('plaza')
    p.evaluate(PROBE)
    leg('entry')
    press(p,'.first-route a:first-of-type')
    view(p)
    find('#near-action').wait_for()
    find('#street-load').wait_for(state='hidden')
    snap('room')
    press(p,'#near-action')
    predict(p)
    find('#lab-fire').wait_for()
    view(p)
    snap('bench')
    leg('samples')
    press(p,'#lab-compare')
    press(p,'#lab-fill')
    p.wait_for_function("document.querySelector('#lab-count').textContent.includes('400')")
    v.weight('physics')
    store=data(p)
    take=pose(p)
    snap('hits')
    leg('reading')
    guide()
    paragraphs=[]
    for k in range(1,4):
        snap('part'+str(k))
        paragraphs.append(find('#lab-reading blockquote').inner_text())
        assert find('.bg-progress').inner_text()==f'{k} / 3'
        if k<3:press(p,'#lab-reading [data-page]')
    assert len(set(paragraphs))==3
    v.weight('guide')
    press(p,'.bg-close')
    assert find('#lab-reading').is_hidden() and store==data(p) and take==pose(p)
    snap('back')
    guide()
    snap('reopen')
    press(p,'.bg-close')
    assert store==data(p) and take==pose(p)
    leg('exit')
    press(p,'#lab-exit')
    snap('after')
    # The detector may be idle until the next input. Look around the hall
    # on the way out so samples cover continuous movement as well.
    find('#world').focus()
    for key in ('ArrowLeft','ArrowRight'):
        p.keyboard.down(key)
        p.wait_for_timeout(920)
        p.keyboard.up(key)
        settle(p)
    v.weight('reopen')
    press(p,'#return-to-entry')
    find('#return-to-entry').wait_for(state='hidden')
    snap('out')
    press(p,'#plaza')
    at(p)
    p.wait_for_function("""document.querySelector('#location').innerText==='中央廣場'&&
        !performance.getEntriesByName('island:residency').at(-1).detail.some(r=>r.lod==='near')""")
    snap('home')
    v.weight('home')
    v.data.update(samples=store,paragraphs=paragraphs,frames=collect(p))
    for piece in ['bench-guide','physics-cues','quantum-double-slit.html']:
        assert [t['phase'] for t in v.data['traffic'] if any(piece in r['url'] for r in t['files'])]==['guide']
    assert not audio
    v.peak()


if __name__=='__main__':
    test_visit(check,phones={800:360,844:390})
