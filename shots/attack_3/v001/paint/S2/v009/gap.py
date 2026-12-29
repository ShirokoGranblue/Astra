"""Compare local coverage of the raised arm to v004 on both sets of final RGBA cels."""
from pathlib import Path
import csv, json, math
import numpy as np
import cv2 as cv

cv.setNumThreads(1)
D=Path(__file__).resolve().parent
out=D.parents[5]/'docs/review/trial/s2/v011'
versions=[D.parent/'v004',D]
poses=[json.loads((p/'poses.json').read_text()) for p in versions]
records=[]
for n in range(72):
    for q in (1,2):
        panels=[cv.imdecode(np.frombuffer(next((p/'canvas').glob(f'*_{n:04d}_v001_{2048//q}x*.png')).read_bytes(), np.uint8),-1) for p in versions]
        counts=[int(np.sum(im[450//q:475//q,797//q:844//q,3]<128)) for im in panels]
        seam=[int(np.sum(im[570//q:685//q,845//q:917//q,3]<128)) for im in panels]
        if 24<=n<=28:
            print(n,q,counts,seam)
            assert counts[1]==0 and seam[1]==0
        lower=int(np.sum(np.any(panels[0][940//q:]!=panels[1][940//q:],axis=2)))
        spans=[round(math.hypot(a['ex']-a['sx'],a['ey']-a['sy'])/q,2) for a in [p[n] for p in poses]]
        records.append([f'{n:04d}',2048//q,*counts,*seam,*spans,lower])
print('max lower count',max(row[-1] for row in records))
print('25',records[50])
with (out/'gap.csv').open('x',newline='',encoding='utf-8-sig') as f:
    writer=csv.writer(f)
    writer.writerow('src width alpha_lt128_arm_v004 alpha_lt128_arm_v009 alpha_lt128_waist_v004 alpha_lt128_waist_v009 projected_upper_arm_v004 projected_upper_arm_v009 changed_px_below_y940_scaled'.split())
    writer.writerows(records)
