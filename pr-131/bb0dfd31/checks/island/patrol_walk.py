"""Reach the third puzzle from the street. No stored prerequisite or state injection."""
from desk_visit import Desk
from visit_receipt import test_visit


def check(v):
    d=Desk(v,'police-station','civic',6,'studyTraffic','civic-challenge')
    p=v.page
    ids=['civic-crossing','civic-diversion','civic-patrol']
    lamp=p.locator('#city-map-content [data-place-id=police-station]').first
    d.open('traffic')
    for k in 'HAPBB':
        d.pick('choose',k)
        d.root.locator('[data-do=skip]').wait_for(state='hidden')
    assert d.stamps()==ids[:1]
    d.pick('diversion')
    assert d.root.locator('[data-do=patrol]').count()==0
    for k in [1,0,1,0]:
        d.pick('send-batch',k)
        d.root.locator('[data-do=send-batch]:enabled,[data-do=try-route]').first.wait_for()
    assert d.stamps()==ids[:2] and lamp.get_attribute('data-lamp')=='1'
    assert '七枚全到齊' in d.snap('open',True)
    d.pick('patrol')
    assert '剩 7 步' in d.snap('start',True)

    def go(stop,mouse=False,shot=False):
        target=d.root.locator(f'[data-do=walk-link][data-value="{stop}"]')
        if mouse:target.click()
        else:d.pick('walk-link',stop)
        if shot and v.w==390:
            p.wait_for_timeout(220)
            v.shot('drive')
        d.root.locator('.patrol-car').wait_for(state='detached')
        assert target.evaluate("b=>b.classList.contains('here')"),stop

    # Market, school and library leave one step. Arrive at the park
    # after the seventh step without a way home.
    assert d.root.locator('[data-do=walk-link][data-value="2"]').is_disabled()
    go(3);go(2);go(1)
    assert '剩 1 步' in d.snap('choice',True)
    go(4)
    assert '沒留回程' in d.snap('miss',True)
    assert d.stamps()==ids[:2]
    d.pick('patrol-again')
    go(1,shot=True);go(2)
    if v.w==390:
        d.pick('patrol-help')
        assert '已走 3 步' in d.snap('log',True)
        d.pick('back')
        assert '剩 4 步' in d.snap('resume',True)
    go(4)
    assert '3 / 4 站' in d.snap('park',True)
    go(3)
    assert '點警察局' in d.snap('last',True)
    assert d.stamps()==ids[:2]
    go(0)
    assert '已蓋章' in d.snap('award',True)
    assert d.stamps()==ids and lamp.get_attribute('data-lamp')=='2'
    d.pick('patrol-again')
    assert '封路' in d.snap('detour',True)
    if not v.touch:
        p.emulate_media(reduced_motion='reduce')
        for i in [1,4,3,2]:
            go(i,mouse=True)
        assert '剩一步走不了' in d.snap('trapped',True)
        d.pick('patrol-again')
        for i in [3,2,1,4]:
            go(i,mouse=True)
        assert d.root.locator('[data-do=walk-link][data-value="2"]').is_disabled()
        go(0,mouse=True)
        assert '已蓋章' in d.snap('alternate',True) and d.stamps()==ids
        d.pick('second-game')
        assert '七枚全到齊' in d.snap('back',True)
    d.close()
    if v.touch:
        d.open('traffic')
        d.pick('diversion')
        assert '分配七枚' in d.snap('again',True)
        d.pick('patrol')
        d.pick('walk-link',3)
        d.close()
        p.wait_for_timeout(680)
        assert not d.root.count() and d.stamps()==ids
    d.passport(ids)


if __name__=='__main__':test_visit(check)
