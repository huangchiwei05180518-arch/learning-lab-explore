"""Repeat a two-instrument flight. Record actual glyph positions and restored control state."""

import sys

from browser import settle
from cabin_benches import BEFORE, LAYOUT
from campus import press, view
from deck_board import BOARD
import flight
import station_deck as deck
import visit_receipt

# Inspect corresponding glyphs even if an implementation puts numbers and
# units in different nodes. Preserve the original spaces in the returned text.
UNITS = r"""selector=> {
 const out=[];
 for(const el of document.querySelectorAll(selector)){
   const cursor=document.createTreeWalker(el,NodeFilter.SHOW_TEXT), nodes=[];
   let s='',n;
   while(n=cursor.nextNode()){nodes.push([s.length,n]);s+=n.data}
   function at(i){
     const [base,t]=nodes.findLast(([a,t])=>i>=a && i<a+t.length),r=new Range();
     r.setStart(t,i-base);r.setEnd(t,i-base+1);
     return +r.getBoundingClientRect().top.toFixed(2);
   }
   for(const m of s.matchAll(/-?\d[\d,]*(?:\.\d+)?[ \u00a0](?:m\/s²?|kg|g|kPa|N|kW|km|min|m|s)(?![a-z])/g)){
     const top=at(m.index),end=at(m.index+m[0].length-1);
     const label=/[AB] $/.test(s.slice(0,m.index)) ? at(m.index-2) : top;
     out.push({text:m[0],top,end,label,split:Math.max(Math.abs(top-end),Math.abs(top-label))>2});
   }
 }
 return out;
}"""


