"""Measure the new silhouettes and discontinuities independently of the sword."""
from pathlib import Path
import argparse
import csv
import json
import cv2 as cv
import numpy as np

ROOT = Path(__file__).resolve().parent
REPORT = ROOT.parents[5]/'docs/review/trial/s1/v011'
TRACKS = json.loads((ROOT/'motion/tracks.json').read_text('utf8'))
PIXELS = 64/45
# Local windows exclude adjacent folds. Isolate the purple inner hem and
# pale tail separately where either passes close to a dark leather boot.
CORNERS = {
    'tail_tip': (1063, 1264, 31, 20, 1, 'max'),
    'skirt_l_tip': (490, 1162, 29, 26, 0, 'min'),
    'skirt_l_back': (592, 1283, 30, 23, 1, 'max'),
    'skirt_r_back': (1000, 1224, 29, 20, 1, 'max'),
    'wing_r': (1178, 782, 26, 30, 1, 'max'),
}


def landmark(img, name, shift):
    x, y, w, h, axis, side = CORNERS[name]
    x0, y0 = int(x + round(shift[0])) - w, int(y + round(shift[1])) - h
    part = img[y0:y0+2*h, x0:x0+2*w]
    b, g, r, a = (z.astype(np.int16) for z in cv.split(part))
    allow = a >= 64
    if name == 'tail_tip':
        allow &= b > 166
    if name == 'skirt_r_back':
        # Use the light edge of the lining, excluding the darker indigo
        # tab on the ankle and the metal highlight behind this point.
        allow &= (b >= 156) & (r >= 129) & (b-r >= 7) & (r < 178) & (g < 167)
        allow[1238-y0:] = False  # gem on the boot below the hem
    ys, xs = np.nonzero(allow)
    v = [xs+x0, ys+y0]
    k = v[axis]
    pick = k == (k.min() if side=='min' else k.max())
    return np.array([np.median(z[pick]) for z in v])


def assess(folder, dry):
    rows = []
    assert len(TRACKS) == 72
    for i in range(72):
        frame = f'{i:04d}'
        track = TRACKS[frame]
        src = folder/f'astra_S1_src_{frame}_v001_2048x1536.png'
        img = cv.imdecode(np.frombuffer(src.read_bytes(),np.uint8),cv.IMREAD_UNCHANGED)
        m = ROOT.parent/'v007' if 30<=i<=45 else ROOT
        region = np.s_[250:1360,398:1300]
        covered = np.fromfile(m/f'lock/{frame}.a8',np.uint8).reshape(1536,2048)[region] > 0
        visible = img[region]
        rgba = visible.astype(np.float32)
        rgba[:,:,:3] *= rgba[:,:,3:]/255.
        new = {'frame':frame, 'body_difference':0, 'outline_area':0}
        if i:
            outside = ~(covered | prior)
            delta = np.abs(rgba-before)
            delta[~outside] = 0
            new['body_difference'] = round(float(delta.sum()/(4*255)),2)
            new['outline_area'] = round(float(np.sum(delta[:,:,3][outside])/255),2)
        before, prior = rgba, covered
        for name in CORNERS:
            shift = PIXELS*np.array(track[name])
            xy = landmark(img, name, shift)
            for ax, pos, offset in zip('xy',xy,shift):
                new[name+'_'+ax] = float(pos)
                new[name+'_d'+ax] = round(offset,3)
        rows.append(new)
    for n in (30,46):
        print('Seam',n, 'body difference around cut', [r['body_difference'] for r in rows[n-2:n+3]])
    print('Body maximum', max((r['body_difference'],r['frame']) for r in rows))
    spikes = []
    for name in CORNERS:
        for ax in 'xy':
            pts=np.array([r[name+'_'+ax] for r in rows])
            target=np.array([r[name+'_d'+ax] for r in rows])
            residual=pts-target
            variation=np.abs(residual-np.median(residual))
            print(name,ax,'range',float(np.ptp(pts)),round(float(np.ptp(target)),2),'residual',round(float(variation.max()),2),'at',int(variation.argmax()))
            if variation.max()>2.0:
                spikes.append((name,ax,np.where(variation>2)[0].tolist()))
    if spikes:
        raise ValueError(f'Check masks, trajectory or contact at {spikes}')
    if not dry:
        with (REPORT/'movement.csv').open('x',newline='',encoding='utf8') as f:
            writer=csv.DictWriter(f,fieldnames=list(rows[0]))
            writer.writeheader()
            writer.writerows(rows)


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--proof',type=Path)
    opts=p.parse_args()
    assess(opts.proof or ROOT/'canvas', opts.proof is not None)
