"""Walk the five station instruments in learner mode. Use --before to record clipping without passing it."""

from browser import settle
from campus import press, view
from deck_board import BOARD, ORDER, check_board
import flight
import station_deck as deck
import visit_receipt
import sys

BEFORE = "--before" in sys.argv
visit_receipt.INSTRUMENT += flight.ATTACHMENTS

# Check the scroller edge as well as the viewport. A button that can be tapped
# only after the driver scrolls it into view is a problem even if the tap works.
LAYOUT = """()=> {
 const $=s=>document.querySelector('.station-card '+s),text=s=>$(s)?.innerText.trim()||'';
 const card=$('.kse-guided'),scroller=$('.kse-scroll'),clip=scroller.getBoundingClientRect();
 const g=r=>[r.left,r.top,r.right,r.bottom].map(x=>+x.toFixed(2));
 const hits=[],bad=[];
 for(const node of card.querySelectorAll('h3,summary,.kse-switch select,.kse-choice select,.kse-control input,.kse-control button,[data-pick],.kse-verdict,.kse-result,.kse-toolbar button')){
   const r=node.getBoundingClientRect();
   if(!r.width||!r.height||(node.closest('details')&&!node.matches('.kse-guided>details>summary'))||node.closest('.kse-history'))continue;
   const name=node.dataset.kse||node.getAttribute('aria-label')||
     (node.hasAttribute('data-pick')?'pick'+node.dataset.pick:node.localName);
   const scroll=scroller.contains(node);
   const bottom=Math.min(innerHeight,scroll?clip.bottom:Infinity);
   const limit=Math.min(r.top-(scroll?clip.top:0),bottom-r.bottom,r.left,innerWidth-r.right);
   const blocked=[];
   for(const k of [.12,.5,.88]){
     const hit=document.elementFromPoint(r.left+k*r.width,r.top+k*r.height);
     if(!node.contains(hit))blocked.push(hit?.className||'-');
   }
   const button=node.matches('button,select,input,summary');
   const ok=limit>=-.7&&!blocked.length&&!(button&&(r.width<43.9||r.height<43.9))
     &&node.scrollWidth<=node.clientWidth+1;
   hits.push({name,box:g(r),gap:+limit.toFixed(2),lower:+(bottom-r.bottom).toFixed(2),blocked,ok});
   if(!ok)bad.push(name);
 }
 return {hits,bad,clip:g(clip),y:scroller.scrollTop,room:scroller.clientHeight,
   length:scroller.scrollHeight,reading:$('.kse-result').hidden?'':text('.kse-result'),
   verdict:$('.kse-verdict').hidden?'':text('.kse-verdict'),variable:$('.kse-switch select')?.value,
   question:text('.kse-scroll>h3'),options:[...card.querySelectorAll('[data-pick]')].map(b=>b.innerText),
   active:[...card.querySelectorAll('.kse-control input,.kse-choice select')].filter(n=>n.offsetWidth).map(n=>[n.dataset.kse,n.value]),
   overflow:Math.max(document.documentElement.scrollWidth-innerWidth,scroller.scrollWidth-scroller.clientWidth)};
}"""


