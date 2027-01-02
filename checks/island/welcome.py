"""Measure the opening panel before going to a landmark. Keep all inputs public."""

from slit_choice import predict
from visit_receipt import test_visit as run_visit
from browser import settle, visible_controls, follow, act
from campus import press, view
from shuttle import wait_area
from crossings import transitions

slot = """() => {
 const all=q=>[...document.querySelectorAll(q)];
 const info=e=>{
   const r=e.getBoundingClientRect(),s=getComputedStyle(e),line=parseFloat(s.lineHeight)||parseFloat(s.fontSize)*1.28;
   return {name:e.id||e.className,text:e.innerText,href:e.getAttribute('href'),
           x:r.x,y:r.y,w:r.width,h:r.height,bottom:r.bottom,
           hidden:e.hidden||s.visibility==='hidden',heightLines:Math.round(r.height/line),
           overflow:Math.max(e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight)};
 };
 const list=q=>all(q).map(info)
 return {height:innerHeight,width:innerWidth,scrollY,
  title:list('.island-intro>span:first-child'),heading:list('#hall-title'),
  routes:list('#island-stops a'),times:list('#island-stops small'),
  status:list('#island-stops span'),shortcuts:list('.island-express a'),
  scene:list('#viewer'),walk:list('#walk'),pins:list('#markers button'),place:list('#location'),
  groups:all('#city-map-content .city-map-group h3').map(n=>n.textContent),
  mapPlaces:all('#city-map-content [data-place-id]').map(e=>e.dataset.placeId),
  mapOpen:info(document.querySelector('#city-map-featured')),titles:list('.hall-card h3'),
  directory:list('.hall-card'),summary:list('#city-map-summary'),ribbon:list('#ribbon-guide summary'),
  chips:list('#city-map-categories li'),article:list('.hall-card p'),
  cls:window.live.cls,overflow:document.documentElement.scrollWidth-innerWidth};
}"""


