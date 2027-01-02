"""Print the same isolated document, catch overflow and verify all field links."""
from pathlib import Path
import json,shutil,sys
from playwright.sync_api import sync_playwright
import fitz

def export(d):
    with sync_playwright()as pw,pw.chromium.launch(executable_path=shutil.which('chromium')) as browser:
        p=browser.new_page(offline=True)
        p.emulate_media(media='print')
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_content((d/'island-learning.html').read_text())
        p.evaluate('document.fonts.ready')
        assert not errors,errors
        page=p.locator('.folio')
        assert page.count()==12
        gaps=page.evaluate_all("""rows=>rows.map(e=>{const rect=s=>e.querySelector(s).getBoundingClientRect();
          return [Math.round(rect('footer').top-rect('.paper-body').bottom),Math.round(rect('footer').bottom-e.getBoundingClientRect().bottom)]})""")
        print('space to footer, print limit',gaps)
        p.pdf(path=d/'fieldbook.pdf',prefer_css_page_size=True,print_background=True)
        assert all(a>=0 and b<=-20 for a,b in gaps),gaps
    plan=json.loads((d/'course.json').read_text())
    expected={plan['base']+v['href'] for v in plan['places'].values()}
    with fitz.open(d/'fieldbook.pdf')as doc:
        assert len(doc)==12
        actual={link.get('uri')for page in doc for link in page.get_links()}
        assert expected<=actual,expected-actual
        print(len(doc),'pages',len(expected),'place URLs checked')
if __name__=='__main__':
    export(Path(sys.argv[1]))
