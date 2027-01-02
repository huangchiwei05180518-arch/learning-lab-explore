"""Capture the actual island canvas without names. A separate page from all acceptance walks."""
import argparse
import json
from pathlib import Path
import shutil
import sys

ap = argparse.ArgumentParser(description=__doc__)
ap.add_argument('--tree',type=Path,default=Path(__file__).resolve().parents[3])
ap.add_argument('--out',type=Path,required=True)
ap.add_argument('--areas',nargs='+',default=['clinic','school','library','air','port'])
ap.add_argument('--width',nargs='+',type=int,default=[1280])
ap.add_argument('--entry-only',action='store_true')
ap.add_argument('--no-folio',action='store_true',help='Extra recognition check without the open-book edge of the canopy')
ap.add_argument('--no-aircraft',action='store_true',help='Also omit the freestanding apron plane and display cabin in the entry picture')
ap.add_argument('--no-ferry',action='store_true',help='Also remove the moored ferry in a separate entry picture')
ap.add_argument('--bare-pier',action='store_true',help='Remove the physical sign housings above the route in both versions')
opt = ap.parse_args()
if opt.bare_pier and opt.areas!=['port']:
    ap.error('--bare-pier requires --areas port')
if opt.no_ferry:
    opt.bare_pier=True
if opt.no_ferry and (opt.areas!=['port'] or not opt.entry_only):
    ap.error('--no-ferry requires --areas port --entry-only')
if opt.no_aircraft and (opt.areas!=['air'] or not opt.entry_only):
    ap.error('--no-aircraft requires --areas air --entry-only')
if opt.no_folio and opt.areas!=['library']:
    ap.error('--no-folio requires --areas library')
sys.path.insert(0,str(opt.tree.resolve()/'checks/island'))
from browser import TOURS, tour_length, tour_order, STREETS, new_page, settle, pose, server, sync_playwright
from campus import press
from window_route import enter,next_stop

# Suppress text painted on the remaining non-sign canvases (e.g. outdoor shelves).
NO_TYPE = """{
  window.maskedText=0;
  for(const key of ['fillText','strokeText']){
    CanvasRenderingContext2D.prototype[key]=function(){window.maskedText++};
  }
}"""
# Hide sign meshes without assigning a camera or retouching the screenshot.
# The library also needs the geometry-only lettering mask below.
MASK = """async()=>{
  const {Mesh}=await import('three'), original=Mesh.prototype.updateMatrixWorld;
  const masked=new WeakSet();
  window.maskedCount=0;
  Mesh.prototype.updateMatrixWorld=function(...args){
    if(this.userData.architecture==='signs'){
      this.layers.set(30);
      if(!masked.has(this)){masked.add(this);maskedCount++}
    }
    return original.apply(this,args);
  }
}"""
VIEWS={'clinic':[0,1,2,6],'school':[0,1,2,3],'library':[0,1,2,4],
       'air':[0,2,3,4,7,10],'port':[0,1,2,5,8]}

class QuietNook:
    """For this screenshot tab only, omit glyphs drawn as individual triangles."""
    def __init__(self,b):
        self.browser=b
        self.filters=0
        self.folio_removed=False
    def new_page(self,**options):
        page=self.browser.new_page(**options)
        def hide_nook(route):
            # Campus reading uses its own bitmap board faces and a floor
            # inscription, independent of the display layer and canvas text.
            src=(opt.tree/'city/campus-reading.js').read_text()
            for key in ('board(b,surface,sign,id,','surface(plaque,lettering,true,centre);','surface(ticket,lettering,true);'):
                assert src.count(key)==1
                src=src.replace(key,'board(b,()=>{},sign,id,' if key.startswith('board') else '')
            self.filters+=1
            route.fulfill(content_type='application/javascript',body=src)
        page.route('**/city/campus-reading.js*',hide_nook)
        if opt.no_folio:
            def without_folio(route):
                src=(opt.tree/'city/architecture/civic-landmarks/library.js').read_text()
                assert src.count('  folio(s);')==1
                self.folio_removed=True
                route.fulfill(content_type='application/javascript',body=src.replace('  folio(s);',''))
            page.route('**/city/architecture/civic-landmarks/library.js*',without_folio)
        return page

class QuietHall:
    """The terminal has two raised icon panels made of solid geometry."""
    def __init__(self,b):
        self.browser=b
        self.panels=False
        self.no_plane=False
    def new_page(self,**options):
        p=self.browser.new_page(**options)
        def hide_panels(route):
            src=(opt.tree/'city/architecture/air-interior.js').read_text()
            panel='s.group((l+r)/2,3.462,68.878,pi,()=>{'
            assert src.count(panel)==1
            self.panels=True
            route.fulfill(content_type='application/javascript',body=src.replace(panel,panel+'return;'))
        p.route('**/city/architecture/air-interior.js*',hide_panels)
        if opt.no_aircraft:
            def without_displays(route):
                src=(opt.tree/'city/architecture/terminal.js').read_text()
                for key,value in [('[concourse,cabin]','[concourse]'),('list.push(displayAircraft().root);','')]:
                    assert src.count(key)==1
                    src=src.replace(key,value)
                self.no_plane=True
                route.fulfill(content_type='application/javascript',body=src)
            p.route('**/city/architecture/terminal.js*',without_displays)
        return p

