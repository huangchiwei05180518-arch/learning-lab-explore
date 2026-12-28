"""Reproduce the west sign and 3D airlock path with real controls and no assigned poses."""

import json
import subprocess
import flight
import visit_receipt
import station_deck as deck
from browser import GUIDE, follow, pose, settle
from campus import press, view
from sky_entrance import measure
from crew_ascent import READINGS
from deck_board import check_board, BOARD

visit_receipt.INSTRUMENT += flight.ATTACHMENTS + READINGS


def boards():
    return json.loads(
        subprocess.check_output(
            [
                "node",
                "--input-type=module",
                "-e",
                """
        import {spaceCentre as site} from './city/architecture/sites.js';
        import {westBoards} from './city/architecture/spaceport.js';
        const bounds=westBoards.map(([x,y,z,w,h])=>{
          const points=[];
          for(const i of [-.5,.5])for(const j of [-.5,.5]){
            const [u,v]=site.world(x,z+i*w);
            points.push([u,y+j*h,v]);
          }
          return points;
        });
        console.log(JSON.stringify(bounds));
    """,
            ]
        )
    )


def check(v):
    p = v.page
    warnings = v.data["warnings"] = []
    p.on(
        "console",
        lambda m: (
            warnings.append(m.text)
            if m.type in ("warning", "error")
            and any(
                a in m.text
                for a in (
                    "Station tour unavailable",
                    "Flight using a marked diagram",
                    "Study scene budget",
                )
            )
            else None
        ),
    )
    corners = boards()

    def snap(tag, **row):
        v.data["steps"].append(dict(tag=tag, **row))
        v.shot(tag)
        print(v.w, tag, flush=True)

    def lobby(tag, expanded=False):
        p.locator(GUIDE).wait_for()
        p.wait_for_function(
            "islandMotion.eye && !document.querySelector('#viewer[data-glide]') && !document.querySelector('#nearby-map').hidden"
        )
        settle(p)
        row = p.evaluate(measure, corners)
        snap(tag, **row)
        u = row["mapUI"]
        assert not u["bodyClip"] and u["mapHit"] and "太空中心" in u["aria"], u
        assert (row["expanded"] == "true") == expanded
        if expanded:
            assert "太空中心" in u["labels"], u
            return
        assert (
            u["overflow"] <= 1
            and not u["overlap"]
            and row["map"][3] - row["map"][1] >= 44
        ), u
        assert p.locator(GUIDE).inner_text() == "進任務控制室"
        for b in row["boards"]:
            assert (
                b["ok"] and b["margin"] >= 0 and b["insetGap"] >= 3 and not b["covered"]
            ), b

    def flight_view(tag):
        settle(p)
        flight.hit_check(p)
        r = flight.frame(p)
        text = p.locator(".mission-caption").inner_text()
        snap(tag, state=r, caption=text)
        assert not r.get("flat") and r["stars"] == 1839
        return r

    def wait_for(expr):
        p.wait_for_function(
            "()=>performance.getEntriesByName('island:flight').at(-1).detail." + expr
        )

    p.evaluate("islandMotion.watch()")
    v.weight("plaza")
    flight.from_plaza(p)
    view(p)
    lobby("arrival")
    original = pose(p)
    press(p, "#nearby-map")
    lobby("expanded", True)
    press(p, "#nearby-map")
    lobby("closed")
    v.weight("spaceport")
    flight.launch(p)
    flight_view("ready")
    press(p, "#flight-mode")
    wait_for("cockpit===1")
    press(p, "#flight-reset")
    wait_for("zoom===1")
    flight_view("panel")
    press(p, "#flight-reset")
    wait_for("zoom===0")
    flight.jump(p, 28)
    press(p, "#flight-speed")
    wait_for("speed===2")
    edge = flight_view("edge")
    assert edge["h"] == 100 and edge["cockpit"] == 1
    assert "2 倍速" in p.locator(".mission-caption").inner_text()
    flight.jump(p, 50)
    press(p, "#flight-go")
    flight.at(p, "docked")
    first = flight_view("dock")
    assert first["h"] == 400 and first["cockpit"] == 1
    v.weight("launch")
    v.data["readings"] = reads = p.evaluate("crewSamples")
    assert reads and all(r["good"] for r in reads), reads

    for i in (1, 2):
        before = deck.sample(p)
        press(p, "#flight-station")
        p.locator(deck.ROOT).wait_for()
        p.wait_for_function(
            "document.querySelector('.station-tour[data-position],.station-fallback')"
        )
        assert p.locator(deck.DECK).is_visible(), warnings
        settle(p)
        deck.check_controls(p)
        during = deck.sample(p)
        interior = deck.pose(p)
        snap("entry" + str(i), position=interior, memory=during)
        assert interior["room"] == "corridor"
        assert during["atlas"] > before["atlas"]
        # The wall screen can have a larger GL texture than the dashboard.
        # Verify the release before construction, then compare like-for-like
        # attachments at docking again in deck.released.
        handoff = p.evaluate(
            """([a,b])=>crossings.filter(r=>r.id==='flight'&&r.ms>=a&&r.ms<=b)""",
            [before["t"], during["t"]],
        )
        assert before["study"] - handoff[0]["study"] > 2 * 1024**2, handoff
        assert max(x["study"] for x in handoff) > during["study"]
        v.data.setdefault("boarding", []).append(handoff)
        if i == 1:
            press(p, ".deck-open")
            p.locator(BOARD).wait_for()
            board = check_board(p)
            snap("board", board=board)
            assert not board["errors"], board
            press(p, BOARD + " header button")
            assert deck.pose(p) == interior
        v.weight("deck" + str(i))
        press(p, deck.EXIT)
        flight.at(p, "docked")
        p.wait_for_function(
            "x=>performance.getEntriesByName('island:memory').at(-1).detail.total < x && performance.getEntriesByName('island:flight').at(-1).detail.cockpit===1",
            arg=during["total"],
        )
        after = deck.released(p, before, during)
        v.data.setdefault("cycles", []).append(
            dict(before=before, during=during, after=after)
        )
        again = flight_view("back" + str(i))
        for k in ("t", "h", "climb", "eye", "cockpit", "epoch"):
            assert again[k] == first[k], k
    press(p, "#flight-back")
    flight.at(p, "landed")
    assert flight_view("landed")["h"] == 0
    flight.return_to_pad(p)
    snap("tower")
    follow(p)
    assert pose(p) == original
    lobby("returned")
    press(p, "#plaza")
    p.wait_for_function("""()=>document.querySelector('#location').innerText==='中央廣場'
      && !document.querySelector('#viewer[data-glide]')
      && !performance.getEntriesByName('island:residency').at(-1)?.detail.some(r=>r.lod==='near')""")
    v.weight("home")
    snap("home")
    v.data["gl"] = gl = p.evaluate("flightStorage")
    assert gl["peak"] > 0 and gl["closed"] == [0] and gl["bytes"] == 0, gl
    assert not warnings and p.evaluate(
        "performance.getEntriesByType('navigation').length===1"
    )
    v.peak()


if __name__ == "__main__":
    visit_receipt.test_visit(check)
