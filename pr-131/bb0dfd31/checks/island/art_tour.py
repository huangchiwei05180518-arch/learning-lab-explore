"""Use gallery_tour.py --room art-gallery for a full, shared-budget walk."""
from browser import USE
from campus import view
from metro import push


def tour_rooms(p,w,entry,device,shot,next_stop,network):
    assert '試皮影' in entry['action']
    stage=next_stop(1)
    assert '光影展廳' in stage['loc'] and stage['action']==entry['action']
    device('#near-action')
    slider=p.locator('#city-shadow-distance')
    slider.wait_for()
    assert slider.input_value()=='3' and '美術館' in p.locator('#exhibit-hall').inner_text()
    slider.focus()
    if w<600:
        box=slider.bounding_box()
        p.touchscreen.tap(box['x']+8,box['y']+box['height']/2)
    else:p.keyboard.press('ArrowLeft')
    p.wait_for_function("document.querySelector('#city-shadow-measurement').innerText==='3 格'")
    shot('shadow',True)
    push(p,'#close-exhibit')
    view(p)
    assert shot('changed')['pose']==stage['pose']
    network('shadow')

    bench=next_stop(2)
    assert '剪影工坊' in bench['loc'] and '打開背光' in bench['use']
    device(USE)
    lit=shot('backlit')
    assert lit['pose']==bench['pose'] and '關掉背光' in lit['use'] and '橘色' in lit['hint']
    device(USE)
    assert shot('frontlit')['use']==bench['use']
    compare=next_stop(3)
    assert '倍率長廊' in compare['loc'] and '亮出量尺' in compare['use']
    device(USE)
    lined=shot('ruled')
    assert '收起量尺' in lined['use'] and lined['pose']==compare['pose']
    rail=next_stop(4)
    assert '試映室' in rail['loc'] and '移動影偶' in rail['use']
    assert '離燈 2 格，影高 3 格' in rail['hint'],rail
    for distance,height in [(3,2),(4,1.5)]:
        device(USE)
        result=shot('rail-'+str(distance))
        assert result['pose']==rail['pose'] and f'離燈 {distance} 格，影高 {height} 格' in result['hint']
    side=next_stop(5)
    assert '光影展廳' in side['loc'] and '試皮影' in side['action']
    device('#near-action')
    slider.wait_for()
    p.wait_for_function("document.querySelector('#city-shadow-measurement').innerText==='1.5 格'")
    assert slider.input_value()=='4'
    shot('synchronised',True)
    push(p,'#close-exhibit')
    view(p)
    assert shot('side-return')['pose']==side['pose']
    finish=next_stop(6)
    assert '出口' in finish['guide'] or '門外' in finish['hint']
    return finish
