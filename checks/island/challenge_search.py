"""Type mission labels in the public catalogue and follow the actual result."""
import argparse
from contextlib import nullcontext
import json
from pathlib import Path
import shutil
from urllib.parse import urljoin, urlsplit, parse_qs

from browser import card_in, server, sync_playwright, settle
from campus import press, save

# These literals are the expected public labels, independent of the index.
FIELD={
    'day':('camp-visitor','camp-day','入營第一天','軍營體驗','issue',['裝備認識']),
    'compare':('camp-visitor','camp-compare','刺針與愛國者','軍營體驗','see',['刺針','愛國者','刺針飛彈怎麼自己追飛機？']),
    'command':('camp-visitor','camp-command','防空陣地指揮官','軍營體驗','brief',['雷達判讀']),
    'heat':('aviation-terminal','air-sidewinder','響尾蛇','航空原理展','see',['AIM-9X']),
    'hf3':('passenger-pier','port-hf3','雄風三型','港灣原理展','see',['雄三'])
}
SETS={
    **{k:(site,[(id,q) for q in [name,*aliases,'✓ '+zone+' · '+name]]) for k,(site,id,name,zone,_,aliases) in FIELD.items()},
    'twinkle':('observatory',[
        ('sky-twinkle','星星眨眼'),
        ('sky-twinkle','為什麼星星看起來會眨眼？'),
        ('sky-twinkle','✓ 星空觀測 · 星星眨眼'),
    ]),
    'drive':('fire-station',[
        ('fire-drive','水箱車出庫'),
        ('fire-drive','✓ 消防駕駛 · 水箱車出庫'),
    ]),
    'drone':('ecosystem-coast',[
        ('pilot-drone','無人機取景'),
        ('pilot-drone','✓ 海岸航拍 · 無人機取景'),
    ]),
    'ski':('ecosystem-alpine',[
        ('sport-ski','滑雪過旗門'),
        ('sport-ski','✓ 高山運動 · 滑雪過旗門'),
    ]),
    'pilot':('aviation-terminal',[
        ('pilot-crosswind','側風降落'),
        ('pilot-crosswind','✓ 飛行體驗 · 側風降落'),
    ]),
    'vault':('sports',[
        ('sport-vault','跑酷落點'),
        ('sport-vault','✓ 運動體驗 · 跑酷落點'),
    ]),
    'cycle':('passenger-pier',[
        ('sport-cycle','海岸換檔'),
        ('sport-cycle','✓ 運動體驗 · 海岸換檔'),
    ]),
    'hoop':('sports',[
        ('sport-shot','三站投籃'),
        ('sport-shot','✓ 運動體驗 · 三站投籃'),
    ]),
    'fence':('sports',[
        ('sport-fence','擊劍步法'),
        ('sport-fence','✓ 運動體驗 · 擊劍步法'),
    ]),
    'carve':('sports',[
        ('sport-carve','滑板過門'),
        ('sport-carve','✓ 運動體驗 · 滑板過門'),
    ]),
    'rally':('sports',[
        ('sport-rally','桌球對打'),
        ('sport-rally','✓ 運動體驗 · 桌球對打'),
    ]),
    'garden':('spaceport',[
        ('moon-garden','月面溫室'),
        ('moon-garden','✓ 月球生存 · 月面溫室'),
    ]),
    'storm':('spaceport',[
        ('moon-storm','輻射風暴'),
        ('moon-storm','✓ 月球生存 · 輻射風暴'),
    ]),
    'water':('spaceport',[
        ('moon-oxygen','分水製氧'),
        ('moon-oxygen','✓ 月球生存 · 分水製氧'),
    ]),
    'moon':('spaceport',[
        ('moon-base','月球生存'),
        ('moon-base','選登陸點'),
        ('moon-night','撐過月夜'),
        ('moon-base','✓ 月球生存 · 選登陸點'),
        ('moon-night','✓ 月球生存 · 撐過月夜'),
    ]),
    'civic':('police-station',[
        ('civic-crossing','警察職業體驗'),
        ('civic-crossing','路口棋盤'),
        ('civic-crossing','✓ 警察職業體驗 · 路口棋盤'),
    ]),
    'patrol':('police-station',[
        ('civic-patrol','巡邏路線'),
        ('civic-patrol','✓ 警察職業體驗 · 巡邏路線'),
    ]),
    'diversion':('police-station',[
        ('civic-diversion','事故分流'),
        ('civic-diversion','✓ 警察職業體驗 · 事故分流'),
    ]),
    'flag':('fire-station',[
        ('fire-flag','風旗補給'),
        ('fire-flag','✓ 消防職業體驗 · 風旗補給'),
    ]),
    'fire':('fire-station',[
        ('fire-intake','消防職業體驗'),
        ('fire-intake','接報資訊交接'),
        ('fire-orders','車水資源拼圖'),
        ('fire-intake','✓ 消防職業體驗 · 接報資訊交接'),
        ('fire-orders','✓ 消防職業體驗 · 車水資源拼圖'),
    ]),
}


