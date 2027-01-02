"""Check the shared homepage route, poster, no-JS anchors and late map sizing."""

from urllib.parse import urljoin, urlsplit
from pathlib import Path
from contextlib import nullcontext
import argparse
import json
import shutil
from browser import server, PROBE, settle, sync_playwright
from entry import delayed_walk, directory
from welcome import slot


def walk(b, site, width, out, source):
    out.mkdir(exist_ok=True, parents=True)
    config = dict(
        viewport={"width": width, "height": {390: 844, 320: 568}.get(width, 900)},
        locale="zh-TW",
        has_touch=width < 600,
        is_mobile=width < 600,
        device_scale_factor=2 if width < 600 else 1,
    )
    result = dict(width=width, physical=False, touch=width < 600, url=site, errors=[], passed=False)
    no = b.new_page(java_script_enabled=False, **config)
    no.goto(site)
    links = no.locator(".hall-card").evaluate_all("els=>els.map(a=>a.getAttribute('href'))")
    assert links == ["quantum.html#experiment", "#ribbon-guide", "#city-scene"]
    assert no.locator("#ribbon-guide img").first.get_attribute("src") == "city/ribbon.webp"
    result["nojs"] = links
    no.locator(".hall-card.museum").click()
    assert urlsplit(no.url).fragment == "ribbon-guide"
    no.locator("#ribbon-guide summary").first.click()
    no.locator("#ribbon-guide img").first.wait_for()
    no.locator("#ribbon-guide img").first.evaluate("e=>e.decode()")
    no.screenshot(path=out / "no-js.png", scale="css")
    no.context.close()
    p = b.new_page(**config)
    p.set_default_timeout(45000)
    p.on("pageerror", lambda e: result["errors"].append(str(e)))
    p.on("response", lambda r: result["errors"].append([r.status, r.url]) if r.status >= 400 else None)
    p.goto(urljoin(site, "index.html"), wait_until="domcontentloaded")
    p.locator(".first-route a").first.wait_for()
    p.locator(".first-route").screenshot(path=out / "home-route.png", scale="css")
    result["home"] = p.locator(".first-route a").evaluate_all(
        "els=>els.map(a=>[a.innerText,a.getAttribute('href')])"
    )
    assert len(result["home"]) == 3 and p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
    p.context.close()
    p = b.new_page(**config)
    p.set_default_timeout(45000)
    p.add_init_script(PROBE)
    pending = []
    p.route("**/city/{expansion,expansion.min}.js*", lambda r: pending.append(r))
    p.on("pageerror", lambda e: result["errors"].append(str(e)))
    p.on("response", lambda r: result["errors"].append([r.status, r.url]) if r.status >= 400 else None)
    try:
        p.goto(site, wait_until="commit")
        p.locator("#hall-title").wait_for()
        p.evaluate("document.fonts.ready")
        p.wait_for_timeout(1100)
        result["images"] = directory(p)
        bounds = """()=>[...document.querySelectorAll('#viewer,.hall-card')].map(e=>{
            const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height];
        })"""
        assert len(pending) == 1 and p.locator("#city-map-featured").is_hidden()
        result["before"] = p.evaluate(bounds)
        p.screenshot(path=out / "waiting.png", scale="css")
        pending[0].continue_()
        p.locator("#city-map-featured").wait_for()
        p.wait_for_function("document.querySelector('#island-startup').hidden")
        p.wait_for_load_state("networkidle")
        settle(p)
        result["source"] = p.locator("#island-version").get_attribute("href")
        assert result["source"].endswith(source)
        actual = p.evaluate(slot)
        result["routes"] = actual["routes"]
        assert [r["href"] for r in actual["routes"]] == [item[1] for item in result["home"]]
        result["cls"] = actual["cls"]
        result["after"] = p.evaluate(bounds)
        p.screenshot(path=out / "ready.png", scale="css")
        diff = result["diff"] = max(
            abs(v - w) for x, y in zip(result["before"], result["after"]) for v, w in zip(x, y)
        )
        print(width, "menu held", diff, "CLS", actual["cls"], flush=True)
        assert diff <= 1 and actual["cls"] < 0.01 and actual["overflow"] < 2, (
            result["before"],
            result["after"],
        )
        assert not result["errors"], result["errors"]
        p.context.close()
        delayed_walk(b, site, width, config["device_scale_factor"])
        result["passed"] = True
    finally:
        (out / "walk.json").write_text(json.dumps(result, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--url")
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--source", required=True)
    ap.add_argument("--width", type=int, nargs="+", default=[320, 390, 1280])
    args = ap.parse_args()
    with (
        nullcontext(args.url) if args.url else server() as site,
        sync_playwright() as pw,
        pw.chromium.launch(
            executable_path=shutil.which("chromium"),
            args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--disable-dev-shm-usage"],
        ) as b,
    ):
        for w in args.width:
            walk(b, site, w, args.out / str(w), args.source)
