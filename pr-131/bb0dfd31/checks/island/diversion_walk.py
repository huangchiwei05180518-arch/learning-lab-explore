"""Play both police desk activities with real controls, then check both seals."""
from desk_visit import Desk
from visit_receipt import test_visit


def check(v):
    d=Desk(v,'police-station','civic',6,'studyTraffic','civic-challenge')
    p=v.page
    ids=['civic-crossing','civic-diversion']
    lamp=p.locator('#city-map-content [data-place-id=police-station]').first
    d.open('traffic')
    assert not d.root.locator('[data-do=diversion]').count()
    assert '五回合' in d.snap('queue',True)
    for k in 'HAPBB':
        d.pick('choose',k)
        d.root.locator('[data-do=skip]').wait_for(state='hidden')
    assert '拼圖完成' in d.snap('solved',True)
    assert d.stamps()==ids[:1] and lamp.get_attribute('data-lamp')=='1'
    d.pick('diversion')
    assert '七枚車棋' in d.snap('first',True)

    def choose(key,mouse=False):
        value=int(key=='B')
        if mouse:d.root.locator(f'[data-do="send-batch"][data-value="{value}"]').click()
        else:d.pick('send-batch',value)
        d.root.locator('[data-do=send-batch]:enabled,[data-do=try-route]').first.wait_for()

    choose('A')
    assert '唯一的單枚' in d.snap('single',True)
    choose('B')
    assert d.root.locator('[data-do=send-batch][data-value="0"]').is_disabled()
    assert '暫封' in d.snap('shut',True)
    choose('B')
    assert '兩邊各剩一格' in d.snap('miss',True)
    assert d.stamps()==ids[:1]
    d.pick('try-route')
    if v.w==390:
        choose('B')
        choose('B')
        assert '只剩一格' in d.snap('closure',True)
        d.pick('try-route')
    choose('B')
    if v.w==390:
        d.pick('route-help')
        assert '同樣剩兩格' in d.snap('help')
        d.pick('back')
        assert '已停 2' in d.snap('resume',True)
    choose('A')
    d.snap('merge',True)
    d.pick('send-batch',1)
    if v.w==390:
        p.wait_for_timeout(315);v.shot('drive')
    d.root.locator('[data-do=send-batch]:enabled').first.wait_for()
    assert '重開' in d.snap('last',True)
    assert d.stamps()==ids[:1]
    choose('A')
    assert '七枚全到齊' in d.snap('award',True)
    assert d.stamps()==ids and lamp.get_attribute('data-lamp')=='1'
    d.pick('try-route')
    assert 'B 暫封' in d.snap('swapped',True)
    if v.w==1280:
        p.emulate_media(reduced_motion='reduce')
        for k in 'ABAB':choose(k,mouse=True)
        assert '七枚全到齊' in d.snap('alternate',True)
        assert d.stamps()==ids
        d.pick('first-game')
        assert '拼圖完成' in d.snap('back',True)
    d.close()
    if v.touch:
        d.open('traffic')
        assert '事故分流' in d.snap('return',True)
        d.pick('diversion')
        d.pick('send-batch',0);d.close()
        p.wait_for_timeout(990)
        assert not d.root.count() and d.stamps()==ids
    d.passport(ids)


if __name__=='__main__':test_visit(check)
