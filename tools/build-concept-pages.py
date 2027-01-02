#!/usr/bin/env python3
"""Build the concept pages (concept-*.html) from data/concept-pages.json.

Each concept gets one page with the fixed structure in
.agents/skills/knowledge-lab-content/SKILL.md section 10:
one-sentence principle, one core diagram, 2-3 steps, one common
misconception, related concepts and cards, and collapsed sources.

The script also rewrites the concept route on series-quantum.html
(between the concept-route markers) and points the concept items in
unified-search-data.js and the articles.html fallback list at the new pages.

Usage: python3 tools/build-concept-pages.py
"""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = json.loads((ROOT / 'data/concept-pages.json').read_text(encoding='utf-8'))
ASSET_VERSION = "2"

SHORT_NAMES = {
    'feynman-1': '費曼物理學講義 III-1', 'feynman-3': '費曼物理學講義 III-3', 'feynman-6': '費曼物理學講義 III-6',
    'hitachi': 'Hitachi 雙縫實驗', 'os-young': 'OpenStax 3.1', 'os-65': 'OpenStax 6.5', 'os-71': 'OpenStax 7.1',
    'os-72': 'OpenStax 7.2', 'os-73': 'OpenStax 7.3', 'os-74': 'OpenStax 7.4', 'os-75': 'OpenStax 7.5',
    'os-76': 'OpenStax 7.6', 'libre-finite': 'Physics LibreTexts', 'mit-16': 'MIT 8.04 第 16 講',
    'qft-sg': 'qm.qft.org', 'ibm-single': 'IBM Quantum Learning', 'ibm-multiple': 'IBM Quantum Learning',
    'os-stat-51': 'OpenStax 統計 5.1', 'os-stat-42': 'OpenStax 統計 4.2',
}
TOPICS = {'physics': ('物理', 'theme-quantum'), 'mathematics': ('數學', '')}

e = lambda s: html.escape(str(s), quote=True)


def load_js_object(path, name):
    """Read a `const name = {...}` literal written as plain JSON or a simple JS object."""
    text = (ROOT / path).read_text(encoding='utf-8')
    start = text.index(name)
    brace = text.index('{', start)
    depth = 0
    for i in range(brace, len(text)):
        if text[i] == '{':
            depth += 1
        elif text[i] == '}':
            depth -= 1
            if depth == 0:
                return text[brace:i + 1]
    raise ValueError(name)


diagrams = json.loads(load_js_object('concept-diagram-data.js', 'conceptDiagramData'))


def graph_prerequisites():
    """Prerequisite reasons from the quantum knowledge graph (JS object, not JSON)."""
    text = (ROOT / 'quantum-graph-data.js').read_text(encoding='utf-8')
    block = text[text.index('prerequisites:'):text.index('concepts:')]
    out = {}
    for m in re.finditer(r"^\s{4}('?[\w-]+'?):\s*\{(.*?)\},?\s*$", block, re.M | re.S):
        key = m.group(1).strip("'")
        body = m.group(2)
        out[key] = {k.strip("'"): v for k, v in re.findall(r"('[\w-]+'|[\w-]+)\s*:\s*'([^']*)'", body)}
    return out


PREREQ = graph_prerequisites()
concepts = DATA['concepts']
by_id = {c['id']: c for c in concepts}
by_graph = {c['graph']: c for c in concepts}
route = DATA['paths']['quantum']['order']
assert sorted(route) == sorted(by_id), 'route must list every concept once'


def file_of(c):
    return c.get('file') or f"concept-{c['id']}.html"


def anchor_of(c):
    return c.get('anchor') or c['id']


def link(c, label=None):
    return f'<a href="{e(file_of(c))}">{e(label or c["name"])}</a>'


def cite(keys):
    parts = [f'<a href="#source-{k}">{e(SHORT_NAMES[k])}</a>' for k in dict.fromkeys(keys)]
    return '（依據：' + '、'.join(parts) + '）'


