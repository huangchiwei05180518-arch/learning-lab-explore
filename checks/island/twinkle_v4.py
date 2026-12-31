"""Verify the supplied Helio v4 and matching captions. This check is read-only."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess

MOVIE = Path(__file__).resolve().parents[2] / 'assets/space/star_twinkle_hybrid_v4.mp4'
DIGEST = '1d60e861725773492b5d8a9cb604e410388e390be5361a93b689333f2a1e09bd'


def inspect(path):
    if path.stat().st_size != 933632 or hashlib.sha256(path.read_bytes()).hexdigest() != DIGEST:
        raise ValueError('影片與使用者提供的 Helio v4 原檔不符。')
    if path.read_bytes() != MOVIE.read_bytes():
        raise ValueError('請確認原檔與發布檔一致。')
    meta = json.loads(subprocess.check_output([
        'ffprobe', '-v', 'error', '-protocol_whitelist', 'file', '-f', 'mov',
        '-show_entries', 'stream=codec_type,codec_name,width,height,nb_frames:format=duration',
        '-of', 'json', str(MOVIE)
    ]))
    video, = [s for s in meta['streams'] if s['codec_type'] == 'video']
    if (video['width'], video['height'], video['nb_frames']) != (1280, 720, '671'):
        raise ValueError('請核對 720p 原片及影格數。')
    if not 27.9 <= float(meta['format']['duration']) <= 28.1:
        raise ValueError('片長與 v4 的 28.0 秒不符。')
    subprocess.run(['ffmpeg', '-v', 'error', '-xerror', '-protocol_whitelist', 'file',
                    '-i', str(MOVIE), '-map', '0', '-f', 'null', '-'], check=True)
    captions = MOVIE.with_suffix('.zh-Hant.vtt').read_text(encoding='utf-8')
    cues = re.findall(r'^00:(\d\d\.\d{3}) --> 00:(\d\d\.\d{3})\n(.+)$', captions, re.M)
    assert captions.startswith('WEBVTT\n') and len(cues) == 9
    position = 0
    for start, stop, text in cues:
        assert float(start) == position < float(stop) and text.strip()
        position = float(stop)
    assert position == float(meta['format']['duration'])
    print(json.dumps(dict(meta, size=path.stat().st_size, sha256=DIGEST, cues=len(cues)), indent=2))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('original', type=Path, nargs='?', default=MOVIE)
    inspect(parser.parse_args().original)