def measure(v):
    p = v.page
    p.locator("#island-stops a").first.wait_for()
    p.locator("#city-map-featured").wait_for()
    p.wait_for_function("document.querySelector('#island-startup').hidden")
    v.weight("plaza")
    settle(p)
    s = v.data["layout"] = p.evaluate(slot)
    v.shot("home")
    v.data["ui"] = p.evaluate(
        """()=>[...document.querySelectorAll('#city-map-content button')].map(x=>[x.dataset.placeId,x.textContent])"""
    )
    print(
        v.w,
        "top",
        s["cls"],
        s["overflow"],
        s["scene"][0]["y"],
        s["walk"][0]["bottom"],
        s["directory"][0]["y"] - s["heading"][0]["y"],
        len(s["chips"]),
        len(s["mapPlaces"]),
        flush=True,
    )
    p.locator(".hall-directory").evaluate("e=>e.scrollIntoView({block:'start',behavior:'instant'})")
    settle(p)
    v.shot("directory")
    p.locator(".hall-directory").screenshot(path=v.dest / "halls.png", scale="css")
    p.locator("#island-stops").screenshot(path=v.dest / "route.png", scale="css")

    assert s["width"] == v.w and s["scrollY"] == 0
    assert len(s["shortcuts"]) == 3 and len(s["routes"]) == len(s["directory"]) == 3
    assert [item["href"] for item in s["shortcuts"]] == [
        "knowledge-city.html?place=metro-campus",
        "knowledge-city.html?place=spaceport",
        "knowledge-city.html?place=green-roof",
    ]
    assert s["cls"] < 0.01 and s["overflow"] <= 1 and s["walk"][0]["bottom"] <= s["height"]
    assert len(set(s["mapPlaces"])) == len(s["mapPlaces"]) >= 50
    assert "green-roof" in s["mapPlaces"] and "power-hall" in s["mapPlaces"]
    assert not s["chips"] and len(s["groups"]) >= 15
    assert s["directory"][0]["y"] - s["heading"][0]["y"] <= 125
    for el in s["directory"] + s["routes"] + s["shortcuts"] + [s["mapOpen"]]:
        assert el["h"] >= 44 and el["w"] >= 44 and el["overflow"] <= 1, el
    for info in s["times"]:
        assert info["heightLines"] <= 2 and not info["overflow"], info
    if v.touch:
        assert all("\n" in info["text"] for info in s["times"])
    else:
        assert len({x["y"] for x in s["directory"]}) == 1
    g = p.locator
    press(p, "#city-map-featured")
    g("#city-map").wait_for()
    assert g("#city-map-featured").get_attribute("aria-expanded") == "true"
    v.shot("map")
    press(p, "#city-map-close")
    g("#city-map").wait_for(state="hidden")
    p.wait_for_function("document.activeElement.id==='city-map-featured'")
    v.data["mapReturn"] = True
    for i, (hall, label) in enumerate(
        [("physics", "物理實驗樓"), ("museum", "博物館"), ("sports", "體育館")]
    ):
        card = g(".hall-card." + hall)
        if v.touch:
            card.tap()
        else:
            g("#city-map-featured").focus()
            for _ in range(i + 1):
                p.keyboard.press("Tab")
            assert card.evaluate(
                'el=>el===document.activeElement&&el.matches(":focus-visible")&&getComputedStyle(el).outlineStyle!=="none"'
            )
            if i == 0:
                v.shot("tab")
            p.keyboard.press("Enter")
        wait_area(p, "gym" if hall == "sports" else hall)
        p.wait_for_function(
            "!document.querySelector('#viewer[data-glide]')&&document.querySelector('#street-load').hidden"
        )
        view(p)
        assert card.get_attribute("data-visited") == "true"
        assert (
            g('#city-map-content [data-place-id="' + hall + '"]').get_attribute("data-visited") == "true"
        )
        actual = g("#location").inner_text()
        assert label in actual, actual
        visible_controls(p)
        v.shot(hall)
        v.weight(hall)
        row = dict(id=hall, label=actual, href=p.url, visited=card.inner_text(), touch=v.touch)
        v.data["steps"].append(row)
        if hall == "physics":
            press(p, "#near-action")
            predict(p)
            for mode in ("single", "marked", "double"):
                el = '[data-slit-mode="' + mode + '"]'
                press(p, el)
                assert g(el).get_attribute("aria-pressed") == "true"
            press(p, "#lab-fire")
            p.wait_for_function("!document.querySelector('#lab-count').innerText.startsWith('0 ')")
            press(p, "#lab-fire")
            row["hits"] = g("#lab-count").inner_text()
            press(p, "#lab-compare")
            if g("#lab-fill").is_visible():
                press(p, "#lab-fill")
            row["result"] = g("#lab-count").inner_text()
            assert "每組" in row["result"]
            v.shot("slits")
            press(p, "#lab-exit")
        elif hall == "museum":
            press(p, "#near-action")
            g(".ribbon-trace-action").wait_for()
            row["turns"] = []
            for message in ("相對側", "回到起點"):
                press(p, ".ribbon-trace-action")
                p.wait_for_function(
                    "s=>document.querySelector('.ribbon-trace-status').innerText.includes(s)", arg=message
                )
                row["turns"].append(g(".ribbon-trace-status").inner_text())
            v.shot("edge")
            press(p, "#close-exhibit")
        else:
            row["route"] = []
            for j in range(4):
                row["route"].append(g("#building-visit").inner_text())
                follow(p)
                if j == 0:
                    p.wait_for_function("""performance.getEntriesByName('island:residency').at(-1)
                        .detail.some(r=>r.id==='gym/inside'&&r.lod==='local')""")
                    v.weight("gym-inside")
                if j == 1:
                    assert g("#building-use").get_attribute("data-equipment") == "gymPass"
                    act(p, "e")
            press(p, "#near-action")
            row["before"] = g(".bia-reading").inner_text()
            press(p, ".bia-controls button:nth-child(2)")
            row["after"] = g(".bia-reading").inner_text()
            assert "70.0" in row["before"] and "70.5" in row["after"] and "21.0%" in row["after"]
            v.shot("water")
            press(p, "#close-exhibit")
        v.weight(hall + "-activity")
        press(p, "#plaza")
        p.wait_for_function("""document.querySelector('#location').innerText==='中央廣場'
          && !document.querySelector('#viewer[data-glide]')
          && !performance.getEntriesByName('island:residency').at(-1)?.detail.some(r=>r.lod==='near')""")
        v.weight(hall + "-return")
        row["back"] = g("#location").inner_text()
        assert p.evaluate(
            "performance.getEntriesByType('navigation').length===1 && document.documentElement.scrollWidth<=innerWidth+1"
        )
    assert g(".hall-card[data-visited]").count() == 3
    p.locator(".hall-directory").screenshot(path=v.dest / "visited.png", scale="css")
    assert p.evaluate("!assets.overlap")
    assert not any(item["encoded"] for item in v.data["traffic"] if item["phase"].endswith("-return"))
    transitions(p.evaluate("crossings"))
    v.peak()
    print(v.w, "PASS", v.data["peak"]["total"], flush=True)


if __name__ == "__main__":
    run_visit(measure)