def render(c):
    name, topic_name, theme = c['name'], *TOPICS[c['topic']]
    pos = route.index(c['id'])
    prev_c = by_id[route[pos - 1]] if pos else None
    next_c = by_id[route[pos + 1]] if pos + 1 < len(route) else None
    art = diagrams[c['id']]
    source_keys = [k for k, _ in c['sources']]

    # related: prerequisites (with reasons), what builds on this, then extra related
    prereq = [(by_graph[g], why) for g, why in PREREQ.get(c['graph'], {}).items() if g in by_graph]
    builds = [(by_graph[g], reasons[c['graph']]) for g, reasons in PREREQ.items()
              if c['graph'] in reasons and g in by_graph]
    seen = {c['id']} | {p['id'] for p, _ in prereq} | {b['id'] for b, _ in builds}
    extra = [by_id[r] for r in c.get('related', []) if r not in seen]

    def rows(items):
        return ''.join(f'<li>{link(x)}<span>{e(why)}</span></li>' for x, why in items)

    related_html = []
    if prereq:
        related_html.append(f'<div><h3>先讀這些</h3><ul class="concept-links">{rows(prereq)}</ul></div>')
    if builds:
        related_html.append(f'<div><h3>接著會用到它</h3><ul class="concept-links">{rows(builds)}</ul></div>')
    if extra:
        related_html.append('<div><h3>也可以對照</h3><ul class="concept-links">' +
                            ''.join(f'<li>{link(x)}<span>{e(x["principle"])}</span></li>' for x in extra) + '</ul></div>')
    cards = [DATA['cards'][k] for k in c.get('cards', [])]
    if cards:
        related_html.append('<div><h3>知識卡</h3><ul class="concept-links">' +
                            ''.join(f'<li><a href="{e(k["href"])}">{e(k["title"])}</a></li>' for k in cards) + '</ul></div>')
    articles = [DATA['articles'][k] for k in c.get('articles', [])]
    if articles:
        related_html.append('<div><h3>文章</h3><ul class="concept-links">' +
                            ''.join(f'<li><a href="{e(a["href"])}">{e(a["title"])}</a></li>' for a in articles) + '</ul></div>')

    application = ''
    if c.get('application'):
        application = f'<p class="concept-application"><strong>在量子力學中：</strong>{e(c["application"])}{cite([source_keys[-1]])}</p>'

    steps = ''.join(f'<li><b>{i}</b><span>{e(s)}</span></li>' for i, s in enumerate(c['steps'], 1))
    step_keys = [k for k, use in c['sources'] if '步驟' in use] or source_keys
    mistake_keys = [k for k, use in c['sources'] if '誤解' in use] or source_keys

    route_items = []
    if prev_c:
        route_items.append(f'<li><div class="reading-progress-card"><a class="article-recommendation-link" href="{e(file_of(prev_c))}"><strong>← 上一站　{e(prev_c["name"])}</strong><span>{e(prev_c["principle"])}</span></a></div></li>')
    if next_c:
        route_items.append(f'<li><div class="reading-progress-card"><a class="article-recommendation-link article-recommendation-next" href="{e(file_of(next_c))}"><strong>下一站 →　{e(next_c["name"])}</strong><span>{e(next_c["principle"])}</span></a></div></li>')
    explore = [('在量子知識圖中看「' + name + '」', f"quantum.html#concept-{c['graph']}")] + [tuple(x) for x in c.get('explore', [])]
    explore_html = ''.join(f'<li><a class="article-recommendation-link" href="{e(h)}">{e(t)} →</a></li>' for t, h in explore)

    sources_html = ''.join(
        f'<li class="eco-src-text" id="source-{k}"><div><strong><a href="{e(DATA["sources"][k]["href"])}">{e(DATA["sources"][k]["title"])}</a></strong><span class="eco-src-use">{e(use)}</span></div></li>'
        for k, use in c['sources'])

    list_href = f"articles.html?content=concept&amp;topic={c['topic']}#search"
    back = ('<a class="back" href="series-quantum.html#concept-route"><span aria-hidden="true">←</span>量子力學觀念路線</a>'
            if c['topic'] == 'physics' else f'<a class="back" href="{list_href}"><span aria-hidden="true">←</span>回數學觀念清單</a>')
    eyebrow = f'量子力學觀念路線　第 {pos + 1} 站，共 {len(route)} 站'

    return f'''<!doctype html>
<html lang="zh-Hant">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="description" content="{e(c['principle'])}">
  <title>{e(name)}｜觀念｜互動知識實驗室</title>
  <!-- Generated by tools/build-concept-pages.py from data/concept-pages.json; do not edit. -->
  <link rel="stylesheet" href="article-reading-theme.css?v=14">
  <link rel="stylesheet" href="diagram-reader.css?v=1">
  <link rel="stylesheet" href="site-design.css?v=2">
  <link rel="stylesheet" href="eco-story.css?v=13">
  <link rel="stylesheet" href="concept-page.css?v={ASSET_VERSION}">
  <script src="diagram-reader.js?v=1" defer></script>
</head>
<body class="continuous-article diagram-edition concept-page {theme}" data-reading-mode="scroll">
<header class="article-header"><a class="article-brand" href="index.html">互動知識實驗室</a><nav aria-label="觀念導覽"><span data-article-context>{back}</span><a href="#sources">來源</a></nav></header>
<main class="article-flow wrap book-main" id="diagram">
  <nav class="article-classification" aria-label="觀念分類"><a href="{list_href}">{e(topic_name)}觀念</a></nav>
  <article class="eco-story" id="{e(anchor_of(c))}" aria-labelledby="concept-title">
    <header class="alp-hero-head">
      <p class="alp-eyebrow">{e(eyebrow)}</p>
      <h1 class="alp-title" id="concept-title">{e(name)}<span>{e(c['question'])}</span></h1>
      <p class="alp-lead">{e(c['principle'])}</p>
    </header>

    <section class="alp-section" id="concept-steps" aria-labelledby="concept-steps-title">
      <div class="alp-section-head"><span class="alp-step">01</span><h2 id="concept-steps-title">看圖，一步步看懂</h2></div>
      <div class="alp-figure-row concept-core">
        <figure class="alp-diagram-card concept-figure" id="concept-diagram">
          <div class="alp-visual"><img src="{e(art['src'])}" alt="{e(art['alt'])}" width="640" height="320" decoding="async"></div>
          <figcaption class="alp-caption"><span>原創示意｜{e(art['alt'])}</span><a class="alp-zoom-link" href="{e(art['src'])}" data-diagram-asset aria-label="放大圖解：{e(name)}" data-zoom-caption="{e(art['alt'])} · 本站原創示意">放大 <span aria-hidden="true">↗</span></a></figcaption>
        </figure>
        <div class="alp-question concept-steps-box">
          <ol class="est-steps concept-steps">{steps}</ol>
          <p class="concept-cite">{cite(step_keys)}</p>
        </div>
      </div>
      {application}
    </section>

    <section class="alp-section" id="concept-mistake" aria-labelledby="concept-mistake-title">
      <div class="alp-section-head"><span class="alp-step">02</span><h2 id="concept-mistake-title">常見誤解</h2></div>
      <div class="concept-mistake">
        <p><strong>誤解：</strong>{e(c['mistake'])}</p>
        <p><strong>其實：</strong>{e(c['truth'])}{cite(mistake_keys)}</p>
      </div>
    </section>

    <section class="alp-section" id="concept-related" aria-labelledby="concept-related-title">
      <div class="alp-section-head"><span class="alp-step">03</span><h2 id="concept-related-title">相關觀念與知識卡</h2></div>
      <div class="concept-related-grid">{''.join(related_html)}</div>
    </section>
  </article>

  <footer class="article-footer">
    <div class="eco-end-bar"><p class="article-toc-return"><a href="#diagram">↑ 回到觀念開頭</a></p></div>
    <aside class="article-more alp-ending-grid" id="article-more" aria-label="學習路線與探索">
      <section class="alp-ending-box">
        <h2>學習路線</h2>
        <ul class="concept-route-nav">{''.join(route_items)}</ul>
        <p class="eco-more-link"><a class="article-series-all" href="series-quantum.html#concept-route">看整條量子力學觀念路線 →</a></p>
      </section>
      <section class="alp-ending-box">
        <h2>動手探索</h2>
        <ul>{explore_html}</ul>
      </section>
    </aside>
    <details class="eco-sources" id="sources-panel"><summary><h2 id="diagram-sources-title">圖片與資料來源</h2><span class="eco-sources-count">原創示意 1 · 資料 {len(c['sources'])}</span></summary><section class="eco-sources-body" id="sources" tabindex="-1" aria-labelledby="diagram-sources-title"><h3>圖解</h3><ol class="eco-src-list">
<li class="eco-src-text"><div><strong>本站原創｜{e(name)}示意圖</strong><span class="eco-src-use">核心圖解。示意原理，大小與位置不按比例。</span></div></li>
</ol>
<h3>研究資料</h3><ul class="eco-src-list">
{sources_html}
</ul></section></details>
  </footer>
</main>
<script src="eco-story.js?v=2"></script>
</body>
</html>
'''


