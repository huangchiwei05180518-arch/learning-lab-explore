#!/usr/bin/env python3
"""Build the lab's optional sparse question index. No network or API credentials."""
from pathlib import Path
import argparse
import hashlib
import json
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
INDEX = ROOT / "data/question-index.json"
PROMPTS = ROOT / "tools/question-prompts.txt"
MODEL = "BAAI/bge-small-zh-v1.5"
# Xenova ONNX conversion, revision 75c43b069aac4d136ba6bc1122f995fedcfd2781.
HASHES = {
    "model.onnx": "69a0b846f4f116b5e6aabf9546ea6754d02264f3211a13a1bd69b31b8040749a",
    "tokenizer.json": "48cea5d44424912a6fd1ea647bf4fe50b55ab8b1e5879c3275f80e339e8fae26",
}


def compact(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':'))


def digest(data):
    return hashlib.sha256(data).hexdigest()


def records(filename, variable):
    # Only read the JSON initialiser. Do not evaluate page scripts in the builder.
    text = (ROOT / filename).read_text(encoding="utf-8")
    src = text.split('const ' + variable, 1)[1].lstrip()
    assert src.startswith('=')
    return json.JSONDecoder().raw_decode(src[1:].lstrip())[0]


def sources():
    catalogue = records("unified-search-data.js", "unifiedSearchItems")
    cards = records("knowledge-card-data.js", "knowledgeCardRecords")
    articles = records("knowledge-article-index.js", "knowledgeArticleSections")
    # Import only the public label modules, with the same IDs the passport uses.
    goals = json.loads(subprocess.check_output([
        'node', '--input-type=module', '-e', """
        import {challenges} from './city/challenge-labels.js';
        import {ground,orbit} from './city/passport-targets.js';
        const stops = (rows,zone)=>rows.map(([id,name,source])=>({id,name,source,zone}));
        console.log(JSON.stringify([...challenges,...stops(ground,'太空中心'),...stops(orbit,'太空站')]));
        """], cwd=ROOT))
    main = {}
    article_keys = {}
    for item in catalogue:
        key = item['type'] + ':' + item['id']
        assert key not in main
        main[key] = item['name'] + '。' + item.get('summary', '')
        if item['type'] == 'article':
            article_keys[item['href']] = key
    for goal in goals:
        key = 'goal:' + goal['id']
        assert key not in main
        main[key] = '。'.join(goal[t] for t in ('name', 'source', 'zone', 'instruction') if goal.get(t))
    extra = []
    for card in cards:
        key = ('concept:' + card['conceptSearchId'] if card.get('conceptSearchId')
               else 'card:' + card['id'])
        if key not in main:
            raise ValueError(f'Card has no published search destination: {key}')
        extra.append((key, '。'.join(card[t] for t in ('name','teaser','description') if card.get(t))))
    refs = 0
    for href, sections in articles.items():
        key = article_keys[href]
        for section in sections:
            # Bibliographies and image credits are still available in literal search.
            if section.get('references'):
                refs += 1
                continue
            extra.append((key, section['title'] + '。' + section['text']))
    prompts = [s.strip() for s in PROMPTS.read_text(encoding="utf-8").splitlines()
               if s.strip() and not s.lstrip().startswith('#')]
    assert len(set(prompts)) == len(prompts) and all(2 < len(p) <= 80 for p in prompts)
    print(f"{len(catalogue)} catalogue entries, {len(goals)} goals, {len(cards)} cards, "
          f"{len(extra)-len(cards)} sections + {refs} citations, {len(prompts)} questions")
    return main, extra, prompts


def embed(folder, texts):
    import numpy as np
    import onnxruntime as ort
    from tokenizers import Tokenizer

    for name, expected in HASHES.items():
        if digest((folder / name).read_bytes()) != expected:
            raise ValueError(f'Unexpected model asset: {name}')
    tok = Tokenizer.from_file(str(folder / 'tokenizer.json'))
    tok.enable_truncation(max_length=512)
    tok.enable_padding()
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 2
    session = ort.InferenceSession(str(folder / 'model.onnx'), sess_options=opts,
                                   providers=['CPUExecutionProvider'])
    # Similarity retrieval uses the normalized CLS output. Sort to minimize padding.
    order = sorted(range(len(texts)), key=lambda i: (len(texts[i]), i))
    vectors = np.empty((len(texts), 512), dtype='float32')
    for start in range(0, len(order), 12):
        indices = order[start:start+12]
        batch = tok.encode_batch([texts[i] for i in indices])
        features = {k: np.array([getattr(v, field) for v in batch], dtype=np.int64)
                    for k, field in [('input_ids','ids'), ('attention_mask','attention_mask'),
                                     ('token_type_ids','type_ids')]}
        vectors[indices] = session.run(['last_hidden_state'], features)[0][:, 0]
    return vectors