def run(browser,site,width,out,kind,links):
    out.mkdir(parents=True,exist_ok=True)
    mobile=width<600
    p=browser.new_page(viewport={'width':width,'height':{320:568,390:844}.get(width,900)},
        is_mobile=mobile,has_touch=mobile,device_scale_factor=2 if width==390 else 1,locale='zh-TW')
    p.set_default_timeout(45000)
    url=urljoin(site,'articles.html')
    place,terms=SETS[kind]
    errors=[]
    result=dict(site=site,width=width,touch=mobile,physical=False,browser=browser.version,errors=errors,rows=[])
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('response',lambda r:errors.append([r.status,r.url]) if r.status>=400 else None)
    try:
        p.goto(url,wait_until='domcontentloaded')
        p.locator('#items h3 a').first.wait_for()
        for i,(goal,name) in enumerate(terms):
            field=p.locator('#q')
            field.tap() if mobile else field.click()
            field.press('Control+a')
            field.press('Backspace')
            p.keyboard.insert_text(name)
            field.press('Enter')
            assert field.input_value()==name
            p.wait_for_function('q=>document.querySelector("#count").innerText.includes(q)',arg=name)
            settle(p)
            first=p.locator('#items li[data-key]').first
            link=first.locator('h3 a')
            href=link.evaluate('a=>a.href')
            params=parse_qs(urlsplit(href).query)
            row=dict(name=name,title=link.inner_text(),url=href,query=p.url,id=goal,
                     count=p.locator('#count').inner_text(),text=first.inner_text(),key=first.get_attribute('data-key'))
            result['rows'].append(row)
            print(width,goal,name,row['count'],row['title'],flush=True)
            p.locator('#count').evaluate("el=>el.scrollIntoView({block:'start',behavior:'instant'})")
            save(p,out,kind+'-'+str(i))
            assert row['key']=='guide:knowledge-city' and params.get('place')==[place]
            assert params.get('goal')==[goal] and 'articles.html?' in params['returnTo'][0]
            wanted=FIELD[kind][2] if kind in FIELD else name.split(' · ')[-1]
            if kind=='twinkle':wanted='星星眨眼'
            assert wanted in row['title'] and link.is_visible(),row
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
            if links and (i==len(terms)-1 or kind=='twinkle' or kind=='compare' and name.endswith('？')):
                press(p,'#'+link.get_attribute('id'))
                p.wait_for_url('**/knowledge-city.html?**')
                row['source']=p.locator('#island-version').get_attribute('href')
                if kind in FIELD:
                    expected=FIELD[kind][4]
                    box=p.locator(f'#field-room[open][data-desk="{goal}"][data-page="{expected}"]')
                    box.wait_for(timeout=96000)
                    row['action']=box.locator('h2').inner_text()
                    assert wanted==row['action']
                    assert not p.locator('video[src]').count()
                    save(p,out,kind+'-desk')
                    press(p,'#field-room [data-do="close"]')
                    box.wait_for(state='detached')
                if kind=='twinkle':
                    go=p.locator('#exhibit[open] #tw-save')
                    go.wait_for(timeout=91000)
                    row['action']=go.inner_text()
                    assert '記下' in row['action'] and '觀月台' in p.locator('#location').inner_text()
                    assert not p.evaluate('localStorage.getItem("knowledge-island:learned:1")?.includes("sky-twinkle")')
                    p.wait_for_function("document.querySelector('#tw-field')?.children.length>0")
                    row['youtube']=p.locator('#tw-info .tw-out').get_attribute('href')
                    assert row['youtube']=='https://youtu.be/sws-fP47ewk' and not p.locator('video[src]').count()
                    save(p,out,kind+'-meter-'+str(i))
                    press(p,'#close-exhibit')
                if kind=='drive':
                    go=p.locator('#building-use[data-equipment="studyDrive"]')
                    go.wait_for(timeout=91000)
                    row['action']=go.inner_text()
                    assert '開水箱車' in row['action']
                    assert '車庫' in p.locator('#location').inner_text()
                    assert not p.evaluate("performance.getEntriesByType('resource').some(x=>x.name.includes('/play/'))")
                if kind=='drone':
                    go=p.locator('#play-drone')
                    go.wait_for(timeout=91000)
                    row['action']=go.inner_text()
                    assert row['action']=='無人機取景'
                    assert '岩岸潮間帶' in p.locator('#location').inner_text()
                    assert not p.evaluate("performance.getEntriesByType('resource').some(x=>x.name.includes('/play/'))")
                if kind=='ski':
                    go=p.locator('#play-ski')
                    go.wait_for(timeout=91000)
                    row['action']=go.inner_text()
                    assert row['action']=='滑雪過旗門'
                    assert '高山' in p.locator('#location').inner_text()
                    assert not p.evaluate("performance.getEntriesByType('resource').some(x=>x.name.includes('/play/'))")
                if kind=='pilot':
                    go=p.locator('#play-plane[data-at-plane]')
                    go.wait_for(timeout=91000)
                    row['action']=go.inner_text()
                    assert row['action']=='側風降落'
                    assert '去行李拖車旁' in p.locator('#building-visit').inner_text()
                    assert not p.evaluate("performance.getEntriesByType('resource').some(x=>x.name.includes('/play/'))")
                if kind=='cycle':
                    go=p.locator('#ride-cycle[data-at-rack]')
                    go.wait_for(timeout=87000)
                    row['action']=go.inner_text()
                    assert '上車換檔' in row['action'],row
                    assert p.locator('#building-visit').is_visible()
                if kind=='hoop':
                    card_in(p,'#play-hoop',True)
                    press(p,'#play-hoop')
                    go=p.locator('#play-hoop[data-at-hoop]')
                    go.wait_for(timeout=89000)
                    row['action']=go.inner_text()
                    assert '三站投籃' in row['action'],row
                    assert p.locator('#near-action:has-text("投籃")').is_visible()
                if kind=='fence':
                    card_in(p,'#play-fence',True)
                    press(p,'#play-fence')
                    go=p.locator('#play-fence[data-at-piste]')
                    go.wait_for(timeout=78000)
                    row['action']=go.inner_text()
                    assert '上劍道' in row['action'],row
                    assert p.locator('#building-use[data-equipment="fence"]').is_visible()
                if kind=='vault':
                    go=p.locator('#play-vault')
                    go.wait_for(timeout=87000)
                    row['action']=go.inner_text()
                    assert row['action']=='跑酷落點'
                    assert p.locator('#ride-board[data-at-track]').is_visible()
                if kind=='carve':
                    go=p.locator('#ride-board[data-at-track]')
                    go.wait_for(timeout=78000)
                    row['action']=go.inner_text()
                    assert '上板出發' in row['action'],row
                if kind=='rally':
                    card_in(p,'#play-court',True)
                    press(p,'#play-court')
                    go=p.locator('#play-court[data-at-table]')
                    go.wait_for(timeout=78000)
                    row['action']=go.inner_text()
                    assert '拿拍對打' in row['action'],row
                    assert p.locator('#building-use[data-equipment="serve"]').is_visible()
                if place=='spaceport':
                    go=p.locator('#building-use[data-equipment="studyFlight"]')
                    go.wait_for(timeout=163000)
                    row['action']=go.inner_text()
                    assert '登艙' in row['action'],row
                if kind in ('civic','diversion','patrol'):
                    go=p.locator('#building-use[data-equipment="studyTraffic"]')
                    go.wait_for(timeout=78000)
                    row['action']=go.inner_text()
                    assert '體驗路口棋盤' in row['action'],row
                    assert not p.locator('#city-place-controls button:has-text("平面備援")').count()
                if kind in ('fire','flag'):
                    go=p.locator('#building-use[data-equipment="studyIntake"]')
                    go.wait_for(timeout=78000)
                    row['action']=go.inner_text()
                    assert '體驗消防接報' in row['action'],row
                    assert not p.locator('#city-place-controls button:has-text("平面備援")').count()
                assert not p.evaluate("localStorage.getItem('knowledge-island:learned:1')")
                save(p,out,kind+('-linked' if i else '-short-linked'))
                press(p,'[data-experiment-search-return]')
                p.wait_for_url('**/articles.html?**')
                p.locator('#items h3 a').first.wait_for()
                assert p.locator('#q').input_value()==name
                row['back']=p.url
                save(p,out,kind+('-returned' if i else '-short-returned'))
        assert not errors,errors
        result['passed']=True
    except Exception:
        print(p.url,errors,p.locator('body').inner_text()[:160])
        save(p,out,kind+'-failure')
        raise
    finally:
        (out/f'{width}-{kind}.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
        p.context.close()


if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('dest',type=Path)
    cli.add_argument('--url')
    cli.add_argument('--kind',default='moon',choices=SETS)
    cli.add_argument('--width',type=int,default=390)
    cli.add_argument('--links',action='store_true')
    args=cli.parse_args()
    with (nullcontext(args.url) if args.url else server()) as site, sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),args=[
            '--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']) as browser:
            run(browser,site,args.width,args.dest,args.kind,args.links)
