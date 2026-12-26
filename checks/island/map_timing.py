"""Only measure the cadence of the presented camera. Do not read the GPU, record or take motion photos."""
from visit_receipt import test_visit
from campus import press
from browser import settle
import os

def check(v):
    p=v.page;g=p.locator
    v.weight('plaza')
    if os.environ.get('FULL','1')=='1':
        press(p,'#scene-fullscreen')
        g('#scene-fullscreen[aria-pressed=true]').wait_for()
    else:
        g('#viewer').scroll_into_view_if_needed()
    settle(p)
    p.evaluate("""async()=>{
      const {PerspectiveCamera}=await import('three');
      const proto=PerspectiveCamera.prototype;
      const update=proto.updateMatrixWorld;
      const eye=window.motionLog=[];
      const canvas=document.querySelector('#world');
      proto.updateMatrixWorld=function(force){
        const result=update.apply(this,arguments);
        if(this.near===.08){
           const {x,y,z}=this.position;
           const r=eye.at(-1);
           if(!r||x!==r.x||y!==r.y||z!==r.z)eye.push({ms:performance.now(),x,y,z,px:[canvas.width,canvas.height]});
        }
        return result;
      }
    }""")
    def resting():
        # On the default display setting a stopped camera must regain
        # its original resolution. Use the viewer, not the screen height.
        p.wait_for_function("""()=>{
            const el=document.getElementById('viewer'),c=document.getElementById('world');
            const k=Math.min(devicePixelRatio,1.65);
            return c.width===Math.floor(el.clientWidth*k)&&c.height===Math.floor(el.clientHeight*k);
        }""",timeout=12000)
        return g('#world').evaluate('c=>[c.width,c.height]')
    v.data['resting']=resting()
    def snap(tag,selector):
        p.evaluate('motionLog.length=0')
        press(p,selector)
        g('#viewer[data-glide]').wait_for()
        p.wait_for_function("!document.querySelector('#viewer[data-glide]')",timeout=66000)
        settle(p)
        pixels=resting()
        a=p.evaluate("motionLog")
        assert len(a)>=10
        if tag=='back':assert pixels==v.data['resting']
        ms=a[-1]['ms']-a[0]['ms']
        speed=round(1000*(len(a)-1)/ms,1)
        v.data['steps'].append(dict(at=tag,samples=a,ms=round(ms),hz=speed,resting=pixels))
        print(v.w,tag,round(ms),speed,len(a),sorted(set(tuple(r['px'])for r in a)),flush=True)
    if os.environ.get('WAY','port')=='port':
        for key,area in [('police-station','civic'),('passenger-pier','port')]:
            press(p,'#city-map-toggle')
            g('#city-map').wait_for()
            snap(area,'#city-map-content [data-place-id="'+key+'"]')
            v.weight(area)
    else:
        snap('go','.sports-pin');v.weight('gym')
    snap('back','#plaza');v.weight('home')
    assert not p.evaluate('assets.overlap')
    v.peak()

if __name__=='__main__':test_visit(check)