def project(main, extra, prompts, vectors, encoder, signature):
    """Project each question onto published destinations, retaining only its nearest neighbours."""
    import numpy as np
    keys = list(main)
    idx = {key: i for i, key in enumerate(keys)}
    n = len(keys)
    if vectors.ndim != 2 or len(vectors) != n + len(extra) + len(prompts):
        raise ValueError('Unexpected embedding dimensions')
    norm = np.linalg.norm(vectors, axis=1, keepdims=True)
    if not np.isfinite(norm).all() or norm.min() <= 0:
        raise ValueError('Invalid embeddings')
    unit = vectors / norm
    # An exhibit with many paragraphs still gets a single vote and a single route.
    similarity = unit @ unit[:n+len(extra)].T
    scores = similarity[:, :n].copy()
    for j, (key, _) in enumerate(extra):
        i = idx[key]
        scores[:, i] = np.maximum(scores[:, i], similarity[:, n+j])
    scores = np.rint(np.clip(scores, 0, 1)*1000).astype(int)
    def sparse(row, count):
        nearest = np.argsort(-row, kind='stable')[:count]
        return [int(v) for i in nearest for v in (i, row[i])]
    # Keep destination indices relative to this file only. The UI resolves stable
    # IDs against the live catalogue, never a URL or raw HTML from the index.
    near = [sparse(scores[i], 6) for i in range(n)]
    questions = [[q, sparse(row, 8)] for q, row in zip(prompts, scores[-len(prompts):])]
    return dict(version=1, encoder=encoder, source=signature, keys=keys, near=near, questions=questions)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    options = parser.add_mutually_exclusive_group(required=True)
    options.add_argument('--check', action='store_true', help='Check freshness without a model or numpy')
    options.add_argument('--model', type=Path, help='Local directory with pinned ONNX and tokenizer')
    options.add_argument('--export', type=Path, help='Write the ordered public texts for an offline builder')
    options.add_argument('--vectors', type=Path, help='Precomputed text-embedding-3-small NPZ (source and vectors)')
    args = parser.parse_args()
    rows, extra, prompts = sources()
    signature = digest(compact([rows, extra, prompts]).encode())
    texts = list(rows.values()) + [body for _, body in extra] + prompts
    if args.check:
        data = json.loads(INDEX.read_text(encoding='utf-8'))
        assert data['version'] == 1 and data['source'] == signature, "Rebuild the question index"
        assert data['keys'] == list(rows) and len(data['near']) == len(rows)
        assert [q for q, _ in data['questions']] == prompts
        assert all(v[:2] == [i, 1000] for i, v in enumerate(data['near']))
        for v in data['near'] + [v for _,v in data['questions']]:
            assert len(v) in (12, 16)
            ids, scores = v[::2], v[1::2]
            assert len(set(ids)) == len(ids) and 0 <= min(ids) <= max(ids) < len(rows)
            assert scores == sorted(scores, reverse=True) and 1000 >= scores[0] >= scores[-1] >= 0
        print("Current", data['encoder'], signature)
        return
    if args.export:
        args.export.write_text(compact(dict(source=signature, texts=texts)), encoding='utf-8')
        return
    if args.model:
        vectors, encoder = embed(args.model, texts), MODEL
    else:
        import numpy as np
        with np.load(args.vectors, allow_pickle=False) as saved:
            if saved['encoder'].item() != 'text-embedding-3-small':
                sys.exit('Unexpected embedding model')
            if saved['source'].item() != signature:
                sys.exit('Vectors do not match the ordered current corpus')
            vectors = saved['vectors'].astype('float32')
            encoder = 'text-embedding-3-small'
    result = project(rows, extra, prompts, vectors, encoder, signature)
    INDEX.write_text(compact(result)+'\n', encoding='utf-8')
    print(INDEX.name, INDEX.stat().st_size, 'bytes', encoder, signature)


if __name__ == '__main__':
    main()
