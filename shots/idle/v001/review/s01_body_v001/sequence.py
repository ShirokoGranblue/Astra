"""Compare luminance fingerprints of each decoded exposure with the 96 lossless cels."""
from pathlib import Path
import numpy as np,cv2 as cv, json, csv, os
from hashlib import sha256
base=Path(__file__).resolve().parent
os.chdir(base)
root=Path('../../paint/S1/v001/canvas')
cv.setNumThreads(3)
def sample(bgr):
    Y=cv.cvtColor(bgr,cv.COLOR_BGR2GRAY)
    return cv.resize(Y,(512,384),interpolation=cv.INTER_AREA)[62:342,60:350:2].astype(np.float32)
def reference(size):
    gray=[]
    for i in range(1,97):
        d=cv.imread(str(root/str(size)/f'f{i:04d}.png'),-1)
        a=d[:,:,3].astype(np.float32)/255
        y=cv.cvtColor(d,cv.COLOR_BGRA2GRAY)*a+49*(1-a)
        gray.append(cv.resize(y,(512,384),interpolation=cv.INTER_AREA)[62:342,60:350:2].astype(np.float32))
    y=np.stack(gray)
    active=np.std(y,axis=0)>8
    return y[:,active],active
def validate(label,size,expected):
    file='Astra_idle_v001'+label+'.mp4'
    cap=cv.VideoCapture(file)
    assert cap.isOpened()
    ref,mask=refs[size]
    results=[];score=[];diffs=[];last=None
    for n in expected:
        ok,img=cap.read()
        assert ok
        point=sample(img)[mask]
        error=np.mean(np.abs(ref-point),axis=1)
        best=np.argmin(error)
        results.append(int(best)+1)
        score.append(float(error[best]))
        if last is not None:diffs.append(float(np.mean(np.abs(point-last))))
        last=point
    assert not cap.read()[0]
    cap.release()
    result=dict(decoded=len(results),order_mismatch=[i+1 for i,pair in enumerate(zip(expected,results)) if pair[0]!=pair[1]],seams=[round(diffs[n],3) for n in range(95,len(diffs),96)] if 'loop' in label else [],max_error=round(max(score),3),sha256=sha256(Path(file).read_bytes()).hexdigest())
    print(file,result,flush=True)
    return result
refs={k:reference(k) for k in [1024,2048]}
seq=list(range(1,97))
res={label:validate(label,k,order) for label,k,order in [('',2048,seq),('_half',2048,[v for v in seq for _ in (1,2)]),('_loop5',1024,seq*5)]}
Path('order.json').write_text(json.dumps(res,indent=2))
assert all(not r['order_mismatch'] for r in res.values())
