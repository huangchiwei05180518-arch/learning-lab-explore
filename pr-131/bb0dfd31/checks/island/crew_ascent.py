"""Verify the actual pilot display, flight continuity and passenger controls.

Run locally or supply the deployed --url ending in knowledge-city.html.
Uses Chromium keyboard/touch contexts, not physical handset measurements.
"""
from contextlib import nullcontext
from pathlib import Path
import argparse
import base64
import io
import shutil

from PIL import Image
from browser import new_page, server, settle, sync_playwright
from campus import press, save, view
import flight
import station_deck

# Observe actual text painted into the flight display, not just the HUD
# or the controller's inputs. Don't retain the canvas or its backing store.
READINGS = """{
  const proto = CanvasRenderingContext2D.prototype;
  const fill = proto.fillText, mark = performance.mark.bind(performance);
  const lines={};
  window.crewSamples=[];
  let priorLabel;
  proto.fillText=function(value,x,y,...rest){
    if(this.canvas.width===640&&this.canvas.height===192)lines[[x,y]]=value;
    return fill.call(this,value,x,y,...rest);
  };
  performance.mark=(name,options)=>{
    const m=mark(name,options);
    if(name==='island:flight'){
      const d=m.detail;
      // Sample the first visible display for each stage. The flight's
      // existing telemetry separately covers monotonic time and height.
      if(d.cockpit===1&&!d.back&&d.label!==priorLabel){
        priorLabel=d.label;
        const {t,h,climb,label,altitude,headYaw,headPitch,speed,stars,skip}=d;
        const rate=document.querySelector('.mission-rate').textContent;
        const good=lines['21,42']===label&&lines['20,159']===altitude&&
          lines['336,159']===climb.toFixed(3)&&rate.includes(lines['336,159']);
        crewSamples.push({t,h,climb,label,headYaw,headPitch,speed,stars,skip,good});
      }
    }
    return m;
  };
}"""


def gaze(p, touch):
    if touch:
        box=p.locator('#mission').bounding_box()
        c=p.context.new_cdp_session(p)
        for event,n in [('touchStart',0),('touchMove',.5),('touchMove',1),('touchEnd',None)]:
            pts=[] if n is None else [dict(x=box['x']+box['width']*(.77-.57*n),
                                           y=box['y']+box['height']*(.47-.03*n))]
            c.send('Input.dispatchTouchEvent',dict(type=event,touchPoints=pts))
        c.detach()
    else:
        for _ in range(11):
            p.keyboard.press('ArrowRight')


def switches(p):
    cast=p.context.new_cdp_session(p)
    frames=[]
    def ack(packet):
        frames.append(packet['data'])
        cast.send('Page.screencastFrameAck',dict(sessionId=packet['sessionId']))
    cast.on('Page.screencastFrame',ack)
    try:
        cast.send('Page.startScreencast',dict(format='jpeg',quality=84,maxWidth=500,maxHeight=720))
        for target in [0,1]:
            press(p,'#flight-mode')
            p.wait_for_function('value=>flights.at(-1)[11]===value',arg=target)
            settle(p)
    finally:
        cast.send('Page.stopScreencast')
        cast.detach()
    scores=[]
    for frame in frames:
        im=Image.open(io.BytesIO(base64.b64decode(frame))).convert('RGB')
        w,h=im.size
        im=im.crop((round(.18*w),round(.28*h),round(.82*w),round(.68*h))).resize((48,32))
        scores.append(round(sum(max(im.getpixel((x,y)))>21 for x in range(48) for y in range(32))/(48*32),4))
    assert len(scores)>=2 and min(scores)>.05,scores
    return scores


