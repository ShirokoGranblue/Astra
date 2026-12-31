"""Assemble the 72 Hz hurt_1 game take and verify the decoded review footage."""
import csv
import hashlib
import json
from pathlib import Path
import subprocess
import sys

import cv2 as cv
import numpy as np


HERE = Path(__file__).resolve().parent.relative_to(Path.cwd())
OUT = Path('docs/review/trial/hurt_1/runtime/v004/clean')
RIG = HERE.parent / 'rig/run01'
IMAGES = HERE / 'canvas/1024'
RECORDS = HERE / 'canvas/records'
RENDER = OUT / 'render'
BONES = ('buckle:collar', 'collar:head', 'collar:shoulder', 'shoulder:elbow',
         'elbow:wrist', 'wrist:fist', 'fist:guard', 'guard:tip', 'fist:pommel')
# Match the in-game cut at 0055 and the zero-based idle cel 1.
TAKE = ([(f'i{i:03}', 3) for i in range(21, 33)]
        + [(f'{i:04}', 2) for i in range(7, 56)]
        + [(f'i{i:03}', 3) for i in range(2, 26)])


def table(path):
    with Path(path).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def decode(path, expected):
    data = path.read_bytes()
    if hashlib.sha256(data).hexdigest() != expected:
        raise ValueError(f'Image digest mismatch: {path}')
    image = cv.imdecode(np.frombuffer(data, np.uint8), cv.IMREAD_UNCHANGED)
    if image is None or image.shape != (768, 1024, 4) or image.dtype != np.uint8:
        raise ValueError(f'Expected 1024 x 768 RGBA8: {path}')
    return data, image


def measure(rec, image, previous):
    alpha = image[:, :, 3]
    mask = alpha >= 128
    iou = (mask & previous).sum() / (mask | previous).sum() if previous is not None else 1

    def foot(left, right):
        yy, xx = np.where(mask[630:705, left:right])
        y = yy.max()
        xx = xx[yy == y]
        return np.array([left + (xx.min() + xx.max() + 1) / 2, 630 + y + .5])

    points = {k: np.array(rec['blade'][k]) / 2 for k in ('guard', 'fist', 'tip', 'pommel')}
    points.update(head=np.array(rec['head']) / 2, buckle=np.array(rec['body']['buckle']) / 2,
                  back=foot(345, 405), front=foot(493, 545), heel=foot(464, 492))
    checks = {'iou': round(float(iou), 7)}
    for key in ('fist', 'tip', 'pommel'):
        length = np.linalg.norm(points['guard'] - points[key])
        checks['guard_' + key] = round(float(length), 6)
        x, y = np.linspace(points['guard'], points[key], int(length) + 1)[2:-2].astype(int).T
        checks[key + '_gap'] = int((alpha[y, x] < 8).sum())
    for key, pt in points.items():
        checks[key + '_x'], checks[key + '_y'] = (round(float(v), 4) for v in pt)
    return checks, mask


def assemble():
    idle = {r['source']: r for r in table('docs/review/trial/godot/v001/sources.csv') if r['clip'] == 'idle'}
    exposures = RIG / 'exposures.csv'
    hurt = {int(r['n']): r['approved_png_sha256'] for r in table(exposures)} if exposures.is_file() else None
    frames = []
    previous = None
    for label, holds in TAKE:
        if holds == 3:
            path = Path(idle[label]['source_png'])
            digest = idle[label]['sha256_1024']
        else:
            path = RIG / 'canvas/1024' / (label + '.png')
            digest = hurt[int(label)] if hurt is not None else None
        record = (path.parent.parent / 'records' / (label + '.json')).read_bytes()
        rec = json.loads(record)
        if digest is None:
            digest = rec['1024']
        if rec['1024'] != digest or (holds == 2 and rec['n'] != int(label)):
            raise ValueError(f'Unexpected record: {label}')
        data, image = decode(path, digest)
        checks, previous = measure(rec, image, previous)
        frames.append((path, digest, data, record, checks))

    for folder in (IMAGES, RECORDS, OUT):
        if folder.exists():
            raise FileExistsError(folder)
    for folder in (IMAGES, RECORDS, OUT):
        folder.mkdir(parents=True)
    rows = []
    for pose, ((label, holds), (path, digest, data, record, checks)) in enumerate(zip(TAKE, frames, strict=True)):
        for rep in range(holds):
            n = len(rows)
            (IMAGES / f'{n:04}.png').write_bytes(data)
            (RECORDS / f'{n:04}.json').write_bytes(record)
            rows.append(dict(tick=n, seconds=f'{n/72:.9f}', pose=pose, frame=label, exposure=rep+1,
                             hold=holds, source=path.as_posix(), sha256=digest, **checks))
    with (OUT / 'frames.csv').open('x', encoding='utf-8-sig', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=rows[0])
        writer.writeheader()
        writer.writerows(rows)
    return rows


