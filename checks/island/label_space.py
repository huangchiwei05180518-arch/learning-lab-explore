"""Visible clearance of a sign, the map and controls. Ordinary walks, no pose writes."""
from browser import GUIDE,USE,act,pose,settle,visible_controls
from field_walk import at,go
from line2.foot import look
from campus import press,view
from visit_receipt import test_visit
from frame_samples import PROBE,collect
from sign_reading import WATCH
WATCH_PLATES=WATCH.replace('civic,fire,mall','civic,fire,mall,marketSite,stationSite').replace('const plates={',"""
  const [l,r,n,f]=marketSite.baskets;
  const basket=(y,z,width,height)=>[marketSite,(l+r)/2+z,y+.015,(n+f)/2,width,height,true];
  const plates={
    ticket:[stationSite,...stationSite.serviceSigns[0]],
    wait:[stationSite,...stationSite.serviceSigns[1]],
    station:[stationSite,0,3.992,4.303,6.34,6.34/(1.54+.69*5)],
    stand:basket(1.734,-.118,1.255,.324),
    lower:basket(.562,.206,1.096,.268),
""").replace('width,height]=plates','width,height,side]=plates').replace('site.world(x+i*width/2,z)','site.world(x+(side?0:i*width/2),z+(side?i*width/2:0))')
HUD="""()=>{
 const frame=document.querySelector('#world').getBoundingClientRect();
 const rect=n=>{
   const {left:L,top:T,right:R,bottom:B}=n.getBoundingClientRect()
   return [L-frame.left,T-frame.top,R-frame.left,B-frame.top].map(t=>Math.round(t*100)/100);
 };
 const visible=n=>n.offsetWidth&&n.offsetHeight&&getComputedStyle(n).visibility!=='hidden';
 const pack=n=>({id:n.id||n.dataset.id||n.className,text:n.innerText?.trim(),rect:rect(n),
   opacity:getComputedStyle(n).opacity,bearing:n.dataset.bearing,obstructed:n.hasAttribute("data-obstructed")});
 const hud=[...document.querySelectorAll('#viewer button:not(.pin,.city-world-pin,#bia-machine-pin),.location,.lesson-trail,#island-fps')].filter(visible);
 const labels=[...document.querySelectorAll('.sky-tag,.trail-pin,#markers .pin,#city-observation-pins button,#bia-machine-pin')].filter(visible);
 const gaps=[],bounds=rect(document.getElementById('world'));
 let rest=[...hud,...labels];
 for(const label of labels){
   const [x,y,u,v]=rect(label);
   const edge=Math.min(x,y,bounds[2]-u,bounds[3]-v);
   if(edge<5)gaps.push([pack(label).id,"edge",edge]);
   rest=rest.filter(n=>n!==label);
   for(const el of rest){
      if(el.contains(label)||label.contains(el))continue;
      const [a,b,c,d]=rect(el),gap=Math.max(x-c,a-u,y-d,b-v);
      if(gap<3)gaps.push([pack(label).id,pack(el).id,gap]);
   }
 }
 return {hud:hud.map(pack),labels:labels.map(pack),bounds,gaps};
}"""

def run(v):
 p=v.page;g=p.locator
 v.weight('plaza')
 p.evaluate(WATCH_PLATES);p.evaluate(PROBE)
 def shot(tag,*keys):
  settle(p)
  visible_controls(p)
  row=p.evaluate(HUD)
  plates={k:p.evaluate('k=>readDiagram(k)',k)for k in keys}
  q=pose(p)
  row.update(tag=tag,pose=q,plates=plates)
  v.data['steps'].append(row)
  p.screenshot(path=v.dest/(tag+'.jpg'),quality=85,scale='css')
  print(v.w,tag,{k:[round(n['buttonGap'],1),round(n['frameGap'],1)]for k,n in plates.items()},row['gaps'],flush=True)
  assert not row['gaps'],row['gaps']
  for name,m in plates.items():
   if tag=='tilt' and v.w>=700 and m['box'][3]<=0:continue
   assert min(m['buttonGap'],m['frameGap'])>=3,(tag,name,m)
  return q
 def arrive(place):
  go(p,place);view(p);at(p)
  v.weight(place)
 def home():
  press(p,'#plaza');at(p)
  assert g('#location').inner_text()=='中央廣場'
 shot('plaza')
 arrive('market')
 shot('market')
 act(p,'f');g(USE+'[data-equipment=basket]').wait_for(timeout=92000)
 at(p);before=shot('rack','lower','stand')
 act(p,'e')
 g(USE).filter(has_text='歸還購物籃').wait_for()
 assert shot('held','lower','stand')==before
 act(p,'e')
 g(USE).filter(has_text='取出購物籃').wait_for()
 assert shot('put','lower','stand')==before
 press(p,'#return-to-entry');at(p);shot('market-out')
 v.weight('market-return')
 home()
 arrive('island-station')
 start=shot('station','station','ticket','wait')
 act(p,'e')
 assert g(USE).inner_text()=='改回站內'
 act(p,'f')
 p.wait_for_function("document.querySelector('#building-visit').innerText==='停下來'")
 if not v.touch:p.wait_for_function("document.querySelector('#walk-progress').value>1")
 if v.touch:
  b=g(GUIDE).bounding_box()
  p.touchscreen.tap(b['x']+b['width']/2,b['y']+b['height']/2)
 else:p.keyboard.press('f')
 p.wait_for_function("document.querySelector('#building-visit').innerText==='往接駁站'")
 fore=shot('paused','station','ticket','wait')
 assert g(USE).inner_text()=='改回站內'
 act(p,'e')
 assert shot('again','station','ticket','wait')==fore
 assert g(GUIDE).inner_text()=='進站找服務臺'
 press(p,'#nearby-map')
 g('#nearby-map[aria-expanded=true]').wait_for()
 assert shot('map')==fore
 press(p,'#nearby-map')
 assert shot('closed','station','ticket','wait')==fore
 v.weight('station-read')
 home()
 arrive('clothing-shop')
 shot('shop','shirt')
 look(p,0,-.46)
 shot('tilt','shirt')
 look(p,0,-.036)
 act(p,'f');g(USE).filter(has_text='棉布襯衫').wait_for(timeout=98000)
 at(p);shot('shirt')
 act(p,'f');g(USE).filter(has_text='車縫布料').wait_for(timeout=89000)
 at(p);shot('machine')
 press(p,'#return-to-entry')
 g(USE).filter(has_text='改往市場').wait_for(timeout=95000)
 at(p);assert abs(shot('back','shirt')['z']-42.034)<.01
 v.weight('clothing-return')
 home();shot('home')
 v.weight('home');v.peak()
 v.data['frames']=collect(p)
if __name__=='__main__':test_visit(run)
