"""A fresh visitor must choose before making samples, without changing plates."""
from browser import pose,settle
from campus import press,view
from field_walk import at
from marker_walk import DOCK
from slit_choice import PROMPT,predict
from visit_receipt import test_visit

NAMES={'single':'單縫','double':'雙縫','marked':'雙縫＋標記'}


def check(v):
    p=v.page
    g=p.locator
    def store():
        return p.evaluate("JSON.parse(sessionStorage.getItem('city-single-photon-v1'))||{}")
    def snap(tag):
        view(p)
        dock=p.evaluate(DOCK)
        row=p.evaluate("""()=>{
          const el=s=>document.querySelector(s);
          const available=s=>el(s).getClientRects().length>0&&!el(s).disabled;
          return {cue:el('#lab-caption').innerText,feedback:el('#lab-feedback').innerText,
            mode:el('[data-slit-mode][aria-pressed=true]').dataset.slitMode,
            forecast:[...document.querySelectorAll('#lab-forecast button')].filter(b=>b.getClientRects().length)
            .map(b=>[b.dataset.prediction,b.getAttribute('aria-pressed')]),
            count:el('#lab-count').textContent,
            actions:['lab-revise','lab-fire','lab-compare','lab-fill'].filter(id=>available('#'+id)),
            pageOverflow:document.documentElement.scrollWidth-innerWidth}
        }""")
        v.shot(tag)
        print(v.w,tag,row['count'],row['actions'],flush=True)
        row.update(tag=tag,pose=pose(p),dock=dock,prediction=store().get('prediction'))
        v.data['steps'].append(row)
        if dock:
            assert max(dock['scroll'])<=1 and row['pageOverflow']<=1,(tag,dock['scroll'],row['pageOverflow'])
            for button in dock['controls']:
                assert button['clear'] and not button['clip'],(tag,button)
        return row

    v.weight('plaza')
    press(p,'#markers [data-go=physics]')
    g('#near-action').wait_for()
    g('#street-load').wait_for(state='hidden')
    snap('inside')
    v.weight('room')
    press(p,'#near-action')
    g(PROMPT).wait_for()
    first=snap('start')
    assert first['forecast']==[[k,'false']for k in NAMES]
    assert '先猜' in first['cue'] and not first['actions'] and first['prediction'] is None
    assert first['count']=='0 個落點'
    assert not any(store().get('hits',{}).values())
    # Exit without choosing: returning must not silently accept a default.
    if v.w==390:
        press(p,'#lab-exit')
        at(p)
        press(p,'#near-action')
        g(PROMPT).wait_for()
        again=snap('no-choice')
        assert again['forecast']==first['forecast']
        predict(p,'double')
        assert store()['prediction']=='double'
        press(p,'#lab-revise')
        assert snap('edit')['forecast'][1]==['double','true']
    choice={390:'single',320:'marked'}.get(v.w,'double')
    predict(p,choice)
    ready=snap('choice')
    assert ready['prediction']==choice and ready['mode']==first['mode']=='double'
    assert ready['actions']==['lab-revise','lab-fire','lab-compare']
    assert not any(store()['hits'].values())
    if v.w==320:
        press(p,'[data-slit-mode=single]')
        assert snap('different')['prediction']==choice
        press(p,'[data-slit-mode=double]')
    press(p,'#lab-fire')
    p.wait_for_function("parseInt(document.querySelector('#lab-count').textContent)>0")
    press(p,'#lab-fire')
    fired=store()
    a=snap('shot')
    assert len(fired['hits']['double'])>0 and 'lab-revise' not in a['actions']
    assert not fired['hits']['single'] and not fired['hits']['marked']
    press(p,'#lab-compare')
    g('#lab-fill').wait_for()
    partial=snap('early')
    assert '干涉條紋' not in partial['feedback'] and partial['prediction']==choice
    press(p,'#lab-fill')
    g('#lab-comparison-legend svg').first.wait_for()
    rows=snap('rows')
    assert '你猜'+NAMES[choice] in rows['feedback'] and '干涉條紋' in rows['feedback']
    assert rows['count']=='每組 400 個落點'
    frozen=store()
    assert all(len(h)==400 for h in frozen['hits'].values())
    assert frozen['hits']['double'][:len(fired['hits']['double'])]==fired['hits']['double']
    v.weight('run')
    if v.w==390:
        press(p,'[data-city-reader]')
        diagram=p.frame_locator('.city-diagram-frame').locator('main#diagram .slits-board')
        diagram.wait_for()
        cover=p.frame_locator('.city-diagram-frame').locator('.ql-article-cover img').first
        cover.wait_for()
        assert cover.evaluate('img=>img.decode().then(()=>img.naturalWidth>0)')
        # Verify the loaded artwork and the interactive diagram, not network
        # idleness across all frames, which can outlive the visible reader.
        # The reader is optional. Count the document in its child frame
        # only once, even if its URL also appears in the parent timeline.
        v.data['reader']=diagram.evaluate("""el=>{
          const perf=el.ownerDocument.defaultView.performance;
          const files=[...perf.getEntriesByType('navigation'),...perf.getEntriesByType('resource')]
            .filter(e=>e.name.startsWith('http')&&e.transferSize)
            .map(e=>({url:e.name,encoded:e.encodedBodySize,decoded:e.decodedBodySize}));
          return {files,encoded:files.reduce((n,f)=>n+f.encoded,0)}
        }""")
        v.shot('reading')
        press(p,'#close-exhibit')
        g('#exhibit').wait_for(state='hidden')
        restored=snap('restored')
        assert restored['feedback']==rows['feedback'] and restored['pose']==rows['pose'] and store()==frozen
    press(p,'#lab-exit')
    settle(p)
    press(p,'#near-action')
    g('#lab-fire').wait_for()
    repeat=snap('repeat')
    assert not repeat['forecast'] and repeat['count']=='400 個落點' and store()==frozen
    press(p,'#lab-exit')
    settle(p)
    press(p,'#return-to-entry')
    p.wait_for_function("document.querySelector('#location').innerText.includes('門口外')")
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
    at(p)
    snap('back')
    p.wait_for_function("""!performance.getEntriesByName('island:residency').at(-1)
        .detail.some(r=>r.lod==='near')""")
    if v.w==390:
        # The parent timeline also records the iframe document. Do not
        # double-count that as walking traffic or rely on frame idleness.
        v.data['returnFiles']=p.evaluate("""seen=>[...performance.getEntriesByType('navigation'),
          ...performance.getEntriesByType('resource')].filter(e=>e.name.startsWith('http'))
          .slice(seen).filter(e=>e.initiatorType!=='iframe'&&e.transferSize)
          .map(e=>({url:e.name,encoded:e.encodedBodySize}))""",v.seen)
        assert not v.data['returnFiles'],v.data['returnFiles']
    else:
        v.weight('return')
    v.peak()


if __name__=='__main__':
    test_visit(check,phones={800:360,844:390})
