"""Real approaches through the terminal and station, with the street camera still active."""
from moving_camera import motion,visit_receipt
from window_route import start,enter,next_stop,capture
from browser import exercise,settle
from campus import press

WATCH="""()=>{
    const el=document.querySelector('#street-load');
    const log=window.doorBanners=[];
    const read=()=>{
      const text=el.hidden?'':el.innerText;
      if(text!==log.at(-1)?.text)log.push({ms:performance.now(),text});
    };
    const monitor=new MutationObserver(read);
    monitor.observe(el,{attributes:true,childList:true,subtree:true});
    read();
}"""

def check(v):
    p=v.page
    v.weight('plaza')
    start(p)
    p.evaluate('islandMotion.watch()')
    p.evaluate(WATCH)
    wide=v.w==390 and not v.data['software']
    for zone,place,steps,uses in [
        ('air','aviation-terminal',4,{4:'airDesk'}),
        ('rail','island-station',8 if wide else 2,{1:'isleOffice',2:'isleTicket',4:'isleGate0'})
    ]:
        enter(p,place,zone)
        capture(v,zone)
        items=v.weight(zone)
        assert not any(any(name in item['url'] for name in
            ('air-interior.js','air-fittings.js','cloud-garden.js','rail-hall.js')) for item in items)
        for i in range(1,steps+1):
            tag=zone+'-'+str(i)
            motion(v,tag,lambda:next_stop(p,place,i,timeout=130000))
            current=capture(v,tag)
            if zone=='air' and i==2:
                assert not p.evaluate("crossings.some(m=>m.id==='air/inside')")
            if i in uses:
                assert uses[i]==current['control']
                exercise(p,uses[i])
                settle(p)
                v.shot(tag+'-use')
            if i==(4 if zone=='air' else 2):
                v.weight(zone+'-inside')
                pair=v.data['traffic'][-2:]
                assert sum(t['encoded'] for t in pair)<96*1024
                assert sum(t['decoded'] for t in pair)<320*1024
        if zone=='rail' and wide:
            v.weight('platform-return')
    press(p,'#plaza')
    p.wait_for_function("document.querySelector('#location').innerText==='中央廣場'")
    assert not capture(v,'home')['near']
    v.weight('home')
    v.data['banners']=p.evaluate('doorBanners')
    v.peak()
    events=p.evaluate('crossings.filter(x=>x.id.endsWith("/inside"))')
    for zone,n in [('air',1),('rail',2 if wide else 1)]:
        sequence=[e for e in events if e['id']==zone+'/inside' and e['phase'] in
                  ['interior-request','interior-ready','interior-release']]
        assert [e['phase'] for e in sequence]==['interior-request','interior-ready','interior-release']*n,sequence
        for index in range(n):
            req,ready,release=sequence[3*index:3*index+3]
            assert req['ms']<ready['ms']<release['ms']
            print(zone,'requested, ready, left',*[round(e['z'],3) for e in [req,ready,release]],flush=True)
        # External acceptance points for this placement. The node ownership
        # check uses local coordinates, including the rear platform entry.
        if zone=='air':assert sequence[0]['z']<63.37
        else:
            assert sequence[0]['z']>46.8+3.62
            if wide:assert sequence[3]['z']<46.8-2.6
    assert not p.evaluate('assets.overlap || assets.maps')
    assert p.evaluate('performance.getEntriesByType("navigation").length')==1

if __name__=='__main__':visit_receipt.test_visit(check)
