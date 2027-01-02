"""A4 worksheet, answer key, diagram cues and writing handoff from one export."""
from pathlib import Path
from urllib.parse import urljoin
from html import escape as e
import argparse, shutil, json, fitz
from playwright.sync_api import sync_playwright

style="""
@page{size:A4;margin:0}
*{box-sizing:border-box}
body{margin:0;font:15px/1.48 'Noto Sans CJK TC',sans-serif;color:#193d3b;print-color-adjust:exact}
article{width:210mm;height:296.5mm;padding:12mm 14mm;display:flex;flex-direction:column;break-after:page}
article:last-child{break-after:auto}
header,footer,.head,.pair,.line{display:flex;justify-content:space-between;align-items:center;gap:9px}
header,footer{font-size:13px;border-top:2px solid #125549;color:#31534b;padding-top:7px;flex:none}
header{border-width:5px;font-weight:700}
footer{margin-top:auto;border-width:1px}
main{flex:none}
h1,h2,h3,p{margin:0}
h1{margin:19px 0 5px;letter-spacing:1.5px;font-size:28px;line-height:1.28}
h2{font-size:17px;line-height:1.45}
p{margin-top:6px}
section{border-top:1px solid #adc5bc;padding:14px 0}
.lead{padding:0 0 16px;margin:0;line-height:1.55}
a{color:#13574e;text-decoration:underline;text-underline-offset:3px}
b{color:#994025}
i{color:#4d625b;font-size:13px;font-style:normal}
.head{margin-bottom:4px}
.head h2{flex:1}
.head a{font-size:13px}
.line{margin:9px 0 5px;min-height:35px;background:#ebf1e9;padding:7px 10px}
.hand .line{height:46px;margin:9px 0 11px}
.trace{height:30px;border-bottom:1px dotted #6d847b;color:#43655e}
.hand section{padding:18px 0}
.hand .trace{height:34px}
.key section{padding:17px 0}
.followup{color:#456159;border-top:1px dashed #99aea5;padding:13px 0 4px;margin-top:8px}
.limit{display:grid;grid-template-columns:1fr 1fr;gap:12px;color:#415e56;line-height:1.4;font-size:13px}
.limit div{padding:10px 12px;background:#f6f6ef}
.book section{padding:9px 0}
.book h2,.book .head a{font-size:15px}
.book p{font-size:14px;line-height:1.45;margin-top:2px}
.notes section{padding:12px 0 16px}
.notes .trace{margin-top:12px}
"""
def paper(directory):
    kit=json.loads((directory/'kit.json').read_text())
    groups={g['key']:g for g in kit['groups']}
    sheets=[]
    def link(url,name):
        return f'<a href="{e(urljoin(kit["base"],url))}">{e(name)} ↗</a>'
    def sheet(kind,category,title,lead,items):
        sheets.append((kind,category,title,lead,items))
    cases=kit['cases']
    for solutions in [False,True]:
        for start,title in [(0,'從電子落點到合格顆數'),(4,'星光與自由落體')]:
            blocks=[]
            for i,c in enumerate(cases[start:start+4],start+1):
                g=groups[c['group']]
                a,b=c['data']
                top=f'<div class="head"><b>{i:02}</b><h2>{e(c["question"])}</h2>{link(g["href"],g["name"])}</div>'
                top+=f'<p>只改{e(c["variable"])}。{e(c["kept"])}</p>'
                def fmt(r):
                    val=f'{r["value"]:.{c["digits"]}f}' if solutions else '________'
                    return f'{e(r["label"])}　{val} {e(c["unit"])}'
                top+=f'<div class="line"><span>先　{fmt(a)}</span>→<span>再　{fmt(b)}</span></div>'
                top+=f'<p>{e(c["why"])}</p>' if solutions else '<div class="trace">我注意到</div>'
                blocks.append('<section>'+top+'</section>')
            if solutions:
                limits=''.join(f'<div><b>{e(g["name"])}</b>　{e(g["scope"])}</div>'for g in list(groups.values())[start//2:start//2+2])
                blocks.append('<div class="limit">'+limits+'</div>')
                for g in list(groups.values())[start//2:start//2+2]:
                    blocks.append(f'<p><b>{e(g["name"])}</b>　{link(kit["siteRoot"]+g["model"],"模型")}　{e(g["label"])}</p>')
            else:
                blocks.append('<div class="followup"><b>回島上再試</b>　圈出一組準備重做。這次只改什麼？其他條件要怎麼保持相同？</div><div class="trace"></div>')
            lead='固定的一輪島上教具模擬。先把單位對齊，再看差距。實際重做落點時，請比較疏密的趨勢。' if solutions else '姓名　　　　　　日期　　　　　　先猜第二次會變大、變小或相同，再填實驗簿的兩次讀值。'
            sheet('key'if solutions else 'hand','教師核對'if solutions else '學生紀錄',title,lead,''.join(blocks))
    for start,end,title in [(0,8,'觀察的證據從哪裡來？'),(8,17,'從林線、水線走到海底'),
                            (17,len(kit['diagrams']),'軍事科技三站的圖解觀察題')]:
        items=[]
        for i,r in enumerate(kit['diagrams'][start:end],start+1):
            items.append(f"""<section><div class="head"><b>{i:02}</b><h2>{link(r['href'],r['name'])}</h2>{link(r['credits'],'原圖來源')}</div>
              <p><strong>{e(r['observe'])}</strong>　{e(r['check'])}</p></section>""")
        sheet('book','原圖解觀察題' if start==17 else '圖解觀察題草案',title,'先選一題，請同伴指出圖上的線索。篇名可開原圖解，右邊的連結可查作者、原始材料及授權。',''.join(items))
    notes=[]
    for i,r in enumerate(kit['voice'],1):
        state='已有登記'if r['track'] else '未登記'
        notes.append(f"""<section><div class="head"><b>{i:02}</b><h2>{e(r['floor'])}　{e(r['title'])}</h2>
           <i>{e(r['id'])}　·　原聲{state}</i></div>
           <p>看 {e(r['look'])}　／　{e(r['do'])}　／　{e(r['confirm'])}</p>
           <div class="trace">口白註記</div></section>""")
    notes.append('<p>'+link(kit['lab'],'走記憶迷宮')+'　　　'+link(kit['siteRoot']+'checks/island/voice-guide.md','點播交接')+'</p>')
    sheet('notes','物理實驗樓','把聲音留在設備旁','每段約 30 秒。依現場畫面寫一個提示，等學習者做完才核對結果。dot 核定講稿，起司提供原聲。',''.join(notes))
    html='<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><title>知識島嶼｜隨行實驗簿</title><style>'+style+'</style>'
    for i,(kind,tag,title,lead,items) in enumerate(sheets,1):
        html+=f"""<article class="{kind}"><header><span>知識島嶼　／　隨行實驗簿</span><b>{tag}</b></header>
          <main><h1>{title}</h1><p class="lead">{lead}</p>{items}</main>
          <footer><span>離線備課版　／　島上來源 {kit['source'][:9]}</span><span>{i:02}　／　{len(sheets):02}</span></footer></article>"""
    target=directory/'worksheet.pdf'
    with sync_playwright()as p,p.chromium.launch(executable_path=shutil.which('chromium'),args=['--disable-dev-shm-usage'])as b:
        page=b.new_page(offline=True)
        page.emulate_media(media='print')
        page.set_content(html)
        page.evaluate('document.fonts.ready')
        sizes=page.evaluate("""()=>[...document.querySelectorAll('article')].map(a=>{
          const r=s=>a.querySelector(s).getBoundingClientRect();
          return [a.scrollHeight-a.clientHeight,a.scrollWidth-a.clientWidth,Math.floor(r('footer').top-r('main').bottom)]
        })""")
        print('print spill H/W, spare',sizes)
        assert all(h<=1 and w<=1 and space>=6 for h,w,space in sizes)
        page.pdf(path=target,print_background=True,prefer_css_page_size=True,tagged=True)
    with fitz.open(target)as doc:
        urls={link['uri']for page in doc for link in page.get_links()if 'uri'in link}
        assert len(doc)==len(sheets)
        for row in kit['diagrams']:
            for field in ['href','credits']:assert urljoin(kit['base'],row[field]) in urls
        for i,page in enumerate(doc):
            assert kit['source'][:9] in page.get_text() and len(page.get_links())>=2
        print('worksheet',len(doc),'pages',len(urls),'URLs',target.stat().st_size,'bytes')
if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('directory',type=Path)
    paper(ap.parse_args().directory)
