"""Measure real action words, keycaps and hints at the public campus and its neighbours."""

from browser import pose, settle
import os
from campus import AREAS, PLACES, press, at, walk
from visit_receipt import test_visit as visit
from window_route import enter, next_stop
from moving_camera import motion
from shuttle import wait_area

READ = """()=>{
    const q=s=>document.querySelector(s);
    const box=e=>e.getBoundingClientRect()
    const v=box(q('#viewer'))
    const row=s=>{
      const e=q(s);
      if(!e||e.offsetHeight===0||getComputedStyle(e).visibility!=='visible')return null;
      const r=box(e),c=getComputedStyle(e),key=getComputedStyle(e,'::after');
      const mid=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
      const a=document.createRange();a.selectNodeContents(e);const t=a.getBoundingClientRect()
      const cap=key.content
      const glyph=['"E"','"F"'].includes(cap)?r.right-parseFloat(c.paddingRight)-parseFloat(key.width)-t.right:null
      return {text:e.innerText,rect:[r.x,r.y,r.width,r.height],cap,glyph,
        clip:Math.max(-r.left,r.right-innerWidth,-r.y,r.bottom-innerHeight,0),
        overflow:Math.max(e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight,0),
        cut:e.innerText?Math.max(r.x-t.x,t.right-r.right,r.y-t.y,t.bottom-r.bottom,0):0,
        hit:e.contains(mid),top:mid?.id||mid?.className||""}
    }
    const ids=['#campus-shortcut','#rail-direction','#building-visit','#building-use','#walking-cue','#walk-next','#campus-wayfinding','#nearby-map','#location','#plaza','#city-place-toggle','#return-to-entry']
    return {details:Object.fromEntries(ids.map(s=>[s.slice(1),row(s)]).filter(e=>e[1])),
      viewer:[v.x,v.y,v.width,v.height],scroll:scrollY,overflow:document.documentElement.scrollWidth-innerWidth}
}"""


def snap(v, tag):
    p = v.page
    p.wait_for_function(
        "!document.querySelector('#viewer[data-glide]') && document.querySelector('#street-load').hidden",
        timeout=85000,
    )
    settle(p)
    data = p.evaluate(READ)
    data.update(tag=tag, pose=pose(p))
    v.data["steps"].append(data)
    v.shot(tag)
    a = {
        k: z
        for k, z in data["details"].items()
        if k != "campus-shortcut" or tag == "home"
    }
    assert data["overflow"] <= 0, (tag, data["overflow"])
    for key, box in a.items():
        assert max(box["clip"], box["overflow"], box["cut"]) <= 1, (tag, key, box)
        assert (box["glyph"] or 0) >= 0, (tag, key, box)
        if key not in {"location", "campus-wayfinding", "walk-next", "walking-cue"}:
            assert box["hit"], (tag, key, box)
    if tag == "home":
        assert "校園站" in a["campus-shortcut"]["text"]
    elif tag != "home-again":
        assert a["walking-cue"]["text"] and a["building-visit"]["text"]
        if tag == "reader-2":
            assert "C03" in a["building-use"]["text"]
    print(
        v.w,
        tag,
        a["location"]["text"],
        a.get("building-visit", {}).get("text", ""),
        flush=True,
    )
    return data


def check(v):
    p = v.page
    v.weight("plaza")
    p.evaluate("islandMotion.watch()")
    snap(v, "home")
    press(p, "#campus-shortcut")
    wait_area(p, "metro")
    snap(v, "metro")
    v.weight("metro")
    # One pass samples the four outdoor links. The other enters the three
    # buildings via their actual doors, using the directory between buildings.
    outside = bool(os.getenv("CAMPUS_WALK"))
    at(p, 0)
    for i, (place, area) in enumerate(zip(PLACES[1:], AREAS[1:])):
        if outside:
            motion(v, "walk-" + area, lambda i=i: walk(p, i))
        else:
            enter(p, place, area)
            at(p, i + 1)
        snap(v, area)
        v.weight(area)
        if not outside and area in ["school", "library", "gym"]:
            phase = area + "-inside"
            motion(v, phase, lambda place=place: next_stop(p, place, 1, timeout=125000))
            snap(v, phase)
            v.weight(phase)
            if area == "library":
                for n in range(2, 4):
                    next_stop(p, place, n, timeout=125000)
                    snap(v, "reader-" + str(n))
                v.weight("loan")

    press(p, "#plaza")
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
    v.weight("back")
    snap(v, "home-again")
    v.peak()


if __name__ == "__main__":
    visit(check)
