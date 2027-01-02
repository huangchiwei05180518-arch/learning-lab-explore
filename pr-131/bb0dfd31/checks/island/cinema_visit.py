"""Real public controls, two ticketed journeys. No seat, camera or ticket injection."""
from PIL import Image,ImageChops,ImageStat
from browser import GUIDE, USE, pose, settle
from campus import press
from clinic_shift import action
from window_route import capture,enter,start
from visit_receipt import test_visit

desk='#mall-counter'

def choose(v,key,n=None):
    press(v.page,desk+' [data-do="'+key+'"]'+('' if n is None else '[data-value="'+str(n)+'"]'))

def card(v,tag,page,text=''):
    p=v.page
    p.locator(desk+'[open][data-page="'+page+'"]').wait_for(timeout=18000)
    settle(p)
    row=p.locator(desk).evaluate("""el=>{
      const d=el.getBoundingClientRect(),root=el.querySelector('div').shadowRoot,m=root.querySelector('main');
      return {copy:m.innerText,over:Math.max(el.scrollHeight-el.clientHeight,m.scrollHeight-m.clientHeight),
        within:d.top>=0&&d.bottom<=innerHeight+1&&d.left>=0&&d.right<=innerWidth+1,
        buttons:Array.from(root.querySelectorAll('button')).filter(b=>b.getClientRects().length).map(b=>{
          const r=b.getBoundingClientRect();
          return {label:b.innerText,w:r.width,h:r.height,clear:r.left>=d.left&&r.right<=d.right+1&&
           r.top>=d.top&&r.bottom<=d.bottom+1&&b.scrollWidth<=b.clientWidth+1&&
           b.contains(root.elementFromPoint(r.left+r.width/2,r.top+r.height/2))};
        })};
    }""")
    row.update(tag=tag,page=page,pose=pose(p))
    v.data.setdefault('panels',[]).append(row)
    v.shot(tag)
    print(v.w,tag,row['copy'].replace('\n',' ')[:61],flush=True)
    assert text in row['copy'] and row['over']<=1 and row['within'],row
    assert all(b['clear']and min(b['w'],b['h'])>=43.99 for b in row['buttons']),row
    return row

def ticket_label(v,tag):
    # Check the cream glyphs on the ticket slot in the captured viewport
    # against its actual controls, including the landscape pad.
    a=Image.open(v.dest/(tag+'.png')).convert('RGB')
    w,h=a.size
    dots=[]
    for y in range(round(.68*h),round(.905*h)):
        for x in range(round((.4 if w>=800 else .33)*w),round((.6 if w>=800 else .67)*w)):
            r,g,b=a.getpixel((x,y))
            if r>200 and g>186 and 146<b<226 and r>b+25:
                dots.append((x,y))
    assert dots,(tag,'receipt sign not visible')
    x,y=zip(*dots)
    l,r,t,b=min(x),max(x)+1,min(y),max(y)+1
    assert b-t>=10 and (b-t)*2.2<=r-l<5.2*(b-t),(tag,l,r,t,b)
    controls=v.page.evaluate("""()=>Array.from(document.querySelectorAll(
      '#building-use,#building-visit,#mall-order,.pad button,#campus-wayfinding'
    )).map(n=>n.getBoundingClientRect()).filter(z=>z.width&&z.height)
      .map(z=>[z.left,z.top,z.right,z.bottom])""")
    gap=min(max(x0-r,l-x1,y0-b,t-y1)for x0,y0,x1,y1 in controls)
    assert gap>=2,(tag,gap,l,t,r,b,controls)
    v.data.setdefault('lettering',[]).append(dict(tag=tag,box=[l,t,r,b],gap=gap,ui=controls))
    print('receipt label',v.w,[l,t,r,b],'gap',round(gap,1),flush=True)

def returned(p,door):
    # The round ends where it began, with the door's own next step.
    p.wait_for_function("""t=>{const e=document.querySelector('#building-visit');
      return !e.hidden&&e.innerText===t&&!document.querySelector('#mall-counter')
    }""",arg=door,timeout=125000)

def arrival(v,tag,where,label):
    p=v.page
    p.wait_for_function("""a=>{
      const u=document.querySelector('#building-use'),f=document.querySelector('#building-visit');
      if(!f.hidden&&f.innerText==='靠近走道再試')return true;
      return !u.hidden&&u.innerText.includes(a)&&['studySale','startSale'].includes(u.dataset.equipment);
    }""",arg=label,timeout=118000)
    r=capture(v,tag)
    assert where in r['where'] and label in r['text'] and r['near']==['mall'],r
    return pose(p)

