"""Check one training call, the optional actions and the return to the same desk."""
from browser import act,choose,follow,pose,settle
from campus import press,view
from visit_receipt import test_visit

def check(v):
    p=v.page
    p.set_default_timeout(55000)
    root=p.locator('#fire-challenge')
    def pick(k):
        press(p,'#fire-challenge [data-do=pick][data-value='+k+']')
    def snap(tag,expected):
        settle(p)
        shown=root.locator('[data-do=pick]:visible').evaluate_all('els=>els.map(el=>el.dataset.value)')
        text=root.locator('main').inner_text()
        layout=root.locator('main').evaluate("""m=>({overflow:m.scrollWidth-m.clientWidth,
            clipped:[...m.querySelectorAll('button[data-do=pick]')].filter(b=>!b.closest('details:not([open])')&&b.getBoundingClientRect().height>0&&
              (b.scrollWidth>b.clientWidth+1||b.clientHeight<42||b.getBoundingClientRect().bottom>m.getBoundingClientRect().bottom+1))
            .map(b=>b.innerText)})""")
        v.shot(tag);v.data['steps'].append(dict(tag=tag,choices=shown,text=text,**layout))
        print(v.w,tag,shown,layout,flush=True)
        assert ''.join(shown)==expected and layout['overflow']<2,shown
        if expected:assert not layout['clipped'],layout
        return text
    v.weight('plaza')
    choose(p,'fire-station','fire')
    view(p);follow(p)
    p.locator('#building-use[data-equipment=studyIntake]').wait_for()
    v.weight('fire')
    before=pose(p)
    act(p,'e')
    root.locator('summary').wait_for()
    text=snap('first','LOU')
    assert '島上甲展館' in text and '尚未確認' in text and '剩 5 點' not in text
    files=v.weight('intake')
    assert any('/intake.min.js?v=radio-story-1' in x['url'] for x in files)
    press(p,'#fire-challenge summary')
    assert root.locator('[data-value=X]').is_visible() and root.locator('[data-value=P]').is_visible()
    if v.w==390:
        pick('X');pick('L');pick('O');pick('W')
        assert '還缺人員狀況' in snap('miss','')
        press(p,'#fire-challenge [data-do=reset]')
        assert '上輪缺' in snap('retry','LOU')
    else:press(p,'#fire-challenge summary')
    pick('L');pick('O')
    assert '同步新消息' in snap('update','UW')
    pick('W');pick('U')
    assert '資訊交接完成' in snap('done','')
    press(p,'#fire-challenge .rounds summary')
    assert '剩 0 點' in root.locator('main').inner_text()
    assert p.evaluate("JSON.parse(localStorage.getItem('knowledge-island:learned:1')).includes('fire-intake')")
    press(p,'#fire-challenge [data-do=close]')
    root.wait_for(state='detached')
    assert pose(p)==before
    v.shot('return')
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText.includes('廣場')")
    v.peak()

if __name__=='__main__':test_visit(check)