def check(b,url,w,dest,continuous):
    errors=[]
    touch=w<600
    p=new_page(b,url+'?place=spaceport',w,errors,2 if w==390 else 1,flight.MONITOR+READINGS,
               height=844 if w==390 else 568 if touch else 900)
    events={}
    log=dict(url=p.url,source=p.locator('#island-version').get_attribute('href'),
             browser=b.version,viewport=p.viewport_size,emulatedTouch=touch,physicalDevice=None,
             continuous=continuous,errors=errors,events=events)
    def wait(expr):
        p.wait_for_function("()=>performance.getEntriesByName('island:flight').at(-1)?.detail."+expr,
                            timeout=250000)
    def shot(name):
        flight.shot(p,dest,name)
        f=flight.frame(p)
        assert not f.get('flat') and f['stars']==1839
        if continuous:assert f['speed']==1 and not f['skip']
        events[name]={k:f[k] for k in ['label','t','h','altitude','climb','cockpit','headPitch',
                                         'headYaw','zoom','eye','epoch','paused','speed']}
    try:
        flight.ready(p,'spaceport')
        view(p)
        press(p,'#building-use')
        # The switch is already reachable during the elevator ride.
        p.locator('#mission[data-state=board] #flight-mode').wait_for()
        if continuous:press(p,'#flight-mode')
        flight.at(p,'ready')
        if not continuous:press(p,'#flight-mode')
        wait('cockpit===1')
        shot('seated')
        press(p,'#flight-reset')
        wait('zoom===1')
        shot('panel')
        assert events['panel']['headPitch']<-.35
        press(p,'#flight-reset')
        wait('zoom===0')
        gaze(p,touch)
        wait('headYaw<-.73')
        shot('side')
        press(p,'#flight-reset')
        wait('headYaw>-.002')
        press(p,'#flight-go')
        flight.at(p,'countdown')
        shot('countdown')
        if continuous:
            for t,label in [(2,'launch'),(5.7,'island'),(11,'clouds'),(17,'atmosphere'),
                            (28,'karman'),(36,'earth'),(47,'rendezvous')]:
                wait('t>='+str(t))
                shot(label)
            flight.at(p,'orbit')
        else:
            flight.at(p,'ascent')
            press(p,'#flight-go')
            wait('paused')
            shot('ascent')
            log['pausedSwitchLightFractions']=switches(p)
            assert flight.frame(p)['t']==events['ascent']['t']
            press(p,'#flight-go')
            wait('t>=4')
            log['runningSwitchLightFractions']=switches(p)
            assert flight.frame(p)['t']>4
            flight.jump(p,28)
            shot('karman')
            press(p,'#flight-speed')
            wait('speed===2')
            assert events['karman']['climb']==flight.frame(p)['climb']
            for width,height in [(320,568),(568,320),(844,390),(w,p.viewport_size['height'])]:
                p.set_viewport_size(dict(width=width,height=height))
                shot(f'rotate-{width}x{height}')
            flight.jump(p,50)
        shot('orbit')
        assert events['orbit']['climb']==0 and events['orbit']['h']==400
        press(p,'#flight-go')
        wait('t>=53')
        shot('approach')
        flight.at(p,'docked')
        shot('docked')
        assert flight.frame(p)['cockpit']==1
        press(p,'#flight-station')
        p.locator(station_deck.DECK).wait_for()
        station_deck.check_controls(p)
        press(p,station_deck.EXIT)
        flight.at(p,'docked')
        shot('restored')
        for k in ('t','h','climb','eye','cockpit','epoch'):
            assert events['restored'][k]==events['docked'][k],k
        press(p,'#flight-go')
        flight.at(p,'window')
        shot('cupola')
        samples=log['instrumentReadings']=p.evaluate('crewSamples')
        assert samples and all(row['good'] and row['stars']==1839 for row in samples)
        if continuous:
            trace=[r for r in samples if 0<=r['t']<=57]
            assert {'穿過雲層','越過卡門線','已停靠'}<={r['label'] for r in trace}
            assert trace[0]['t']<=.25 and trace[-1]['t']==57
            assert all(b['t']>a['t'] and b['h']>=a['h'] for a,b in zip(trace,trace[1:]))
            assert p.evaluate("""()=>flights.every((b,i)=>{
               const a=flights[i-1];
               return !a||a[1]<0||b[1]>57||(b[1]>=a[1]&&b[1]-a[1]<=.25001&&b[2]>=a[2]);
            })""")
            assert all(row['speed']==1 and not row['skip'] for row in samples)
            log['ascentToDockSamples']=len(trace)
        press(p,'#flight-back')
        flight.at(p,'landed')
        flight.return_to_pad(p)
        save(p,dest,'island-return')
        assert not errors,errors
        log['status']='PASS'
        print('PASS',w,'continuous' if continuous else 'switching',len(samples),'matched display samples')
    except Exception:
        print('FAIL',errors,flight.frame(p))
        save(p,dest,'cockpit-error')
        log['status']='FAIL'
        raise
    finally:
        flight.record(dest/f'{w}-cockpit.json',log)
        p.context.close()


if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--url')
    ap.add_argument('--out',type=Path,required=True)
    ap.add_argument('--width',type=int,default=390)
    ap.add_argument('--continuous',action='store_true')
    args=ap.parse_args()
    with (nullcontext(args.url) if args.url else server()) as site,sync_playwright() as pw:
        with pw.chromium.launch(executable_path=shutil.which('chromium'),
             args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']) as browser:
            check(browser,site,args.width,args.out,args.continuous)