def route_section():
    items = []
    for i, cid in enumerate(route, 1):
        c = by_id[cid]
        tag = '　<small>數學工具</small>' if c['topic'] == 'mathematics' else ''
        items.append(f'<li><a class="article-recommendation-link" href="{e(file_of(c))}"><strong>{e(c["name"])}{tag}</strong><span>{e(c["principle"])}</span></a></li>')
    return ('<!-- concept-route:start --><section id="concept-route" aria-labelledby="concept-route-title">'
            '<style>.reading-series ol.concept-route-list{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(min(100%,18rem),1fr));column-gap:2rem}</style>'
            '<h2 id="concept-route-title">觀念路線</h2>'
            f'<p>{len(route)} 個觀念依學習順序排列，每一站都有一張核心圖解、兩三個步驟和一個常見誤解。前面的觀念是後面的先備；'
            '也可以到<a href="quantum.html">量子知識圖</a>看它們怎麼連在一起。</p>'
            f'<ol class="concept-route-list">{"".join(items)}</ol></section><!-- concept-route:end -->')


def update_series():
    path = ROOT / 'series-quantum.html'
    text = path.read_text(encoding='utf-8')
    block = route_section()
    if '<!-- concept-route:start -->' in text:
        text = re.sub(r'<!-- concept-route:start -->.*?<!-- concept-route:end -->', lambda m: block, text, flags=re.S)
    else:
        text = text.replace('  </main>', f'    {block}\n  </main>', 1)
    path.write_text(text, encoding='utf-8')