class QuietPier:
    """In this tab alone mask blank boards, optionally the moored ship and its two lines."""
    def __init__(self,b):
        self.browser=b
        self.removed=False
        self.boards=False
    def new_page(self,**options):
        page=self.browser.new_page(**options)
        def without_ferry(route):
            src=(opt.tree/'city/architecture/harbour.js').read_text()
            key='list.push(passengerFerry().root);'
            assert src.count(key)==1
            self.removed=True
            route.fulfill(content_type='application/javascript',body=src.replace(key,''))
        def without_boards(route):
            src=(opt.tree/'city/architecture/pier-deck.js').read_text()
            # Mask the hanging boards and hangers as well as the letters.
            # Keep the public signs, fixture actions and route intact in play.
            a=src.index('  for(const [x,yaw,name]')
            b=src.index('\n}',a)
            src=src[:a]+src[b:]
            if opt.no_ferry:
                for line in ('tube(0xceab73,[u,1.589+seaLevel,w],bend,.027);',
                             'tube(0xceab73,bend,[x,.622,v],.027);'):
                    assert src.count(line)==1
                    src=src.replace(line,'')
            self.boards=True
            route.fulfill(content_type='application/javascript',body=src)
        if opt.no_ferry:
            page.route('**/city/architecture/harbour.js*',without_ferry)
        page.route('**/city/architecture/pier-deck.js*',without_boards)
        return page

def pictures(b,url,w,area):
    dest = opt.out/area/str(w)
    dest.mkdir(exist_ok=True,parents=True)
    errors=[]
    if area=='library':b=QuietNook(b)
    if area=='air':b=QuietHall(b)
    if opt.bare_pier:b=QuietPier(b)
    p=new_page(b,url,w,errors,2 if w<600 else 1,NO_TYPE,height={1280:900,320:568,390:844}[w])
    p.set_default_timeout(125000)
    press(p,'.island-tools [data-display]')
    p.locator('input[name=shape]').check()
    press(p,'.island-display button')
    press(p,'#scene-fullscreen')
    p.locator('#scene-fullscreen[aria-pressed=true]').wait_for()
    p.evaluate(MASK)
    enter(p,STREETS[area],area)
    p.wait_for_function("!document.querySelector('#viewer[data-glide]')")
    rows=[]
    order=[0]
    if not opt.entry_only:
        place=STREETS[area]
        if area in ('clinic','port'):
            order.extend(tour_order(place,tour_length(place,TOURS[place][1])))
        else:
            order.extend(range(1,max(VIEWS[area])+1))
    for n in order:
        if n:
            next_stop(p,STREETS[area],n,timeout=135000)
        if n not in VIEWS[area]:
            continue
        p.locator('#street-load').wait_for(state='hidden')
        settle(p)
        info = p.evaluate("""async()=>({
          hidden:(await import('./city/display.js')).hideStreetSigns,
          signMeshes:maskedCount,textCalls:maskedText
        })""")
        assert info['hidden'] and info['signMeshes'] and info['textCalls'], info
        if area=='library':
            assert b.filters>0
            info['nookBoardsMasked']=True
            assert b.folio_removed==opt.no_folio
            info['folioRemoved']=b.folio_removed
        if area=='air':
            if n>=3:assert b.panels
            assert b.no_plane==opt.no_aircraft
            info.update(airPanelsFiltered=b.panels,noAircraftDisplays=b.no_plane)
        if opt.bare_pier:
            assert b.boards
            info.update(boardsRemoved=True,mooringLinesRemoved=opt.no_ferry)
        if opt.no_ferry:
            assert b.removed
            info['ferryRemoved']=True
        # visibility keeps the public fullscreen dimensions unchanged.
        style=p.add_style_tag(content='body *{visibility:hidden!important} #world{visibility:visible!important;outline:none!important}')
        settle(p)
        box=p.locator('#world').bounding_box()
        name=f'view-{n:02}.png'
        p.screenshot(path=dest/name,clip=box,scale='css')
        style.evaluate('s=>s.remove()')
        rows.append(dict(path=name,pose=pose(p),width=w,**info))
        print(w,area,n,info,flush=True)
    assert not errors,errors
    (dest/('entry.json' if opt.entry_only else 'views.json')).write_text(json.dumps(rows,indent=2))
    p.context.close()

with server() as url,sync_playwright() as pw,pw.chromium.launch(executable_path=shutil.which('chromium'),
        args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']) as browser:
    for w in opt.width:
        for area in opt.areas:
            pictures(browser,url,w,area)
