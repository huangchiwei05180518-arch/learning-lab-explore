"""Walk from the police arch to the fire lookout at several depths and back."""
from math import pi
from browser import pose, settle
from campus import press
from line2.foot import look
from visit_receipt import test_visit
from window_route import capture, enter, start


def check(v):
    p = v.page
    p.set_default_timeout(90000)
    v.weight("plaza")
    start(p)
    enter(p, "police-station", "civic")

    def check_stop(name, fire):
        p.wait_for_function("document.querySelector('#street-load').hidden")
        capture(v, name)
        item = v.data["steps"][-1]
        if not p.locator("#building-visit").is_visible():
            item["next"] = ""
        item["map"] = p.locator("#nearby-map").evaluate(
            "b=>[b.dataset.id,b.getAttribute('aria-label'),b.querySelector('span').textContent]"
        )
        item["actions"] = p.locator("#viewer button:visible").all_inner_texts()
        label = "消防局" if fire else "警察局"
        target = "fire-station" if fire else "police-station"
        print(name, item["pose"], item["map"], item["actions"], flush=True)
        assert label in item["where"] and p.locator("#nearby-map").is_visible()
        assert item["map"][0] == target and all(label in s for s in item["map"][1:])
        assert item["near"] == (["fire"] if fire else ["civic"])
        if fire:
            assert p.locator("#nearby-map span").is_visible()
            assert p.locator("#nearby-map").evaluate(
                "b=>b.scrollWidth<=b.clientWidth+1&&b.scrollHeight<=b.clientHeight+1"
            )
            assert not any("警察局" in s for s in item["actions"])
            assert p.locator("#city-place-action").is_visible()
            assert "消防局入口" in p.locator("#city-place-action").inner_text()
        else:
            assert p.locator("#building-visit").is_visible()
            assert "警察局取號" in p.locator("#building-visit").inner_text()

    def steps(n, reverse=False):
        for _ in range(n):
            if v.touch:
                key = "down" if reverse else "up"
                press(p, '.pad [data-key="' + key + '"]')
            else:
                p.locator("#world").focus()
                p.keyboard.press("s" if reverse else "w")
            settle(p)

    def sidestep(right):
        if v.touch:
            look(p, -pi / 2 if right else pi / 2)
            steps(8)
            look(p, 0, -.13)
        else:
            p.locator("#world").focus()
            key = "d" if right else "a"
            goal = -35.105 if right else -38.17
            p.keyboard.down(key)
            try:
                for _ in range(90):
                    if (goal - pose(p)["x"]) * (1 if right else -1) <= .17:
                        break
                    p.evaluate("new Promise(requestAnimationFrame)")
                else:
                    raise AssertionError(("blocked", key, pose(p)))
            finally:
                p.keyboard.up(key)
            look(p, 0, -.13)
        settle(p)

    check_stop("entrance", False)
    v.weight("police")
    steps(6 if v.touch else 5)
    check_stop("arch", False)
    sidestep(True)
    assert 39.8 < pose(p)["z"] < 41.2
    check_stop("far", True)
    v.weight("lookout")
    steps(4 if v.touch else 3)
    look(p, 0, -.196)
    check_stop("middle", True)
    point = pose(p)
    press(p, "#nearby-map")
    p.locator('#nearby-map[aria-expanded=true]').wait_for()
    assert p.locator("#nearby-map").get_attribute("data-id") == "fire-station"
    v.shot("map")
    press(p, "#nearby-map")
    p.locator('#nearby-map[aria-expanded=false]').wait_for()
    assert pose(p) == point
    steps(2)
    look(p, 0, -.45)
    assert pose(p)["z"] < 38.52
    check_stop("close", True)
    # Clear the hydrant on the street side of the police arch.
    steps(4 if v.touch else 3, reverse=True)
    look(p, 0, -.16)
    check_stop("back", True)
    v.weight("reading")
    sidestep(False)
    check_stop("return", False)
    v.weight("police-return")
    press(p, "#plaza")
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
    capture(v, "plaza")
    v.weight("home")
    v.peak()
    assert p.evaluate("performance.getEntriesByType('navigation').length===1&&!assets.overlap")


if __name__ == "__main__":
    test_visit(check)
