"""Measure a change from Git, with optional reproducible budget and crossing evidence."""
import argparse
import json
from pathlib import Path
from subprocess import check_output

ROOT = Path(__file__).resolve().parents[2]


def git(*args):
    return check_output(['git', *args], cwd=ROOT)


def tree(rev):
    result = {}
    for item in git('ls-tree', '-r', '-z', '--long', rev).split(b'\0'):
        if not item:
            continue
        metadata, path = item.split(b'\t', 1)
        mode, kind, sha, size = metadata.split()
        if kind == b'blob':
            result[path.decode()] = (mode, sha, int(size))
    return result


def files(base, head):
    before, after = tree(base), tree(head)
    groups = {}
    for name in sorted(set(before) | set(after)):
        if before.get(name) == after.get(name):
            continue
        section = 'review' if name.startswith('checks/island/') else 'site'
        entry = groups.setdefault(section, dict(changed=0, bytes=0, net=0, largest=0, name=None))
        old = before[name][2] if name in before else 0
        new = after[name][2] if name in after else 0
        entry['changed'] += 1
        entry['bytes'] += new
        entry['net'] += new - old
        if new > entry['largest']:
            entry.update(largest=new, name=name)
    return groups


def budget(path):
    result = {}
    for line in path.read_text().splitlines():
        if line.startswith('{'):
            event = json.loads(line)
            result[event['block']] = dict(initial=event['initial'], district=event['added'],
                                          resident=event['resident']['total'])
            if 'transfer' in event:
                result[event['block']]['transfer']=event['transfer']
    if not result:
        raise ValueError('No budget results found')
    return result


