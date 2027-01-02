"""Keyboard or touch motion via the production viewer. No writes to state or clocks."""
from math import remainder,ceil,pi,hypot
from browser import pose,settle,GUIDE,act,visible_controls
from campus import press,touch
from window_route import capture as screen,start
def capture(v,tag):
    screen(v,tag)
    return v.data["steps"][-1]
def look(p,heading,pitch=.02):
    box=p.locator('#world').bounding_box()
    base=pose(p)
    c=p.context.new_cdp_session(p) if touch(p) else None
    try:
        for _ in range(7):
            here=pose(p)
            dx=remainder(here['yaw']-heading,2*pi)/.0065;dy=(here['pitch']-pitch)/.005
            if abs(dx)<4.2 and abs(dy)<5:break
            n=max(1,ceil(abs(dx)/(box['width']*.59)),ceil(abs(dy)/(box['height']*.31)))
            dx/=n;dy/=n
            # On narrow screens the fixed starting point can fall on the
            # minimap. Start on a visible patch of canvas, leaving HUD,
            # pointer capture, and the actual drag distance unchanged.
            origin=p.locator('#world').evaluate("""(canvas,[dx,dy])=>{
              const r=canvas.getBoundingClientRect();
              for (const y of [.46,.60,.34,.54,.68])
                for (const x of [.50,.42,.58,.35,.65]){
                  const u=r.left+r.width*x,v=r.top+r.height*y;
                  if(u-Math.abs(dx)/2<r.left+2||u+Math.abs(dx)/2>r.right-2)continue;
                  if(v-Math.abs(dy)/2<r.top+2||v+Math.abs(dy)/2>r.bottom-2)continue;
                  if(document.elementFromPoint(u-dx/2,v-dy/2)===canvas)return [u,v];
                }
            }""",[dx,dy])
            assert origin,('no visible drag origin',heading,pitch)
            cx,cy=origin
            if c:
                for k,t in [('Start',-.5),('Move',0),('Move',.5),('End',None)]:
                    c.send('Input.dispatchTouchEvent',dict(type='touch'+k,touchPoints=[] if t==None else [dict(x=cx+dx*t,y=cy+dy*t)]))
            else:
                p.mouse.move(cx-dx/2,cy-dy/2);p.mouse.down()
                p.mouse.move(cx+dx/2,cy+dy/2,steps=3);p.mouse.up()
        settle(p)
    finally:
        if c:c.detach()
    here=pose(p)
    assert abs(remainder(here['yaw']-heading,2*pi))<.032 and abs(here['pitch']-pitch)<.041,(heading,here)
    assert (here['x'],here['z'])==(base['x'],base['z'])

