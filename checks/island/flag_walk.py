"""Travel to the existing fire desk, work the first two cases and play the flag board."""
from desk_visit import Desk
from visit_receipt import test_visit


def check(v):
    d=Desk(v,'fire-station','fire',1,'studyIntake','fire-challenge')
    p=v.page
    ids=['fire-intake','fire-orders','fire-flag']
    d.open('intake')
    assert not d.root.locator('[data-do=start-wind]').count()
    assert '接報資訊交接' in d.snap('call',True)
    for k in 'LOWU':d.pick('pick',k)
    assert d.stamps()==ids[:1]
    d.pick('orders')
    for k in ['A-2','B-2','C-2']:d.pick('order',k)
    d.pick('submit')
    assert '拼圖完成' in d.snap('order',True)
    assert d.stamps()==ids[:2]
    lamp=p.locator('#city-map-content [data-place-id=fire-station]').first
    assert lamp.get_attribute('data-lamp')=='1'
    d.pick('start-wind')
    assert '3 號桶還要 1 滴' in d.snap('first',True)
    def send(port,dose=1):
        d.pick('port',port)
        if dose!=1:d.pick('dose',dose)
        d.pick('send-flag')
        d.root.locator('[data-do=send-flag]:enabled,[data-do=restart-flag]').wait_for()
    send(5,2)
    assert '水滴不夠' in d.snap('miss',True)
    assert d.stamps()==ids[:2]
    d.pick('restart-flag')
    # The missed drop can be recovered, but the flag has already reversed.
    send(3)
    text=d.snap('shift',True)
    assert '沒投中' in text and '往左' in text and '3 車次' in text
    d.pick('port',4)
    if v.w==390:
        d.pick('help')
        assert '島上自創' in d.snap('help')
        d.pick('back')
        assert d.root.locator('[data-value="4"][data-do=port]').get_attribute('aria-pressed')=='true'
    send(4)
    assert '4 號桶還要 2 滴' in d.snap('two',True)
    d.pick('port',3);d.pick('dose',2)
    d.snap('plan',True)
    d.pick('send-flag')
    if v.w==390:
        p.wait_for_timeout(205)
        v.shot('pour')
    d.root.locator('[data-do=send-flag]:enabled').wait_for()
    assert '2 號桶還要 1 滴' in d.snap('last',True)
    assert d.stamps()==ids[:2]
    send(3)
    assert '三桶都補滿了' in d.snap('award',True)
    assert d.stamps()==ids
    assert lamp.get_attribute('data-lamp')=='2'
    d.close()
    if v.w==390:
        d.open('intake')
        d.pick('start-wind')
        assert '4 車次' in d.snap('revisit',True)
        d.pick('port',2);d.pick('send-flag');d.close()
        p.wait_for_timeout(940)
        assert not d.root.count() and d.stamps()==ids
    d.passport(ids)


if __name__=='__main__':test_visit(check)
