"""Five-shift lunar storm. Change only the first shift and compare, including on narrow screens."""
from moon_water import TASK,WATER,control,depart,home,water,snap,stamp
from visit_receipt import test_visit
from lunar import button
STORM=WATER+['moon-storm']


def storm(v,detail):
    p=v.page
    root=p.locator(TASK)
    def choose(key,val=None):control(p,'s-'+key,val)
    def el(key):return root.locator('[data-do=s-'+key+']')
    control(p,'stage-next')
    assert stamp(p)==WATER and el('play').is_disabled()
    if detail:
        snap(v,'forecast',['外＝艙外預報','從下一班','最多 4 格','至少 3 份'])
        assert all(w>=44 for w in el('slot').evaluate_all('a=>a.map(b=>b.getBoundingClientRect().width)'))
        choose('info')
        assert root.locator('a').get_attribute('href').startswith('https://science.nasa.gov/')
        snap(v,'source',['高能粒子','鬆散碎屑','不代表真實劑量'])
        choose('info')
        for action in ['send','soil','send','send','send']:choose('job',action)
        snap(v,'plan',['班表排好了','艙內累計'])
        assert not root.locator('.s-plan span:has-text("內")').count()
        choose('play')
        if not p.evaluate('matchMedia("(prefers-reduced-motion: reduce)").matches'):
            choose('pause')
            assert el('play').inner_text()=='繼續'
            row=snap(v,'paused',['艙外','艙內'])
            control(p,'close')
            button(p,'base')
            el('play').wait_for()
            assert row['text']==root.locator('main').inner_text()
            choose('play')
        el('edit').wait_for()
        snap(v,'late',['超過 1 格','5 格','4 份'])
        assert stamp(p)==WATER
        choose('edit')
        assert el('play').is_disabled()
        choose('slot',0)
        choose('job','soil')
        snap(v,'early',['前次','累計 5 格','回傳 4 份'])
    else:
        for action in ['soil','soil','send','send','send']:choose('job',action)
    choose('play')
    el('edit').wait_for()
    end=snap(v,'storm',['已蓋章','3 格','3 份','越早覆土'])
    assert stamp(p)==STORM
    assert root.locator('.s-plan span:has-text("內")').all_inner_texts()==['內 0','內 1','內 2','內 0','內 0']
    if detail:
        assert '艙內 5→3 格，回傳 4→3 份' in end['text']
        control(p,'stage-back')
        assert root.locator('[data-do=w-new]').is_visible()
        control(p,'stage-next')
        assert el('edit').is_visible()


def check(v):
    initial=depart(v)
    water(v,False)
    storm(v,True)
    home(v,initial,STORM)


if __name__=='__main__':test_visit(check)
