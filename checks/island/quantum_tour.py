"""Real entry and controls, no injected shots or path. See gallery_tour.py."""
from slit_choice import predict
from browser import USE
from campus import view
from metro import push


def tour_benches(p,w,entry,device,shot,next_stop,network):
    def fire(after):
        push(p,'#lab-fire')
        p.wait_for_function("""n=>parseInt(document.querySelector('#lab-count').textContent,10)>n""",arg=after)
        push(p,'#lab-fire')
        return int(p.locator('#lab-count').inner_text().split()[0])
    def leave(tag,place):
        push(p,'#lab-exit')
        view(p)
        back=shot(tag)
        assert back['pose']==place['pose'] and back['guide']==place['guide'],back
        return back
    assert '操作雙縫實驗' in entry['action']
    rack=next_stop(1)
    assert '狹縫準備室' in rack['loc'] and '換狹縫板' in rack['use']
    for key,name in [('marked','雙縫＋路徑標記'),('single','單縫')]:
        device(USE)
        pick=shot(key)
        assert name in pick['hint'] and pick['pose']==rack['pose'] and not pick['trail'],pick
    bench=next_stop(2)
    assert '量子實驗室' in bench['loc'] and entry['action']==bench['action']
    device('#near-action')
    p.locator('#city-lab').wait_for()
    predict(p)
    assert p.locator('[data-slit-mode=single]').get_attribute('aria-pressed')=='true'
    n=fire(0)
    fired=shot('fired',True)
    assert fired['mode']=='single' and 0<n<400 and not fired['guide'] and not fired['use'],fired
    after=leave('bench-return',bench)
    assert f'已有 {n} 個落點' in after['hint']
    network('emit')

    console=next_stop(3)
    assert '落點觀測室' in console['loc'] and '同量比較' in console['use']
    device(USE)
    p.locator('#lab-fill').wait_for()
    assert p.locator('#lab-compare').get_attribute('aria-pressed')=='true'
    push(p,'#lab-fill')
    filled=shot('filled',True)
    assert filled['count']=='每組 400 個落點' and not filled['guide'],filled
    push(p,'#lab-compare')
    m=fire(400)
    assert m>400
    shot('more',True)
    compared=leave('compare-return',console)
    assert '各取 400 點' in compared['hint'] and '博物館' in compared['trail'],compared
    network('compare')

    graph=next_stop(4)
    assert '比較相同點數' in graph['use'] and f'{m}、400、400' in graph['hint'],graph
    device(USE)
    grouped=shot('equal')
    assert '看全部落點' in grouped['use'] and '同量，每組 400 點' in grouped['hint'],grouped
    device(USE)
    assert shot('all')['hint']==graph['hint']
    log=next_stop(5)
    assert '實驗紀錄牆' in log['loc'] and '抄下讀值' in log['use'],log
    device(USE)
    note=shot('copied')
    assert f'抄錄 {m}、400、400 點' in note['hint'] and note['pose']==log['pose'],note
    meter=next_stop(6)
    assert '輸電實驗台' in meter['loc'] and '試試輸電' in meter['use'],meter
    return next_stop(7)
