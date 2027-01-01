"""Measure a cold plaza start, work at the three stops and return via the normal map."""
from campus import press
from camp_shift import check_card,press_desk
from clinic_shift import action,arrival,card,choose,station
from field_walk import at,button,forward,go,use
from visit_receipt import test_visit
from window_route import capture,start

STOPS=['camp-visitor','aviation-terminal','hospital']


def compact(v):
    v.shot=lambda tag:v.page.screenshot(path=v.dest/(tag+'.jpg'),scale='css',quality=86)


def duty(v):
    p=v.page
    use(v)
    button(p,'duty')
    p.locator('#building-use[data-equipment=studyCampDuty]').wait_for(timeout=95000)
    at(p)
    assert '營門哨所' in capture(v,'post')['where']
    action(v)
    check_card(v,'intake',expected='報到單')
    press_desk(p,'choose',1)
    check_card(v,'intake-done','done','相符')
    press_desk(p,'close')
    at(p)


def ticket(v):
    p=v.page
    for name in ['frame','hall','door','desk']:
        current=forward(v,name)
    assert current['control']=='airDesk' and '領取示範票' in current['text']
    action(v)
    at(p)
    assert '放回示範票' in capture(v,'ticket')['text']
    forward(v,'belt')
    board=forward(v,'board')
    assert board['control']=='airBoard' and '核對班次' in board['text']
    action(v)
    at(p)
    assert '看全部班次' in capture(v,'checked')['text']


def handoff(v):
    p=v.page
    press(p,'#clinic-case')
    card(v,'cases','entry')
    choose(v,'handoff')
    p.locator('#building-visit').filter(has_text='進急診').wait_for(timeout=97000)
    at(p)
    capture(v,'urgent')
    forward(v,'triage')
    station(v,'triage',1,'先交接')
    arrival(v,'theatre','手術教學室','團隊確認')
    station(v,'theatre',0,'團隊已查核')
    arrival(v,'ward','病房','床邊交班')
    station(v,'ward',1,'交班完成')
    p.locator('#building-visit').filter(has_text='回醫院正門').wait_for(timeout=97000)
    at(p)
    forward(v,'outside')


TASKS=[duty,ticket,handoff]


def inspect(v):
    compact(v)
    p=v.page
    cold=v.weight('plaza')
    assert not any('military-technology/' in e['url'] for e in cold)
    start(p)
    assert not p.locator('#topic-lead').is_visible()
    for place,task in zip(STOPS,TASKS):
        go(p,place)
        capture(v,place)
        v.weight(place)
        assert not p.locator('#topic-lead,.topic-stops').count()
        press(p,'#city-place-toggle')
        link=p.locator('a.topic-guide-link')
        link.wait_for()
        link.scroll_into_view_if_needed()
        assert '軍事科技三站導覽' in link.inner_text()
        assert link.get_attribute('href').endswith('military-technology.html#'+place)
        v.shot('observe-'+place)
        press(p,'#city-place-toggle')
        link.wait_for(state='hidden')
        task(v)
        v.weight(task.__name__)
        area=v.data['traffic'][-2:]
        assert sum(x['encoded'] for x in area)<=96*1024,area
        assert sum(x['decoded'] for x in area)<=320*1024,area
    go(p,STOPS[0])
    capture(v,'again')
    v.weight('again')
    press(p,'#plaza')
    at(p)
    assert capture(v,'home')['near']==[]
    v.weight('home')
    v.peak()


if __name__=='__main__':
    test_visit(inspect)
