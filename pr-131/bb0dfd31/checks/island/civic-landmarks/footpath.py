"""Public pedestrian controls and real screen swipes. Read saved poses, never assign one."""
from math import atan2, hypot, pi, remainder, ceil
from browser import pose, settle, GUIDE, STREETS
from career import turn_in_aisle

# Avoid the two street trees and the shop's loading wall. Stay on the marked
# pavement past the metro. No direct cut across the old harbour shore.
ROADS = {
    ('clinic','school'):[(-25,12.739),(-25,11.1),(-7.62,11.1),(-7.62,16.82)],
    ('school','library'):[(-7.62,16.82),(-7.62,10.93),(2.19,10.93),(2.255,13.014),(4.32,13.19)],
    ('library','air'):[(4.32,13.19),(2.255,13.014),(2.19,10.93),(-16.71,10.93),
        (-16.71,16),(-18.4,16),(-18.4,42.02),(-18.4,52),(-31,52),(-31,55.524)],
    ('air','port'):[(-31,55.524),(-31,52),(-16.712,52),(-16.712,42.02),(-12,42.02),
        (13.4,42.02),(13.4,44.97),(17.45,44.97),(17.45,51.5),(59,51.5),(59,60.3),(93.973,60.3)]
}
FACING = {'clinic':0, 'school':pi, 'library':pi, 'air':2.901, 'port':-1.491}

def rotate(p, yaw):
    for _ in range(12):
        angle = remainder(pose(p)['yaw']-yaw,2*pi)
        if abs(angle)<=.016:
            break
        # Each half of a short swipe can fall below the 3px tap threshold.
        # Turn away by 20px, then correct in one longer, measured swipe.
        if abs(angle)<.05:
            turn_in_aisle(p,-20 if angle>0 else 20)
            continue
        # Keep even a coalesced gesture within the camera's turn check.
        turn_in_aisle(p,angle/.0065/ceil(abs(angle)/.46))
    err = remainder(pose(p)['yaw']-yaw,2*pi)
    assert abs(err)<.022, ('turn',yaw,err)

# Sample in the same page as the controls. Never write to sessionStorage.
READ = """([tx,tz])=>new Promise(done=>{
    let best=Infinity,last=performance.now(),rows=[],px,pz;
    function sample(){
        window.dispatchEvent(new PageTransitionEvent('pagehide'));
        const {x,z,flying,elevation}=JSON.parse(sessionStorage.getItem('knowledge-city-place-v1'));
        const d=Math.hypot(tx-x,tz-z);
        const now=performance.now();
        if(px!==x||pz!==z)rows.push({x,z,elevation,flying,ms:now});
        px=x;pz=z;
        if(d<best-.01){best=d;last=now}
        if(d<1.42||d>best+.045||now-last>4200||rows.length>1800)return done(rows);
        requestAnimationFrame(sample);
    }
    sample();
})"""

def stride(v, session, x, z):
    p=v.page
    key = p.locator('[data-key=up]')
    box = key.bounding_box()
    assert box
    if v.touch:
        session.send('Input.dispatchTouchEvent',dict(type='touchStart',
            touchPoints=[dict(x=box['x']+box['width']/2,y=box['y']+box['height']/2,id=1)]))
    else:
        p.locator('#world').focus()
        p.keyboard.down('w')
    try:
        rows=p.evaluate(READ,[x,z])
    finally:
        if v.touch:
            session.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
        else:
            p.keyboard.up('w')
    settle(p)
    assert not any(r['flying'] or r['elevation']!=0 for r in rows)
    return rows

def follow(v, source, target, route, margin=.298):
    p = v.page
    session=p.context.new_cdp_session(p) if v.touch else None
    path = dict(start=source,end=target,kind='touch' if v.touch else 'keyboard',points=[])
    v.data.setdefault('streets',[]).append(path)
    try:
        for i,(x,z) in enumerate(route[1:],1):
            data=dict(goal=[x,z],attempts=[])
            path['points'].append(data)
            for _ in range(10):
                old=pose(p)
                distance = hypot(x-old['x'],z-old['z'])
                if distance<margin:
                    break
                rotate(p,atan2(old['x']-x,old['z']-z))
                # A held key can take two rendered frames to let go.
                # Finish on taps instead of repeatedly overshooting.
                if distance<1.58:
                    # A single tap has a minimum impulse on both control sets.
                    if v.touch:
                        p.locator('[data-key=up]').tap()
                    else:
                        p.locator('#world').focus()
                        p.keyboard.press('w')
                    settle(p)
                    rows = [pose(p)]
                else:
                    rows = stride(v,session,x,z)
                data['attempts'].append(rows)
            point=pose(p)
            data['reached']=point
            distance=hypot(x-point['x'],z-point['z'])
            print(v.w,source,target,i,'at',round(point['x'],3),round(point['z'],3),'error',round(distance,3),flush=True)
            assert distance<.30 and not point['flying'] and not point['room'],(source,target,i,point)
            if i==len(route)-1 or i==2 or i==len(route)//2:
                v.shot(f'{source}-to-{target}-{i:02}')
    finally:
        if session:
            session.detach()
    return path

def connect(v, source, target):
    p = v.page
    route = ROADS.get((source,target)) or list(reversed(ROADS[target,source]))
    path=follow(v,source,target,route)
    rotate(p,FACING[target])
    p.wait_for_function("""area=>performance.getEntriesByName('island:residency').at(-1).detail
        .some(r=>r.id===area&&r.lod==='near')""",arg=target)
    # School near edge is 21.88 - 5.32 = 16.56. A correct .298 steering
    # tolerance can stop short of activation by up to .038. Walk one tap.
    if target=='school' and pose(p)['z']<16.56 and not p.locator(GUIDE).is_visible():
        path['oneTapFrom']=pose(p)
        print('Advance one tap from outside school activation',path['oneTapFrom'],flush=True)
        if v.touch:
            p.locator('[data-key=up]').tap()
        else:
            p.locator('#world').focus()
            p.keyboard.press('w')
        settle(p)
        assert hypot(pose(p)['x']+7.62,pose(p)['z']-16.82)<.3
    p.locator(GUIDE).wait_for()
    settle(p)
    path['arrived']=pose(p)
    path['guide']=p.locator(GUIDE).inner_text()
    path['place']=STREETS[target]
    v.shot(source+'-to-'+target)
