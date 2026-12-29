"""Measure the 2048px PNGs. --baseline checks v002 + K09 without writing.

L/R mean screen left/right. The unit sample offsets are -60..60 inclusive.
Intervals in *_runs are [start, stop) measured along (1, dz)/hypot(1, dz).
Only fixed_pose rows are pooled. The early turn has different normals.
An empty width indicates an occluded or unbounded section. A pendant_span
is the distance between two visible outer edges, not a cloth pixel count.
"""
import argparse
import csv
import io
import json
from pathlib import Path

import cv2 as cv
import numpy as np


D = Path(__file__).resolve().parent
SHOT = D.parents[2]
ROOT = D.parents[5]
OUTPUT = ROOT / 'docs/review/trial/s3/v004/legwidth.csv'
NAMES = ('left_thigh', 'right_thigh', 'left_calf', 'right_calf')
FIXED = np.array([[874, 1000, .35], [1048, 986, -.78],
                  [792, 1147, .42], [1017, 1147, .38]])
OPEN = np.array([[862, 966, .45], [1012, 963, 0.0],
                 [782, 1134, .34], [988, 1131, .18]])
TURN = (0, .005, .01, .025, .05, .12, .24, .40, .58, .77, .90, .97, 1)
OFFSETS = np.arange(-60, 61)[:, None]


def track(n):
    # A common grid for both passes, even if the redraw changed a landmark.
    p = json.loads((D.parent / f'v002/tracks/{n:04d}.json').read_bytes())
    if p['n'] != n:
        raise ValueError(f'Wrong track index for {n}')
    return p


def path(version, n):
    if version == 'K09':
        with (SHOT / 'pick/attack_3_v011_key_selection.csv').open(encoding='utf-8-sig') as f:
            return ROOT / next(r[4] for r in csv.reader(f) if r[:3] == ['K09', '13', 'v007'])
    return D.parent / version / 'canvas' / f'astra_S3_src_{n:04d}_{version}_2048x1536.png'


def grid(n, pose, reference):
    if n is None:
        return 'reference', FIXED
    if n < 13:
        return 'turn_only', OPEN + (FIXED - OPEN) * TURN[n]
    points = FIXED.copy()
    for j, key in enumerate(('knee', 'farKnee')):
        points[j::2, :2] += np.subtract(pose[key], reference[key])
    return 'fixed_pose', points


def pendant_test(im, pose, xy, colors, lo, hi):
    # The sampled interruption can be the pale chain or star, not just the
    # blue drop. Require a nearby blue gem and an on-chain interruption.
    if pose is None:
        b, _, r, a = colors[lo + 60:hi + 60].T
        return bool(np.any((b > 150) & (b - r > 60) & (a > 128)))
    mounts = np.array([pose['blade'][k] for k in ('chain', 'star', 'crystal')])
    x, y = np.rint(mounts[2]).astype(int)
    b, _, r, a = im[y - 12:y + 13, x - 12:x + 13].astype(np.int16).transpose(2, 0, 1)
    if np.count_nonzero((b > 150) & (b - r > 60) & (a > 128)) < 6:
        return False
    gaps = xy[lo + 60:hi + 60]
    distance = np.full(len(gaps), np.inf)
    for start, end in zip(mounts, mounts[1:]):
        segment = end - start
        t = np.clip((gaps - start) @ segment / (segment @ segment), 0, 1)
        distance = np.minimum(distance, np.linalg.norm(gaps - start - t[:, None] * segment, axis=1))
    return bool(np.all(distance <= 17))


