"""Independently abort the building and the optional challenge, then recover."""
from pathlib import Path
import argparse,json,shutil
from browser import server,new_page,choose,pose,settle,sync_playwright
from campus import press
from field_walk import stamps
from gallery import WORK,PART,PANEL
from wafer_walk import RUN,PLAY,EARN,STATION
from contextlib import nullcontext

def retry(browser,city,output,source):
    errors=[]
    state=dict(width=390,physical=False,blocked=[],tries=[],errors=errors)
    output.mkdir(parents=True,exist_ok=True)
    p=new_page(browser,city,390,errors,2,height=844,touch=True)
    p.set_default_timeout(31000)
    def snap(name):
        settle(p)
        p.screenshot(path=output/(name+'.png'),scale='css')
    def block(route):
        state['blocked'].append(route.request.url)
        route.abort()
    def expected():
        assert len(errors)==1 and 'net::ERR_FAILED' in errors[0],errors
        state.setdefault('expectedErrors',[]).append(errors.pop())
    def trial(route):
        state['tries'].append(route.request.url)
        if len(state['tries'])==1:block(route)
        else:route.continue_()
    try:
        state['source']=p.locator('#island-version').get_attribute('href')
        if source:assert state['source'].endswith(source)
        p.route('**/city/architecture/wafer-studio.js*',block)
        p.route('**/city/wafer-yield.js*',trial)
        choose(p,'wafer-hall')
        p.locator('#street-load button').wait_for()
        expected()
        before=pose(p)
        press(p,'#city-place-toggle')
        p.locator(WORK).wait_for()
        assert '圖文' in p.locator(PANEL).inner_text()
        snap('fallback')
        for s in STATION:
            assert p.locator('.wf-line').get_attribute('data-wafer-stage')==s
            if s=='expose':
                control=p.locator('.wf-line input[type=range]')
                control.tap()
                assert control.input_value()=='0'
            press(p,WORK)
            if s=='inspect':
                assert p.locator(PART).get_attribute('data-phase')=='optical-pass'
                press(p,WORK)
        assert p.locator(PART).get_attribute('data-phase')=='qualified'
        assert not state['tries']
        snap('qualified')
        press(p,PLAY)
        again='#exhibit-body button'
        p.locator(again).wait_for()
        assert '重試' in p.locator(again).inner_text() and EARN not in stamps(p)
        expected()
        snap('retry')
        press(p,again)
        p.locator(RUN).wait_for()
        assert len(state['tries'])==2
        assert '&retry=1' in state['tries'][-1]
        press(p,RUN)
        assert '8 / 21' in p.locator('.wy-score').inner_text()
        assert EARN not in stamps(p)
        p.locator('input[name=time]').tap()
        press(p,RUN)
        assert '18 / 21' in p.locator('.wy-score').inner_text()
        assert stamps(p)==[EARN]
        snap('won')
        press(p,'#close-exhibit')
        assert p.locator(PART).get_attribute('data-phase')=='qualified'
        assert before==pose(p)
        snap('restored')
        assert not errors
        state['passed']=True
    finally:
        if not state.get('passed'):snap('failure')
        (output/'result.json').write_text(json.dumps(state,ensure_ascii=False,indent=2))
        p.close()
    print('PASS real missing 3D and challenge responses, fallback, retry, mark, original pose')
if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--out',type=Path,required=True)
    ap.add_argument('--url')
    ap.add_argument('--source')
    args=ap.parse_args()
    with (nullcontext(args.url) if args.url else server()) as city,sync_playwright() as w:
        with w.chromium.launch(executable_path=shutil.which('chromium'),
            args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']) as b:
            retry(b,city,args.out,args.source)
