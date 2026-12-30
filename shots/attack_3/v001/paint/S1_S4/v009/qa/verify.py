"""Measure the v009 transparent cels in screen pixels. No artwork is written.

Run with no arguments to compare all speeds. Use 100 for v007 alone or
400 to compare just that version with the v007 baseline.
"""
import argparse
import csv
import hashlib
import json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import cv2 as cv
import numpy as np

HERE = Path(__file__).resolve().parent
SERIES = HERE.parent
CHECK = SERIES.parents[2] / 'review/s01_s04_v007/check'
FOCUS = np.asarray(json.loads((CHECK/'focus.js').read_text(encoding='utf8').split('=')[1].strip().rstrip(';')))
FPS = {100: 24, 400: 96}
# Inclusive target frame of each transition. Frame 000 has no predecessor.
SPANS = {'all': (1, 147), 'S1': (1, 56), 'S2': (57, 83), 'S3': (84, 85),
         'S4': (86, 147), 'sweep': (58, 98)}
# Stay away from the moving roots. Never use the crop edge as a landmark.
BOX = {'hair': (458, 458, 760, 831), 'hem': (296, 917, 688, 1324),
       'tail': (1035, 1128, 1255, 1340)}
LK = dict(winSize=(23, 23), maxLevel=3,
          criteria=(cv.TERM_CRITERIA_EPS | cv.TERM_CRITERIA_COUNT, 25, .012))


def canvas(rate):
    if rate == 100:
        return SERIES.parent/'v007/canvas', 'astra_S1-S4_v007_'
    return SERIES/f'r{rate}/canvas', f'astra_S1-S4_v009_{rate}_'


def foot(alpha):
    out = []
    for l, r in ((690, 810), (986, 1090), (928, 984)):
        band = alpha[1260:1410, l:r] >= 128
        y = np.flatnonzero(band.any(1))[-1]
        x = np.flatnonzero(band[y])
        out.extend([l+(x[0]+x[-1]+1)/2, 1260+y+.5])
    return out


def patch(image, point, radius):
    x, y = np.rint(point).astype(int)
    return image[y-radius:y+radius+1, x-radius:x+radius+1].copy()


