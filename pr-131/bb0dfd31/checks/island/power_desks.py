"""Follow the existing controls and record the full 3D panel in two viewing modes."""
from browser import pose,settle,USE
from plaza_memory import BENCH
from campus import view,press
from field_walk import at
from visit_receipt import test_visit
from line2.foot import guide,capture,done
from gallery import GRID,STEP,CLOSE
from frame_samples import PROBE,collect
from PIL import Image

bounds="""()=>{
    const rect=b=>{let {x,y,width,height}=b.getBoundingClientRect();return [x,y,width,height]};
    const controls=[...document.querySelectorAll('#building-use,#building-visit,.pad [data-key], #scene-fullscreen,#nearby-map, #location, #plaza, #guide, .lesson-trail, #viewer button')]
      .filter(b=>b.getClientRects().length&&!b.closest('[hidden]'));
    return {frame:rect(document.querySelector('#world')),hud:[...new Set(controls)].map(b=>[b.id||b.dataset.key||b.className,rect(b)]),
        fullscreen:document.querySelector('#scene-fullscreen').getAttribute('aria-pressed')==='true'};
}"""

def rail(filename,s):
    """Check the rendered rail itself. A canvas hit test misses overlaid controls."""
    x,y,w,h=s['frame']
    frame=Image.open(filename).convert('RGB')
    pixels=frame.load()
    # Sample the lower half of the actual canvas at CSS resolution. The active
    # disc is gold, the other four are pale blue. Tolerate shader rounding.
    gold,blue=(255,222,115),(197,214,214)
    def swatch(pixel):
        r,g,b=pixel
        if abs(b-gold[2])<7 and r>248 and abs(g-gold[1])<7:return 1
        if abs(b-blue[2])<6 and abs(r-blue[0])<6 and abs(g-blue[1])<6:return 2
        return 0
    # Other benches in the periphery have their own number rails.
    center_x=x+w/2
    half=min(w*.45,h*.30)
    ink={}
    for row in range(round(y+h*.54),min(frame.height,round(y+h*.96))):
        for col in range(max(0,round(center_x-half)),min(frame.width,round(center_x+half))):
            tone=swatch(pixels[col,row])
            if tone:ink.setdefault(row,[]).append((col,tone))
    if not ink:return []
    center=max(ink,key=lambda k:len(ink[k]))
    columns={}
    for row,points in ink.items():
        if abs(row-center)>max(16,h*.044):continue
        for col,tone in points:columns.setdefault(col,[]).append((row,tone))
    groups=[]
    for i in sorted(columns):
        # Keep both sides of a small digit even when it masks the centre.
        if len(columns[i])<2:continue
        if not groups or i>groups[-1][-1]+2:groups.append([])
        groups[-1].append(i)
    chips=[]
    for group in groups:
        if len(group)<6:continue
        points=[p for col in group for p in columns[col]]
        top=min(r for r,_ in points)
        bottom=max(r for r,_ in points)+1
        if bottom-top<7:continue
        left,right=group[0],group[-1]+1
        blockers=[key for key,(a,b,c,d) in s['hud']
                  if a<right and a+c>left and b<bottom and b+d>top]
        chips.append(dict(rect=[left,top,right,bottom],covered=blockers,
                          active=sum(t==1 for _,t in points)>len(points)/2))
    return chips

def journey(v):
    p=v.page
    v.weight('plaza')
    press(p,'.first-route a:nth-of-type(3)')
    view(p);at(p)
    p.evaluate(PROBE)
    p.evaluate("sampleLeg='walk'")
    capture(v,'entry')
    v.weight('power')
    def snap(tag):
        view(p);settle(p)
        u=capture(v,tag)
        u.update(p.evaluate(bounds))
        if p.locator(USE).is_visible():
            q=p.locator(USE).evaluate(BENCH)
            assert all(b['ok'] for b in q['controls']),q
            u['controls']=q
        if tag.startswith(('desk-','full-')):
            discs=u['discs']=rail(v.dest/(tag+'.png'),u)
            expected=int(tag.split('-')[1])
            assert len(discs)==5 and not any(c['covered'] for c in discs),(tag,discs)
            assert [i+1 for i,c in enumerate(discs) if c['active']]==[expected],(tag,discs)
        return u
    def switch(flag):
        press(p,'#scene-fullscreen')
        p.locator('#scene-fullscreen[aria-pressed='+flag+']').wait_for()
        view(p);settle(p)
    benches=[]
    for i in range(1,9):
        info=guide(v,'arrival-'+str(i))
        label=info['control']
        if not label.startswith('studyGrid/'):continue
        n=len(benches)+1
        benches.append(n)
        assert label=='studyGrid/'+str(n-1)
        before=pose(p)
        data=snap('desk-'+str(n))
        if n==1 or (v.w==320 and n==5):
            assert not data['fullscreen']
            switch('true')
            assert snap('full-'+str(n))['fullscreen']
            switch('false')
            assert pose(p)==before
        if n==5:break
    assert len(benches)==5
    p.evaluate("sampleLeg='open'")
    press(p,USE)
    p.locator(GRID).wait_for()
    assert p.locator(STEP).inner_text().startswith(str(benches[-1])+'/5')
    snap('open')
    v.weight('display')
    press(p,CLOSE);at(p);view(p)
    assert pose(p)==before
    snap('again')
    p.evaluate("sampleLeg='out'")
    press(p,'#return-to-entry');at(p)
    capture(v,'returned')
    v.data.update(frames=collect(p))
    done(v)
if __name__=='__main__':test_visit(journey,phones={800:360,844:390})