def update_links():
    """Point concept items at the new pages; list summaries become the one-sentence principle."""
    path = ROOT / 'unified-search-data.js'
    text = path.read_text(encoding='utf-8')
    for c in concepts:
        href = f'{file_of(c)}#{anchor_of(c)}' if c.get('anchor') else file_of(c)
        pat = re.compile(r'("type":"concept","id":"' + re.escape(c['id']) + r'","href":")[^"]*(","name":"[^"]*","summary":")[^"]*(")')
        text, n = pat.subn(lambda m: m.group(1) + href + m.group(2) + c['principle'].replace('"', '\\"') + m.group(3), text)
        assert n == 1, c['id']
    m = re.search(r'^const unifiedSearchItems=(\[.*\]);$', text, re.M)
    items = json.loads(m.group(1))
    slots = [i for i, it in enumerate(items) if it['type'] == 'concept' and it['id'] in by_id]
    ordered = sorted((items[i] for i in slots), key=lambda it: route.index(it['id']))
    for i, it in zip(slots, ordered):
        items[i] = it
    text = text.replace(m.group(0), 'const unifiedSearchItems=' + json.dumps(items, ensure_ascii=False, separators=(',', ':')) + ';')
    path.write_text(text, encoding='utf-8')

    path = ROOT / 'articles.html'
    text = path.read_text(encoding='utf-8')
    for c in concepts:
        if c['topic'] == 'physics':
            text = text.replace(f'href="quantum.html#concept-{c["graph"]}"', f'href="{file_of(c)}"')
    path.write_text(text, encoding='utf-8')


def main():
    for c in concepts:
        assert c['id'] in diagrams, c['id']
        assert 2 <= len(c['steps']) <= 3, c['id']
        (ROOT / file_of(c)).write_text(render(c), encoding='utf-8')
    update_series()
    update_links()
    print(f'built {len(concepts)} concept pages')


if __name__ == '__main__':
    main()
