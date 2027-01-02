"""Local no-3D test. Block the 3D walking module before opening the real search target."""
from browser import settle
from campus import press
from twinkle_walk import ready,shot,SEAL,stamp
from visit_receipt import test_visit

def run(v):
    p=v.page;g=p.locator
    assert p.url.startswith('http://127.0.0.1:')
    failed=[]
    def deny(route):
        failed.append(route.request.url);route.abort()
    p.route('**/walk.min.js*',deny)
    p.goto(p.url+'?place=observatory&goal=sky-twinkle',wait_until='domcontentloaded')
    ready(p)
    assert g('#world').is_hidden() and '觀月台' in g('#location').inner_text()
    assert not stamp(p) and len(failed)==1
    shot(v,'flat')
    press(p,'#tw-save')
    press(p,'#tw-times button[data-ms="100"]')
    press(p,'#tw-save')
    assert stamp(p)==[SEAL]
    shot(v,'flat-result')
    press(p,'#close-exhibit');settle(p)
    v.shot('flat-return')
    assert g('#world').is_hidden() and '觀月台' in g('#location').inner_text()
    errors=v.data['errors']
    v.data['injected']=dict(blocked=failed,console=list(errors))
    assert all('net::ERR_FAILED' in e for e in errors),errors
    errors.clear()


if __name__=='__main__':test_visit(run)
