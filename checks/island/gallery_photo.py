"""Fail only the existing small inline preview in one test browser, then inspect the real UI."""

from visit_receipt import test_visit as run_visit
from campus import press
from browser import settle


def run(v):
    p = v.page
    q = p.locator
    v.weight("plaza")
    blocked = []

    def stop(r):
        blocked.append(r.request.url)
        r.abort("failed")

    p.route("**/city/ribbon-preview.webp", stop, times=1)
    press(p, "#ribbon-guide summary")
    q("#ribbon-guide figure").scroll_into_view_if_needed()
    p.wait_for_function("document.querySelector('#ribbon-guide img').complete")
    settle(p)
    p.wait_for_load_state("networkidle")
    v.shot("offline")
    live = q("#ribbon-guide")
    fail = live.inner_text()
    v.data.update(blocked=blocked, onError=fail, expectedErrors=[*v.data["errors"]])
    assert (
        len(blocked) == 1
        and len(v.data["errors"]) == 1
        and "ERR_FAILED" in v.data["errors"][0]
    )
    v.data["errors"].clear()
    assert not q("#ribbon-guide img").evaluate("e=>e.naturalWidth")
    print(v.w, "failed", fail[:100], flush=True)
    assert "莫比烏斯帶" in fail and "1.5 格" in fail
    assert "作品圖未載入，重試" in fail
    button = q("#retry-ribbon")
    assert button.bounding_box()["height"] >= 44
    caption = q("#ribbon-guide figcaption")
    y = caption.bounding_box()["y"]
    press(p, "#retry-ribbon")
    q("#ribbon-guide img").evaluate("async i=>await i.decode()")
    assert q("#ribbon-guide img").evaluate("i=>i.naturalWidth>0")
    assert button.is_hidden()
    settle(p)
    shift = abs(caption.bounding_box()["y"] - y)
    assert shift < 1
    v.shot("retry")
    v.data.update(retry=True, shift=shift)
    v.weight("retry")
    v.peak()


if __name__ == "__main__":
    run_visit(run)
