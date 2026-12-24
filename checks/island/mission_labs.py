"""Exercise crew instruments on the real route using keyboard and touch.
Supply --url ending in knowledge-city.html for Pages. No injected answers,
camera poses, state changes or time shortcuts other than the visitor controls.
"""
import argparse
from contextlib import nullcontext
from pathlib import Path
import shutil

from browser import new_page, sync_playwright, settle, server
from campus_recheck import ready
from campus import press, save
import flight
import station_deck as deck


def key(name):
    return f'[data-kse="{name}"]'


def set_value(p, name, value):
    c = p.locator(key(name))
    if c.evaluate("el=>el.tagName") == 'SELECT':
        c.select_option(str(value))
    else:
        c.fill(str(value))
    assert float(c.input_value()) == float(value)


def panel(p, dest, label):
    settle(p)
    deck.check_controls(p)
    assert not p.evaluate("""() => {
      const bad=[];
      for(const t of document.querySelectorAll('.ki-station-exp :is(button,input,select,summary)')){
        const r=t.getBoundingClientRect();
        if(!r.width||!r.height)continue;
        if(r.width<43.9||r.height<43.9||t.scrollWidth>t.clientWidth+1)
          bad.push(t.innerText||t.dataset.kse);
      }
      return bad;
    }""")
    save(p, dest, label)


def predict(p, choice, correct, expected):
    press(p, f'[data-pick="{choice}"]')
    press(p, key('run'))
    verdict = p.locator(key('verdict'))
    verdict.wait_for()
    assert verdict.get_attribute('data-correct') == str(correct).lower(),verdict.inner_text()
    assert expected in verdict.inner_text(),verdict.inner_text()
    return verdict.inner_text()


def gravity(p, dest, touch):
    deck.move(p,'w',-.84,touch)
    deck.move(p,'d',4.1,touch)
    before=deck.pose(p)
    assert before['room']=='microgravity'
    press(p, deck.ACTION)
    p.locator(key('push')).wait_for()
    panel(p, dest, 'release')
    trials=[predict(p,2,False,'不碰底')]
    panel(p, dest, 'prediction')
    set_value(p,'field',1)
    set_value(p,'elapsed',.30)
    reading=p.locator(key('result')).inner_text()
    assert '0.073 m' in reading and '0.000 m' in reading,reading
    set_value(p,'push',1.2)
    assert float(p.locator(key('elapsed')).input_value())==0
    trials.append(predict(p,2,True,'0.500 s'))
    panel(p, dest, 'drift')
    history=p.locator(key('history'))
    history.scroll_into_view_if_needed()
    rows=history.locator('article').all_inner_texts()
    assert len(rows)==2 and '地球' in rows[0] and '月球' in rows[1],rows
    panel(p,dest,'comparison')
    press(p, key('log'))
    assert '微重力實驗艙' in p.locator('.kse-log').inner_text()
    panel(p,dest,'log')
    press(p,key('back'))
    if touch:press(p,deck.CLOSE)
    else:p.keyboard.press('Escape')
    assert deck.pose(p)==before
    press(p,deck.ACTION)
    p.locator(key('field')).wait_for()
    assert p.locator(key('field')).input_value()=='1'
    assert p.locator(key('push')).input_value()=='1.2'
    assert history.locator('article').all_inner_texts()==rows
    press(p,key('reset'))
    set_value(p,'field',2)
    set_value(p,'free',0)
    set_value(p,'gap',.4)
    trials.append(predict(p,1,True,'兩盒都固定'))
    set_value(p,'mass',.25)
    trials.append(predict(p,1,True,'兩盒都固定'))
    assert '質量不改變' in history.inner_text()
    assert history.locator('article').count()==2
    history.scroll_into_view_if_needed()
    panel(p,dest,'mass')
    press(p,key('reset'))
    set_value(p,'elapsed',.30)
    assert '0.441 m' in p.locator(key('result')).inner_text()
    press(p,key('run'))
    press(p,deck.CLOSE)
    settle(p)
    assert deck.pose(p)==before
    print('PASS drop, incorrect guess, correction, reset, two comparisons, reopen, interrupt',trials)
    return dict(predictions=trials,comparison=rows)


def visit(browser,url,width,dest):
    touch=width<600
    errors=[]
    p=new_page(browser,url+'?place=spaceport',width,errors,2 if width==390 else 1,
               flight.MONITOR,height=844 if width==390 else 720 if touch else 900)
    report={'url':p.url,'viewport':p.viewport_size,'emulatedTouch':touch,'errors':errors}
    try:
        report['version']=p.locator('#island-version').get_attribute('href')
        ready(p,'spaceport')
        flight.launch(p)
        flight.jump(p,57)
        press(p,'#flight-station')
        p.locator(deck.DECK).wait_for()
        report['microgravity']=gravity(p,dest,touch)
        press(p,deck.EXIT)
        flight.at(p,'docked')
        assert not errors,errors
        report['status']='PASS'
    except Exception:
        print(errors, p.locator('body').inner_text()[:520])
        save(p,dest,'workbench-error')
        report['status']='FAIL'
        raise
    finally:
        flight.record(dest/f'{width}-instruments.json',report)
        p.context.close()


if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--url')
    ap.add_argument('--out',type=Path,required=True)
    ap.add_argument('--width',type=int,default=390)
    args=ap.parse_args()
    with (nullcontext(args.url) if args.url else server()) as site,sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),
             args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']) as browser:
            visit(browser,site,args.width,args.out)
