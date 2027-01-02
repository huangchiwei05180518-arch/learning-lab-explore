"""Open each experiment's real return link, test the museum porch and leave via its public door."""

from urllib.parse import urljoin
from browser import pose, settle
from campus import press
from shuttle import wait_area
from visit_receipt import test_visit as run_visit
from gallery_readings import SLIDER, EDGE, change, reading, snap


def check(v):
    p = v.page
    g = p.locator
    url = p.url
    v.weight("plaza")
    v.data["links"] = []
    for k, action in [("ribbon", EDGE), ("shadow", SLIDER)]:
        # These are the public experiment links used by search, not simulated poses.
        p.goto(urljoin(url, k + "-experiment.html"), wait_until="domcontentloaded")
        link = 'a[href="knowledge-city.html?exhibit=museum-' + k + '"]'
        g(link).wait_for()
        v.shot("source-" + k)
        assert g("link[rel=icon]").get_attribute("href").startswith("data:image/svg+xml,")
        source = p.url
        press(p, link)
        p.wait_for_url(url + "?exhibit=museum-" + k)
        g(action).wait_for()
        dest = p.url
        wait_area(p, "museum")
        assert g("#island-version").get_attribute("href") == v.data["source"]
        before = pose(p)
        assert before["room"] == "museum"
        s = snap(v, "link-" + k)
        assert "博物館" in s["hall"]["copy"]
        if k == "shadow":
            assert "門廊" in s["hall"]["copy"]
            change(v, 2)
            reading(p, 2)
            snap(v, "shorter")
        else:
            g(".ribbon-stage[data-ready]").wait_for()
            assert g(".viewing-work #world").is_visible() and not g("#exhibit canvas").count()
        press(p, "#close-exhibit")
        g("#exhibit").wait_for(state="hidden")
        g("#near-action").wait_for()
        s = snap(v, "porch" if k == "shadow" else "floor")
        # Check before the next interaction can bring an off-screen control into view.
        for key in ("action", "banner", "leave"):
            item = s[key]
            assert item and item["clip"] <= 1 and item["hit"], (k, key, item)
        assert pose(p) == before and s["action"]["copy"] == (
            "試皮影" if k == "shadow" else "近看《迴帶》"
        )
        if k == "shadow":
            assert s["loc"] == "博物館・右側門廊" and "試皮影" in s["banner"]["copy"]
            press(p, "#near-action")
            g(SLIDER).wait_for()
            reading(p, 2)
            press(p, "#close-exhibit")
            g("#exhibit").wait_for(state="hidden")
            assert before == pose(p)
        press(p, "#return-to-entry")
        p.wait_for_function("document.querySelector('#location').innerText.includes('門口外')")
        s = snap(v, "door-" + k)
        press(p, "#plaza")
        p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
        settle(p)
        v.shot("return-" + k)
        v.data["links"].append(
            dict(origin=source, link=link, dest=dest, returned=p.url, where=before, returnLabel=s["loc"])
        )
    v.peak()


if __name__ == "__main__":
    run_visit(check)