def deltas(rows):
    result = {}
    for tick in (36, 134, 137):
        a, b = rows[tick-1:tick+1]
        diff = {key[:-2]: round(float(np.hypot(b[key] - a[key], b[key[:-2] + '_y'] - a[key[:-2] + '_y'])), 4)
                for key in b if key.endswith('_x')}
        result[a['frame'] + '_' + b['frame']] = {'tick': tick, 'iou': b['iou'], 'distance_px': diff}
    # Use the same opaque pixel set for all three transitions, including
    # the old 0055, so fading alpha cannot hide an ink change.
    old = table(OUT.parents[1] / 'v003/clean/frames.csv')[132]
    if old['frame'] != '0055':
        raise ValueError('Unexpected previous return cut')
    images = [decode(Path(row['source']), row['sha256'])[1] for row in (old, rows[132], rows[134], rows[137])]
    mask = np.logical_and.reduce([image[:, :, 3] >= 250 for image in images])
    common = {'alpha_min': 250, 'pixels': int(mask.sum())}
    for name, first, second in [('v003_0055_i002', 0, 2), ('v004_0055_i002', 1, 2), ('i002_i003', 2, 3)]:
        d = cv.absdiff(images[first], images[second])[mask, :3]
        common[name] = dict(mae_rgb=round(float(d.mean()), 5), pixels_delta32=int((d.max(axis=1) >= 32).sum()))
    result['common_opaque'] = common
    return result


def review(rows):
    for variant in ([], ['--full']):
        subprocess.run(['node', HERE / 'seams.cjs', *variant], check=True)
    command = [sys.executable, '-B', '-X', 'utf8', 'motion-analysis/scripts/review.py', IMAGES,
               '--fps', '72', '--standing', '--secondary', 'pommel', '--ease', 'inOutSine', '--out', RENDER]
    for bone in BONES:
        command.extend(['--bone', bone])
    code = subprocess.run(command).returncode
    report = RENDER / 'review.json'
    if code not in (0, 2) or not report.is_file():
        raise RuntimeError(f'Incomplete review, exit {code}')
    audit = json.loads(report.read_text(encoding='utf-8'))
    motion = json.loads((RENDER / 'motion.json').read_text(encoding='utf-8'))
    engine = audit['godot']
    if (len(rows) != 206 or audit['tools']['records'] != 206 or motion['fps'] != 72
            or [f['sha256'] for f in motion['frames']] != [r['sha256'] for r in rows]
            or engine['bones'] != len(BONES) or engine['png_frames'] != 206 or engine['max_error_px'] > .1):
        raise ValueError('Exposure, source or skeleton mismatch')
    for name, fps in [('normal.mp4', 72), ('half.mp4', 36)]:
        video = audit['previews'][name]
        if video['frames'] != 206 or abs(video['seconds'] - 206/fps) > .00001:
            raise ValueError(f'Preview timing mismatch: {name}')
    if code == 2:
        print('Manual review flags retained:', audit['flag_counts'])
    return audit


if __name__ == '__main__':
    cv.setNumThreads(2)
    rows = assemble()
    summary = deltas(rows)
    audit = review(rows)
    summary['ranges'] = {k: [min(r[k] for r in rows), max(r[k] for r in rows)]
                         for k in rows[0] if k.startswith('guard_') or k.endswith(('_gap', '_x', '_y'))}
    summary['flags'] = audit['flag_counts']
    summary['status'] = audit['status']
    with (OUT / 'seams.json').open('x', encoding='utf-8') as f:
        json.dump(summary, f, ensure_ascii=False, indent=2)
    print(json.dumps(summary, ensure_ascii=False))