def check(v):
    p = v.page
    loc = p.locator
    v.data.update(before=BEFORE, height=p.viewport_size["height"], differences=[])
    differences = v.data["differences"]
    warnings = v.data["warnings"] = []
    p.on(
        "console",
        lambda m: (
            warnings.append(m.text)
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
    picker = "[data-kse=variable]"

    def menu(selector, value):
        e = loc(selector)
        if v.touch:
            e.select_option(value)
        else:
            idx = e.evaluate("(e,v)=>[...e.options].findIndex(o=>o.value===v)", value)
            assert idx >= 0
            e.press("Home")
            for _ in range(idx):
                e.press("ArrowDown")
        assert e.input_value() == value

    def record(tag, **data):
        settle(p)
        v.shot(tag)
        v.data["steps"].append(dict(tag=tag, **data))
        print(v.w, tag, data.get("active", ""), data.get("bad", ""), flush=True)

    def read(tag, key, value, measured=True):
        settle(p)
        d = p.evaluate(LAYOUT)
        assert d["overflow"] <= 1 and len(d["active"]) == 1
        assert d["variable"] == d["active"][0][0]
        assert len([t for t in d["hits"] if t["name"].startswith("pick")]) == 3
        assert bool(d["reading"]) == bool(d["verdict"]) == measured
        assert not loc(".station-sensor").is_visible()
        d["units"] = p.evaluate(
            UNITS, ".kse-result:not([hidden]),.kse-verdict:not([hidden])"
        )
        d["history"] = loc(".kse-history").text_content()
        d["expected"] = [key, value]
        if d["active"] != [d["expected"]]:
            differences.append([tag, "variable", d["active"]])
        if d["bad"] or d["y"] or d["length"] > d["room"] + 1:
            differences.append([tag, "bounds", d["bad"]])
        split = [m["text"] for m in d["units"] if m["split"]]
        if split:
            differences.append([tag, "units", split])
        record(tag, **d)
        deck.check_controls(p)
        return d

    def measure(choice, correct):
        assert loc(".kse-run").is_disabled()
        press(p, f'[data-pick="{choice}"]')
        assert loc(".kse-result").is_hidden()
        press(p, ".kse-run")
        loc(".kse-verdict").wait_for(timeout=20000)
        assert loc(".kse-verdict").get_attribute("data-correct") == correct

    def enter(spot):
        settle(p)
        a = deck.pose(p)
        assert a["station"] == spot, a
        press(p, deck.ACTION)
        loc(".kse-guided .kse-run").wait_for(timeout=25000)
        return a

    def close(a):
        press(p, deck.CLOSE)
        loc(".station-movement").wait_for()
        settle(p)
        assert deck.pose(p)["position"] == a["position"]

    def reopen(a, prefix, key, value, previous):
        close(a)
        press(p, ".deck-open")
        loc(BOARD).wait_for()
        spot = a["station"]
        press(p, BOARD + ' [data-point="' + spot + '"]')
        assert loc(BOARD).get_attribute("data-point") == spot
        record(prefix + "-board", pose=a, action=loc(".db-go").inner_text())
        press(p, ".db-go")
        loc(BOARD).wait_for(state="detached")
        loc(".kse-guided .kse-run").wait_for()
        assert deck.pose(p)["position"] == a["position"]
        d = read(prefix + "-again", key, value)
        for s in ("history", "reading", "verdict"):
            assert d[s] == previous[s] and d[s], s
        return d

    v.weight("plaza")
    flight.from_plaza(p)
    view(p)
    v.weight("spaceport")
    flight.launch(p)
    flight.jump(p, 57)
    v.weight("launch")
    frame = flight.frame(p)
    press(p, "#flight-station")
    loc(deck.DECK).wait_for(timeout=45000)
    v.weight("deck")

    def move(key, target):
        deck.move(p, key, target, v.touch)

    deck.approach_air(p, v.touch)
    air = enter("air")
    v.weight("bench")
    read("start", "people", "4", False)
    menu(picker, "capacity")
    press(p, 'button[aria-label="增加每日可移除量"]')
    measure(1, "true")
    first = read("air", "capacity", "4")
    assert "累積 0 kg" in first["reading"] and "剛好" in first["verdict"]
    reopen(air, "air", "capacity", "4", first)
    close(air)
    move("w", -0.78)
    move("d", 4.02)
    micro = enter("microgravity")
    read("initial", "gap", "0.6", False)
    measure(0, "true")
    fall = read("drop", "gap", "0.6")
    assert "B 不碰底" in fall["verdict"]
    menu(picker, "free")
    menu("[data-kse=free]", "0")
    read("fixed", "free", "0", False)
    measure(2, "false")
    second = read("micro", "free", "0")
    assert "B 先" in second["verdict"] and "B 0.600 m" in second["reading"]
    assert [t["text"] for t in second["units"]].count("0.350 s") == 2
    assert loc(".kse-history article").count() == 2
    reopen(micro, "micro", "free", "0", second)
    press(p, ".kse-guided>details>summary")
    loc(".kse-history").wait_for()
    units = p.evaluate(UNITS, ".kse-history article strong,.kse-history article div")
    assert len(units) >= 8
    if any(r["split"] for r in units):
        differences.append(["pair", "units", [r["text"] for r in units if r["split"]]])
    record("pair", units=units, history=loc(".kse-history").text_content())
    press(p, ".kse-guided>details>summary")
    close(micro)
    move("a", 0.17)
    deck.approach_air(p, v.touch)
    back = enter("air")
    returned = read("air-return", "capacity", "4")
    assert returned["history"] == first["history"]
    close(back)
    v.weight("tour")
    press(p, deck.EXIT)
    flight.at(p, "docked")
    returned = flight.frame(p)
    for key in ["eye", "pitch", "azimuth", "h", "elapsed", "t", "cockpit", "epoch"]:
        assert frame[key] == returned[key], key
    press(p, "#plaza")
    loc("#mission").wait_for(state="detached")
    p.wait_for_function(
        "!document.querySelector('#viewer[data-glide]') && document.querySelector('#location').innerText.includes('廣場')"
    )
    v.weight("home")
    record("home")
    assert p.evaluate('performance.getEntriesByType("navigation").length===1')
    v.peak()
    print(v.w, differences, flush=True)
    assert not warnings, warnings
    assert BEFORE or not differences, differences


if __name__ == "__main__":
    if BEFORE:
        sys.argv.remove("--before")
    visit_receipt.test_visit(check)
