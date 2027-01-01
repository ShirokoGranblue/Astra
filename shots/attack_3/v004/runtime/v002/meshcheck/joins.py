"""Check common end poses, slash starts and old/new world-space bone paths."""
import argparse
import json
from pathlib import Path

import numpy as np

from analyze import deform, read


def displacement(a, b):
    return float(np.linalg.norm(a-b, axis=-1).max()) / 2


def check(old, current, slash_old, slash):
    assert current['sha'] == slash['sha'] and old['sha'] == slash_old['sha']
    assert current['bones'] == slash['bones']
    idle = current['idle']
    triangles = sum(len(m['tri']) for m in current['meshes'].values())
    report = {'pack_sha256': current['sha'], 'prior_sha256': old['sha'],
              'triangles': triangles, 'bones': len(current['bones']),
              'samples': sum(c['n'] for s in (current, slash) for c in s['clips'])}
    for name, pose in [('upper_first', current['attack_2'][0]),
                       ('upper_last', current['attack_2'][-1]),
                       ('slash_last', slash['attack_3'][-1]),
                       ('idle_last', idle[-1])]:
        assert np.array_equal(idle[0], pose), name
    report['exact_idle001_bone_matches'] = ['upper_first', 'upper_last', 'slash_last', 'idle_last']
    order = [old['bones'].index(b) for b in current['bones']]
    new = current['attack_2'][:, :, 2:]
    prev = old['attack_2'][:, order, 2:]
    report['uppercut_max_1024px'] = {
        'at_keys': displacement(new[::4], prev[::4]), 'all': displacement(new, prev)}
    assert report['uppercut_max_1024px']['at_keys'] < 0.01
    starts = {}
    for clip, frame in zip(slash['clips'], [1, 32, 56, 79], strict=True):
        key = clip['key']
        assert not clip['underarm_visible_ticks']
        assert np.array_equal(slash[key], slash_old[key])
        assert np.array_equal(slash[key][24], slash['attack_3'][24])
        poses = np.stack([idle[(frame-1)*4], slash[key][0]])
        differences = []
        for name in current['meshes']:
            if name == 'Underarm_Skin':
                continue
            a, b = deform(current, name, poses)
            differences.append(displacement(a, b))
            assert np.array_equal(slash['meshes'][name]['weights'],
                                  slash_old['meshes'][name]['weights'])
        starts[key] = {'idle_frame': frame, 'max_mesh_1024px': max(differences)}
    report['slash_starts'] = starts
    return report


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('names', nargs=4, help='labels for old, merged, old slash and merged slash')
    parser.add_argument('--out', type=Path, required=True)
    args = parser.parse_args()
    report = check(*(read(n) for n in args.names))
    with args.out.open('x', encoding='utf8') as out:
        json.dump(report, out, indent=2)
        out.write('\n')
