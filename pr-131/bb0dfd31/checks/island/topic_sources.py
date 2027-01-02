"""Read-only checks of the military-technology projections and their real targets."""
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.parse import urlsplit
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[2]


def table(filename, key):
    source = (ROOT / filename).read_text()
    anchor = re.search(r'^const ' + key + r'\s*=\s*', source, re.M)
    return json.JSONDecoder().raw_decode(source[anchor.end():])[0]


def only(rows, key):
    match, = (row for row in rows if row['id'] == key)
    return match


class Links(HTMLParser):
    def __init__(self, name):
        super().__init__()
        self.ids = set()
        self.links = []
        self.feed((ROOT / name).read_text())
        self.close()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if 'id' in a:
            assert a['id'] and a['id'] not in self.ids, a
            self.ids.add(a['id'])
        if tag == 'a' and 'href' in a:
            self.links.append(a['href'])
        if tag in ('script', 'link'):
            src = urlsplit(a.get('src') or a.get('href'))
            assert not src.netloc and not src.scheme and (ROOT / src.path).is_file(), src


def check():
    data = json.loads((ROOT / 'data/military-technology.json').read_text())
    catalog = table('content-catalog.js', 'labContentCatalog')
    routing = table('content-route-data.js', 'labContentRoutes')
    listings = table('knowledge-article-index.js', 'knowledgeArticleListings')
    indexed = table('knowledge-article-index.js', 'knowledgeArticleSections')
    # The island has all the same routes without preloading full article text.
    panel = table('city/article-links.js', 'knowledgeArticleListings')
    sections = table('city/article-links.js', 'knowledgeArticleSections')
    assert panel == [{k: v[k] for k in ('id', 'href', 'topic', 'name')} for v in listings]
    assert sections == {key: [{'href': values[0]['href']}] for key, values in indexed.items()}
    words = table('knowledge-card-data.js', 'knowledgeCardRecords')
    search = table('unified-search-data.js', 'unifiedSearchItems')
    resume = table('article-resume-index.js', 'labArticleResumeIndex')
    guide = only(catalog['guides'], data['id'])['href']
    links = Links(guide)
    expected = {guide}
    for row in data['stops']:
        place = only(catalog['destinations'], row['id'])
        file = row['reading']['file']
        term = row['reading']['card']
        article = only(listings, file)
        word = only(words, term)
        page = Links(file)
        entry = place['reading']
        assert (entry['article'], entry['term'], entry['subject']) == (file, term, row['subject'])
        assert entry['returnLabel'] == place['name']
        assert {place['href'], file+'#diagram', file+'#'+term} <= set(links.links)
        assert {guide+'#'+row['id'], place['href']} <= set(page.links)
        assert row['id'] in links.ids
        assert place['topic'] == word['topic'] == catalog['articles'][file]['topic'] == data['id']
        assert word['name'] == row['term'] and word['reference'] in page.links
        assert word['article'] == file+'#'+row['reading']['figure']
        assert word['articleTitle'] == article['name'] == resume[file]['name']
        assert only(search, file)['name'] == article['name']
        assert only(search, term)['name'] == row['term']
        assert routing['articles'][file] == file
        assert routing['destinations'][place['href']] == {'type': 'scene', 'id': row['id']}
        assert {'diagram', 'sources', 'observe', row['reading']['figure'], term} <= page.ids
        assert set(resume[file]['chapters']) <= page.ids
        for href in page.links + [s['href'] for s in indexed[file]]:
            url = urlsplit(href)
            if url.netloc:
                assert url.scheme == 'https'
            else:
                assert not url.path or (ROOT / url.path).is_file(), href
                if url.fragment and url.path in ('', file):
                    assert url.fragment in page.ids, href
        for path in {article['src'], word['diagram']['path']}:
            svg = ElementTree.parse(ROOT / path).getroot()
            assert svg.attrib['viewBox'] and svg.find('{*}title').text
            assert all(el.tag.split('}')[-1] not in ('script', 'image', 'foreignObject') for el in svg.iter())
        print(row['subject'], file, term, place['name'])
        expected.update([place['href'], file, only(search, term)['href']])
    assert sorted(r['href'] for r in search if r['topic'] == data['topic']) == sorted(expected)


if __name__ == '__main__':
    check()
