"""Measure visible RGB and matte changes on the first nine 2048 master cels."""
import argparse
import csv
from pathlib import Path
import cv2 as cv
import numpy as np

HERE = Path(__file__).resolve().parent
AREAS = {
    'hair': (562,438,772,782), 'face': (810,348,980,463), 'horn': (781,260,981,348),
    'chest': (830,475,980,630), 'ear': (790,383,847,513), 'belt': (837,630,987,734),
    'free arm': (1038,676,1140,864), 'left wing': (423,565,561,828), 'right wing': (1075,435,1192,750),
    'train L': (464,931,762,1290), 'train R': (1029,875,1144,1214),
    'thigh L': (792,793,882,906), 'thigh R': (920,785,1007,907),
    'knee L': (769,990,852,1090), 'knee R': (918,989,1015,1099),
    'shin L': (728,1091,829,1211), 'shin R': (930,1100,1010,1210),
    'shoe L': (704,1212,810,1362), 'shoe R': (940,1212,1087,1362),
    'tail': (1148,836,1310,1297), 'sash': (890,703,945,1038), 'guard': (545,460,630,548),
    'arm': (630,554,761,698), 'near shoulder': (743,492,833,585), 'body': (420,267,1308,1360),
}

def measure(src, dest):
    cv.setNumThreads(1)
    if (src/'canvas').is_dir():
        src = src/'canvas'
    stats = {name: [] for name in AREAS}
    for i in range(9):
        f = src/f'astra_S2_src_{i:04d}_v001_2048x1536.png'
        p = cv.imdecode(np.frombuffer(f.read_bytes(), np.uint8), cv.IMREAD_UNCHANGED)
        assert p.shape == (1536,2048,4), f
        if i:
            for name,(x,y,X,Y) in AREAS.items():
                a = p[y:Y,x:X].astype(np.int16)
                b = last[y:Y,x:X].astype(np.int16)
                common = (a[:,:,3]>200) & (b[:,:,3]>200)
                diff = np.abs(a[:,:,:3]-b[:,:,:3]).mean(axis=2)
                stats[name].append((round(float(diff[common].mean()),2),
                    int(np.sum((diff>30)&common)),int(np.sum((a[:,:,3]>=128)!=(b[:,:,3]>=128)))))
        last = p
    rows = [['region','frame','MAEinside','pixels_gt30','alpha_delta']]
    for name, values in stats.items():
        print(name, values[0], 'median 2-4', tuple(np.median(values[1:4],axis=0).tolist()))
        rows.extend([name,i+1,*s] for i,s in enumerate(values))
    if dest.exists():
        with dest.open(encoding='utf-8-sig', newline='') as f:
            assert list(csv.reader(f)) == [list(map(str,r)) for r in rows], dest
    else:
        with dest.open('x',encoding='utf8',newline='') as f:
            csv.writer(f).writerows(rows)

if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('folder',type=Path,nargs='?',default=HERE.parents[1]/'v007'/'canvas')
    ap.add_argument('output',type=Path,nargs='?',default=HERE/'regions.csv')
    args = ap.parse_args()
    measure(args.folder,args.output)
