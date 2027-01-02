"""Connect an actual 3D station visit, lunar calls and a return to the launch pad.

Use the station and Moon jumps, real controls and in-page timings. Sample
the painted scene and ensure all three landing options can be compared
without scrolling. No edits to the clock, the route, storage or the camera.
"""

from PIL import Image, ImageStat
from browser import settle, plaza, pose, follow
from campus import press
from flight_brief import entry
from moon_observation import TASK, control, stamp, SNAP
import flight
import lunar
import station_deck as deck
import visit_receipt

visit_receipt.INSTRUMENT += flight.MONITOR + flight.ATTACHMENTS + lunar.MONITOR


# Measure inside the challenge's shadow tree. Text content alone also sees
# the previous layout's daylight strip hidden below the fixed controls.
SITE_VIEW = """d => {
    const root=d.querySelector("div").shadowRoot;
    const main=root.querySelector("main"), frame=main.getBoundingClientRect();
    const box=root.querySelector(".calendar-box");
    function read(node) {
        const r=node.getBoundingClientRect();
        const hit=root.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
        return {text:node.innerText, hit:node.contains(hit), h:r.height,
          clearance:Math.min(r.top-frame.top,frame.bottom-r.bottom),
          room:Math.min(r.left-frame.left,frame.right-r.right)};
    }
    return {panel:read(box), results:[...box.lastElementChild.querySelectorAll("span")].map(read),
      visibleDays:[...box.querySelectorAll(".calendar > *")].filter(e=>read(e).hit).length,
      choices:[...root.querySelectorAll(".sites button, [data-do=site]")].map(read),
      scroll:main.scrollTop};
}"""


