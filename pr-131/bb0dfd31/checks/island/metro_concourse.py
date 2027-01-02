"""Follow metro signs, tickets and changing platform directions in both directions.

Uses the game's camera and station fixtures. No pose injection, UI hiding or
changes to the passenger's field of view. See metro-vault.mjs for 3D occlusion.
"""
from math import atan2

from browser import GUIDE, exercise, pose, settle
from campus import press
from crossings import transitions
from line2.street_camera import start_projection, current_projection
from metro import ACTION, button
from visit_receipt import test_visit
from window_route import capture, enter, face, next_stop, start

# Inspect the built sign planes without copying a station's coordinates or
# adding geometry to the scene. Only call after the station has already loaded.
FACES = """async()=>{
  const {metroLine:line}=await import('./city/architecture/sites.js');
  const {metroStations}=await import('./city/metro.js');
  const {platforms}=await import('./city/architecture/metro-plan.js');
  const {platformSigns,stationFurniture}=await import('./city/architecture/metro-stop.js');
  const {Matrix4,Vector3,Group}=await import('three');
  const model=line.place(new Group());
  model.updateMatrix();
  const frame=model.matrix.clone(),signs={};
  function group(x,y,z,yaw,draw,scale=1){
    const save=frame.clone();
    frame.multiply(new Matrix4().makeRotationY(yaw).setPosition(x,y,z));
    frame.scale(new Vector3(scale,scale,scale));
    draw();
    frame.copy(save);
  }
  function sign(text,x,y,z,w,h,yaw=0){
    const name=text.replace(/\\s+/g,'');
    let key;
    if(name==='M1市中心站'&&Math.sin(yaw)<-.9)key='centre';
    if(name==='出口↑市政街')key='street';
    if(name==='↑校園出口')key='exit';
    if(name==='示範票')key='sample';
    if(name==='請取票')key='issue';
    if(name==='售票機')key='kiosk';
    if(!key)return;
    if(key in signs)throw Error('Ambiguous sign '+name);
    const points=[];
    for(const i of [-.5,.5])for(const j of [-.5,.5])
      points.push(new Vector3(x+i*w*Math.cos(yaw),y+j*h,z-i*w*Math.sin(yaw)).applyMatrix4(frame).toArray());
    signs[key]={text,points};
  }
  const s=new Proxy({group,sign,part:(_,draw)=>draw(),detail:draw=>draw()},{get:(o,k)=>o[k]||(()=>{})});
  for(const [i,p] of platforms.entries()){
    const local=metroStations[i],next=metroStations[1-i];
    platformSigns(s,p,local,next);
    if(p.campus)stationFurniture(s,p,local,next);
  }
  const [m1]=platforms;
  return {signs,depth:line.datum,landing:line.world(m1.stair.end,m1.z),
          wait:line.world(line.platformX,m1.z)};
}"""

CONTROLS = """()=>{
    const rows=[];
    for(const n of document.querySelectorAll('#viewer button,#location,.sky-tag')){
        if(n.hidden||!n.getClientRects().length||getComputedStyle(n).visibility==='hidden')continue;
        const {left,top,right,bottom}=n.getBoundingClientRect();
        rows.push([n.id||n.dataset.key||n.innerText,[left,top,right,bottom]]);
    }
    return rows;
}"""


def bounds(camera, viewport, controls, face):
    m = camera['matrix']
    left, top, right, bottom = viewport
    xs, ys = [], []
    for point in face['points']:
        v = point + [1]
        a, b, _, w = [sum(m[i+j*4]*v[j] for j in range(4)) for i in range(4)]
        assert w > 0
        xs.append(left+(right-left)*(1+a/w)/2)
        ys.append(top+(bottom-top)*(1-b/w)/2)
    x, y, u, v = min(xs), min(ys), max(xs), max(ys)
    border = min(x-left, right-u, y-top, bottom-v)
    gap, nearest = min((max(l-u, x-r, t-v, y-b), title) for title, (l, t, r, b) in controls)
    return {'rect': [round(q, 2) for q in [x, y, u, v]], 'border': round(border, 2),
            'nearest': nearest, 'gap': round(gap, 2)}


