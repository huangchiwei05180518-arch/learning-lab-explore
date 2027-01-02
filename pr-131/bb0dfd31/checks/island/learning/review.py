"""Use the exact exported bytes, offline. These checks never award island progress."""
from pathlib import Path
import argparse, hashlib, json, shutil
from playwright.sync_api import sync_playwright

def inspect(p):
    return p.evaluate("""()=>{
      const body=document.documentElement;
      const rect=n=>n.getBoundingClientRect();
      const pins=[...document.querySelectorAll('button.pin')].filter(n=>n.offsetWidth);
      const errors=[];
      for(const [i,p] of pins.entries()){
        const r=rect(p),b=rect(p.parentElement);
        if(r.left<b.left-.1||r.right>b.right+.1||r.top<b.top-.1||r.bottom>b.bottom+.1)errors.push(p.title+' outside');
        for(const q of pins.slice(i+1)){
          const o=rect(q);
          if(Math.min(o.right,r.right)-Math.max(o.left,r.left)>1 && Math.min(o.bottom,r.bottom)-Math.max(o.top,r.top)>1)errors.push(p.title+' covers '+q.title);
        }
      }
      return {errors,spill:body.scrollWidth-innerWidth,pins:pins.length,
        label:document.querySelector('#entry h2')?.innerText,next:rect(document.querySelector('#next')).bottom}
    }""")

def exercise(b,src,folder,w,h,all_maps):
    touch=w<1000
    target=folder/str(w)
    target.mkdir(exist_ok=True,parents=True)
    p=b.new_page(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch,
                 device_scale_factor=2 if touch else 1,locale='zh-TW',offline=True)
    report={'width':w,'height':h,'touch':touch,'physical':False,'checks':{},'matches':{},'errors':[],'network':[]}
    p.on('pageerror',lambda e:report['errors'].append(str(e)))
    p.on('request',lambda r:report['network'].append(r.url) if r.url.startswith('http') else None)
    p.set_default_timeout(6000)
    def shot(tag,full=False):
        p.screenshot(path=target/(tag+'.png'),scale='css',full_page=full)
    def ck(tag,n=None):
        d=inspect(p)
        report['checks'][tag]=d
        assert not d['errors']and d['spill']==0,(w,tag,d)
        if n is not None:assert d['pins']==n,(w,tag,d)
    def use(css):
        el=p.locator(css)
        if touch:el.tap()
        else:el.click()
    def choose(k):
        if w>1080:use(f'#routes button[data-line="{k}"]')
        else:p.locator('#route-select').select_option(k)
    def search(query,dest):
        use('#find')
        inp=p.locator('#query')
        inp.fill(query)
        ids=p.locator('#results button').evaluate_all('a=>a.map(x=>x.dataset.home)')
        report['matches'][query]=ids
        assert ids and ids[0]==dest,(w,query,ids)
        if query=='良率':shot('results')
        use('#results [data-home="'+dest+'"]')
        ck('go-'+query)
        assert p.locator('#entry h2').inner_text()==course['places'][dest]['name']
    try:
        p.set_content(src)
        p.evaluate('document.fonts.ready')
        p.locator('#map svg').wait_for()
        ck('first',4);shot('first')
        assert report['checks']['first']['next']<=h
        if not touch:p.keyboard.press('ArrowRight')
        else:use('#next')
        ck('physics',4)
        assert '物理實驗樓' in p.locator('#entry').inner_text()
        use('#recall');ck('quiz',0);shot('prompt')
        assert p.locator('#entry h2').count()==0 and p.locator('#map').is_hidden()
        use('#answer')
        assert '物理實驗樓' in p.locator('.answer').inner_text()
        if touch:use('#recall')
        else:p.keyboard.press('Escape')
        assert p.locator('#entry h2').inner_text()=='物理實驗樓'
        use('#next')
        use('#more [data-line="B"]')
        assert p.locator('#title').inner_text()==course['lines'][1]['title']
        use('#more button[data-home="museum"]')
        assert p.locator('#title').inner_text()==course['lines'][0]['title']
        use('#scope');ck('all',10);shot('overview',True)
        use('#map .pin[data-line="C"]')
        use('#map .pin[data-step="1"]')
        assert p.locator('#entry h2').inner_text()=='晶圓學習館'
        ck('wafer',6);shot('wafer',True)
        use('#materials summary')
        assert '晶圓良率挑戰' in p.locator('#materials').inner_text()
        search('C03','library')
        search('綠坡','power-hall')
        search('良率','wafer-hall')
        search('迷宮','physics')
        search('海雞冠','ecosystem-nearshore')
        use('#materials summary')
        assert '軟珊瑚' in p.locator('#materials').inner_text()
        use('#find');p.locator('#query').fill('沒這個名字404404')
        assert p.locator('#results button').count()==0
        if touch:use('#finder .dialog-head button')
        else:p.keyboard.press('Escape')
        assert p.locator('#finder').is_hidden()
        for line in course['lines']:
            k=line['code']
            if not all_maps and k not in ('G','J'):continue
            choose(k);ck('line-'+k,len(line['via'])+1)
            if k in ('G','J'):shot('line-'+k,True)
        use('#sequence button:last-child');ck('end')
        use('#next');ck('recall',0)
        assert p.locator('#answer').is_visible()
        assert not report['errors']and not report['network'],report
        report['passed']=True
        print(w,len(report['checks']),'checks',report['checks']['first'],flush=True)
    finally:
        if not report.get('passed'):shot('failure',True)
        (target/'view.json').write_text(json.dumps(report,ensure_ascii=False,indent=1))
        p.close()

if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('folder',type=Path)
    ap.add_argument('proof',type=Path)
    ap.add_argument('--width',nargs='+',type=int,default=[1280,390,320])
    ap.add_argument('--sample',action='store_true')
    a=ap.parse_args()
    course=json.loads((a.folder/'course.json').read_text())
    doc=(a.folder/'island-learning.html').read_text()
    print(hashlib.sha256(doc.encode()).hexdigest())
    with sync_playwright()as pw,pw.chromium.launch(executable_path=shutil.which('chromium'))as browser:
        for w in a.width:
            exercise(browser,doc,a.proof,w,{1280:900,390:844,320:568,844:390,800:360}.get(w,900),not a.sample)