def region(image, f, name):
    x, y, r, b = BOX[name]
    pad = 40
    x -= pad
    y -= pad
    rgb = image[y:b+pad, x:r+pad]
    blue, green, red, alpha = cv.split(rgb)
    gray = cv.cvtColor(rgb, cv.COLOR_BGRA2GRAY)
    a = alpha.astype(np.uint16)
    gray = ((gray.astype(np.uint16)*a + (255-a)*50 + 127)//255).astype(np.uint8)
    # Only pale curls and the ivory tip. Exclude wing membrane, dark panels,
    # hand and moving blade before selecting corners at cel boundaries.
    if name == 'hem':
        mask = (alpha >= 128).astype(np.uint8)
    else:
        pale = (alpha >= 200) & (blue >= 231) & (red >= 220) & (green >= 208)
        mask = (pale & (blue > red)).astype(np.uint8)
    mask = cv.dilate(mask, np.ones((9, 9), np.uint8))
    hand, tip = f[4:6] - (x, y), f[8:10] - (x, y)
    axis = (tip - hand) / np.linalg.norm(tip - hand)
    cv.line(mask, tuple(np.rint(hand-125*axis).astype(int)),
            tuple(np.rint(tip).astype(int)), 0, 46)
    cv.circle(mask, tuple(np.rint(hand).astype(int)), 82, 0, -1)
    mask[:pad] = mask[-pad:] = 0
    mask[:, :pad] = mask[:, -pad:] = 0
    return gray, mask


def movement(first, second, fps):
    a, u = first
    b, v = second
    start = cv.goodFeaturesToTrack(a, 90, .0007, 10, mask=u, blockSize=7)
    if start is None:
        return '', 0
    end, ok, err = cv.calcOpticalFlowPyrLK(a, b, start, None, **LK)
    back, rev, _ = cv.calcOpticalFlowPyrLK(b, a, end, None, **LK)
    dx = np.linalg.norm(back - start, axis=2)
    xx, yy = np.rint(end[:, 0]).astype(int).T
    h, w = v.shape
    valid = (ok > 0) & (rev > 0) & (err < 17) & (dx < 1.65)
    valid[:, 0] &= v[yy.clip(0, h-1), xx.clip(0, w-1)] > 0
    dist = np.linalg.norm(end-start, axis=2)[valid]
    # Occlusion is missing data, never a zero-speed hold.
    return (round(float(np.median(dist))*fps, 4) if len(dist) >= 3 else '', len(dist))


def inspect(path, i, templates):
    src = path.read_bytes()
    im = cv.imdecode(np.frombuffer(src, np.uint8), cv.IMREAD_UNCHANGED)
    if im is None or im.shape != (1536, 2048, 4) or im.dtype != np.uint8:
        raise ValueError(f'Expected RGBA8 2048x1536: {path}')
    alpha = im[:, :, 3]
    f = FOCUS[i]
    edge = any(a.any() for a in (alpha[0], alpha[-1], alpha[:, 0], alpha[:, -1]))
    footpos = foot(alpha)
    pts = np.linspace(f[4:6], f[8:10], 304)[2:-2]
    x, y = np.rint(pts).astype(int).T
    gaps = int((cv.dilate(alpha, np.ones((3, 3), np.uint8))[y, x] < 8).sum())
    count = cv.connectedComponents((alpha > 0).astype(np.uint8), connectivity=8)[0]-1
    row = dict(frame=i, components=count, border=int(edge), axis_gaps=gaps,
               sha256=hashlib.sha256(src).hexdigest())
    row.update(zip('foot_x foot_y toe_x toe_y heel_x heel_y'.split(), footpos))
    core = {}
    for name, point in [('hand', f[4:6]), ('face', f[:2]), ('torso', f[2:4])]:
        sample = patch(im, point, 26)
        center = sample[10:-10, 10:-10]
        template = templates[i][name] if templates else center.copy()
        core[name] = template
        row[name+'_mae'] = round(float(cv.absdiff(template, center).mean()), 4)
        # Search against the same drawing in v007. A flat patch has no unique
        # minimum, so retain zero when the full patch already matches exactly.
        offset = (10, 10)
        if row[name+'_mae'] > 0:
            offset = cv.minMaxLoc(cv.matchTemplate(sample, template, cv.TM_SQDIFF))[2]
        row[name+'_dx'], row[name+'_dy'] = offset[0]-10, offset[1]-10
    panels = {name: region(im, f, name) for name in BOX}
    return row, core, panels


def write(name, rows):
    with (HERE/name).open('w', encoding='utf8', newline='') as stream:
        writer = csv.DictWriter(stream, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)


def run(rate, templates):
    directory, stem = canvas(rate)
    paths = [directory/f'{stem}{i:04d}_2048x1536.png' for i in range(148)]
    if sorted(directory.glob('*_2048x1536.png')) != paths:
        raise ValueError(f'Need 148 numbered full-size cels in {directory}')
    fps = FPS[rate]
    rows, reference, old = [], [], None
    with ThreadPoolExecutor(max_workers=4) as pool:
        work = [pool.submit(inspect, p, i, templates) for i, p in enumerate(paths)]
        for i, task in enumerate(work):
            row, core, panels = task.result()
            reference.append(core)
            row['seconds'] = round(i/fps, 6)
            for name in BOX:
                speed, samples = movement(old[name], panels[name], fps) if i else ('', 0)
                row[name+'_px_s'] = speed
                row[name+'_tracks'] = samples
            rows.append(row)
            old = panels
            work[i] = None
    write(f'tracks_{rate}.csv', rows)
    feet = (761, 1347.5, 1031, 1340.5, 969, 1334.5)
    foot_keys = 'foot_x foot_y toe_x toe_y heel_x heel_y'.split()
    issues = {
        'foot': [r['frame'] for r in rows if tuple(r[k] for k in foot_keys) != feet],
        'edge': [r['frame'] for r in rows if r['border']],
        'islands': [r['frame'] for r in rows if r['components'] != 1],
        'axis': [r['frame'] for r in rows if r['axis_gaps']],
        'hand': [r['frame'] for r in rows if abs(r['hand_dx']) > 1 or abs(r['hand_dy']) > 1],
    }
    print(rate, 'unique', len({r['sha256'] for r in rows}), 'issues', issues)
    print('Largest template offsets and mean channel errors:')
    for name in ('hand','face','torso'):
        print(name, max(np.hypot(r[name+'_dx'],r[name+'_dy']) for r in rows),
              max(r[name+'_mae'] for r in rows))
    return rows, reference, any(issues.values()) or len({r['sha256'] for r in rows}) != 148


def summarize(rate, rows, base):
    lines = []
    for span, (a, b) in SPANS.items():
        for name in BOX:
            k = name+'_px_s'
            both = [i for i in range(a, b+1) if rows[i][k] != '' and base[i][k] != '']
            if not both:
                continue
            speed = [rows[i][k] for i in both]
            current = np.mean(speed)
            old = np.mean([base[i][k] for i in both])
            lines.append(dict(rate=rate, fps=FPS[rate], span=span, region=name,
                              samples=len(both), possible=b-a+1, v007_px_s=round(old, 3),
                              measured_px_s=round(current, 3), ratio=round(current/old, 4) if old else '',
                              p95_px_s=round(np.percentile(speed, 95), 3),
                              max_px_s=round(max(speed), 3), peak_frame=both[np.argmax(speed)]))
            if span == 'all':
                print(name, len(both), 'pairs, px/s', round(current, 2), 'ratio', lines[-1]['ratio'],
                      'peak', lines[-1]['max_px_s'], 'at', lines[-1]['peak_frame'])
    write(f'summary_{rate}.csv', lines)


if __name__ == '__main__':
    cv.setNumThreads(1)
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('rates', nargs='*', type=int)
    args = parser.parse_args()
    rates = set(args.rates) if args.rates else set(FPS)
    if not rates.issubset(FPS):
        parser.error('valid rates: 100 400')
    base, samples, failed = run(100, None)
    summarize(100, base, base)
    for rate in sorted(rates - {100}):
        rows, _, bad = run(rate, samples)
        failed |= bad
        summarize(rate, rows, base)
    if failed:
        raise SystemExit('Frame integrity, grip or foot check failed. See tracks_*.csv.')