def crossing(path):
    proof = json.loads(path.read_text())
    rows = [dict(zip(proof['columns'], sample, strict=True)) for sample in proof['samples']]
    if len(rows) != proof['events']:
        raise ValueError('Incomplete trace')
    peak = max(rows, key=lambda row: row['total'])
    releases = [row for row in rows if row['phase'] == 'release']
    loads = [row for row in rows if row['phase'] == 'request']
    if any(row['glAtlas'] or row['near'] or row['build'] for row in releases + loads):
        raise ValueError('Private resources still present at handoff')
    for row in rows:
        if row['phase'] in ('study-close', 'release', 'request', 'cancel'):
            if row.get('study') or row.get('glStudy'):
                raise ValueError('Study still attached at handoff')
    if proof.get('route') == 'health':
        if sum(row['phase'] == 'study-close' for row in rows) != proof['cycles'] + 1:
            raise ValueError('Missing study round trip')
        if not any(row.get('study') and row['near'] for row in rows):
            raise ValueError('Missing the concurrent body and hospital')
    if proof.get('route') == 'meridian':
        expected = ['library'] + ['sky','library'] * proof['cycles']
        for step in ('request','ready','release'):
            if [row['id'] for row in rows if row['phase']==step] != expected:
                raise ValueError('Incomplete meridian round trip at '+step)
        if sum(row['phase']=='study-close' for row in rows)<proof['cycles']:
            raise ValueError('Missing telescope close')
        if not any(row.get('study') and row['near'] for row in rows):
            raise ValueError('Missing simultaneous deck and sky')
    if proof.get('route') == 'spaceport':
        count=proof['cycles']
        ready=[r['id'] for r in rows if r['phase']=='ready']
        if ready!=['sky']+['spaceport','sky']*count:
            raise ValueError('Missing observatory / launch pad walk')
        for kind in ('sky','flight'):
            if sum(r['phase']=='study-close' and r['id']==kind for r in rows)!=count:
                raise ValueError('Missing release for '+kind)
            if not any(r['id']==kind and r.get('study') and r['near'] for r in rows):
                raise ValueError('Missing active study at '+kind)
    if proof.get('route') == 'campus':
        areas = ['metro', 'school', 'library', 'gym', 'rail', 'gym', 'library', 'school', 'metro']
        for step in ('request', 'ready', 'release'):
            if [row['id'] for row in rows if row['phase']==step] != areas:
                raise ValueError('Incomplete campus round trip at '+step)
    if proof.get('route') == 'interchange':
        ready=[r['id'] for r in rows if r['phase']=='ready']
        if ready!=['rail','shuttle','metro','shuttle','rail']:
            raise ValueError('Missing the ground / curb / subway return')
        expected=[]
        for area in ready[:-1]:
            stages=('bus-board','bus-arrive','bus-exit') if area=='shuttle' else (
                'ride-board','ride-depart','ride-arrive','ride-exit')
            expected.extend((area,stage) for stage in stages*2)
        rides=[r for r in rows if r['phase'].startswith(('bus-','ride-'))]
        if [(r['id'],r['phase']) for r in rides]!=expected or any(not r['near'] for r in rides):
            raise ValueError('Incomplete eight-leg interchange')
    if proof.get('route') == 'shuttle':
        rides=[r for r in rows if r['phase'].startswith('bus-')]
        expected=['bus-'+key for key in ('board','arrive','exit')]*2
        if [r['phase'] for r in rides]!=expected or any(r['id']!='shuttle' or not r['near'] for r in rides):
            raise ValueError('Missing the three-stop service')
        ready=[r['id'] for r in rows if r['phase']=='ready']
        loop=['fire','civic','shuttle','civic','fire','mall']
        if ready!=['rail','shuttle','mall']+loop*proof['cycles']:
            raise ValueError('Missing the return walk past the emergency services')
    if proof.get('route') in ('metro', 'station'):
        area = 'rail' if proof['route']=='station' else 'metro'
        if area=='rail':
            ready=[r['id'] for r in rows if r['phase']=='ready']
            if ready!=['rail']+['shuttle','rail']*proof['cycles']:
                raise ValueError('Missing station to shuttle walk or return')
        rides=[r for r in rows if r['phase'].startswith('ride-')]
        expected=['ride-'+key for key in ('board','depart','arrive','exit')]*proof['cycles']*2
        if [r['phase'] for r in rides]!=expected or any(r['id']!=area or not r['near'] for r in rides):
            raise ValueError('Incomplete ride or missing station')
    if proof.get('route') == 'gallery':
        for area in ('grid', 'wafer'):
            for phase in ('display-build', 'display'):
                if sum(r['phase'] == phase and r['id'] == area for r in rows) < proof['cycles']:
                    raise ValueError(f'Missing {area} {phase} events')
    live = None
    for row in rows:
        event, name = row['phase'], row['id']
        if event == 'request':
            if live:
                raise ValueError('New request before previous release')
            live = name
        if event in ('release', 'cancel'):
            if live != name:
                raise ValueError('Release with no matching request')
            live = None
    if live:
        raise ValueError('Last district still attached after returning to the plaza')
    if peak['total'] > proof['limit']:
        raise ValueError('Scene too large')
    frame_heap = proof['allocations']['heap'] or None
    event_heap = max((row['js'] for row in rows if row['js'] is not None), default=None)
    heap = max(filter(None, (frame_heap, event_heap)), default=None)
    return dict(route=proof.get('route', 'fire'), cycles=proof['cycles'], peak=peak,
                exchanges=len(loads)-1, releases=len(releases), events=len(rows),
                heap=heap, frame_heap=frame_heap, event_heap=event_heap,
                rss=proof['allocations']['linuxRendererPeakRSS'])


if __name__ == '__main__':
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('base', help='Previous commit or PR base ref')
    args.add_argument('head', nargs='?', default='HEAD')
    args.add_argument('--budget', type=Path, help='stdout from browser.py budget')
    args.add_argument('--proof', type=Path, help='compact JSON from crossings.py --proof')
    args.add_argument('--staged', action='store_true', help='Use staged files in place of the head tree')
    args.add_argument('--record', type=Path, help='Save site sizes and measurements without counting the report itself')
    opts = args.parse_args()
    if opts.staged and opts.head != 'HEAD':
        args.error('Use --staged with the current checkout')
    merge_base = git('merge-base', opts.base, opts.head).decode().strip()
    head = (git('write-tree') if opts.staged else git('rev-parse', opts.head)).decode().strip()
    result = dict(base=merge_base, head=head, files=files(merge_base, head))
    if opts.budget:
        result['budget'] = budget(opts.budget)
    if opts.proof:
        result['memory'] = crossing(opts.proof)
    if opts.record:
        if not opts.proof or not opts.budget:
            args.error('--record needs both --budget and --proof for the same site')
        snapshot = dict(scope='Local Chromium viewport, gzip level 6, bytes', physicalDevice=None,
                        base=merge_base, site=result['files']['site'],
                        streets=result['budget'], crossing=result['memory'])
        opts.record.write_text(json.dumps(snapshot, ensure_ascii=False, indent=2)+'\n')
    print(json.dumps(result, ensure_ascii=False, indent=2))
