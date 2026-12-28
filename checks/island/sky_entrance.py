"""Measure the visible west boards against the actual public controls, keeping the production camera."""

import json
import subprocess
import os
import moving_camera  # noqa: F401 - attach the passive production camera sampler
from visit_receipt import test_visit as visit
from browser import pose, settle
from campus import press, view
from window_route import enter
from twinkle_walk import ready, close, shot


def layout():
    return json.loads(
        subprocess.check_output(
            [
                "node",
                "--input-type=module",
                "-e",
                """
      import {skyDeck as site,gateClockHeight,gateClockRadius} from './city/architecture/sites.js';
      import {meter} from './city/architecture/sky-plan.js';
      const [a,b]=site.westSigns;
      const clock={...a,y:gateClockHeight(a),width:gateClockRadius*2,height:gateClockRadius*2};
      const corners=({x,y,z,width,height})=>{
        const pts=[];
        for(const dx of [-.092,.092])for(const i of [-.5,.5])for(const j of [-.5,.5]){
          const [u,v]=site.world(x+dx,z+i*width);
          pts.push([u,y+height*j,v]);
        }
        return pts;
      };
      console.log(JSON.stringify({boards:[a,b,meter,clock].map(corners)}))
    """,
            ]
        )
    )


measure = """points=>{
    const root=document.querySelector('#viewer'),q=s=>document.querySelector(s),camera=islandMotion.eye;
    const {width:w,height:h,left:l,top:t}=root.getBoundingClientRect();
    const name=el=>el.id||el.className;
    const fmt=el=>{
        const r=el.getBoundingClientRect()
        return [r.left-l,r.top-t,r.right-l,r.bottom-t]
    }
    const maps=q('#nearby-map')
    const controls=Array.from(root.querySelectorAll("button,.sky-tag,#location,#island-fps,#walking-cue,.lesson-trail,.trail-pin"))
      .filter(b=>b.offsetWidth&&b.offsetHeight&&getComputedStyle(b).visibility==='visible'&&getComputedStyle(b).opacity>0)
      .map(b=>({id:name(b),box:fmt(b)}))
    const r=fmt(maps)
    const boards=points.map(ps=>{
      const f=ps.map(u=>camera.position.clone().set(...u).project(camera));
      const xs=f.map(p=>w*(1+p.x)*.5),ys=f.map(p=>h*(1-p.y)*.5);
      const x=Math.min(...xs),y=Math.min(...ys),b=Math.max(...ys),e=Math.max(...xs);
      const clip=([l,t,r,h])=>Math.min(e-l,r-x,b-t,h-y);
      return {box:[x,y,e,b],margin:Math.min(x,w-e,y,h-b),ok:f.every(p=>p.z>=-1&&p.z<=1),
       insetGap:-clip(r),covered:controls.map(c=>[c.id,clip(c.box)]).filter(t=>t[1]>0)};
    })
    const caption=maps.querySelector('span')
    const labels=Array.from(maps.querySelectorAll("svg text")).filter(t=>t.getBoundingClientRect().width).map(t=>t.textContent)
    const tools=controls.filter(c=>['scene-fullscreen','plaza','city-map-toggle','city-flight-toggle','city-place-toggle','return-to-entry','nearby-map'].includes(c.id))
    const overlap=[]
    for(const [i,{id,box:[a,b,c,d]}]of tools.entries()){
        for(const {id:name,box:[x,y,z,end]}of tools.slice(i+1)){
            if(Math.min(c-x,z-a,d-y,end-b)>0)overlap.push([id,name])
        }
    }
    const mapUI={labels,overlap,label:caption.textContent,aria:maps.ariaLabel,mapHit:maps.contains(document.elementFromPoint(l+(r[0]+r[2])*.5,t+(r[1]+r[3])*.5)),svg:boxSVG(),overflow:Math.max(maps.scrollWidth-maps.clientWidth,maps.scrollHeight-maps.clientHeight,caption.scrollWidth-caption.clientWidth),visible:!!caption.offsetWidth,bodyClip:Math.max(0,document.documentElement.scrollWidth-innerWidth)};
    function boxSVG(){return fmt(maps.querySelector("svg"))}
    return {mapUI,scene:[l,t,w,h],v:[innerWidth,innerHeight,scrollY],boards,controls,map:r,attrs:{...maps.dataset},expanded:maps.ariaExpanded,
       near:q('#location').innerText,fov:camera.fov}
}"""


