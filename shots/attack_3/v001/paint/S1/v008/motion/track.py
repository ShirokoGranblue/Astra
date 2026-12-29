"""S1 0000..0071 source motion. No image output. Run with python -B track.py.

All coordinates in original 1920x1080-pixel units. Screen left is _l.
The zero for each vector is frame 0000, not the approved 16-frame cut, which is copied exactly from v007.
The motion of obscured hair and wing features is estimated explicitly below.
"""
from pathlib import Path
import json
import cv2 as cv
import numpy as np

HERE = Path(__file__).resolve().parent
RAW = HERE.parents[3] / 'raw/s01_t01'
cv.setNumThreads(1)


def read(i, mode=cv.IMREAD_GRAYSCALE):
    source = RAW / f'src_{i:04d}.png'
    picture = cv.imdecode(np.frombuffer(source.read_bytes(), dtype=np.uint8), mode)
    if picture is None or picture.shape[:2] != (1080, 1920):
        raise ValueError(f'Invalid source {i:04d}')
    return picture


# Feature centres at 0030, selected away from moving eyes and weapon.
MARKS = {
    'horn': (800, 202), 'ahoge': (874, 209), 'ahoge_root': (860, 242),
    'ear': (828, 295), 'chin': (884, 337), 'rose': (919, 277),
    'earring': (848, 337), 'neck': (874, 354), 'chest': (883, 383),
    'shoulder_l': (801, 392), 'shoulder_l_tip': (765, 420), 'shoulder_r': (936, 366),
    'wing_l_top': (627, 388), 'wing_r_top': (968, 338), 'wing_r_tooth': (1000, 484),
    'wing_r': (1074, 531), 'hair_upper': (713, 325), 'hair_loop': (676, 365),
    'hair_mid': (662, 439), 'hair_bend': (710, 413), 'hand': (1010, 581),
    'elbow': (981, 512), 'belt': (886, 454), 'waist_l': (850, 476), 'waist_r': (917, 476),
    'skirt_l_upper': (832, 506), 'skirt_l_inner': (778, 681), 'skirt_l_star': (761, 716),
    'skirt_l_edge': (682, 710), 'skirt_l_elbow': (727, 780), 'skirt_l_tip': (613, 832),
    'skirt_l_back': (684, 914), 'skirt_l_pleat': (741, 860),
    'knee_l': (810, 738), 'knee_r': (933, 737), 'leg_l': (853, 600), 'leg_r': (921, 600),
    'sash': (900, 648), 'sash_tip': (905, 693), 'ribbon_l': (822, 694), 'ribbon_r': (949, 689),
    'skirt_r_star': (1001, 723), 'skirt_r_top': (960, 582),
    'skirt_r_tip': (1035, 819), 'skirt_r_back': (968, 859),
    'cape_trim': (1005, 617), 'cape_star': (1025, 637),
    'inner_tip': (883, 803), 'back_train': (847, 829),
    'tail_base': (1063, 653), 'tail_mid': (1125, 779), 'tail_bend': (1068, 864),
    'tail_tip': (1004, 916), 'boot_l': (766, 942), 'boot_r': (984, 935)
}


def flow():
    """Track short intervals in both directions and pool a 3x3 patch per marker."""
    stencil = np.float32([(x, y) for x in (-3, 0, 3) for y in (-3, 0, 3)])
    start = np.float32(list(MARKS.values()))[:, None, :] + stencil
    start = start.reshape(-1, 1, 2)
    opts = dict(winSize=(21, 21), maxLevel=3, criteria=(
        cv.TERM_CRITERIA_EPS | cv.TERM_CRITERIA_COUNT, 40, .01))
    positions = np.zeros((72, len(MARKS), 2))
    for step in (-1, 1):
        prev = read(30)
        pts = start.copy()
        for i in range(30 + step, -1 if step < 0 else 72, step):
            nxt = read(i)
            new, status, _ = cv.calcOpticalFlowPyrLK(prev, nxt, pts, None, **opts)
            back, reverse, _ = cv.calcOpticalFlowPyrLK(nxt, prev, new, None, **opts)
            error = np.linalg.norm(back - pts, axis=2)
            valid = (error < .8) & (status != 0) & (reverse != 0)
            delta = (new - pts).reshape(len(MARKS), 9, 2)
            bad = ~valid.reshape(len(MARKS), 9)
            if np.any(bad):
                for j in np.unique(np.nonzero(bad)[0]):
                    choices = delta[j, ~bad[j]]
                    delta[j, bad[j]] = np.median(choices, axis=0) if len(choices) else 0
            pts += delta.reshape(-1, 1, 2)
            positions[i] = np.median((pts - start).reshape(len(MARKS), 9, 2), axis=1)
            prev = nxt
    return {k: positions[:, j] - positions[0, j] for j, k in enumerate(MARKS)}


