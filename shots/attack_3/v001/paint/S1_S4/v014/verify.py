"""Run with python -B after cut.mjs. Inspect both sizes without changing any cel."""
import csv
import importlib.util
import json
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import cv2 as cv
import numpy as np

here = Path(__file__).resolve().parent
check = here.parents[2] / 'review/s01_s04_v014/check'
spec = importlib.util.spec_from_file_location('audit',here.parent/'v009/qa/verify.py')
v = importlib.util.module_from_spec(spec)
spec.loader.exec_module(v)
v.FOCUS = np.asarray(json.loads((check/'focus.js').read_text(encoding='utf8').split('=')[1].strip().rstrip(';')))
cv.setNumThreads(1)
mapping = list(csv.DictReader((check/'frames.csv').open(encoding='utf8')))
assert [int(r['v013']) for r in mapping]==[*range(81),86]
assert mapping[30]['v013']=='30' and abs(float(mapping[30]['time_seconds'])-30/96)<1e-6

def check_frame(i):
    master = here/'canvas'/f'astra_S1-S4_v014_{i:04d}_2048x1536.png'
    small = here/'canvas'/f'astra_S1-S4_v014_{i:04d}_1024x768.png'
    rec,core,panels = v.inspect(master,i,None)
    rec['v013']=int(mapping[i]['v013'])
    assert rec['sha256']==mapping[i]['sha256']
    a=cv.imdecode(np.frombuffer(small.read_bytes(),np.uint8),-1)[:,:,3]
    f=v.FOCUS[i]
    x,y=np.rint((np.linspace(f[4:6],f[8:10],304)[2:-2]-.5)/2).astype(int).T
    rec={k:q for k,q in rec.items() if not k.endswith(('_mae','_dx','_dy'))}
    rec['small_axis_gaps']=int((cv.dilate(a,np.ones((3,3),np.uint8))[y,x]<8).sum())
    rec['small_edge']=int(a[0].any() or a[-1].any() or a[:,0].any() or a[:,-1].any())
    rec['small_components']=cv.connectedComponents((a>0).astype(np.uint8))[0]-1
    rec['neck_torso']=round(np.linalg.norm(f[:2]-f[2:4]),2)
    rec['chest_knee']=round(np.linalg.norm(f[2:4]-f[6:8]),2)
    rec['hand_tip']=round(np.linalg.norm(f[4:6]-f[8:10]),2)
    return rec,panels

rows=[]
fail=[]
old=None
with ThreadPoolExecutor(max_workers=4) as pool:
    for i,(row,p) in enumerate(pool.map(check_frame,range(82))):
        for key in v.BOX:
            row[key+'_px_s'],row[key+'_tracks']=v.movement(old[key],p[key],96) if i else ('',0)
        old=p
        rows.append(row)
        pos=[row[k] for k in 'foot_x foot_y toe_x toe_y heel_x heel_y'.split()]
        if pos!=[761,1347.5,1031,1340.5,969,1334.5]:
            fail.append(('feet',i,pos))
        for k in ['border','axis_gaps','components','small_components','small_edge','small_axis_gaps']:
            if row[k]!=int('components' in k):
                fail.append((k,i,row[k]))
print('Integrity exceptions',fail)
v.HERE = check
v.write('checks.csv',rows)
for name,a,b in [('lift',1,11),('join',13,13),('strike',14,32),('return',33,80),('idle',81,81)]:
    print(name,[(k,round(np.mean([row[k+'_px_s'] for row in rows[a:b+1] if row[k+'_px_s']!='']),2)) for k in v.BOX])
for name in ['neck_torso','chest_knee','hand_tip']:
    x=np.array([r[name] for r in rows])
    print(name,x.min(),x.max(),'seams',np.round(np.diff(x)[[11,12,13,30,32,79,80]],2))
if fail:
    raise SystemExit(1)