def check(v):
    p = v.page
    loc = p.locator
    before = v.data["before"] = BEFORE
    v.data["height"] = p.viewport_size["height"]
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
    failures = []

    def snap(tag, **data):
        settle(p)
        v.shot(tag)
        v.data["steps"].append(dict(tag=tag, **data))
        print(v.w, tag, data.get("reading", ""), data.get("bad", []), flush=True)

    def sample(tag, measured):
        settle(p)
        d = p.evaluate(LAYOUT)
        snap(tag, **d)
        assert (
            (before or len(d["active"]) == 1)
            and d["overflow"] <= 1
            and bool(d["reading"]) == bool(d["verdict"]) == measured
        ), d
        assert len([n for n in d["hits"] if n["name"].startswith("pick")]) == 3
        assert not loc(".station-sensor").is_visible()
        if d["bad"]:
            failures.append([tag, d["bad"]])
        if not before:
            assert d["variable"] == d["active"][0][0], d
            assert d["y"] == 0 and d["length"] <= d["room"] + 1, d
            assert len([t for t in d["hits"] if t["name"] == "summary"]) == int(
                measured
            )
            deck.check_controls(p)
        return d

    def measure(tag, choice, expected, correct="true"):
        assert loc(".kse-run").is_disabled()
        press(p, f'[data-pick="{choice}"]')
        assert loc(".kse-result").is_hidden()
        press(p, ".kse-run")
        loc(".kse-verdict").wait_for(timeout=20000)
        s = sample(tag, True)
        assert (
            loc(".kse-verdict").get_attribute("data-correct") == correct
            and expected in s["reading"]
        ), s

    def note(spot):
        settle(p)
        deck.check_controls(p)
        a = deck.pose(p)
        assert a["station"] == spot, a
        snap(spot + "-arrive", pose=a, hint=loc(".station-guide").inner_text())
        press(p, deck.ACTION)
        loc(".kse-guided .kse-run").wait_for(timeout=25000)
        sample(spot + "-guess", False)
        return a

    def resume(position):
        press(p, deck.CLOSE)
        loc(".station-movement").wait_for()
        settle(p)
        assert deck.pose(p)["position"] == position["position"]
        v.data.setdefault("next", []).append(loc(".station-guide").inner_text())

    def move(key, target):
        deck.move(p, key, target, v.touch)

    def menu(selector, value):
        el = loc(selector)
        if v.touch:
            el.select_option(value)
        else:
            idx = el.evaluate("(e,v)=>[...e.options].findIndex(o=>o.value===v)", value)
            assert idx >= 0
            el.press("Home")
            for _ in range(idx):
                el.press("ArrowDown")
        assert el.input_value() == value

    def compare(tag):
        press(p, ".kse-guided>details>summary")
        content = loc(".kse-guided>details[open]")
        content.wait_for()
        assert not loc(".kse-run").is_visible()
        dimensions = content.evaluate("""r=>{
          const pane=r.getBoundingClientRect(), articles=r.querySelectorAll('article');
          return {height:r.clientHeight,length:r.scrollHeight,excess:r.scrollWidth-r.clientWidth,
            top:articles[0].getBoundingClientRect().top-pane.top,
            room:pane.bottom-articles[articles.length-1].getBoundingClientRect().bottom,
            count:articles.length};
        }""")
        snap(tag, compare=dimensions)
        if tag == "pair":
            assert dimensions["room"] >= -0.5, dimensions
        assert (
            dimensions["count"] == 2
            and dimensions["top"] >= 0
            and dimensions["excess"] <= 1
        ), dimensions
        if tag == "pair":
            press(p, ".kse-readings details summary")
            last = loc(".kse-readings a").last
            if v.touch:
                box = content.bounding_box()
                gesture = p.context.new_cdp_session(p)
                try:
                    for _ in range(4):
                        if (
                            last.bounding_box()["y"] + last.bounding_box()["height"]
                            <= box["y"] + box["height"] + 1
                        ):
                            break
                        for name, q in [
                            ("touchStart", 0.83),
                            ("touchMove", 0.65),
                            ("touchMove", 0.40),
                            ("touchMove", 0.19),
                            ("touchEnd", 0),
                        ]:
                            pts = (
                                []
                                if not q
                                else [
                                    dict(
                                        x=box["x"] + box["width"] * 0.65,
                                        y=box["y"] + box["height"] * q,
                                    )
                                ]
                            )
                            gesture.send(
                                "Input.dispatchTouchEvent",
                                dict(type=name, touchPoints=pts),
                            )
                        settle(p)
                finally:
                    gesture.detach()
            else:
                for _ in range(3):
                    if last.evaluate("e=>e===document.activeElement"):
                        break
                    p.keyboard.press("Tab")
                assert last.evaluate("e=>e===document.activeElement")
            p.wait_for_function(
                """()=>{
              const e=document.querySelector('.kse-readings a:last-of-type');
              const b=e.closest('.kse-guided>details').getBoundingClientRect();
              return Array.from(e.getClientRects()).every(r=>r.bottom<=b.bottom+1&&r.y>=b.y-.5)
            }""",
                timeout=6500,
            )
            snap(
                "method",
                source=last.get_attribute("href"),
                scroll=content.evaluate("r=>r.scrollTop"),
            )
        press(p, ".kse-guided>details>summary")
        assert loc(".kse-run").is_visible()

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
    a = note("hatch")
    v.weight("bench")
    measure("force", 0, "5,498 N")
    for _ in range(7):
        press(p, 'button[aria-label="增加飛船氣壓"]')
    assert loc('[data-kse="pressure"]').input_value() == "101"
    sample("hatch-again", False)
    measure("balance", 1, "合力 0 N")
    assert loc("[data-kse=history] article").count() == 2
    if not before and v.w == 390:
        compare("pressure-pair")
    resume(a)
    move("w", 0.24)
    a = note("air")
    measure("filter", 0, "累積 1 kg")
    resume(a)
    move("w", -0.78)
    move("d", 4.02)
    a = note("microgravity")
    measure("fall", 0, "B 0.000 m")
    if not before:
        variables = '[data-kse="variable"]'
        assert loc(variables + " option").count() == 6
        menu(variables, "field")
        menu("[data-kse=field]", "1")
        sample("lunar-setting", False)
        measure("moon-miss", 1, "B 0.000 m", "false")
        menu(variables, "free")
        menu("[data-kse=free]", "0")
        sample("fixed", False)
        measure("together", 1, "B 0.600 m")
        assert "0.861 s" in loc(".kse-verdict").inner_text()
        compare("pair")
        v.data["pair"] = loc(".kse-history").text_content()
        for word in ["月球", "B 不碰底", "B 0.861 s", "比較 B"]:
            assert word in v.data["pair"]
        sample("restored", True)
        press(p, ".kse-log-button")
        assert "微重力實驗艙" in loc(".kse-log").inner_text()
        snap("log")
        press(p, "[data-kse=back]")
        assert loc(variables).input_value() == "free"
    resume(a)
    move("a", 0.17)
    move("w", -6.15)
    a = note("power")
    measure("panel", 0, "缺少 2.00 kW")
    resume(a)
    move("w", -9.39)
    a = note("observation")
    measure("sky", 1, "地心角")
    if not before and v.w == 320:
        first = loc(".kse-result").inner_text()
        press(p, 'button[aria-label="增加觀測高度"]')
        measure("sky-up", 2, "地心角")
        assert first != loc(".kse-result").inner_text()
        compare("photos")
        assert loc(".kse-history img").count() == 2
    resume(a)
    press(p, ".deck-open")
    loc(BOARD).wait_for()
    status = check_board(p)
    action = loc(".db-go").bounding_box()
    snap("report", board=status, button=action)
    assert not status["errors"] and status["completed"] == ORDER, status
    if not before and v.w == 320:
        assert "400 km" in status["log"] and "450 km" in status["log"]
        loc(BOARD + " input").fill("400 和 450 km")
        press(p, ".db-go")
        loc(BOARD).wait_for(state="detached")
        loc(".kse-guided .kse-run").wait_for()
        reread = sample("reopen", True)
        assert "2327 km" in reread["reading"], reread
        resume(a)
        press(p, ".deck-open")
        loc(BOARD).wait_for()
        assert check_board(p)["memo"] == "400 和 450 km"
    press(p, BOARD + " header button")
    loc(BOARD).wait_for(state="detached")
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
    snap("home")
    assert p.evaluate('performance.getEntriesByType("navigation").length===1')
    v.peak()
    v.data["clipping"] = failures
    assert len(v.data["next"]) >= 5
    expected = ["空氣處理機", "側門", "主走廊", "地球", "五項完成"]
    for hint, word in zip(v.data["next"], expected):
        assert word in hint, hint
    assert not warnings, warnings
    assert before or not failures, failures


if __name__ == "__main__":
    if BEFORE:
        sys.argv.remove("--before")
    visit_receipt.test_visit(check)
