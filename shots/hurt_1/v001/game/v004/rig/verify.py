"""Check every reloaded subviewport pose against the assembled per-bone reference."""
from pathlib import Path
import csv, hashlib, json
import numpy as np
import cv2 as cv

work=Path(__file__).resolve().parent/'run01'
cap=json.loads((work/'capture.json').read_bytes())
assert cap['size']==[1024,768] and len(cap['frames'])==72
assert cap['alpha'] in ['premultiplied','straight']
cv.setNumThreads(2)

def read(f,expected,straight):
    raw=f.read_bytes()
    assert hashlib.sha256(raw).hexdigest()==expected
    rgba=cv.imdecode(np.frombuffer(raw,np.uint8),cv.IMREAD_UNCHANGED)
    assert rgba.shape==(768,1024,4)
    rgb=rgba[:,:,:3].astype('f')
    a=rgba[:,:,3:].astype('f')/255
    return np.clip((rgb*a if straight else rgb)+(1-a)*[37,24,18],0,255),a[:,:,0]

rows=[]
with (work/'exposures.csv').open() as f:
    sources=list(csv.DictReader(f))
for i,meta in enumerate(cap['frames']):
    assert i==meta['n']==int(sources[i]['n'])
    file=f'{i:04}.png'
    x,a=read(work/'gpu'/file,meta['sha256'],cap['alpha']=='straight')
    y,b=read(work/'canvas/1024'/file,sources[i]['approved_png_sha256'],True)
    mask=(a>.01)|(b>.01)
    opaque=(a>.98)&(b>.98)
    delta=np.abs(x-y)
    iou=np.count_nonzero((a>.5)&(b>.5))/np.count_nonzero((a>.5)|(b>.5))
    rows.append(dict(frame=i,mae=round(delta[mask].mean(),6),opaque_mae=round(delta[opaque].mean(),6),
                     strong_pct=round(float((delta[opaque].max(axis=1)>=32).mean())*100,5),iou=round(iou,7)))
assert len(rows)==72
print({k:(min(r[k] for r in rows),max(r[k] for r in rows)) for k in rows[0]})
print(rows[55])
assert all(r['iou']>.996 and r['opaque_mae']<1.1 for r in rows)
with (work/'gpu.csv').open('x',encoding='utf-8-sig',newline='') as f:
    out=csv.DictWriter(f,fieldnames=list(rows[0]))
    out.writeheader()
    out.writerows(rows)
