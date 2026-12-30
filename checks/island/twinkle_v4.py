"""Check the supplied Helio v4 locally. --prepare only edits the working tree."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess

NAME = 'star_twinkle_hybrid_v4.mp4'
MOVIE = Path('assets/space') / NAME
ROOT = Path(__file__).resolve().parents[2]


def inspect(path):
    if path.name != NAME or path.stat().st_size != 933632:
        raise ValueError('需要原始 star_twinkle_hybrid_v4.mp4（933,632 B）。')
    meta = json.loads(subprocess.check_output([
        'ffprobe', '-v', 'error', '-protocol_whitelist', 'file', '-f', 'mov',
        '-show_entries', 'stream=codec_type,codec_name,width,height:format=duration',
        '-of', 'json', str(path.resolve())
    ]))
    video = [s for s in meta['streams'] if s['codec_type'] == 'video']
    if len(video) != 1 or (video[0]['width'], video[0]['height']) != (1280, 720):
        raise ValueError('請核對 720p 原片與播放方向。')
    if not 27.9 <= float(meta['format']['duration']) <= 28.1:
        raise ValueError('片長與 v4 的 28.0 秒不符。')
    data = path.read_bytes()
    print(json.dumps(dict(meta, size=len(data), sha256=hashlib.sha256(data).hexdigest()), indent=2))
    return data


def changes(root):
    # Use the original challenge. Invalidate both importers and the search entry.
    updates = {}
    def patch(name, pattern, replacement, count):
        path = root / name
        text, matches = re.subn(pattern, replacement, path.read_text(encoding='utf-8'))
        if matches != count:
            raise ValueError('請先核對 ' + name + ' 的版本與欄位。')
        updates[path] = text
    labels = (root / 'city/challenge-labels.js').read_text(encoding='utf-8')
    seal = labels.partition('export const twinkleSeal={')[2].partition('\n};')[0]
    if "id:'sky-twinkle'" not in seal or re.search(r'\bclip\s*:', seal):
        raise ValueError('原有展項或影片已更動，請核對後再接。')
    patch('city/challenge-labels.js', r'export const twinkleSeal=\{',
          "export const twinkleSeal={\n  clip:{video:'./" + MOVIE.as_posix() + "'},", 1)
    version = 'twinkle-helio-4'
    patch('knowledge-city.html', r'(":\s*"\./city/challenge-labels\.js\?v=)[^"]+',
          r'\g<1>' + version, 2)
    patch('unified-search.js', r"(\./city/challenge-labels\.js\?v=)[^']+",
          r'\g<1>' + version, 1)
    patch('articles.html', r'(src="unified-search\.js\?v=)[^"]+', r'\g<1>' + version, 1)
    return updates


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('original', type=Path)
    parser.add_argument('--prepare', action='store_true', help='核對來源後才使用。不提交、不上線。')
    args = parser.parse_args()
    data = inspect(args.original)
    if args.prepare:
        updates = changes(ROOT)
        # Never replace a previously supplied master.
        with (ROOT / MOVIE).open('xb') as dest:
            dest.write(data)
        for path, content in updates.items():
            path.write_text(content, encoding='utf-8')
        print('候選待驗。請檢查工作樹及三寬實際播放。')
    else:
        print('只檢查容器和檔案數字。仍須人工確認中文版與來源。')
