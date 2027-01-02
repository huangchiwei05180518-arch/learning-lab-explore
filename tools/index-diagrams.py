"""Update visible diagram text and anchors only. Requires Python 3 and lxml.
Use --check to detect stale search text after editing the HTML. Article IDs,
listings, and unconverted readers are taken from the current catalogue.
"""
import argparse
import json
from pathlib import Path

from lxml import html

ROOT = Path(__file__).resolve().parents[1]


def existing(file):
    prefix, tail = (ROOT / file).read_text(encoding='utf8').split(' = ', 1)
    data, end = json.JSONDecoder().raw_decode(tail)
    return data, lambda: prefix + ' = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + tail[end:]


def text(node):
    return ' '.join(' '.join(node.itertext()).split())


def index():
    sections, search = existing('knowledge-article-index.js')
    resume, progress = existing('article-resume-index.js')
    directory = (ROOT / 'articles.html').read_text(encoding='utf8')
    total = 0
    for item in json.loads((ROOT / 'data/d4-qiaotou-pilot.json').read_text(encoding='utf8'))['articles']:
        key = item['id']
        href = item['reader'] or item['href']
        doc = html.document_fromstring((ROOT / href).read_text(encoding='utf8'))
        match = doc.xpath('//main[@id="diagram"]')
        if not match:
            if sections[key][0]['href'].endswith('#diagram'):
                raise ValueError('Diagram missing in ' + href)
            continue
        main, = match
        total += 1
        # The text-only directory also goes to the reader (including
        # the forest's scroll edition) without relying on client JS.
        destination = 'href="' + href + '#diagram"'
        for path in {href, key}:
            directory = directory.replace('href="' + path + '"', destination)
        if destination not in directory:
            raise ValueError('Missing text-only entry for ' + key)
        assert main.xpath('./nav/@data-reading-article') == [key]
        assert resume[key]['href'] == href
        sources, = main.xpath('.//section[@id="sources" or @id="page=sources"]')
        for node in main.xpath('.//script|.//style|.//noscript|./footer|./nav|.//details[@id="article-toc"]|./div[@data-article-toc-sidebar]|.//button[contains(@class, "r73-close")]'):
            node.drop_tree()
        sources.getparent().remove(sources)
        title, = main.xpath('.//h1')
        chapters = {}
        parts = []
        # A diagram may have distinct devices (e.g. the lunar phase slider).
        blocks = main.xpath('./div[@id]|./section[@id]')
        # Ecology articles in the shared template keep their chapters inside one board.
        boards = main.xpath('./div[contains(concat(" ", normalize-space(@class), " "), " eco-story ")]')
        if boards:
            blocks = [boards[0], *boards[0].xpath('./section[@id]')]
        for block in blocks[1:]:
            headings = block.xpath('.//h2|.//h3')
            if not headings:
                continue
            anchor = block.get('id')
            label = text(headings[0])
            chapters[anchor] = label
            parts.append(dict(title=label, text=text(block), href=href + '#' + anchor))
            block.getparent().remove(block)
        sections[key] = [dict(title=text(title), text=text(main), href=href + '#diagram'), *parts,
                         dict(title='圖片與資料來源', text=text(sources), href=href + '#sources', references=True)]
        resume[key]['chapters'] = chapters
    print('Diagrams indexed:', total)
    return {'knowledge-article-index.js': search(), 'article-resume-index.js': progress(),
            'articles.html': directory}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    for filename, content in index().items():
        path = ROOT / filename
        if content != path.read_text(encoding='utf8'):
            if args.check:
                raise SystemExit('Run python tools/index-diagrams.py for ' + filename)
            path.write_text(content, encoding='utf8')