def snap(v, tag):
    p = v.page
    p.wait_for_function(
        "window.islandMotion?.eye && !document.querySelector('#nearby-map')?.hidden"
    )
    settle(p)
    a = p.evaluate(measure, layout()["boards"])
    a["tag"] = tag
    a["pose"] = pose(p)
    v.data["steps"].append(a)
    print(
        v.w,
        tag,
        a["scene"],
        a["attrs"],
        [round(x, 1) for x in a["map"]],
        [
            (round(r["margin"], 1), round(r["insetGap"], 1), r["covered"])
            for r in a["boards"]
        ],
        flush=True,
    )
    ui = a["mapUI"]
    assert ui["aria"] and "觀月台" in ui["aria"] and ui["mapHit"], ui
    assert max(ui["overflow"], ui["bodyClip"]) <= 1 and not ui["overlap"], ui
    assert a["map"][3] - a["map"][1] >= 44
    if tag == "expanded" or tag == "enlarge":
        assert a["expanded"] == "true" and {"觀月台", "太空中心", "圖書館"} <= set(
            ui["labels"]
        ), ui
    else:
        assert a["expanded"] == "false" and ui["visible"] and ui["label"] == "觀月台", (
            ui
        )
        if "short" not in a["attrs"]:
            assert "北" in ui["labels"]
        for board in a["boards"]:
            assert (
                board["ok"]
                and board["margin"] >= 0
                and board["insetGap"] >= 4
                and not board["covered"]
            ), board
    v.shot(tag)
    return a


def large(v):
    p = v.page
    press(p, "[data-display]:visible")
    press(p, ".island-display [name=large]")
    press(p, ".island-display header button")
    assert p.locator("html[data-large-hud]").count() == 1
    enter(p, "observatory", "sky")
    start = snap(v, "large")
    press(p, "#nearby-map")
    snap(v, "enlarge")
    press(p, "#nearby-map")
    assert snap(v, "large-back")["pose"] == start["pose"]
    v.weight("sky")
    for w, h in [(390, 700), (360, 640), (412, 915), (568, 320), (320, 568)]:
        p.set_viewport_size(dict(width=w, height=h))
        view(p)
        snap(v, "at-" + str(w))


def normal(v):
    p = v.page
    enter(p, "observatory", "sky")
    start = snap(v, "arrive")
    press(p, "#nearby-map")
    snap(v, "expanded")
    press(p, "#nearby-map")
    a = snap(v, "closed")
    assert a["pose"] == start["pose"]
    v.weight("sky")
    # Click the projected centre of the physical meter plate with the
    # browser's real pointer. No teleport, reload, or synthetic DOM click.
    left, top, *_ = a["scene"]
    x, y, r, b = a["boards"][2]["box"]
    xy = v.data["plate"] = [left + (x + r) / 2, top + (y + b) / 2]
    if v.touch:
        p.touchscreen.tap(*xy)
    else:
        p.mouse.click(*xy)
    ready(p)
    assert shot(v, "meter")["points"] > 0
    v.weight("meter")
    close(p)
    assert snap(v, "return")["pose"] == start["pose"]
    press(p, "#scene-fullscreen")
    p.locator("#scene-fullscreen[aria-pressed=true]").wait_for()
    assert snap(v, "wide")["pose"] == start["pose"]
    v.weight("wide")


def run(v):
    p = v.page
    p.evaluate("islandMotion.watch()")
    v.weight("plaza")
    if os.getenv("WEST_LARGE"):
        large(v)
    else:
        normal(v)
    press(p, "#plaza")
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
    v.weight("back")
    v.peak()


if __name__ == "__main__":
    visit(run)
