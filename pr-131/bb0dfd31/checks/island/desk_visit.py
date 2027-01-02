"""Common acceptance checks for equipment opened in the current city scene."""
from browser import act,choose,follow,plaza,pose,settle
from campus import press,view


class Desk:
    def __init__(self,v,place,block,steps,device,task):
        self.visit=v
        p=self.page=v.page
        self.task=task
        self.root=p.locator('#'+task)
        self.block=block
        self.device='#building-use[data-equipment="'+device+'"]'
        initial=v.weight('plaza')
        choose(p,place,block)
        view(p)
        for _ in range(steps):follow(p)
        p.locator(self.device).wait_for()
        here=v.weight(block)
        assert not any('/careers/' in x['url'] for x in initial+here)
        self.before=pose(p)
        self.snap('desk')

    def open(self,name):
        act(self.page,'e')
        self.root.locator('main').wait_for()
        part=self.visit.weight(name)
        if len(self.visit.data['traffic'])==3:
            assert any('/careers/'+name+'.min.js' in x['url'] for x in part)
            scene=self.visit.data['traffic'][1:]
            budget={k:sum(x[k] for x in scene) for k in ('encoded','decoded')}
            self.visit.data['district']=budget
            assert budget['encoded']<96*1024 and budget['decoded']<320*1024
        else:
            assert not [r for r in part if r['transfer'] and '/careers/' in r['url']]

    def pick(self,name,val=None):
        press(self.page,'#'+self.task+' [data-do="'+name+'"]'+('' if val is None else '[data-value="'+str(val)+'"]'))

    def stamps(self):
        return self.page.evaluate("JSON.parse(localStorage.getItem('knowledge-island:learned:1')||'[]')")

    def snap(self,label,strict=False):
        v=self.visit
        p=self.page
        settle(p)
        check=dict(label=label,stamps=self.stamps())
        if self.root.count():
            check.update(page=self.root.get_attribute('data-page'),text=self.root.locator('main').inner_text(),
                         footer=self.root.locator('footer').inner_text())
            check['layout']=self.root.locator('main').evaluate("""m=>{
                const r=m.getRootNode(),rect=m.getBoundingClientRect(),bad=[];
                for(const el of r.querySelectorAll('button:not([disabled])')){
                    const b=el.getBoundingClientRect();
                    if(!b.width||el.closest('details:not([open])'))continue;
                    const hit=r.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
                    if(!el.contains(hit)||b.left<0||b.right>innerWidth+.5||b.bottom>innerHeight+.5||
                            b.y<-.5||b.height<43.9||el.scrollWidth>el.clientWidth+1)bad.push([el.innerText,hit?.tagName,b.height]);
                }
                return {bad,horizontal:m.scrollWidth-m.clientWidth,scrolled:m.scrollTop,
                  vertical:m.scrollHeight-m.clientHeight};
            }""")
            brief=check['text'].replace('\n',' ')[:58]
            print(v.w,label,check['layout'],brief,flush=True)
        v.data['steps'].append(check)
        v.shot(label)
        if 'layout' in check:
            layout=check['layout']
            assert layout['horizontal']<2
            if strict:assert not layout['bad'] and layout['vertical']<2,label
        return check.get('text','')

    def close(self):
        self.pick('close')
        self.root.wait_for(state='detached')
        settle(self.page)
        after=pose(self.page)
        assert after==self.before,(self.before,after)
        assert self.page.locator(self.device).is_visible()

    def passport(self,ids):
        v,p=self.visit,self.page
        self.snap('returned')
        plaza(p);v.weight('plaza-again')
        press(p,'.island-tools [data-passport]')
        seals=p.locator('.pp-seals')
        seals.scroll_into_view_if_needed()
        settle(p)
        v.data['seals']=seals.locator('[data-seal]').all_inner_texts()
        assert seals.locator('[data-seal]').evaluate_all('els=>els.map(e=>e.dataset.seal)')==ids
        assert seals.evaluate('(s)=>{const b=s.getBoundingClientRect();return b.top>0&&b.bottom<innerHeight}')
        v.shot('passport')
        press(p,'.pp-close')
        assert p.evaluate("performance.getEntriesByType('navigation').length")==1
        v.peak()
