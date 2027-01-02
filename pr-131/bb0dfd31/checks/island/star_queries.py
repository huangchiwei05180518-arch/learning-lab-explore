"""Typed search, top three, goal and return. No changes to page state outside the form."""

import argparse
import json
import shutil
from contextlib import nullcontext
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import parse_qs, urljoin, urlsplit
from browser import server, sync_playwright
from campus import press
from question_search import HEIGHTS, INVENTORY, RESULTS, ask, ready, screenshot, index_files

# The first three are the reported misses. The remaining three are independent controls.
samples = [
    "天上的光點怎麼忽明忽暗？",
    "空氣晃動會讓星光變得不穩嗎？",
    "我想試著調強一點看看星光會怎樣",
    "夜晚抬頭怎麼有些星星在閃",
    "為什麼大氣會讓星星一閃一閃",
    "望遠鏡看到的星星為何不停眨眼",
]
controls = [
    "飛機的燈為什麼一閃一閃？",
    "為什麼手機螢幕會忽明忽暗？",
    "天上的飛機燈怎麼忽明忽暗？",
    "手機的閃光燈為什麼在閃爍？",
]


def test(b, url, w, out, source, baseline):
    p = b.new_page(
        viewport=dict(width=w, height=HEIGHTS[w]),
        locale="zh-TW",
        is_mobile=w < 600,
        has_touch=w < 600,
        device_scale_factor=2 if w < 600 else 1,
    )
    p.set_default_timeout(50000)
    out.mkdir(exist_ok=True, parents=True)
    errors = []
    g = p.locator
    result = dict(
        width=w,
        browser=b.version,
        physical=False,
        touch=w < 600,
        url=url,
        start=datetime.now(timezone.utc).isoformat(),
        rows=[],
        visits=[],
        errors=errors,
        baseline=baseline,
    )
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.on("response", lambda r: errors.append([r.status, r.url]) if r.status >= 400 else None)

    def save():
        (out / "walk.json").write_text(json.dumps(result, indent=2, ensure_ascii=False))

    try:
        p.goto(urljoin(url, "articles.html"), wait_until="domcontentloaded")
        g("#items li h3 a").first.wait_for()
        p.wait_for_load_state("networkidle")
        result["initial"] = init = p.evaluate(INVENTORY)
        assert not index_files(init)
        for i, q in enumerate(samples + controls):
            ask(p, q)
            rows = p.evaluate(RESULTS)
            goals = [parse_qs(urlsplit(t["href"]).query).get("goal", [""])[0] for t in rows]
            n = goals.index("sky-twinkle") + 1 if "sky-twinkle" in goals else 0
            item = dict(
                phrase=q,
                sky=i < len(samples),
                count=g("#count").inner_text(),
                row=rows,
                goals=goals,
                rank=n,
                href=p.url,
            )
            item["ok"] = n == 1 if item["sky"] else n == 0
            result["rows"].append(item)
            print(w, i, q, n, [(r["title"][:24], j) for r, j in zip(rows[:3], goals[:3])], flush=True)
            screenshot(p, out, "q" + str(i), True)
            save()
        result["index"] = index_files(p.evaluate(INVENTORY))
        if not baseline:
            assert len(result["index"]) == 2 and all(t["ok"] for t in result["rows"])
            assert 0 < sum(x["encoded"] for x in result["index"]) <= 24 * 1024
            for i in range(3):
                q = samples[i]
                ask(p, q)
                now = p.evaluate(RESULTS)
                row = result["rows"][i]
                assert [r["key"] for r in row["row"]] == [r["key"] for r in now]
                hit = now[row["rank"] - 1]
                press(p, "#items li:nth-child(" + str(row["rank"]) + ") h3 a")
                p.wait_for_url("**/knowledge-city.html?**")
                query = parse_qs(urlsplit(p.url).query)
                assert query["goal"] == ["sky-twinkle"] and query["place"] == ["observatory"]
                code = g("#island-version").get_attribute("href")
                assert code.endswith(source)
                g("#exhibit[open] #tw-save").wait_for(timeout=92000)
                p.wait_for_function("document.querySelector('#tw-field')?.children.length>0")
                assert "觀月台" in g("#location").inner_text()
                screenshot(p, out, "goal" + str(i))
                dest = p.url
                press(p, "#close-exhibit")
                press(p, "[data-experiment-search-return]")
                ready(p, q)
                p.wait_for_function("a=>document.activeElement.id===a", arg=hit["id"], timeout=10000)
                assert g("#q").input_value() == q and parse_qs(urlsplit(p.url).query)["q"] == [q]
                assert [x["key"] for x in p.evaluate(RESULTS)] == [x["key"] for x in now]
                screenshot(p, out, "back" + str(i))
                result["visits"].append(
                    dict(phrase=q, goal=dest, back=p.url, source=code, focus=hit["id"])
                )
                print("returned", q, hit["id"], flush=True)
                save()
        result["passed"] = not errors and all(x["ok"] for x in result["rows"])
        result["measured"] = True
        assert not errors, errors
    except Exception:
        screenshot(p, out, "failure")
        raise
    finally:
        save()
        p.context.close()


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--source", required=True)
    ap.add_argument("--url")
    ap.add_argument("--baseline", action="store_true")
    ap.add_argument("--width", nargs="+", type=int, default=[390])
    args = ap.parse_args()
    with (
        nullcontext(args.url) if args.url else server() as url,
        sync_playwright() as pw,
        pw.chromium.launch(
            executable_path=shutil.which("chromium"),
            args=[
                "--enable-unsafe-swiftshader",
                "--disable-dev-shm-usage",
                "--disable-accelerated-2d-canvas",
            ],
        ) as b,
    ):
        for w in args.width:
            test(b, url, w, args.out / str(w), args.source, args.baseline)
