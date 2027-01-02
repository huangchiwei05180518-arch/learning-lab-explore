"""From the public plaza, compare the marked return point and a shadow on the same museum floor."""

from browser import settle, visible_controls, act, pose
from crossings import transitions
from campus import press, view
from shuttle import wait_area
from visit_receipt import test_visit as run_visit

SLIDER = "#city-shadow-distance"
EDGE = ".ribbon-trace-action"
LOC = """() => {
 const e=document.querySelector('#exhibit'), box=e.getBoundingClientRect();
 const footer=e.querySelector('.lesson-transfer:not([hidden])')?.getBoundingClientRect();
 const floor=footer?.height?footer.top:box.bottom;
 const data=sel=>{
  const n=document.querySelector(sel);
  if(!n?.getClientRects().length || (e.open&&!e.contains(n)))return null;
  const b=n.getBoundingClientRect(),cx=b.left+b.width/2,cy=b.top+b.height/2;
  const inset=e.open&&e.contains(n)&&!n.closest('.dialog-head')?document.querySelector('.dialog-head').getBoundingClientRect().bottom:0;
  return {x:b.x,y:b.y,w:b.width,h:b.height,copy:n.innerText,
    clip:Math.max(0,inset-b.y,b.bottom-(e.open&&!n.matches('.lesson-transfer')?floor:innerHeight),-b.x,b.right-innerWidth),
    hit:n.contains(document.elementFromPoint(cx,cy))};
 };
 return {loc:document.querySelector('#location').innerText,
  hall:data('#exhibit-hall'),banner:data('#walking-cue'),
  action:data('#near-action'),next:data('#building-visit'),close:data('#close-exhibit'),
  leave:data('#return-to-entry'),pageY:scrollY,
  prompt:data('#exhibit-body>p,.work-tools>p:first-child,.kc-shadow-prompt'),
  caption:data('.lesson-transfer:not([hidden])')||data('.work-key,.museum-view figcaption'),
  edge:data('.ribbon-trace-action'),message:data('.ribbon-trace-status'),slider:data('#city-shadow-distance'),
  measure:data('#city-shadow-live-result'),answer:data('#city-shadow-feedback'),summary:data('.shadow-notes summary'),
  image:data('.puppet-stage'),hint:data('.kc-shadow-hint'),why:data('#exhibit-body details:not(.ask-exhibit)[open] p'),
  horizontal:Math.max(document.documentElement.scrollWidth-innerWidth,e.scrollWidth-e.clientWidth),
  scroll:e.scrollTop+e.querySelector("#exhibit-body").scrollTop, height:e.clientHeight};
}"""


def snap(v, tag):
    p = v.page
    if p.locator("#exhibit[open] #city-shadow-distance").count():
        p.locator(".puppet-stage[data-ready]").wait_for(timeout=12000)
        assert p.locator(".viewing-work #world").is_visible()
        assert not p.locator("#exhibit canvas").count()
        diagram = p.locator(".shadow-notes svg")
        assert diagram.count() == 1 and diagram.is_visible() == (tag == "explain")
    settle(p)
    state = p.evaluate(LOC)
    state["tag"] = tag
    v.data["steps"].append(state)
    v.shot(tag)
    assert state["horizontal"] <= 1, state
    clipped = {
        a: round(info["clip"], 1)
        for a, info in state.items()
        if isinstance(info, dict) and info["clip"] > 1
    }
    print(v.w, tag, state["loc"], clipped, flush=True)
    if state["close"]:
        targets = ["close", "hall"]
        if tag in ("note", "explain"):
            targets += ["why"]
        else:
            targets += ["prompt"]
            assert state["scroll"] == 0
            if state["edge"]:
                targets += ["edge", "message", "caption"]
            else:
                targets += ["image", "measure", "slider", "answer" if state["answer"] else "hint"]
                assert "先猜" in state["prompt"]["copy"]
        for key in targets:
            el = state[key]
            assert el and el["hit"] and el["clip"] <= 1, (tag, key, el)
            if key in ("close", "edge", "slider"):
                assert el["h"] >= 44 and el["w"] >= 44
    return state


def step(p):
    old = p.locator("#building-visit").inner_text()
    act(p, "f")
    p.wait_for_function(
        """previous=>{
        const b=document.querySelector('#building-visit')
        return !b.hidden&&![previous,'停下來'].includes(b.innerText);
    }""",
        arg=old,
        timeout=120000,
    )
    p.locator("#street-load").wait_for(state="hidden")
    view(p)
    assert p.locator("#building-visit").inner_text() != "靠近走道再試"


def change(v, d):
    p = v.page
    slide = p.locator(SLIDER)
    if v.touch:
        r = slide.bounding_box()
        x = {2: 9, 3: r["width"] / 2, 4: r["width"] - 9}[d]
        p.touchscreen.tap(r["x"] + x, r["y"] + r["height"] / 2)
    else:
        slide.focus()
        p.keyboard.press({2: "Home", 3: "ArrowLeft", 4: "End"}[d])
    p.wait_for_function(
        "d=>+document.querySelector('#city-shadow-distance').value===d", arg=d, timeout=4200
    )


