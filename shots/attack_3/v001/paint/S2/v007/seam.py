"""Measure colour continuity local to the collar. Check both sizes and the exposure range."""
from pathlib import Path
import csv, json
import numpy as np
import cv2 as cv
cv.setNumThreads(1)
D=Path(__file__).resolve().parent
out=D.parents[5]/'docs/review/trial/s2/v009'
versions=['v004','v005','v006','v007']
records=[]
for q in (1,2):
    w=2048//q
    def file(v,n):return D.parent/v/'canvas'/f'astra_S2_src_{n:04d}_v001_{w}x{1536//q}.png'
    def crop(v,n):
        im=cv.imdecode(np.frombuffer(file(v,n).read_bytes(),np.uint8),-1)
        return im[479//q:624//q,848//q:955//q,:3].astype('float32')
    for v in versions:
        prev=crop(v,0)
        for n in range(1,9):
            now=crop(v,n)
            delta=float(np.abs(now-prev).mean())
            records.append([w,v,f'{n:04d}',round(delta,3)])
            prev=now
        print(w,v,[r[-1] for r in records[-8:]])
    for n in range(72):
        same=file('v006',n).read_bytes()==file('v007',n).read_bytes()
        assert same==(n==0 or n>=7)
wings=list(csv.DictReader((D.parent/'v005/wingtest/low.csv').open(encoding='utf-8-sig')))
assert len(wings)==72 and all(int(row['components'])==2 for row in wings)
for key in ('near_tip_y','far_tip_y'):
    assert np.all(np.diff([float(row[key]) for row in wings])>=0)
gaps=list(csv.DictReader((D/'torso/horn_gap_canvas.csv').open()))
assert len(gaps)==72 and all(int(row['upper_parts_A_gt_0'])==3 and int(row['max_residual_alpha'])<=1 for row in gaps)
for k in ['near_min_clear_run','far_min_clear_run']:print(k,min(int(row[k]) for row in gaps))
with (out/'seam.csv').open('x',encoding='utf-8-sig',newline='') as f:
    w=csv.writer(f)
    w.writerow(['width','version','frame','chest_mean_absolute_channel_change'])
    w.writerows(records)