def check(v):
    p = v.page
    g = p.locator
    a = v.data
    a.update(shots=[], calls=[], warnings=[], height=p.viewport_size["height"])
    p.on(
        "console",
        lambda m: (
            a["warnings"].append(m.text)
            if any(
                s in m.text
                for s in [
                    "Study scene budget",
                    "Station tour unavailable",
                    "Flight using a marked diagram",
                ]
            )
            else None
        ),
    )

    def painted(tag):
        # Sample the middle of the actual composite away from the HUD.
        # A working altitude number alone doesn't prove the scene rendered.
        with Image.open(v.dest / f"{tag}.png") as image:
            w, h = image.size
            area = image.crop(
                (round(0.27 * w), round(0.32 * h), round(0.73 * w), round(0.60 * h))
            )
            rgb = ImageStat.Stat(area.convert("RGB"))
            result = dict(
                mean=round(max(rgb.mean), 2), spread=round(max(rgb.stddev), 2)
            )
            assert result["mean"] > 10 and result["spread"] > 6, (tag, result)
            return result

    def send(tag, **other):
        settle(p)
        budget = deck.sample(p)
        step = dict(tag=tag, memory=budget, **other)
        a["steps"].append(step)
        v.shot(tag)
        if tag in {
            "ready",
            "dock",
            "entry",
            "resume",
            "cupola",
            "far",
            "rise",
            "surface",
            "landed",
        }:
            step["paint"] = painted(tag)
        print(v.w, tag, budget["total"], other.get("caption", "")[:74], flush=True)
        assert not a["warnings"], a["warnings"]

    def sky(tag):
        settle(p)
        flight.hit_check(p)
        state = flight.frame(p)
        assert not state.get("flat") and state["stars"] == 1839
        send(tag, state=state, caption=g(".mission-caption").inner_text())
        return state

    def moon(tag):
        settle(p)
        state = lunar.frame(p)
        assert not state.get("flat") and state["stars"] == 1839
        send(tag, state=state, caption=g("#lunar").inner_text())
        lunar.check(p)

    v.weight("plaza")
    entry(p, v.dest, a)
    v.weight("spaceport")
    initial = pose(p)
    flight.launch(p)
    sky("ready")
    v.weight("launch")
    flight.jump(p, 57)
    first = sky("dock")
    before = deck.sample(p)
    press(p, "#flight-station")
    p.wait_for_function(
        "document.querySelector('.station-tour[data-position],.station-fallback')"
    )
    assert g(deck.DECK).is_visible()
    v.weight("deck")
    deck.check_controls(p)
    send("entry", pose=deck.pose(p))
    here = deck.approach_air(p, v.touch)
    press(p, deck.ACTION)
    g(".kse-guided .kse-run").wait_for()
    v.weight("bench")
    press(p, '[data-pick="0"]')
    press(p, ".kse-run")
    g(".kse-verdict[data-correct=true]").wait_for()
    value = g(".kse-result").inner_text()
    assert "累積 1 kg" in value
    send("filter", pose=here, caption=value)
    press(p, deck.CLOSE)
    g(".station-movement").wait_for()
    assert deck.pose(p)["position"] == here["position"]
    during = deck.sample(p)
    press(p, deck.EXIT)
    flight.at(p, "docked")
    p.wait_for_function(
        "n=>performance.getEntriesByName('island:memory').at(-1).detail.total<n",
        arg=during["total"],
    )
    after = deck.released(p, before, during)
    a["cycle"] = dict(before=before, during=during, after=after)
    dock = sky("resume")
    for key in ("epoch", "t", "h", "elapsed", "eye", "azimuth", "pitch", "cockpit"):
        assert dock[key] == first[key], key
    press(p, "#flight-go")
    flight.at(p, "window")
    frame = sky("cupola")
    assert abs(frame["pitch"] + frame["angle"]) < 0.001
    v.weight("window")
    lunar.begin(p)
    assert lunar.frame(p)["departure"] == frame["epoch"] + round(
        frame["elapsed"] * 1000
    )
    lunar.hop(p, 46)
    moon("far")
    v.weight("coast")
    lunar.call(p, v.dest, a, "far", True)
    v.weight("radio")
    lunar.button(p, "speed")
    settle(p)
    assert lunar.frame(p)["speed"] == 2
    lunar.button(p, "go")
    lunar.at(p, "rise")
    moon("rise")
    lunar.button(p, "speed")
    settle(p)
    assert lunar.frame(p)["speed"] == 5
    lunar.button(p, "go")
    lunar.at(p, "land")
    moon("surface")
    v.weight("moon")
    lunar.call(p, v.dest, a, "surface")
    lunar.set_zoom(p, True)
    lunar.button(p, "phase")
    note = lunar.frame(p)
    lit = round(note["light"] * 100)
    phases = a["phases"] = g(".lunar-disks b").all_inner_texts()
    assert phases == [f"亮面約 {lit}%", f"亮面約 {100 - lit}%"], phases
    v.weight("compare")
    moon("phases")
    lunar.button(p, "close")
    assert lunar.frame(p)["zoom"] == 1 and not stamp(p)
    lunar.button(p, "base")
    root = g(TASK)
    root.wait_for()
    v.weight("map")
    for tag, site, days, hours in [
        ("survey", "plain", 14, 336),
        ("ridge", "ridge", 20, 48),
        ("shadow", "shadow", 0, 672),
    ]:
        if site != "plain":
            control(p, "site", site)
        settle(p)
        result = root.evaluate(SNAP)
        view = root.evaluate(SITE_VIEW)
        send(tag, challenge=result, view=view)
        assert result["page"] == "map" and result["visible"] and not result["overflow"]
        assert all(b["live"] and b["h"] >= 44 for b in result["buttons"])
        assert result["diagram"] == 940 * 370 * 4
        assert view["scroll"] == 0 and view["visibleDays"] == 28, view
        assert [x["text"] for x in view["results"]] == [
            f"直射 {days} / 28 日",
            f"最長連暗 {hours} h",
        ]
        assert len(view["choices"]) == 6
        assert all(x["h"] >= 44 for x in view["choices"])
        assert all(
            e["hit"] and e["clearance"] >= 0 and e["room"] >= 0
            for e in [view["panel"], *view["results"], *view["choices"]]
        ), view
        assert "真實觀測" in result["text"] and "遊戲假設" in result["text"]
    control(p, "close")
    assert lunar.frame(p)["t"] == note["t"] and lunar.frame(p)["zoom"] == 1
    moon("return-view")
    lunar.button(p, "go")
    p.wait_for_function(lunar.READ + "?.back")
    lunar.button(p, "back")
    flight.at(p, "return")
    assert not lunar.frame(p)
    assert flight.frame(p)["speed"] == 5
    flight.at(p, "landed")
    sky("landed")
    flight.return_to_pad(p)
    assert p.evaluate("flightStorage.bytes") == 0
    a["release"] = p.evaluate("flightStorage")
    send("pad", pose=pose(p))
    v.weight("pad")
    follow(p)
    assert pose(p) == initial, (initial, pose(p))
    send("lobby", pose=pose(p))
    plaza(p)
    v.weight("home")
    send("home")
    assert p.evaluate('performance.getEntriesByType("navigation").length===1')
    a["frames"] = p.evaluate("""() => ({
        flight:flights.length, lunar:lunarFrames.length,
        fallback:flights.filter(f=>f[14]).length + lunarFrames.filter(f=>f[17]).length
    })""")
    assert (
        a["frames"]["flight"] and a["frames"]["lunar"] and not a["frames"]["fallback"]
    )
    assert not stamp(p)
    v.peak()


if __name__ == "__main__":
    visit_receipt.test_visit(check)