def check(v):
    p = v.page
    p.set_default_timeout(105000)
    v.weight('plaza')
    start_projection(p)
    start(p)
    enter(p, 'metro-centre', 'metro')
    p.wait_for_function("!document.querySelector('#viewer[data-glide]')")
    v.weight('metro')
    data = v.data['station'] = p.evaluate(FACES)
    assert set(data['signs']) == {'centre', 'exit', 'sample', 'issue', 'kiosk', 'street'}
    depth = data['depth']

    def picture(tag, *keys):
        capture(v, tag)
        q = v.data['steps'][-1]
        q['hint'] = p.locator('#walk-next').evaluate("""el => {
            if (!el.getClientRects().length) return '';
            const range = document.createRange();
            range.selectNodeContents(el);
            const box = el.closest('#campus-wayfinding').getBoundingClientRect();
            for (const r of range.getClientRects()) {
                if (r.left < Math.max(box.left, 0)-1 || r.right > Math.min(box.right, innerWidth)+1 ||
                    r.top < Math.max(box.top, 0)-1 || r.bottom > Math.min(box.bottom, innerHeight)+1)
                    throw Error('Clipped platform hint: '+el.innerText);
            }
            return el.innerText.trim();
        }""")
        if keys:
            a = current_projection(p)
            controls = p.evaluate(CONTROLS)
            q.update(a, controls=controls)
            q['signs'] = {k: bounds(a['camera'], a['viewport'], controls, data['signs'][k]) for k in keys}
            print(v.w, tag, q['pose']['x'], q['signs'], flush=True)
            for key, result in q['signs'].items():
                assert min(result['border'], result['gap']) >= 8, (v.w, tag, key, result)
        return q

    def alight(q, target):
        assert q['next'] == target and '出口' in q['hint'] and '上車' not in q['hint'], q
        # The visitor is facing the exit, but reboarding must still be possible.
        assert p.locator(ACTION).is_visible() and p.locator(ACTION).inner_text() == '上車'

    def exit_sign(q, target):
        assert q['next'] == target and '上樓' in q['hint'] and '候車' not in q['hint'], q

    def step():
        prev = pose(p)
        if v.touch:
            press(p, '.pad [data-key=up]')
        else:
            p.locator('#world').focus()
            p.keyboard.press('w')
        after = pose(p)
        assert prev['x'] < after['x'] < prev['x']+.56 and depth-.001 <= after['elevation'] <= prev['elevation']+.001

    def forward(goal):
        for _ in range(32):
            if pose(p)['x'] >= goal:
                settle(p)
                return
            step()
        raise AssertionError(goal)

    def ride(cabin=False):
        if p.locator(ACTION).inner_text() == '候車':
            button(p, '候車')
        button(p, '上車')
        assert p.locator(GUIDE).is_hidden()
        if cabin:
            picture('07-cabin')
        button(p, '發車')
        button(p, '下車')

    assert picture('01-m1')['near'] == ['metro']
    forward((pose(p)['x']+data['landing'][0])*.5+.86)
    assert depth < picture('02-down')['pose']['elevation'] < 0
    forward(data['landing'][0])
    picture('03-level', 'centre')
    forward(data['landing'][0]+.425)
    near = picture('04-landing', 'centre')
    assert near['pose']['elevation'] == depth and '候車區' in near['hint']
    step()
    picture('05-stride', 'centre')
    forward(data['wait'][0]-.2)
    q = picture('06-wait')
    assert q['pose']['elevation'] == depth and p.locator(ACTION).is_visible()
    assert p.locator(ACTION).inner_text() in q['hint']
    ride(cabin=True)
    alight(picture('08-campus'), '往校園出口')
    next_stop(p, 'metro-campus', 8)
    # The narrow portrait view looks straight up the stairs. Turn towards
    # the screen at the side and back, without taking a step.
    keys = ('exit',) if v.touch else ('exit', 'kiosk', 'sample')
    q = picture('09-exit', *keys)
    assert q['control'] == 'campusTicket'
    exit_sign(q, '上樓回校園')
    if v.touch:
        start_at = q['pose']
        x, _, z = (sum(axis)/4 for axis in zip(*data['signs']['sample']['points']))
        face(p, atan2(start_at['x']-x, start_at['z']-z))
        q = picture('09-turn', 'kiosk', 'sample')
    for tag, key in [('10-issued', 'issue'), ('11-restored', 'sample')]:
        exercise(p, 'campusTicket')
        used = picture(tag, 'kiosk' if v.touch else 'exit', key)
        exit_sign(used, '上樓回校園')
        assert used['pose'] == q['pose'] and (used['text'] == q['text']) == (key == 'sample')
    if v.touch:
        face(p, start_at['yaw'])
        picture('11-stairs', 'exit')
    next_stop(p, 'metro-campus', 9)
    surface = picture('12-street')
    assert surface['pose']['elevation'] == 0 and '步行到學校' in surface['hint']
    v.weight('ride')
    if v.w == 390:
        enter(p, 'metro-campus', 'metro')
        for i in range(1, 5):
            next_stop(p, 'metro-campus', i)
        kiosk = picture('13-kiosk', 'kiosk', 'sample')
        assert kiosk['control'] == 'campusTicket' and '候車區' in kiosk['hint']
        exercise(p, 'campusTicket')
        picture('14-issue', 'kiosk', 'issue')
        exercise(p, 'campusTicket')
        for i in range(5, 8):
            next_stop(p, 'metro-campus', i)
        ride()
        back = picture('15-return', 'street')
        assert '市中心站' in back['where']
        alight(back, '往街道出口')
        next_stop(p, 'metro-centre', 7)
        exit_sign(picture('15-street'), '上樓回市政街')
        next_stop(p, 'metro-centre', 8)
        assert picture('16-surface')['pose']['elevation'] == 0
        v.weight('return-ride')
    press(p, '#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'&&!document.querySelector('#viewer[data-glide]')")
    assert not picture('home')['near']
    v.weight('home')
    transitions(p.evaluate('crossings'))
    v.peak()
    assert p.evaluate("performance.getEntriesByType('navigation').length===1&&!assets.overlap")


if __name__ == '__main__':
    test_visit(check)
