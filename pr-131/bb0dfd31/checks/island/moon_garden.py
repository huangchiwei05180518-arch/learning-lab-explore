"""Play all five lunar trials using the same UI as flight. Check a shortage and one edited shift."""
import sys
from moon_water import TASK,control,depart,home,water,snap,stamp
from moon_storm import STORM,storm
from visit_receipt import test_visit
from lunar import button
GARDEN=STORM+['moon-garden']


def garden(v):
    p=v.page
    root=p.locator(TASK)
    def choose(k,val=None):control(p,'g-'+k,val)
    def play(mode):
        choose('pick',mode)
        root.locator('[data-do=g-note]').wait_for()
    control(p,'stage-next')
    snap(v,'greenhouse',['白晝有陽光','新葉','0 / 29.5306'])
    assert root.locator('[data-do=g-slot]').count()==6
    assert all(w>=44 for w in root.locator('[data-do=g-slot]').evaluate_all(
        'a=>a.map(b=>b.getBoundingClientRect().width)'))
    choose('note')
    assert root.locator('a').count()==3
    snap(v,'principle',['平均約 29.5306','月壤樣本','28 個地球日'])
    choose('note')
    for _ in range(3):play('reclaim')
    snap(v,'nightfall',['14.77 / 29.5306','月夜來了','保溫＋補光'])
    play('lamp')
    row=snap(v,'lamps',['19.69 / 29.5306','電 1 格','新葉 4'])
    control(p,'close')
    button(p,'base')
    root.locator('[data-do=g-note]').wait_for()
    assert root.locator('main').inner_text()==row['text']
    play('lamp')
    snap(v,'shortage',['夜 2 少 1 格電','19.69 / 29.5306','新葉 4'])
    assert stamp(p)==STORM
    choose('suggest')
    snap(v,'modify',['改「晝 1」','原本選回收水氣','時段開始前'])
    choose('cancel')
    choose('slot',0)
    play('store')
    snap(v,'replay',['24.61 / 29.5306','水 1 格','電 1 格','新葉 5','改動前後','水 6→5，電 1→3 格'])
    assert stamp(p)==STORM
    play('heat')
    assert stamp(p)==GARDEN
    snap(v,'harvest',['29.5306 / 29.5306','五關完成','水 0 格','電 0 格','新葉 5','第五枚章'])
    control(p,'stage-back')
    assert root.get_attribute('data-page')=='storm'
    control(p,'stage-next')
    assert root.get_attribute('data-page')=='garden'
    assert '五關完成' in root.locator('main').inner_text()


def check(v):
    initial=depart(v)
    water(v,True)
    storm(v,True)
    garden(v)
    home(v,initial,GARDEN)


if __name__=='__main__':
    test_visit(check,phones={800:360,844:390} if '--width' in sys.argv else None)
