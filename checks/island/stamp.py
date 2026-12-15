"""Print or stamp the exact, already committed island source in the static footer.
Run --write after committing the tested code. Publish both commits together.
"""
from pathlib import Path
import argparse
import re
import subprocess

ROOT = Path(__file__).resolve().parents[2]
ENTRY = ROOT / 'knowledge-city.html'
ANCHOR = re.compile(r'<a id="island-version" [^>]*>[^<]*</a>')
REPO = 'https://github.com/huangchiwei05180518-arch/learning-lab-explore'


def git(*args):
    return subprocess.check_output(['git', *args], cwd=ROOT, text=True).strip()


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--write', action='store_true')
    args = ap.parse_args()
    html = ENTRY.read_text(encoding='utf-8')
    tag, = ANCHOR.findall(html)
    if args.write:
        assert not git('status', '--porcelain', '--untracked-files=all'), 'Commit the tested version first'
        rev = git('rev-parse', 'HEAD')
        new = (f'<a id="island-version" href="{REPO}/commit/{rev}" target="_blank" rel="noopener noreferrer">'
               f'知識島嶼 · 程式版本 {rev[:9]}</a>')
        ENTRY.write_text(html.replace(tag, new), encoding='utf-8')
    else:
        rev = re.search(r'/commit/([a-f0-9]{40})"', tag)[1]
        assert rev[:9] in tag
        assert ANCHOR.sub('', git('show', rev+':knowledge-city.html')) == ANCHOR.sub('', html.strip())
        changed = git('diff', '--name-only', rev, '--', '.', ':!checks/', ':!knowledge-city.html')
        assert not changed, changed
    print('Island source', rev)