def walk(v,axis,target,direction=1,wall=False,margin=.33,height=0,room=""):
    p=v.page
    begin=pose(p)
    sign=1 if target>begin[axis] else -1
    if not wall and abs(target-begin[axis])<margin:return begin
    key='up' if direction>0 else 'down'
    b=p.locator('.pad [data-key='+key+']')
    a=b.bounding_box()
    # Record the ordinary resume pose on each frame while holding the key.
    watch=p.evaluate_handle("""([axis,sign,target,wall,margin,key,isTouch])=>{
      const state={points:[],active:true,done:false};let stall=0,last=null,held=null;
      const node=document.querySelector('.pad [data-key='+key+']');
      const down=isTouch?'pointerdown':'keydown',controller=isTouch?node:document.querySelector('#world');
      controller.addEventListener(down,event=>{held=event},{once:true});
      function record(){
        window.dispatchEvent(new PageTransitionEvent('pagehide'));
        const o=JSON.parse(sessionStorage.getItem('knowledge-city-place-v1'));
        const {x,z,elevation,room,mode,flying}=o,at=o[axis];
        state.points.push([x,z,elevation,room,mode,flying]);
        stall=(last===at)?stall+1:0;
        last=at;
        if(!held)stall=0;
        if(held&&!state.done&&((!wall&&(at-target)*sign>=-margin)||stall>8)){
          // Release on the target animation frame using the normal input event,
          // before the round trip to Playwright adds another full movement.
          if(isTouch)node.dispatchEvent(new PointerEvent('pointerup',{pointerId:held.pointerId,pointerType:'touch',bubbles:true}));
          else window.dispatchEvent(new KeyboardEvent('keyup',{key:held.key,code:held.code,bubbles:true}));
          state.done=true;
        }
        if(state.active)requestAnimationFrame(record)
      }
      record();return state;
    }""",arg=[axis,sign,target,wall,margin,key,v.touch])
    c=None
    if v.touch:
        c=p.context.new_cdp_session(p)
        c.send('Input.dispatchTouchEvent',dict(type='touchStart',touchPoints=[dict(x=a['x']+a['width']/2,y=a['y']+a['height']/2)]))
    else:
        p.locator('#world').focus();p.keyboard.down('Arrow'+key.capitalize())
    # Long traversals (the arena sideline is over 18 m) need extra
    # wall-clock time on software WebGL. The input and frame limit stay
    # unchanged. A blocked step still releases after nine stationary frames.
    limit=110000+max(0,round(abs(target-begin[axis])-7))*12000
    try:p.wait_for_function('s=>s.done',arg=watch,timeout=limit)
    finally:
        if c:
            c.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]));c.detach()
        else:p.keyboard.up('Arrow'+key.capitalize())
    points=watch.evaluate('s=>{s.active=false;return s.points}')
    watch.dispose();settle(p)
    now=pose(p)
    points.append([now[k] for k in ('x','z','elevation','room','mode','flying')])
    valid=height if callable(height) else lambda y:abs(y-height)<.001
    assert all(valid(h) and r==room and mode=='walk' and not flight for x,z,h,r,mode,flight in points)
    gap=max(hypot(i[0]-j[0],i[1]-j[1]) for i,j in zip(points,points[1:]))
    assert gap<1.62,gap
    v.data.setdefault('legs',[]).append(dict(axis=axis,goal=target,key=key,wall=wall,gap=gap,samples=points))
    print(v.w,'wall' if wall else 'walk',axis,target,'at',round(now['x'],3),round(now['z'],3),'gap',round(gap,3),flush=True)
    return now

def along(v,axis,target,heading,direction=1,tol=.406,height=0,room=""):
    p=v.page
    look(p,heading)
    initial=pose(p)[axis]
    if abs(target-initial)<tol:return
    for _ in range(5):
        sign=direction if (target-pose(p)[axis])*(target-initial)>0 else -direction
        q=walk(v,axis,target,sign,margin=.235,height=height,room=room)
        if abs(q[axis]-target)<tol:return
    raise AssertionError([target,pose(p)])
def guide(v,tag):
    p=v.page
    old=p.locator(GUIDE).inner_text()
    act(p,'f')
    p.wait_for_function("""s=>{
      const b=document.querySelector('#building-visit');
      return b.hidden||![s,'停下來'].includes(b.innerText);
    }""",arg=old,timeout=540000)
    snap=capture(v,tag)
    assert snap['next']!='靠近走道再試',snap
    return snap
def gate(v,place):
    p=v.page
    p.set_default_timeout(110000)
    v.weight('plaza')
    start(p)
    press(p,'#city-map-toggle')
    press(p,'#city-map-content [data-place-id="'+place+'"]')
    p.wait_for_function("document.querySelector('#city-map').hidden||!document.querySelector('#city-map').getClientRects().length")
    p.wait_for_function("document.querySelector('#street-load').hidden&&!document.querySelector('#viewer[data-glide]')")
    settle(p)
    snap=capture(v,'01-gate')
    print(snap['pose'])
    v.weight('arrival')
    return snap['pose']
def done(v):
    p=v.page
    v.weight('walk')
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'&&!document.querySelector('#viewer[data-glide]')")
    assert not capture(v,'home')['near']
    assert p.evaluate("performance.getEntriesByType('navigation').length===1&&!assets.overlap")
    v.weight('return')
    v.peak()