def silhouette(frame):
    """Measure ends independently of tracked outlines obscured by the weapon."""
    b, g, r = read(frame, cv.IMREAD_COLOR)[360:820, 500:1080].astype(np.int16).transpose(2, 0, 1)
    y, x = np.mgrid[360:820, 500:1080]
    silver = (b > 161) & (b-r > 5) & (r > 144)

    def end(x0, x1, y0, y1, depth):
        m = silver & (x >= x0) & (x < x1) & (y >= y0) & (y < y1)
        low = int(y[m].max())
        return np.array([np.median(x[m & (y >= low-depth)]), low])

    cape = (x >= 980) & (y >= 747) & (y < 810) & (b-r > 31) & (b > 115) & (g < 128)
    edge = int(x[cape].max())
    cape_tip = np.array([edge, np.median(y[cape & (x >= edge-3)])])
    return {
        'wing_l': end(543, 564, 490, 564, 8),
        'hair_lower': (end(670, 712, 520, 559, 5) if frame < 18 else
                       end(670, 712, 520, 569, 5) if frame >= 62 else
                       end(670, 725, 520, 576, 5)),
        'hair_end': (end(730, 762, 520, 584, 5) if frame < 24 else
                     end(741, 777, 520, 585, 6) if frame < 26 else
                     end(741, 783, 520, 595, 6)),
        'cape_tip': cape_tip,
    }


def eased(t):
    t = np.clip(t, 0., 1.)
    return t*t*(3.-2.*t)


def bridge(p, left, right):
    """Bridge a short occlusion, honoring the incoming and outgoing tangents."""
    span = right - left
    t = np.arange(1, span)[:, None] / span
    m0 = (p[left]-p[left-3]) / 3
    m1 = (p[right+3]-p[right]) / 3
    p[left+1:right] = (1-eased(t))*p[left] + eased(t)*p[right] + span*t*(1-t)*(
        (1-t)*m0 - t*m1)


def reacquire(tracks):
    # At the end of the lift, the guard hides the inner loop, but the outer
    # arch, outer wave and a small part of the wing rib are visible again.
    # Match these against the first exposure, never the moving blade.
    first = read(0)
    marks = [('hair_mid', 665, 441, 12, 9, 48, .68),
             ('hair_loop', 684, 322, 17, 15, 48, .85),
             ('wing_l_top', 640, 400, 16, 16, 54, .86)]
    for i in range(48, 72):
        current = read(i)
        for name,x,y,a,b,start,threshold in marks:
            if i < start:
                continue
            radius = 26
            window = current[y-b-radius:y+b+radius, x-a-radius:x+a+radius]
            template = first[y-b:y+b, x-a:x+a]
            corr = cv.matchTemplate(window, template, cv.TM_CCOEFF_NORMED)
            _, score, _, pos = cv.minMaxLoc(corr)
            if score < threshold:
                raise ValueError(f'Lost {name} on {i:04d} ({score:.3f})')
            mix = eased((i-start)/10)
            tracks[name][i] += mix * (np.array(pos)-radius-tracks[name][i])

    # The bend itself stays behind the forearm. Transfer the shallower
    # movement of the visible adjacent locks, retaining v007 through 0048.
    mid = tracks['hair_mid']*.58 + tracks['hair_upper']*.42
    q = eased(np.arange(24)[:,None]/14)
    tracks['hair_bend'][48:] += q*(mid[48:]-tracks['hair_bend'][48:])


