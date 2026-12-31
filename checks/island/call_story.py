"""Public controls only. Branch, revisit a choice and finish the original fire desk."""
from browser import act,follow,settle,pose
from campus import view,press
from visit_receipt import test_visit
from window_route import enter,capture

ROOT='#fire-challenge'
BOOK='/empty-chair.json'
PLAYER='/call-story.min.js'


def stamps(p):
    return p.evaluate("""JSON.parse(localStorage.getItem('knowledge-island:learned:1')||'[]')
            .filter(x=>x.startsWith('fire-'))""")


def step(v,tag):
    p=v.page
    p.locator(ROOT+' main:visible').wait_for()
    state=p.locator(ROOT).evaluate("""el=>{
      const r=el.querySelector('div').shadowRoot,m=r.querySelector('main');
      const btns=[...r.querySelectorAll('button')].filter(b=>b.getClientRects().length&&
        (!b.closest('details:not([open])')));
      const boxes=btns.map(b=>{
        const q=b.getBoundingClientRect(),y=q.top+q.height/2;
        return {name:b.innerText,do:b.dataset.do,value:b.dataset.value,
             overflow:b.scrollWidth-b.clientWidth,height:q.height,top:q.top,bottom:q.bottom,
             ok:q.left>=-1&&q.right<=innerWidth+1&&q.top>=0&&q.bottom<=innerHeight+1&&
                b.contains(r.elementFromPoint(q.left+q.width/2,y))};
      });
      return {page:el.dataset.page,text:m.innerText,top:m.scrollTop,boxes,
        title:r.querySelector('.episode h3')?.innerText,
        ending:r.querySelector('.conclusion h4')?.innerText,
        overflow:m.scrollWidth-m.clientWidth,extra:m.scrollHeight-m.clientHeight};
    }""")
    v.shot(tag)
    state.update(tag=tag,earned=stamps(p))
    v.data['steps'].append(state)
    story=state['page']=='story'
    selected=[b for b in state['boxes'] if story or b['do'] in ['story','close']]
    bad=[b for b in selected if not b['ok'] or b['height']<44 or b['overflow']>1]
    print(v.w,tag,state['page'],state.get('ending',''),state['extra'],bad,flush=True)
    assert not bad and state['overflow']<=1,(bad,state['overflow'])
    if story:
        assert state['title']=='空著的琴椅' and not state['earned'] and state['extra']<=1
        assert len(selected)>=4 and state['top']==0
    return state


def opening(v):
    p=v.page
    p.set_default_timeout(57000)
    v.weight('plaza')
    view(p)
    enter(p,'fire-station','fire')
    view(p)
    capture(v,'outside')
    follow(p)
    p.locator('#building-use[data-equipment=studyIntake]').wait_for()
    assert capture(v,'desk')['control']=='studyIntake'
    v.weight('fire')
    before=v.data['desk']=pose(p)
    act(p,'e')
    p.locator(ROOT+' .story-call').wait_for()
    v.weight('intake')
    assert not any(t in a['url'] for r in v.data['traffic'] for a in r['files'] for t in (BOOK,PLAYER))
    assert v.data['traffic'][-1]['phase']=='intake'
    assert not stamps(p)
    assert '接報資訊交接' in step(v,'first')['text']
    return before


def hit(p,action,value=None):
    press(p,ROOT+' [data-do="'+action+'"]'+('' if value is None else '[data-value="'+str(value)+'"]'))


def play(v):
    p=v.page
    before=opening(v)
    hit(p,'pick','L')
    underway=step(v,'underway')
    assert '交接 1 / 4' in underway['text']
    hit(p,'story')
    p.locator(ROOT+' [data-do="say"]').first.wait_for()
    first=step(v,'clock')
    assert '鐘樓' in first['text'] and '甲展館' in first['text']
    loaded=v.weight('episode')
    for part in (BOOK,PLAYER):
        assert sum(1 for f in loaded if part in f['url'] and f['transfer'])==1,loaded
    assert sum(r['encoded']for r in v.data['traffic'][1:])<=96*1024
    def say(index,tag,contains):
        hit(p,'say',index)
        r=step(v,tag)
        assert contains in r['text'],r
        return r
    # Follow the witness and verify the scope of the teacher's report.
    say(1,'chair','小提琴')
    say(0,'friend','轉角')
    say(1,'teacher','認得她')
    assert say(1,'found','第二通電話')['ending']=='等到了第二通電話'
    assert not stamps(p)
    hit(p,'rewind')
    earlier=step(v,'earlier')
    assert '未確認抵達' in earlier['text'] and '老師已確認' not in earlier['text']
    assert say(0,'overclaim','全館')['ending']=='一個名字變成了全館'
    hit(p,'repeat')
    assert step(v,'restart')['text']==first['text']
    # Repeat the site, recover, look up another source, keep the record open.
    say(0,'readback','複誦')
    say(0,'corrected','甲展館東門')
    say(1,'roll','點名員')
    say(0,'namesake','觀眾')
    pending=say(0,'open','交班前更正')
    assert pending['ending']=='留下一條待查消息'
    assert not any(f['transfer'] for f in v.weight('replay'))
    hit(p,'resume')
    original=step(v,'resume')
    v.data['preserved']=original['text']==underway['text']
    assert v.data['preserved'] and not stamps(p) and pose(p)==before
    # Only the actual handover can grant its original passport mark.
    for k in 'OWU':hit(p,'pick',k)
    assert '資訊交接完成' in step(v,'done')['text'] and stamps(p)==['fire-intake']
    hit(p,'close')
    p.locator(ROOT).wait_for(state='detached')
    settle(p)
    v.data['after']=pose(p)
    assert v.data['after']==before
    capture(v,'back')
    press(p,'#plaza')
    p.wait_for_function("""()=>document.querySelector('#location').innerText==='中央廣場'&&
      !document.querySelector('#viewer[data-glide]')&&
      !performance.getEntriesByName('island:residency').at(-1).detail.some(x=>x.lod==='near')""")
    capture(v,'home')
    v.weight('return')
    v.peak()
    assert p.evaluate('performance.getEntriesByType("navigation").length')==1


if __name__=='__main__':
    test_visit(play)
