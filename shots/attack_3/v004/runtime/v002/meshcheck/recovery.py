"""Only permit named uppercut secondary-motion changes between keys 65 and 72."""
import argparse
import json
from pathlib import Path

import numpy as np

from analyze import read


SWORD = 'Steel Hilt Drop'.split()
HANDS = ('UpperR ForeR Grip UpperL ForeL HandL WebL LittleL LittleTipL ThirdL '
         'ThirdTipL MiddleL MiddleTipL IndexL IndexTipL ThumbL').split()
HAIR = 'Cowlick FarTress FarFringe EarLock HairRoot HairWave HairTips'.split()
CLOTH = ('BeltSilk MantleRoot MantleFold MantleHem TuckL Lining LiningHem LiningSide '
         'SkirtR FoldR HemR SkirtL FoldL HemL ReverseHem ReturnL').split()
SECONDARY = set(HAIR + CLOTH)


def per_bone_delta(a, b):
    # Root and endpoint in the skeleton's 2048px art space.
    return np.linalg.norm((a - b)[:, :, 2:], axis=-1).max(axis=2) / 2


def steps(a):
    # Key-to-key distance for each root and tip, keeping the larger motion.
    points = a[64 * 4::4]
    return per_bone_delta(points[1:], points[:-1])


def rounded(values):
    return np.round(values, 7).tolist()


def compare(original, previous, current, old_slash, slash, allowed):
    names = current['bones']
    assert previous['bones'] == names and len(names) == len(set(names)) == 96
    assert allowed and allowed <= SECONDARY and allowed <= set(names)
    # Compare both sides of the final change. Previous and current use the
    # same rig, so every protected world transform must be exactly equal.
    assert previous['sha'] == old_slash['sha'] and current['sha'] == slash['sha']
    assert old_slash['bones'] == slash['bones'] == names
    assert old_slash['clips'] == slash['clips']
    for entry in slash['clips']:
        clip = entry['key']
        assert np.array_equal(slash[clip], old_slash[clip])
        assert np.array_equal(slash[clip][24], slash['attack_3'][24])
    for endpoint in (current['attack_2'][0], current['attack_2'][-1],
                     slash['attack_3'][-1], current['idle'][-1]):
        assert np.array_equal(endpoint, current['idle'][0])
    report = {'pack_sha256': current['sha'], 'prior_sha256': previous['sha'],
              'original_pack_sha256': original['sha'], 'exact_idle001_matches': 4,
              'slash_matches_previous': True}
    report['allowed_keys_66_to_71'] = sorted(allowed)
    assert np.array_equal(current['idle'], previous['idle'])
    assert previous['clips'] == current['clips']
    assert np.array_equal(current['inverse'], previous['inverse'])
    for mesh, m in current['meshes'].items():
        base = previous['meshes'][mesh]
        assert m['bones'] == base['bones']
        for key in ('points', 'uv', 'tri', 'weights', 'alpha'):
            assert np.array_equal(m[key], base[key]), (mesh, key)

    live, prior = current['attack_2'], previous['attack_2']
    original_clip = original['attack_2'][:, [original['bones'].index(n) for n in names]]
    assert live.shape == prior.shape == original_clip.shape == (289, 96, 4, 2)
    samples = np.arange(len(live))
    fixed_bones = np.array([name not in allowed for name in names])
    # The quarter-ticks on 65->66 and 71->72 interpolate the edited keys.
    fixed_time = (samples <= 65*4) | (samples == 72*4)
    protected = fixed_time[:, None] | fixed_bones[None, :]
    changed = np.any(live != prior, axis=(-1, -2))
    bad = np.argwhere(changed & protected)
    if len(bad):
        raise ValueError([(names[j], i/4) for i, j in bad[:10]])
    initial_delta = per_bone_delta(live, original_clip)
    protected_delta = np.where(protected, initial_delta, 0)
    assert protected_delta[::4].max() < .01
    assert protected_delta.max() < .03
    report['protected_world_poses'] = {
        'key_count': int(protected[::4].sum()),
        'quarter_sample_count': int(protected.sum()),
        'max_vs_first_merged': 0,
        'max_vs_original_key': float(protected_delta[::4].max()),
        'max_vs_original_all': float(protected_delta.max())}

    groups = dict(sword=SWORD, hands_and_arms=HANDS, hair=HAIR, clothing=CLOTH)
    rest = set(names).difference(*groups.values())
    groups['body_and_other'] = [n for n in names if n in rest]
    assert sum(map(len, groups.values())) == len(names)
    report['groups'] = {}
    delta = per_bone_delta(live, prior)
    old_steps, new_steps = steps(prior), steps(live)
    for key, group in groups.items():
        indices = [names.index(n) for n in group]
        report['groups'][key] = {
            'bones': group,
            'changed': [names[i] for i in indices if changed[:, i].any()],
            'max_vs_previous_key': float(delta[::4, indices].max()),
            'max_vs_previous_all': float(delta[:, indices].max()),
            'max_vs_original_protected_key': float(protected_delta[::4, indices].max()),
            'max_vs_original_protected_all': float(protected_delta[:, indices].max())}
    report['key_steps_from_64_to_72'] = {}
    for name in sorted(allowed):
        i = names.index(name)
        report['key_steps_from_64_to_72'][name] = {
            'before': rounded(old_steps[:, i]), 'after': rounded(new_steps[:, i]),
            'changed_keys': np.flatnonzero(changed[::4, i]).tolist(),
            'peak_change': float(delta[:, i].max())}
    return report


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('names', nargs=5, help='original, previous, revised, previous slash, revised slash')
    parser.add_argument('--allow', required=True, nargs='+')
    parser.add_argument('--out', type=Path, required=True)
    args = parser.parse_args()
    result = compare(*(read(n) for n in args.names), set(args.allow))
    with args.out.open('x', encoding='utf8') as out:
        json.dump(result, out, indent=2)
        out.write('\n')