def compute():
    approved = json.loads((HERE.parents[1]/'v007/motion/tracks.json').read_text())
    if list(approved) != [f'{i:04d}' for i in range(30, 46)]:
        raise ValueError('Missing approved 0030..0045 motion')
    tracks = flow()
    events = [silhouette(i) for i in range(72)]
    for k in events[0]:
        # The last curl starts behind the hand. Zero is from the registered
        # plate at (710,837), mapped into source-space coordinates.
        zero = np.array((739., 589.)) if k == 'hair_end' else events[0][k]
        tracks[k] = np.array([row[k] - zero for row in events])

    # The sword hand crosses the lower lock, then reveals the inner curl.
    bridge(tracks['hair_lower'], 17, 26)
    tip = tracks['hair_end']
    tip[:16] = tracks['hair_lower'][:16] + eased((np.arange(16)[:,None]-4)/12)*(
        tip[16]-tracks['hair_lower'][16])
    bridge(tip, 21, 27)

    # The guard masks two wing-tip exposures and passes over the upper rib.
    w = tracks['wing_l']
    w[29:31] = w[28] + np.array([[1/3], [2/3]])*(w[31]-w[28])
    for key, last, a, b, mix in (
        ('hair_mid', 33, 'hair_lower', 'hair_upper', .62),
        ('hair_bend', 38, 'hair_lower', 'hair_upper', .52),
        ('wing_l_top', 38, 'wing_l', 'wing_r_top', .57),
    ):
        ref = tracks[a] * mix + tracks[b] * (1-mix)
        tracks[key][last+1:] = tracks[key][last] + ref[last+1:] - ref[last]
    # Do not follow the grip as it enters the inner loop at 0048.
    tracks['hair_loop'][49:] = tracks['hair_loop'][48] + .42 * (
        tracks['hair_upper'][49:]-tracks['hair_upper'][48])
    reacquire(tracks)

    # Bridge the source contour change when the forelock and small horn separate.
    bridge(tracks['ahoge'], 48, 53)

    # v007 zero-phase kernel. Extend the end hold, preserve the true rest
    # position on 0000, and retain the residual motion into 0071.
    kernel = np.array([1,6,15,20,15,6,1], dtype=float) / 64
    filtered = {}
    for key, p in tracks.items():
        q = np.pad(p, ((3,3), (0,0)), mode='edge')
        q = np.array([kernel @ q[i:i+7] for i in range(72)])
        q[:4] -= (1-eased(np.arange(4)[:,None]/3))*q[0]
        filtered[key] = np.round(q, 3).tolist()

    result = {}
    for i in range(72):
        frame = f'{i:04d}'
        row = {k: v[i] for k, v in filtered.items()}
        if frame in approved:
            for key, pair in row.items():
                if np.max(np.abs(np.array(pair)-approved[frame][key])) > .01:
                    raise ValueError(f'Unexpected motion at {frame} {key}')
            row = approved[frame]
        result[frame] = row
    validate(result, approved)
    return result


def validate(result, approved):
    keys = list(approved['0030'])
    if len(keys) != 59 or any(list(v) != keys for v in result.values()):
        raise ValueError('Wrong landmark set')
    if any(result[i] != row for i,row in approved.items()):
        raise ValueError('Approved motion has changed')
    a = np.array([list(row.values()) for row in result.values()])
    if not np.isfinite(a).all() or a[0].any() or np.abs(a).max() > 50:
        raise ValueError('Invalid motion range')
    speed = np.linalg.norm(np.diff(a, axis=0), axis=2)
    dv = np.linalg.norm(np.diff(a, 2, axis=0), axis=2)
    for i in (29, 45):
        print(f'{i:04d} -> {i+1:04d}: max {speed[i].max():.3f} px, '
              f'max velocity change {dv[i-1:i+1].max():.3f} px/frame')
    for label,data,limit in [('step', speed, 3.6), ('velocity change', dv, .90)]:
        f,j = np.unravel_index(data.argmax(),data.shape)
        print(f'Max {label}: {data[f,j]:.3f} for {keys[j]} after {f:04d}')
        if data[f,j] > limit:
            raise ValueError(f'Excess {label} for {keys[j]}')
    if dv[[28,29,44,45]].max() > .6:
        raise ValueError('Discontinuity at a v007 boundary')


if __name__ == '__main__':
    data = compute()
    dest = HERE / 'tracks.json'
    encoded = json.dumps(data, indent=2, allow_nan=False) + '\n'
    if dest.exists():
        if dest.read_text(encoding='utf-8') != encoded:
            raise FileExistsError(f'Result differs from {dest}')
    else:
        with dest.open('x', encoding='utf-8', newline='\n') as f:
            f.write(encoded)
    print('Validated', len(data), 'frames and', len(data['0030']), 'landmarks')
