"""S1 0030..0045 source motion. No image output. Run with python -B track.py.

All coordinates in original 1920x1080-pixel units. Screen left is _l.
The zero for each vector is frame 0000, not the selected 16-frame cut.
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
    positions = np.zeros((49, len(MARKS), 2))
    for step in (-1, 1):
        prev = read(30)
        pts = start.copy()
        for i in range(30 + step, -1 if step < 0 else 49, step):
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
        'hair_lower': end(670, 725 if frame else 712, 520, 576 if frame else 559, 5),
        'hair_end': end(741, 783, 520, 595, 6),
        'cape_tip': cape_tip,
    }


def compute():
    tracks = flow()
    events = {i: silhouette(i) for i in [0, *range(27, 49)]}
    for k in events[0]:
        # The last inner curl is behind the original arm in 0000. Its zero is
        # the matching visible curl in the registered hair plate (710, 837)
        # mapped into source space. Other endpoints use the actual 0000 rim.
        zero = np.array((739., 589.)) if k == 'hair_end' else events[0][k]
        path = np.zeros((49, 2))
        for i in range(27, 49):
            path[i] = events[i][k] - zero
        tracks[k] = path

    # Guard crosses the left tip. Bridge only the two hidden positions.
    for i in (29, 30):
        tracks['wing_l'][i] = tracks['wing_l'][28] + (i-28)/3 * (
            tracks['wing_l'][31] - tracks['wing_l'][28])

    # Sword and hand obscure the middle curl during the turn, then pass over
    # the wing. Preserve measured offsets at the last reliable location and
    # infer follow-through from two neighbours of the same material.
    for key, last, a, b, mix in (
        ('hair_mid', 33, 'hair_lower', 'hair_upper', .62),
        ('hair_bend', 38, 'hair_lower', 'hair_upper', .52),
        ('wing_l_top', 38, 'wing_l', 'wing_r_top', .57),
    ):
        ref = tracks[a] * mix + tracks[b] * (1-mix)
        tracks[key][last+1:] = tracks[key][last] + ref[last+1:] - ref[last]

    # Symmetric zero-lag smoothing; use real surrounding exposures on both
    # sides and do not force the cut endpoints back to the neutral pose.
    kernel = np.array([1, 6, 15, 20, 15, 6, 1], dtype=float) / 64
    result = {}
    for i in range(30, 46):
        result[f'{i:04d}'] = {
            name: np.round(kernel @ path[i-3:i+4], 3).tolist()
            for name, path in tracks.items()
        }
    for key in result['0030']:
        path = np.array([row[key] for row in result.values()])
        if not np.isfinite(path).all() or np.abs(path).max() > 50 or np.abs(np.diff(path, axis=0)).max() > 4:
            raise ValueError(f'Unstable landmark {key}: {path}')
    return result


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
