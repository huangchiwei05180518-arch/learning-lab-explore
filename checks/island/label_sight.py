"""Compare a sight line and a bearing with a shared, real approach and axes."""
from math import atan2,hypot
from street_bearings import AIM,toggle
from label_space import PROBE,collect,at,go,HUD,view,act,press,pose,settle,look,test_visit,USE

def run(v):
 p=v.page;g=p.locator
 v.weight('plaza')
 p.evaluate(PROBE)
 def sample(tag,goal=None):
  settle(p)
  q=pose(p)
  r=p.evaluate(HUD)
  r.update(tag=tag,pose=q,goal=goal,where=g('#location').inner_text())
  v.data['steps'].append(r)
  p.screenshot(path=v.dest/(tag+'.jpg'),quality=81,scale='css')
  topics=[(a['id'],a['text'],a['bearing'],a['opacity'])for a in r['labels']]
  print(v.w,tag,r['where'],topics,r['gaps'],flush=True)
  assert not r['gaps'],r
  return r
 for src,targets in [('island-sports','hospital school'),('shuttle-shops','market police-station'),('island-station','aviation-terminal'),('observatory','rocket'),('ecosystem-coast','passenger-pier')]:
  p.evaluate('s=>window.sampleLeg=s',src)
  go(p,src);view(p);at(p)
  orig=pose(p);v.weight(src)
  if src=='ecosystem-coast':sample('coast')
  for key in targets.split():
   x,z,y=AIM[key];dx=orig['x']-x;dz=orig['z']-z
   label='spaceport' if key=='rocket' else key
   look(p,atan2(dx,dz),atan2(y-orig['elevation']-1.67,hypot(dx,dz)))
   q=sample(key,label)
   assert (q['pose']['x'],q['pose']['z'])==(orig['x'],orig['z'])
   tags=[a for a in q['labels']if a['id']==label]
   assert len(tags)==1,(key,tags)
   if key=='school':assert tags[0]['obstructed'] and tags[0]['bearing'] and not tags[0]['text'] and float(tags[0]['opacity'])<=.58
   if key=='hospital':assert not tags[0]['obstructed'] and float(tags[0]['opacity'])>=.95
   if key=='school':
    toggle(v);off=sample('hidden');assert not g('.sky-tag:visible').count()
    toggle(v);assert sample('shown')['pose']==off['pose']
 p.evaluate('window.sampleLeg="rack"')
 go(p,'clothing-shop');at(p);view(p);sample('door')
 v.weight('clothing-shop')
 act(p,'f');g(USE).filter(has_text='棉布襯衫').wait_for(timeout=98000)
 at(p);sample('rack');assert not g('.sky-tag:visible').count()
 look(p,3.14,0);sample('turn');assert not g('.sky-tag:visible').count()
 press(p,'#return-to-entry')
 g(USE).filter(has_text='改往市場').wait_for(timeout=95000)
 at(p);sample('back')
 press(p,'#plaza');at(p);sample('home')
 v.weight('return')
 v.peak()
 v.data['frames']=collect(p)
if __name__=='__main__':test_visit(run)