def play(v,prefix):
    p=v.page
    choose(v,'watch')
    p.locator(desk+'[data-page="film"]').wait_for()
    steps=[]
    for i,delay in enumerate((3150,3210)):
        p.wait_for_timeout(delay)
        strip=p.locator(desk+'[data-page="film"]')
        assert strip.is_visible()
        tag=prefix+'-frame'+str(i)
        v.shot(tag)
        steps.append(tag+'.png')
    a,b=[Image.open(v.dest/t).convert('RGB') for t in steps]
    w,h=a.size
    crop=(w//4,h*4//10,w*3//4,h*6//10)
    diff=ImageChops.difference(a.crop(crop),b.crop(crop)).convert('L')
    changed=sum(diff.histogram()[8:])
    mean=sum(ImageStat.Stat(a.crop(crop)).mean)/3
    print(v.w,prefix,'screen change',changed,'mean',round(mean,1),flush=True)
    v.data.setdefault('films',[]).append(dict(house=prefix,images=steps,center=crop,change=changed,luma=mean))
    assert mean>20 and changed>55
    card(v,prefix+'-recall','recall','哪一幕')

def film_colour(v,tag,choice):
    # Sample the playing screen, away from captions, controls and chair fabric.
    # The sea short has a band of warm sunset. The railway has a cyan sky.
    with Image.open(v.dest/(tag+'-frame1.png')) as img:
        w,h=img.size
        band=img.convert('RGB').crop((w//4,int(h*.4),w*3//4,int(h*.57)))
    pixels=band.load()
    amber=teal=0
    for y in range(band.height):
        for x in range(band.width):
            r,g,b=pixels[x,y]
            amber+=r>180 and r>g+15 and g>b+12
            teal+=g>r+19 and b>r+18 and r>70
    v.data['films'][-1].update(amber=amber,teal=teal,film=choice)
    assert (teal>amber if choice else amber>teal),(tag,choice,amber,teal)


def check(v,cross=False):
    p=v.page
    initial=v.weight('plaza')
    start(p)
    both=v.w==390 and not v.data['software']
    cases=[1,0] if both else [0] if v.w in (320,844) else [1]
    if cross and not both:cases=[1-cases[0]]
    v.data['films']=[]
    for j,i in enumerate(cases):
        tag='blue' if i else 'red'
        choice=1-i if cross else i
        title=['燈塔來信','雨後的列車'][choice]
        entry='shopping-centre' if not j else 'cinema'
        enter(p,entry,'mall')
        start_pose=pose(p)
        r=capture(v,tag+'-door')
        # Nothing can be bought at either door.
        assert r['control']=='' and ('售票台' if j else '選貨') in r['cue'],r
        door=r['next']
        first=v.weight('mall' if not j else 'revisit')
        if not j:
            assert not any('/counter.min.js' in row['url'] for row in initial+first)
        if not j:
            press(p,'#mall-order')
            p.locator(USE+'[data-equipment=studyShelf]').wait_for(timeout=118000)
            settle(p)
            action(v)
            card(v,tag+'-pick','shelf','海岸手帳')
            choose(v,'toggle')
            p.locator(desk).wait_for(state='detached')
            settle(p)
            assert p.locator(GUIDE).inner_text()=='到書店結帳'
        press(p,GUIDE)
        if not j:
            till=arrival(v,tag+'-counter','購物中心','結帳找零')
            action(v)
            card(v,tag+'-order','scan','提袋 1 件')
            assets=v.weight('counter')
            assert any('/counter.min.js' in row['url'] for row in assets)
            choose(v,'scan')
            card(v,tag+'-change','change','135')
            if both:
                choose(v,'change',55)
                card(v,tag+'-fix','change','再算一次')
            choose(v,'change',65)
            assert card(v,tag+'-paid','receipt','找 65')['pose']==till
            choose(v,'cinema')
        movie=arrival(v,tag+'-box','二樓迴廊','選片劃位')
        ticket_label(v,tag+'-box')
        action(v)
        card(v,tag+'-choose','choose','島上短片')
        if both and i:
            choose(v,'film',0)
            card(v,'change-mind','chairs','燈塔')
            choose(v,'again')
        choose(v,'film',choice)
        if cross:
            card(v,tag+'-default','chairs',title)
            choose(v,'house',i)
        result=card(v,tag+'-rows','chairs','已售')
        assert title in result['copy']
        assert p.locator(desk+' [data-do=house][aria-pressed=true]').get_attribute('data-value')==str(i)
        assert p.locator(desk+' [data-do=chair]').count()==(12 if i else 6)
        assert p.locator(desk+' button[data-do=chair][data-value="1"]').is_disabled()
        seat=10 if i else 0 if v.w==320 else 4
        label='C3' if i else 'A1' if not seat else 'B2'
        choose(v,'chair',seat)
        printed=card(v,tag+'-ticket','ticket',label)
        assert printed['pose']==movie and title in printed['copy'] and str(i+1)+' 廳' in printed['copy']
        choose(v,'show')
        aisle=arrival(v,tag+'-aisle','2 廳' if i else '二樓電影院','入座看片')
        action(v)
        card(v,tag+'-seat','seat',label)
        if both and i:
            choose(v,'watch')
            p.wait_for_timeout(1900)
            choose(v,'stand')
            assert card(v,'stand','seat',label)['pose']==aisle
        play(v,tag)
        film_colour(v,tag,choice)
        if both and i:
            choose(v,'answer',1-choice)
            card(v,tag+'-other','recall','另一部')
        choose(v,'answer',choice)
        conclusion=card(v,tag+'-answer','done','連續')
        assert conclusion['pose']==aisle and title in conclusion['copy']
        assert ('車廂' if choice else '小船') in conclusion['copy']
        choose(v,'out')
        returned(p,door)
        capture(v,tag+'-back')
        exit_pose=pose(p)
        assert exit_pose==start_pose,(exit_pose,start_pose)
        v.weight(tag+'-finish')
        press(p,'#plaza')
        p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'&&!document.querySelector('#viewer[data-glide]')",timeout=85000)
        assert not capture(v,tag+'-plaza')['near']
        v.weight(tag+'-plaza')
    v.peak()
    assert p.evaluate("crossings.some(x=>x.id==='cinema-frame'&&x.phase==='play')&&crossings.at(-1).near===0")

if __name__=='__main__':test_visit(check,phones={390:844,320:568,844:390})