def reading(p, d):
    g = p.locator
    h = {2: "3", 3: "2", 4: "1.5"}[d]
    assert g(SLIDER).input_value() == str(d)
    assert g(SLIDER).get_attribute("aria-valuetext") == str(d) + " 格"
    assert g("#city-shadow-measurement").inner_text() == h + " 格"
    assert g("#city-shadow-magnification").inner_text() == h + " 倍"
    assert (
        float(g("#city-shadow-shadow").get_attribute("y2"))
        - float(g("#city-shadow-shadow").get_attribute("y1"))
        == float(h) * 48
    )


def back(v, before):
    p = v.page
    press(p, "#close-exhibit")
    p.locator("#exhibit").wait_for(state="hidden")
    view(p)
    assert pose(p) == before
    visible_controls(p)


def exit_hall(v, label):
    p = v.page
    press(p, "#return-to-entry")
    p.wait_for_function("document.querySelector('#location').innerText.includes('門口外')")
    assert not pose(p)["room"]
    view(p)
    snap(v, label + "-outside")
    press(p, "#plaza")
    p.wait_for_function("""()=>document.querySelector('#location').innerText==='中央廣場'
      && !document.querySelector('#viewer[data-glide]')
      && !performance.getEntriesByName('island:residency').at(-1)?.detail.some(r=>r.lod==='near')""")
    settle(p)
    v.weight(label + "-return")


def main(v):
    p = v.page
    g = p.locator
    first = v.weight("plaza")
    assert not any("ribbon-preview" in x["url"] or "ribbon-view" in x["url"] for x in first)
    card = ".hall-card.museum"
    if v.touch:
        press(p, card)
    else:
        g("#city-map-featured").focus()
        p.keyboard.press("Tab")
        p.keyboard.press("Tab")
        assert g(card).evaluate("e=>e===document.activeElement")
        p.keyboard.press("Enter")
    wait_area(p, "museum")
    g("#near-action").wait_for()
    view(p)
    before = pose(p)
    assert before["room"] == "museum"
    assert snap(v, "museum")["action"]["copy"] == "近看《迴帶》"
    v.weight("museum")
    press(p, "#near-action")
    g(EDGE).wait_for()
    g("#city-scene.viewing-work #world").wait_for()
    g(".work-aperture[data-ready]").wait_for()
    assert not g("#exhibit canvas").count()
    snap(v, "start")
    v.weight("trace")
    for tag, message in [("first", "相對側"), ("second", "回到起點")]:
        press(p, EDGE)
        p.wait_for_function(
            "t=>document.querySelector('.ribbon-trace-status').innerText.includes(t)", arg=message
        )
        s = snap(v, tag)
        assert message in s["message"]["copy"]
    press(p, "#exhibit-body>details:not(.ask-exhibit)>summary")
    info = g("#exhibit-body>details:not(.ask-exhibit)>p").first
    info.scroll_into_view_if_needed()
    assert all(k in info.inner_text() for k in ["扭轉半圈", "莫比烏斯帶", "同一條連續的邊"])
    v.data["explanation"] = info.inner_text()
    snap(v, "note")
    back(v, before)
    snap(v, "gallery")
    for n in range(2):
        if g("#near-action").inner_text() == "試皮影":
            break
        step(p)
    before = pose(p)
    s = snap(v, "wing")
    assert "光影" in s["loc"] and "試皮影" in s["action"]["copy"]
    press(p, "#near-action")
    g(SLIDER).wait_for()
    reading(p, 3)
    assert g("#city-shadow-feedback").is_hidden()
    s = snap(v, "predict")
    assert s["hall"]["copy"] == s["loc"]
    ys = [s["slider"]["y"]]
    for i, d in enumerate([2, 4, 3, 2]):
        change(v, d)
        reading(p, d)
        assert g("#city-shadow-feedback").is_visible()
        tested = snap(v, "light-" + str(d) if i < 3 else "again")
        ys.append(tested["slider"]["y"])
        assert "影子越大" in tested["answer"]["copy"]
    v.data["drift"] = max(ys) - min(ys)
    assert v.data["drift"] <= 1, ys
    press(p, ".shadow-notes summary")
    g(".shadow-notes[open] p").first.scroll_into_view_if_needed()
    snap(v, "explain")
    back(v, before)
    snap(v, "stage")
    press(p, "#near-action")
    g(SLIDER).wait_for()
    reading(p, 2)
    snap(v, "resume")
    back(v, before)
    v.weight("shadow")
    exit_hall(v, "museum")
    press(p, '#markers [data-go="art-gallery"]')
    wait_area(p, "art-gallery")
    g("#near-action").wait_for()
    view(p)
    before = pose(p)
    assert before["room"] == "art-gallery"
    assert "試皮影" in snap(v, "art")["action"]["copy"]
    press(p, "#near-action")
    g(SLIDER).wait_for()
    assert "美術館" in g("#exhibit-hall").inner_text()
    start = int(g(SLIDER).input_value())
    assert start == 2
    reading(p, start)
    v.data["artInitial"] = start
    change(v, 4)
    reading(p, 4)
    snap(v, "art-four")
    back(v, before)
    v.weight("art")
    exit_hall(v, "art")
    snap(v, "home")
    transitions(p.evaluate("crossings"))
    v.peak()


if __name__ == "__main__":
    run_visit(main)