def measure(im, section, name, pose):
    cx, cy, dz = section
    xy = np.round([cx, cy] + OFFSETS * np.array([1, dz]) / np.hypot(1, dz)).astype(int)
    x, y = xy.T
    colors = im[y, x].astype(np.int16)
    b, _, r, a = colors.T
    cloth = (r < 125) & (a > 128) & (b < 155) & (b - r < 43)
    intervals = np.flatnonzero(np.diff(np.r_[False, cloth, False])).reshape(-1, 2) - 60
    runs = [(int(i), int(j)) for i, j in intervals if j - i >= 3]
    record = dict(px='', method='occluded', cx=round(cx, 5), cy=round(cy, 5),
                  dz=round(dz, 6), runs=' '.join(f'{i}:{j}' for i, j in runs))
    if name == 'right_thigh' and pose is not None and runs:
        # The ivory waist pennant can cover the inner contour as the body turns.
        # A gold rim touching that edge is not the boundary of the stocking.
        near = 60 + runs[0][0]
        border = colors[max(0, near - 3):near]
        if np.any((border[:, 2] - border[:, 0] > 35) & (border[:, 2] > 165)):
            record['method'] = 'occluded_pennant'
            return record
    if name == 'right_thigh' and len(runs) > 1:
        # Do not join tiny isolated dark highlights on a pendant to the leg.
        flanks = [(i, j) for i, j in runs if j - i >= 10]
        if len(flanks) != 2 or flanks != [runs[0], runs[-1]]:
            return record
        (left, lo), (hi, right) = flanks
        if not (-60 < left < 0 < right < 61 and 0 < hi - lo <= 26):
            return record
        if not pendant_test(im, pose, xy, colors, lo, hi):
            return record
        record.update(px=right - left, method='pendant_span_estimate')
    else:
        for first, stop in runs:
            if -60 < first <= 0 < stop < 61:
                record.update(px=stop - first, method='visible_run')
                break
    return record


def row(version, n, reference):
    source = path(version, n)
    im = cv.imdecode(np.frombuffer(source.read_bytes(), np.uint8), cv.IMREAD_UNCHANGED)
    if im is None or im.shape != (1536, 2048, 4) or im.dtype != np.uint8:
        raise ValueError(f'Expected 2048x1536 BGRA8: {source}')
    pose = track(n) if n is not None else None
    group, sections = grid(n, pose, reference)
    values = dict(version=version, frame=f'{n:04d}' if n is not None else 'K09',
                  group=group, file=source.name)
    for name, section in zip(NAMES, sections):
        record = measure(im, section, name, pose)
        values.update({f'{name}_{k}': v for k, v in record.items()})
    return values


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--baseline', action='store_true', help='Read v002 and K09 only. No file output.')
    baseline = parser.parse_args().baseline
    versions = ('v002',) if baseline else ('v002', 'v003')
    reference = track(48)
    rows = [row('K09', None, reference)]
    for version in versions:
        rows.extend(row(version, n, reference) for n in range(72))
    print('Screen left/right thigh, left/right calf (master px)')
    for item in rows:
        if item['frame'] not in ('K09', '0048'):
            continue
        sample = [item[f'{k}_px'] for k in NAMES]
        print(item['version'], item['frame'], sample, item['right_thigh_method'])
        expected = {'K09': [63, 83, 54, 55], 'v002': [42, 81, 53, 52]}.get(item['version'])
        if expected and sample != expected:
            raise ValueError(f'Unexpected reference section in {item["file"]}')
    for version in versions:
        fixed = [r for r in rows if r['group'] == 'fixed_pose' and r['version'] == version]
        for name in NAMES:
            vals = [r[f'{name}_px'] for r in fixed if r[f'{name}_px'] != '']
            missing = [r['frame'] for r in fixed if r[f'{name}_px'] == '']
            est = sum(r[f'{name}_method'] == 'pendant_span_estimate' for r in fixed)
            summary = (min(vals), float(np.median(vals)), max(vals)) if vals else None
            print(version, name, '0013..0071 min/median/max', summary,
                  'n', len(vals), 'estimates', est, 'occluded', missing)
    if baseline:
        return
    f = io.StringIO(newline='')
    writer = csv.DictWriter(f, fieldnames=list(rows[0]))
    writer.writeheader()
    writer.writerows(rows)
    data = f.getvalue().encode('utf-8-sig')
    if OUTPUT.exists():
        if OUTPUT.read_bytes() != data:
            raise FileExistsError(f'Refusing to replace a different review: {OUTPUT}')
    else:
        with OUTPUT.open('xb') as dest:
            dest.write(data)
    print(OUTPUT, len(rows), 'rows')


if __name__ == '__main__':
    main()
