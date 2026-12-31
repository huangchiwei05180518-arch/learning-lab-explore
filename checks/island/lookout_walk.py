"""Walk from the police arch to the fire lookout at several depths and back."""
from math import pi
from browser import pose, settle
from campus import press
from line2.foot import look
from visit_receipt import test_visit
from window_route import capture, enter, start


# Project the actual blue arch plate with the live camera. Observe only.
WATCH = """async()=>{
  const {PerspectiveCamera,Vector3}=await import('three');
  const {civic}=await import('./city/architecture/sites.js');
  const {civicNameplate,civicHallPlate}=await import('./city/architecture/civic-plan.js');
  const proto=PerspectiveCamera.prototype,update=proto.updateMatrixWorld;
  let eye;
  proto.updateMatrixWorld=function(...args){
    const result=update.apply(this,args);
    if(this.near===.08)eye=this;
    return result;
  };
  window.plateGaps=()=>[civicNameplate,civicHallPlate].map(([dx,y,dz,width,height])=>{
    const screen=document.querySelector('#world').getBoundingClientRect();
    const map=document.querySelector('#nearby-map').getBoundingClientRect();
    const top=[],left=[];
    for(const i of [-1,1])for(const j of [-1,1]){
      const [x,z]=civic.world(civic.hall[0]+dx+i*width/2,civic.origin[1]+dz);
      const pt=new Vector3(x,y+j*height/2,z).project(eye);
      top.push(screen.top+(1-pt.y)*screen.height/2);
      left.push(screen.left+(1+pt.x)*screen.width/2);
    }
    return Math.max(map.left-Math.max(...left),Math.min(...left)-map.right,
                    map.top-Math.max(...top),Math.min(...top)-map.bottom);
  });
  window.staleCaptions=[];
  const place=document.querySelector('#location'),map=document.querySelector('#nearby-map');
  new MutationObserver(()=>{
    const label=place.innerText.trim();
    if(['警察局','消防局'].includes(label)&&!map.hidden&&!map.innerText.includes(label))
      staleCaptions.push([label,map.innerText]);
  }).observe(place,{childList:true,characterData:true,subtree:true});
}"""


def check(v):
    p = v.page
    p.set_default_timeout(90000)
    v.weight("plaza")
    start(p)
    enter(p, "police-station", "civic")

    door_x = pose(p)['x']
    p.evaluate(WATCH)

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
        assert p.locator("#nearby-map span").is_visible()
        assert p.locator("#nearby-map").evaluate(
            "b=>b.scrollWidth<=b.clientWidth+1&&b.scrollHeight<=b.clientHeight+1"
        )
        if fire:
            assert not any("警察局" in s for s in item["actions"])
            assert p.locator("#city-place-action").is_visible()
            assert "消防局入口" in p.locator("#city-place-action").inner_text()
        else:
            assert p.locator("#building-visit").is_visible()
            assert "警察局取號" in p.locator("#building-visit").inner_text()

    def step(reverse=False):
        if v.touch:
            key = "down" if reverse else "up"
            press(p, '.pad [data-key="' + key + '"]')
        else:
            p.locator("#world").focus()
            p.keyboard.press("s" if reverse else "w")
        settle(p)

    def step_to(axis, target):
        # A tap can span more than one frame under software rendering.
        # Finish on the intended side of the hydrant without teleporting.
        distance = target - pose(p)[axis]
        # Police entrance moved west in the street passage revision.
        # Each phone tap may move only 0.39 m on a busy renderer.
        for _ in range(max(12, int(abs(distance) / .30) + 3)):
            remaining = target - pose(p)[axis]
            if abs(remaining) <= .23 or remaining * distance <= 0:
                assert abs(remaining) < .45
                return
            step(reverse=axis == "z" and distance > 0)
        raise AssertionError(("blocked", axis, target, pose(p)))

    def sidestep(right):
        goal = -35.105 if right else door_x
        if v.touch:
            look(p, -pi / 2 if right else pi / 2)
            step_to("x", goal)
            look(p, 0, -.13)
        else:
            p.locator("#world").focus()
            key = "d" if right else "a"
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
    step_to("z", 40.39)
    look(p, 0, -.1)
    check_stop("arch", False)
    gaps = v.data["archGaps"] = p.evaluate("plateGaps()")
    print("arch and hall clearance", gaps, flush=True)
    assert min(gaps) >= 0
    sidestep(True)
    assert 39.8 < pose(p)["z"] < 41.2
    check_stop("far", True)
    v.weight("lookout")
    step_to("z", 38.99)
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
    step_to("z", 38.04)
    look(p, 0, -.45)
    assert pose(p)["z"] < 38.52
    check_stop("close", True)
    # Clear the hydrant on the street side of the police arch.
    step_to("z", 39.55)
    look(p, 0, -.16)
    check_stop("back", True)
    v.weight("reading")
    sidestep(False)
    check_stop("return", False)
    look(p, -pi / 2, -.1)
    check_stop("face-garage", False)
    v.weight("police-return")
    stale = v.data["staleCaptions"] = p.evaluate("staleCaptions")
    assert not stale, stale
    press(p, "#plaza")
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
    capture(v, "plaza")
    v.weight("home")
    v.peak()
    assert p.evaluate("performance.getEntriesByType('navigation').length===1&&!assets.overlap")


if __name__ == "__main__":
    test_visit(check)
